# Arquitectura del frontend

La aplicación React/Vite está aislada en `frontend/`. Los módulos se organizan por responsabilidad de negocio y se alinean conceptualmente con los dominios del backend, sin copiar sus capas internas.

```text
frontend/
├── public/                         # Archivos servidos sin procesamiento
└── src/
    ├── app/                        # Arranque, rutas, layouts y composición
    ├── features/
    │   ├── comercial/
    │   │   ├── clientes/
    │   │   └── cotizaciones/
    │   ├── comunicacion/
    │   ├── identidad-acceso/
    │   ├── organizacion/
    │   └── produccion/
    └── shared/                     # Código de UI/utilidades realmente transversal
```

## Límites de responsabilidad

- `app/` conecta rutas, layouts y funcionalidades; no debe concentrar lógica propia de un dominio.
- `features/<dominio>/<módulo>/` contiene la interfaz, llamadas API y estado específico de esa funcionalidad. Según lo que necesite el módulo, puede organizarse en `pages/`, `components/`, `api/`, `model/`, `hooks/` y `styles/`.
- `shared/` contiene elementos reutilizables e independientes de los módulos de negocio. No debe depender de `features/`.
- El código de un módulo debe permanecer dentro de su feature. Cuando otro módulo necesite reutilizarlo, se debe acordar una interfaz explícita en lugar de importar detalles internos.

## Paquetes y comandos

El `package.json` raíz ofrece comandos de conveniencia; las dependencias y el lockfile del cliente están en `frontend/`, separados de los del backend.

```bash
npm ci --prefix frontend
npm --prefix frontend run dev
npm --prefix frontend run build
npm --prefix frontend run lint
npm --prefix frontend test
```

La configuración de build del navegador se define en `frontend/.env`. Las variables `VITE_*` se incorporan al bundle y son públicas; nunca deben contener credenciales ni secretos del backend.
