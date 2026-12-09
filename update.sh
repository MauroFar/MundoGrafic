#!/bin/bash

# Script de actualización y control de producción para MundoGrafic
# Uso: sudo bash update.sh

set -e

BACKEND_SERVICE="mundografic-backend"
BACKEND_URL="http://localhost:3002"
FRONTEND_ACCESS_LOG="/var/log/nginx/mundografic_access.log"
FRONTEND_ERROR_LOG="/var/log/nginx/mundografic_error.log"
FALLBACK_FRONTEND_ACCESS_LOG="/var/log/nginx/access.log"
FALLBACK_FRONTEND_ERROR_LOG="/var/log/nginx/error.log"

# Mantenimiento
MAINTENANCE_FLAG="/var/www/mundografic/maintenance.on"
MAINTENANCE_PAGE="/var/www/mundografic/maintenance.html"
MAINTENANCE_MESSAGE_FILE="/var/www/mundografic/maintenance-message.txt"
MAINTENANCE_SRC="./backend/public/maintenance.html"

# Colores
RED='\033[0;31m'; GREEN_C='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()    { echo -e "${GREEN_C}[INFO]${NC}  $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }

show_menu() {
    echo ""
    echo "=============================================="
    echo "  MundoGrafic — Producción"
    echo "=============================================="
    echo "  1) Actualizar sistema"
    echo "  2) Ver logs de backend"
    echo "  3) Ver logs de frontend"
    echo "  4) Activar modo MANTENIMIENTO"
    echo "  5) Desactivar modo MANTENIMIENTO"
    echo "  6) Enviar aviso de actualización"
    echo "  7) Ver respuestas del aviso"
    echo "  8) Limpiar aviso de actualización"
    echo "  0) Salir"
    echo "=============================================="
}

run_update() {
    echo "🚀 Iniciando actualización de MundoGrafic..."

    if [ ! -f "package.json" ]; then
        echo "❌ Error: No se encontró package.json. Ejecuta este script desde el directorio del proyecto"
        exit 1
    fi

    echo "📥 Obteniendo cambios de Git..."
    PREVIOUS_HEAD=$(git rev-parse HEAD)
    git pull origin main

    if [ ! -f "frontend/package.json" ]; then
        error "No se encontró frontend/package.json."
        exit 1
    fi
    if [ ! -f "frontend/package-lock.json" ] && [ ! -f "frontend/npm-shrinkwrap.json" ]; then
        error "npm ci requiere frontend/package-lock.json o frontend/npm-shrinkwrap.json."
        exit 1
    fi

    if git diff --name-only "$PREVIOUS_HEAD" HEAD | grep -Eq '^frontend/(package\.json|package-lock\.json|npm-shrinkwrap\.json)$' || [ ! -d "frontend/node_modules" ]; then
        echo "📦 Instalando nuevas dependencias..."
        (cd frontend && npm ci --legacy-peer-deps)
    else
        echo "ℹ️  No hay cambios en dependencias"
    fi

    if [ ! -f "frontend/.env" ] && [ -f ".env" ] && grep -q '^VITE_API_URL=' .env; then
        grep -m1 '^VITE_API_URL=' .env > frontend/.env
    fi

    echo "🔨 Recompilando frontend..."
    npm --prefix frontend run build

    echo "📁 Desplegando archivos..."
    sudo mkdir -p /var/www/mundografic
    sudo rsync -a --delete frontend/dist/ /var/www/mundografic/

    echo "🌐 Actualizando configuración de Nginx..."
    sudo cp backend/deploy/nginx_mundografic_site.conf /etc/nginx/sites-available/mundografic
    sudo ln -sfn /etc/nginx/sites-available/mundografic /etc/nginx/sites-enabled/mundografic
    if [ ! -f /etc/nginx/conf.d/mundografic_upstream.conf ]; then
        echo "🧭 Creando upstream inicial de nginx apuntando a producción..."
        sudo tee /etc/nginx/conf.d/mundografic_upstream.conf > /dev/null <<EOF
upstream mundografic_backends {
    server 127.0.0.1:3002 max_fails=3 fail_timeout=5s;
}
EOF
    fi

    echo "🔐 Estableciendo permisos..."
    sudo chown -R www-data:www-data /var/www/mundografic
    sudo chmod -R 755 /var/www/mundografic

    echo "🛑 Deteniendo backend..."
    sudo systemctl stop "$BACKEND_SERVICE"
    echo "🔨 Recompilando backend..."
    (
        cd backend
        rm -rf dist
        npm run build
    )
    echo "🔄 Reiniciando backend..."
    sudo systemctl start "$BACKEND_SERVICE"
    echo "✅ Backend recompilado y reiniciado"

    echo "🗄️  Migraciones de base de datos: OMITIDAS (ejecución manual)"
    echo "ℹ️  Ejecuta manualmente los .sql de backend/migrations cuando corresponda"

    echo "⚠️  Seeds deshabilitados para proteger datos existentes"

    echo "🔍 Verificando estado de servicios..."
    echo "Backend:"
    sudo systemctl status "$BACKEND_SERVICE" --no-pager -l

    echo ""
    echo "Nginx:"
    sudo nginx -t
    sudo systemctl reload nginx
    sudo systemctl status nginx --no-pager -l

    echo ""
    echo "🎉 ¡Actualización completada exitosamente!"
    echo "🌐 Tu aplicación está disponible en: http://$(hostname -I | awk '{print $1}'):3000"
}

show_backend_logs() {
    echo "📜 Mostrando logs del backend de producción. Sal con Ctrl+C."
    sudo journalctl -u "$BACKEND_SERVICE" -n 100 -f
}

show_frontend_logs() {
    local logs=()

    if [ -f "$FRONTEND_ACCESS_LOG" ]; then
        logs+=("$FRONTEND_ACCESS_LOG")
    elif [ -f "$FALLBACK_FRONTEND_ACCESS_LOG" ]; then
        logs+=("$FALLBACK_FRONTEND_ACCESS_LOG")
    fi

    if [ -f "$FRONTEND_ERROR_LOG" ]; then
        logs+=("$FRONTEND_ERROR_LOG")
    elif [ -f "$FALLBACK_FRONTEND_ERROR_LOG" ]; then
        logs+=("$FALLBACK_FRONTEND_ERROR_LOG")
    fi

    echo "📜 Mostrando logs del frontend de producción. Sal con Ctrl+C."

    if [ ${#logs[@]} -eq 0 ]; then
        echo "⚠️  No se encontraron logs de nginx para producción"
        return 1
    fi

    sudo tail -n 100 -f "${logs[@]}"
}

enable_maintenance() {
    local custom_text=""
    echo ""
    echo "Escribe el detalle que quieres mostrar debajo de 'Actualizando' (opcional):"
    read -rp "Detalle: " custom_text

    echo ""
    warn "Esto activará el modo mantenimiento: los usuarios verán la página de mantenimiento."
    read -rp "¿Confirmar? (s/N): " confirm
    [[ "$confirm" =~ ^[sS]$ ]] || { info "Cancelado."; return; }

    if [ -f "$MAINTENANCE_SRC" ]; then
        python3 - "$MAINTENANCE_SRC" "$MAINTENANCE_PAGE" "$custom_text" <<'PY'
import html
import pathlib
import sys

src_path = pathlib.Path(sys.argv[1])
dst_path = pathlib.Path(sys.argv[2])
custom_text = sys.argv[3]

content = src_path.read_text(encoding="utf-8")
marker = "__MAINTENANCE_CUSTOM_TEXT__"
if marker not in content:
    raise SystemExit("No se encontró el marcador __MAINTENANCE_CUSTOM_TEXT__ en el archivo de mantenimiento.")

replacement = ""
if custom_text:
    replacement = f"<span>{html.escape(custom_text, quote=False)}</span>"

final_content = content.replace(marker, replacement)
dst_path.write_text(final_content, encoding="utf-8")
PY

        info "Página de mantenimiento copiada a $MAINTENANCE_PAGE"
    else
        warn "No se encontró $MAINTENANCE_SRC. Asegúrate de que existe el archivo en el repositorio."
    fi

    if [ -n "$custom_text" ]; then
        printf '%s\n' "$custom_text" | sudo tee "$MAINTENANCE_MESSAGE_FILE" >/dev/null
        info "Mensaje personalizado guardado en $MAINTENANCE_MESSAGE_FILE"
    else
        sudo rm -f "$MAINTENANCE_MESSAGE_FILE"
    fi

    sudo touch "$MAINTENANCE_FLAG"
    sudo nginx -t && sudo systemctl reload nginx
    info "✅ Modo mantenimiento ACTIVADO."
    info "   Los usuarios verán la página de mantenimiento en lugar del sistema."
    info "   Para desactivar: ejecuta la opción 5."
}

disable_maintenance() {
    echo ""
    warn "Esto desactivará el modo mantenimiento: el sistema volverá a estar disponible."
    read -rp "¿Confirmar? (s/N): " confirm
    [[ "$confirm" =~ ^[sS]$ ]] || { info "Cancelado."; return; }

    if [ -f "$MAINTENANCE_FLAG" ]; then
        sudo rm -f "$MAINTENANCE_FLAG" "$MAINTENANCE_MESSAGE_FILE"
        sudo nginx -t && sudo systemctl reload nginx
        info "✅ Modo mantenimiento DESACTIVADO. El sistema está disponible."
    else
        info "El modo mantenimiento no estaba activo."
    fi
}

show_announcement_state() {
    local response
    response=$(curl -sS "$BACKEND_URL/api/system/announcement" 2>/dev/null || true)

    if [ -z "$response" ] || [ "$response" = "null" ]; then
        echo "No hay aviso activo en este momento."
        return 0
    fi

    python3 - "$response" <<'PY'
import json, sys
try:
    data = json.loads(sys.argv[1])
except Exception:
    print("No se pudo leer el estado del aviso.")
    raise SystemExit(0)

print("\n=== Estado del aviso ===")
print(f"Activo: {data.get('active', False)}")
print(f"Título: {data.get('title', '') or 'Sin título'}")
print(f"Mensaje: {data.get('message', '') or 'Sin mensaje'}")
print(f"Votos a favor: {data.get('votes', {}).get('agree', 0)}")
print(f"Votos en contra: {data.get('votes', {}).get('disagree', 0)}")
print(f"Total: {data.get('votes', {}).get('total', 0)}")
comments = data.get('comments') or []
print(f"Comentarios: {len(comments)}")
for i, comment in enumerate(comments[:5], start=1):
    text = comment.get('comment', '').strip()
    print(f"  {i}. {text}")

activity = data.get('activity') or []
print("\n=== Usuarios que respondieron / cerraron el aviso ===")
if not activity:
    print("Sin acciones registradas aún.")
else:
    for item in activity[:10]:
        user = item.get('userName') or item.get('userId') or 'Usuario desconocido'
        action = item.get('action') or 'acción'
        action_label = {
            'agree': 'estoy de acuerdo',
            'disagree': 'no estoy de acuerdo',
            'close': 'cerró el aviso',
            'read': 'leyó el aviso',
        }.get(action, action)
        created = item.get('createdAt') or ''
        print(f"- {created} | {user} | {action_label}")
PY
}

watch_announcement() {
    while true; do
        clear
        echo "=== Seguimiento en tiempo real del aviso ==="
        show_announcement_state
        echo ""
        echo "Presiona Ctrl+C para salir del monitor."
        sleep 5
    done
}

monitor_announcement_responses() {
    local response
    response=$(curl -sS "$BACKEND_URL/api/system/announcement" 2>/dev/null || true)

    if [ -z "$response" ] || [ "$response" = "null" ]; then
        echo ""
        warn "No hay un aviso activo en este momento."
        return 0
    fi

    watch_announcement
}

send_announcement() {
    echo ""
    echo "Escribe el título del aviso (opcional):"
    read -rp "Título: " title
    echo "Escribe el texto que verán los usuarios. Presiona Ctrl+D al terminar:"
    message=$(cat)

    if [ -z "$message" ]; then
        warn "No se envió ningún mensaje. Cancelado."
        return
    fi

    payload=$(python3 - "$title" "$message" <<'PY'
import json, sys
print(json.dumps({
    "title": sys.argv[1],
    "message": sys.argv[2],
}))
PY
)

    curl -sS -X POST "$BACKEND_URL/api/system/announcement" \
      -H "Content-Type: application/json" \
      -d "$payload"

    echo ""
    info "✅ Aviso de actualización enviado a todos los usuarios conectados."
    echo ""
    info "El aviso ya debe aparecer automáticamente en el sistema si el usuario está logueado."
    echo ""
    info "Si deseas ver las respuestas, usa la opción 7 desde el menú."
}

clear_announcement() {
    echo ""
    warn "Esto limpia el aviso visible en el frontend, sin tocar la actualización actual del sistema."
    read -rp "¿Confirmar? (s/N): " confirm
    [[ "$confirm" =~ ^[sS]$ ]] || { info "Cancelado."; return; }

    curl -sS -X POST "$BACKEND_URL/api/system/announcement/clear" -H "Content-Type: application/json"
    echo ""
    info "✅ Aviso limpiado del sistema."
}

while true; do
    show_menu
    read -rp "Opción: " opt

    case "$opt" in
        1) run_update ;;
        2) show_backend_logs ;;
        3) show_frontend_logs ;;
        4) enable_maintenance ;;
        5) disable_maintenance ;;
        6) send_announcement ;;
        7) monitor_announcement_responses ;;
        8) clear_announcement ;;
        0) echo "Saliendo."; exit 0 ;;
        *) echo "⚠️  Opción inválida: $opt" ;;
    esac
done
