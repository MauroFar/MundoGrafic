import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaClock, 
  FaPlay, 
  FaEye, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaUser,
  FaCalendarAlt,
  FaArrowRight,
  FaFilter,
  FaSync,
  FaTimes
} from 'react-icons/fa';
import OrdenDetalleModal from '../../components/OrdenDetalleModal';
import ModalRegistroEjecucion from './ModalRegistroEjecucion';

// ─── Modal para asignar una orden a la cola de un proceso ───────────────────
const ModalConfirmacionProceso = ({ datos, onConfirmar, onCancelar }) => {
  if (!datos) return null;
  const { etapaTitulo } = datos;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">Asignar a la cola del proceso</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            OT <span className="font-semibold text-gray-700">#{datos.orden?.numero_orden}</span>
            {datos.orden?.nombre_cliente && <span> · {datos.orden.nombre_cliente}</span>}
          </p>
        </div>
        <div className="px-6 py-4 space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-sm font-semibold text-blue-800">
            {etapaTitulo}
          </div>
          <p className="text-xs text-gray-500">
            La orden quedará en cola. El tiempo empezará a contar cuando un operador pulse «Iniciar proceso».
          </p>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onCancelar}
            className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="flex-1 px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold transition-colors"
          >
            Agregar a la cola
          </button>
        </div>
      </div>
    </div>
  );
};
// ─────────────────────────────────────────────────────────────────────────────

/* eslint-disable react/prop-types */
const ModalPausaProceso = ({ datos, motivo, setMotivo, onConfirmar, onCancelar }) => {
  if (!datos) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-base font-semibold text-gray-900">Pausar proceso</h3>
          <p className="mt-1 text-xs text-gray-500">
            OT #{datos.orden.numero_orden} · {datos.etapa.titulo}
          </p>
        </div>
        <div className="space-y-2 px-6 py-4">
          <label htmlFor="motivo-pausa" className="block text-xs font-medium text-gray-700">
            Motivo de la pausa <span className="text-red-600">*</span>
          </label>
          <textarea
            id="motivo-pausa"
            rows={3}
            autoFocus
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            placeholder="Ej.: esperando aprobación, falta de material..."
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div className="flex gap-3 border-t border-gray-100 px-6 py-4">
          <button onClick={onCancelar} className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            Seguir trabajando
          </button>
          <button
            onClick={onConfirmar}
            disabled={!motivo.trim()}
            className="flex-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirmar pausa
          </button>
        </div>
      </div>
    </div>
  );
};
/* eslint-enable react/prop-types */

const tituloEtapaTerminada = (etapa) => {
  const clave = String(etapa?.id || '').toLowerCase();
  const titulos = {
    en_preprensa: 'Preprensa terminada',
    preprensa: 'Preprensa terminada',
    en_prensa: 'Impresión terminada',
    impresion: 'Impresión terminada',
    laminado: 'Laminado terminado',
    barnizado: 'Barnizado terminado',
    guillotinado: 'Guillotinado terminado',
    plastificado: 'Plastificado terminado',
    troquelado: 'Troquelado terminado',
    pegado: 'Pegado terminado',
    terminados: 'Acabados terminados',
    terminados_mg: 'Terminados MG finalizados',
    terminados_externos: 'Terminados externos finalizados',
  };
  return titulos[clave] || `Proceso ${etapa?.titulo || ''} terminado`.trim();
};

const VistaKanban = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const QA_STORAGE_KEY = 'mg.qa.gates.v1';
  const QA_QUEUE_KEY = 'mg.qa.queue.v1';
  const ETAPA_TIMESTAMPS_KEY = 'mg.etapa.timestamps.v1';
  const OPERACIONES_PREVIEW_KEY = 'mg.kanban.operator.preview.v1';
  const OFFSET_SUBSTAGE_OVERRIDES_KEY = 'mg.kanban.offset.substages.v1';
  const OFFSET_WORKFLOW_SIGNATURE_KEY = 'mg.kanban.offset.workflow.v1';

  // Refs para sincronizar scroll horizontal arriba y abajo
  const scrollTopRef = useRef(null);
  const scrollBoardRef = useRef(null);
  const scrollInnerRef = useRef(null);
  const mirrorInnerRef = useRef(null); // div fantasma que da el ancho a la barra superior
  const syncingRef = useRef(false);

  // Sincronizar el ancho del espejo directamente en el DOM (sin state → sin delay)
  useEffect(() => {
    const syncWidth = () => {
      if (scrollBoardRef.current && mirrorInnerRef.current) {
        mirrorInnerRef.current.style.width = scrollBoardRef.current.scrollWidth + 'px';
      }
    };
    syncWidth(); // ejecutar de inmediato

    const observer = new ResizeObserver(syncWidth);
    if (scrollBoardRef.current) observer.observe(scrollBoardRef.current);
    if (scrollInnerRef.current)  observer.observe(scrollInnerRef.current);
    return () => observer.disconnect();
  }); // sin dependencias → corre tras cada render, siempre en sync

  const handleScrollTop = useCallback(() => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    if (scrollBoardRef.current) scrollBoardRef.current.scrollLeft = scrollTopRef.current.scrollLeft;
    syncingRef.current = false;
  }, []);

  const handleScrollBoard = useCallback(() => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    if (scrollTopRef.current) scrollTopRef.current.scrollLeft = scrollBoardRef.current.scrollLeft;
    syncingRef.current = false;
  }, []);
  
  const [ordenes, setOrdenes] = useState({
    pendiente: [],
    en_preprensa: [],
    en_prensa: [],
    terminados: [],
    liberado: [],
    entregado: []
  });
  const [ordenesPendientes, setOrdenesPendientes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState(null);
  const [filtroResponsable, setFiltroResponsable] = useState('todos');
  const [busquedaNumero, setBusquedaNumero] = useState('');
  const [busquedaActiva, setBusquedaActiva] = useState('');

  const [columnas, setColumnas] = useState([
    { id: 'entregado',    titulo: 'Entregado',          color: 'green',  icono: FaCheckCircle, aliases: ['entregado','completado','facturado'] },
    { id: 'pendiente',    titulo: 'En Proceso',          color: 'yellow', icono: FaClock,       aliases: ['en producción','en proceso','pendiente'] },
    { id: 'en_preprensa', titulo: 'Preprensa',           color: 'blue',   icono: FaPlay,        aliases: ['en preprensa','en pre-prensa','preprensa'] },
    { id: 'en_prensa',    titulo: 'Impresión',           color: 'purple', icono: FaPlay,        aliases: ['en prensa','en impresión'] },
    { id: 'terminados',   titulo: 'Acabados/Empacado',   color: 'orange', icono: FaPlay,        aliases: ['terminados','en acabados','en empacado','acabados','empacado'] },
    { id: 'liberado',     titulo: 'Listo p/Entrega',     color: 'indigo', icono: FaCheckCircle, aliases: ['liberado','en control de calidad','listo para entrega','producto liberado','en_control_calidad'] },
  ]);
  const [workflowType, setWorkflowType] = useState('digital');
  const [avisoKanban, setAvisoKanban] = useState('');
  const [showOrdenModal, setShowOrdenModal] = useState(false);
  const [ordenDetalleModal, setOrdenDetalleModal] = useState(null);
  const [qaGates, setQaGates] = useState({});
  const [selectorProcesoAbierto, setSelectorProcesoAbierto] = useState(null); // key = `${ordenId}:${columnaId}`
  const [dropdownCoords, setDropdownCoords] = useState({ top: 0, left: 0, width: 0 });
  const [registroEjecucion, setRegistroEjecucion] = useState(null); // { orden, etapa }
  const [confirmacionProceso, setConfirmacionProceso] = useState(null); // { orden, columnaDestinoId, etapaTitulo }
  const [pausaProceso, setPausaProceso] = useState(null); // { orden, etapa }
  const [motivoPausa, setMotivoPausa] = useState('');
  const [operacionesPreview, setOperacionesPreview] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(OPERACIONES_PREVIEW_KEY) || '{}');
    } catch (error) {
      console.error('No se pudo cargar la vista previa de operaciones del Kanban:', error);
      return {};
    }
  });
  const [relojPreview, setRelojPreview] = useState(Date.now());
  const [kanbanDebug, setKanbanDebug] = useState({
    totalRecibidas: 0,
    totalFiltradas: 0,
    workflowType: 'offset',
    conEstadoDigital: 0,
    sinEstadoDigital: 0,
  });

  const gateKey = (ordenId, etapaId) => `${ordenId}:${etapaId}`;
  const operacionPreviewKey = (ordenId) => `${workflowType}:${ordenId}`;

  useEffect(() => {
    const intervalId = window.setInterval(() => setRelojPreview(Date.now()), 30000);
    return () => window.clearInterval(intervalId);
  }, []);

  const normalizeEstadoKey = (value) => {
    if (!value) return '';
    return value
      .toString()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim()
      .replace(/[_\s]+/g, '_');
  };

  const esEstadoTerminalEntrega = (orden, columnaId) => {
    const estadoDigital = normalizeEstadoKey(orden?.estado_digital_key);
    const estadoOffset = normalizeEstadoKey(orden?.estado_offset_key);
    const estadoGeneral = normalizeEstadoKey(orden?.estado);
    const estadoColumna = normalizeEstadoKey(columnaId);
    return [estadoDigital, estadoOffset, estadoGeneral, estadoColumna].some((k) =>
      ['entregado', 'facturado'].includes(k),
    );
  };

  // Ocultar siempre las columnas de 'liberado' y 'entregado' en la vista Kanban
  // (esas vistas tienen interfaces propias en el menú). Esto aplica tanto a
  // 'offset' como a 'digital'.
  const columnasVisibles = columnas.filter((c) => !['liberado', 'entregado'].includes(c.id));

  // ── Timestamps de inicio/fin por etapa (persistidos en localStorage) ──────
  const getAllTimestamps = () => {
    try { return JSON.parse(localStorage.getItem(ETAPA_TIMESTAMPS_KEY) || '{}'); }
    catch { return {}; }
  };

  // Substage overrides for offset workflow (client-side persistence)
  const loadOffsetSubstageOverrides = () => {
    try { return JSON.parse(localStorage.getItem(OFFSET_SUBSTAGE_OVERRIDES_KEY) || '{}'); }
    catch { return {}; }
  };
  const saveOffsetSubstageOverrides = (map) => {
    try { localStorage.setItem(OFFSET_SUBSTAGE_OVERRIDES_KEY, JSON.stringify(map)); }
    catch (e) { console.warn('No se pudo guardar overrides de sub-etapas', e); }
  };
  const setOffsetSubstageOverride = (ordenId, columnaId) => {
    const all = loadOffsetSubstageOverrides();
    if (columnaId) all[ordenId] = columnaId;
    else delete all[ordenId];
    saveOffsetSubstageOverrides(all);
  };
  const getOffsetSubstageOverride = (ordenId) => loadOffsetSubstageOverrides()[ordenId];

  const loadOffsetWorkflowSignature = () => {
    try { return localStorage.getItem(OFFSET_WORKFLOW_SIGNATURE_KEY) || ''; }
    catch { return ''; }
  };
  const saveOffsetWorkflowSignature = (sig) => {
    try { localStorage.setItem(OFFSET_WORKFLOW_SIGNATURE_KEY, sig); } catch (e) { /* ignore */ }
  };
  const clearOffsetSubstageOverrides = () => saveOffsetSubstageOverrides({});
  const saveCantidadEntregada = (ordenId, etapaId, cantidad) => {
    const all = getAllTimestamps();
    const key = `${ordenId}:${etapaId}`;
    all[key] = { ...all[key], cantidad_entregada: cantidad };
    localStorage.setItem(ETAPA_TIMESTAMPS_KEY, JSON.stringify(all));
  };
  const getTimestamp = (ordenId, etapaId) =>
    getAllTimestamps()[`${ordenId}:${etapaId}`] || {};
  // ─────────────────────────────────────────────────────────────────────────

  const getQaState = (ordenId, etapaId) => {
    return qaGates[gateKey(ordenId, etapaId)] || null;
  };

  const saveQaState = (ordenId, etapaId, estado, observacion = '') => {
    // Actualizar caché local para reflejar inmediatamente en la UI
    setQaGates((prev) => {
      const updated = {
        ...prev,
        [gateKey(ordenId, etapaId)]: { estado, observacion, updatedAt: new Date().toISOString() },
      };
      localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const upsertQaQueue = async (orden, etapa) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${apiUrl}/api/ordenTrabajo/produccion/${orden.id}/qa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ etapa_id: etapa.id, etapa_titulo: etapa.titulo }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload?.error || 'No se pudo crear el gate de calidad');
      }

      // Mantener caché local para compatibilidad con GestionCalidadKanban mientras migramos
      try {
        const raw = localStorage.getItem(QA_QUEUE_KEY);
        const queue = raw ? JSON.parse(raw) : [];
        const itemId = `${orden.id}:${etapa.id}`;
        const nextItem = {
          id: itemId, ordenId: orden.id, numeroOrden: orden.numero_orden,
          cliente: orden.nombre_cliente, producto: orden.concepto || '',
          cantidad: orden.cantidad || '', etapaId: etapa.id, etapaTitulo: etapa.titulo,
          estado: 'pendiente', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        };
        const idx = queue.findIndex((q) => q.id === itemId);
        if (idx >= 0) queue[idx] = { ...queue[idx], ...nextItem };
        else queue.unshift(nextItem);
        localStorage.setItem(QA_QUEUE_KEY, JSON.stringify(queue));
        window.dispatchEvent(new Event('qa-queue-updated'));
      } catch (err) {
        console.error('Error actualizando caché QA', err);
      }

      return true;
    } catch (err) {
      console.error('No se pudo crear QA gate en backend', err);
      return false;
    }
  };

  const guardarOperacionPreview = (orden, etapaId, estado, datosAdicionales = {}) => {
    const key = operacionPreviewKey(orden.id);
    setOperacionesPreview((prev) => {
      const actualizada = {
        ...prev,
        [key]: {
          ...(prev[key] || { etapasCompletadas: [] }),
          ...datosAdicionales,
          etapaId,
          estado,
          workflowType,
        },
      };
      try {
        localStorage.setItem(OPERACIONES_PREVIEW_KEY, JSON.stringify(actualizada));
      } catch (error) {
        console.error('No se pudo guardar la vista previa de operaciones del Kanban:', error);
      }
      return actualizada;
    });

    setOrdenesPendientes((prev) => prev.filter((item) => String(item.id) !== String(orden.id)));
    setOrdenes((prev) => {
      const siguiente = Object.fromEntries(
        Object.entries(prev).map(([id, items]) => [
          id,
          items.filter((item) => String(item.id) !== String(orden.id)),
        ]),
      );
      if (siguiente[etapaId]) {
        siguiente[etapaId] = [{ ...orden, estado: etapaId }, ...siguiente[etapaId]];
      }
      return siguiente;
    });
  };

  const iniciarProcesoPreview = (orden, etapaId) => {
    const operacion = operacionesPreview[operacionPreviewKey(orden.id)] || {};
    guardarOperacionPreview(orden, etapaId, 'en_curso', {
      iniciadoEn: Date.now(),
      etapasCompletadas: operacion.etapasCompletadas || [],
      tiempoAcumuladoMs: operacion.tiempoAcumuladoMs || 0,
    });
  };

  const abrirPausaProcesoPreview = (orden, etapa) => {
    setMotivoPausa('');
    setPausaProceso({ orden, etapa });
  };

  const pausarProcesoPreview = () => {
    if (!motivoPausa.trim() || !pausaProceso) return;
    const { orden, etapa } = pausaProceso;
    const operacion = operacionesPreview[operacionPreviewKey(orden.id)] || {};
    const pausas = operacion.pausas || [];
    guardarOperacionPreview(orden, etapa.id, 'pausado', {
      iniciadoEn: null,
      tiempoAcumuladoMs: (operacion.tiempoAcumuladoMs || 0)
        + Math.max(0, Date.now() - Number(operacion.iniciadoEn || Date.now())),
      pausas: [...pausas, { motivo: motivoPausa.trim(), fecha: new Date().toISOString() }],
      historialPausas: [
        ...(operacion.historialPausas || []),
        { etapaId: etapa.id, etapaTitulo: etapa.titulo, motivo: motivoPausa.trim(), fecha: new Date().toISOString() },
      ],
    });
    setPausaProceso(null);
    setMotivoPausa('');
  };

  const reanudarProcesoPreview = (orden, etapaId) => {
    const operacion = operacionesPreview[operacionPreviewKey(orden.id)] || {};
    guardarOperacionPreview(orden, etapaId, 'en_curso', {
      iniciadoEn: Date.now(),
      tiempoAcumuladoMs: operacion.tiempoAcumuladoMs || 0,
    });
  };

  const finalizarProcesoPreview = (orden, etapaId) => {
    const operacion = operacionesPreview[operacionPreviewKey(orden.id)] || {};
    const tiempoFinalMs = (operacion.tiempoAcumuladoMs || 0)
      + (operacion.iniciadoEn
        ? Math.max(0, Date.now() - Number(operacion.iniciadoEn))
        : 0);
    const etapasCompletadas = Array.from(new Set([
      ...(operacion.etapasCompletadas || []),
      etapaId,
    ]));
    const tiemposPorEtapa = {
      ...(operacion.tiemposPorEtapa || {}),
      [etapaId]: tiempoFinalMs,
    };
    guardarOperacionPreview(orden, etapaId, 'finalizado', {
      iniciadoEn: null,
      etapasCompletadas,
      tiemposPorEtapa,
      tiempoAcumuladoMs: tiempoFinalMs,
    });
  };

  const iniciarSiguienteProcesoPreview = (orden, etapaDestino) => {
    const operacion = operacionesPreview[operacionPreviewKey(orden.id)] || {};
    guardarOperacionPreview(orden, etapaDestino.id, 'en_curso', {
      iniciadoEn: Date.now(),
      etapasCompletadas: operacion.etapasCompletadas || [],
      tiempoAcumuladoMs: 0,
      pausas: [],
    });
    setSelectorProcesoAbierto(null);
  };

  // ── Asignación de una orden a la cola (vista previa local) ────────────────
  const abrirConfirmacionProceso = (orden, columnaDestinoId, etapaTitulo) => {
    setSelectorProcesoAbierto(null);
    setConfirmacionProceso({ orden, columnaDestinoId, etapaTitulo });
  };

  const handleConfirmarProceso = () => {
    const { orden, columnaDestinoId } = confirmacionProceso;
    guardarOperacionPreview(orden, columnaDestinoId, 'en_cola', {
      iniciadoEn: null,
      etapasCompletadas: [],
      pausas: [],
      historialPausas: [],
      tiemposPorEtapa: {},
      tiempoAcumuladoMs: 0,
    });
    setConfirmacionProceso(null);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(QA_STORAGE_KEY);
      if (raw) setQaGates(JSON.parse(raw));
    } catch (err) {
      console.error('No se pudo cargar estado de quality gates', err);
    }
  }, []);

  useEffect(() => {
    if (!selectorProcesoAbierto) return;
    const cerrar = () => setSelectorProcesoAbierto(null);
    window.addEventListener('click', cerrar);
    return () => window.removeEventListener('click', cerrar);
  }, [selectorProcesoAbierto]);

  useEffect(() => {
    const refreshQa = () => {
      try {
        const raw = localStorage.getItem(QA_STORAGE_KEY);
        setQaGates(raw ? JSON.parse(raw) : {});
      } catch {
        setQaGates({});
      }
    };
    window.addEventListener('qa-gates-updated', refreshQa);
    return () => window.removeEventListener('qa-gates-updated', refreshQa);
  }, []);

  useEffect(() => {
    const doLoad = async () => {
      const cols = await cargarWorkflow(workflowType);
      await cargarOrdenes(cols);
    };

    // Cargar al montar / cuando cambian filtros/workflow
    doLoad();

    // Volver a cargar cuando la ventana gana foco o la pestaña se hace visible
    const onFocus = () => { doLoad(); };
    const onVisibility = () => { if (document.visibilityState === 'visible') doLoad(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    // cleanup
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line
  }, [filtroResponsable, busquedaActiva, workflowType]);

  // Función pública para recargar workflow y órdenes (útil cuando el usuario pulsa el mismo botón)
  const refreshWorkflowAndOrders = async (tipo) => {
    const cols = await cargarWorkflow(tipo || workflowType);
    await cargarOrdenes(cols);
  };

  const cargarWorkflow = async (tipo) => {
    try {
      const token = localStorage.getItem('token');
      const resp = await fetch(`${apiUrl}/api/ordenTrabajo/produccion/workflow?tipo=${tipo}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!resp.ok) return;
      const json = await resp.json();
      if (json && json.workflow) {
        console.log('🔁 Workflow raw desde backend:', json.workflow);
        // If requesting digital workflow, prefer to use backend-provided workflow exactly
        if ((tipo || '').toString().toLowerCase() === 'digital') {
          const iconMap = { yellow: FaClock, blue: FaPlay, purple: FaPlay, orange: FaPlay, indigo: FaCheckCircle, green: FaCheckCircle, teal: FaPlay, gray: FaExclamationTriangle };
          const cols = json.workflow.map(s => ({ ...s, icono: iconMap[s.color] || FaPlay }));
          setColumnas(cols);
          return cols;
        }
        console.log('🔁 Workflow desde backend:', json.workflow);
        // choose icons based on color mapping
        const iconMap = { yellow: FaClock, blue: FaPlay, purple: FaPlay, orange: FaPlay, indigo: FaCheckCircle, green: FaCheckCircle, teal: FaPlay, gray: FaExclamationTriangle, cyan: FaPlay, emerald: FaPlay };
        let cols = json.workflow.map(s => ({ ...s, icono: iconMap[s.color] || FaPlay }));

        // If requesting offset workflow, enforce exact desired columns and order (only these)
        if ((tipo || '').toString().toLowerCase() === 'offset') {
          const desiredOrder = [
            'pendiente',
            'en_preprensa',
            'guillotinado',
            'en_prensa',
            'barnizado',
            'plastificado',
            'troquelado',
            'pegado',
            'terminados_mg',
            'terminados_externos',
            'liberado',
            'entregado',
            'cancelado'
          ];

          const normalize = (s) => {
            if (!s) return '';
            try {
              return s.toString().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/[_\s]+/g, ' ');
            } catch (e) {
              return s.toString().toLowerCase().trim().replace(/[_\s]+/g, ' ');
            }
          };

          const colsByMatch = [];
          const remaining = [...cols];
          desiredOrder.forEach(desId => {
            const desNorm = normalize(desId);
            let foundIndex = remaining.findIndex(c => normalize(c.id || '') === desNorm);
            if (foundIndex === -1) foundIndex = remaining.findIndex(c => normalize(c.titulo || '').includes(desNorm) || desNorm.includes(normalize(c.titulo || '')));
            if (foundIndex === -1) foundIndex = remaining.findIndex(c => (c.aliases || []).map(a => normalize(a)).some(a => a === desNorm || a.includes(desNorm) || desNorm.includes(a)));
            if (foundIndex > -1) {
              colsByMatch.push(remaining[foundIndex]);
              remaining.splice(foundIndex, 1);
            }
          });

          // Use only the matched desired columns (drop any other columns)
          cols = colsByMatch;
          // Ensure expected stages exist even if backend omitted them: add lightweight fallbacks
          const expected = [
            { id: 'pendiente', titulo: 'En Proceso', color: 'yellow' },
            { id: 'en_preprensa', titulo: 'Preprensa', color: 'blue' },
            { id: 'guillotinado', titulo: 'Guillotinado', color: 'cyan' },
            { id: 'en_prensa', titulo: 'Impresión', color: 'purple' },
            { id: 'barnizado', titulo: 'Barnizado', color: 'orange' },
            { id: 'plastificado', titulo: 'Plastificado', color: 'teal' },
            { id: 'troquelado', titulo: 'Troquelado', color: 'teal' },
            { id: 'pegado', titulo: 'Pegado', color: 'teal' },
            { id: 'terminados_mg', titulo: 'Terminados MG', color: 'amber' },
            { id: 'terminados_externos', titulo: 'Terminados Externos', color: 'amber' },
            { id: 'liberado', titulo: 'Producto Liberado', color: 'gray' },
            { id: 'entregado', titulo: 'Producto Entregado', color: 'green' },
            { id: 'cancelado', titulo: 'Cancelado', color: 'red' }
          ];
          const existingIds = new Set(cols.map(c => c.id));
          expected.forEach(exp => {
            if (!existingIds.has(exp.id)) {
              cols.push({ id: exp.id, titulo: exp.titulo, color: exp.color, aliases: [exp.id], icono: FaPlay });
            }
          });
        }
        // For digital workflows enforce the desired stage order:
        // preprensa, impresion, laminado, troquelado, terminado, producto liberado, entregado
        if ((tipo || '').toString().toLowerCase() === 'digital') {
            const desiredOrder = ['en_preprensa','en_prensa','laminado','troquelado','terminados','liberado','entregado'];
            // normalize helper
            const normalize = (s) => {
              if (!s) return '';
              try {
                return s.toString().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/[_\s]+/g, ' ');
              } catch (e) {
                return s.toString().toLowerCase().trim().replace(/[_\s]+/g, ' ');
              }
            };

            const colsByMatch = [];
            const remaining = [...cols];
            desiredOrder.forEach(desId => {
              const desNorm = normalize(desId);
              // find by id, titulo or aliases
              let foundIndex = remaining.findIndex(c => normalize(c.id || '') === desNorm);
              if (foundIndex === -1) foundIndex = remaining.findIndex(c => normalize(c.titulo || '').includes(desNorm) || desNorm.includes(normalize(c.titulo || '')));
              if (foundIndex === -1) foundIndex = remaining.findIndex(c => (c.aliases || []).map(a => normalize(a)).some(a => a === desNorm || a.includes(desNorm) || desNorm.includes(a)));
              if (foundIndex > -1) {
                colsByMatch.push(remaining[foundIndex]);
                remaining.splice(foundIndex, 1);
              }
            });
            // Append any remaining columns (not in desired order) after the ordered ones
            cols = [...colsByMatch, ...remaining];

            // Ensure expected stages exist even if backend omitted them: add lightweight fallbacks
              const expected = [
                { id: 'en_preprensa', titulo: 'Preprensa', color: 'blue' },
                { id: 'en_prensa', titulo: 'Impresión', color: 'purple' },
                { id: 'laminado', titulo: 'Laminado/Barnizado', color: 'orange' },
                { id: 'troquelado', titulo: 'Troquelado', color: 'teal' },
                { id: 'terminados', titulo: 'Terminados', color: 'yellow' },
                { id: 'liberado', titulo: 'Producto Liberado', color: 'gray' },
                { id: 'entregado', titulo: 'Producto Entregado', color: 'green' }
              ];
              const existingIds = new Set(cols.map(c => c.id));
              expected.forEach(exp => {
                if (!existingIds.has(exp.id)) {
                  cols.push({ id: exp.id, titulo: exp.titulo, color: exp.color, aliases: [exp.id], icono: iconMap[exp.color] || FaPlay });
                }
              });
          }
        // Dedupe columns by id preserving order. Merge singular/plural duplicates (e.g. 'terminado' vs 'terminados')
        const uniqueCols = [];
        const normIndex = {}; // normalized id -> index in uniqueCols
        const normalizeId = (id) => (id || '').toString().toLowerCase().trim().replace(/s$/, '');

        cols.forEach(c => {
          if (!c || !c.id) return;
          const norm = normalizeId(c.id);
          if (normIndex[norm] === undefined) {
            // first time we see this normalized id
            normIndex[norm] = uniqueCols.length;
            // make shallow copy to avoid mutating backend object
            uniqueCols.push({ ...c, aliases: Array.isArray(c.aliases) ? [...c.aliases] : [] });
          } else {
            // merge with existing
            const idx = normIndex[norm];
            const existing = uniqueCols[idx];
            // union aliases
            existing.aliases = Array.from(new Set([...(existing.aliases || []), ...(c.aliases || [])]));
            // prefer plural id/title if available
            const existingIsPlural = (existing.id || '').toString().endsWith('s');
            const newIsPlural = (c.id || '').toString().endsWith('s');
            if (!existingIsPlural && newIsPlural) {
              // replace id/title/color/icon with plural variant
              existing.id = c.id;
              existing.titulo = c.titulo;
              existing.color = c.color || existing.color;
              existing.icono = c.icono || existing.icono;
            } else {
              // keep existing but ensure color/icon exist
              existing.color = existing.color || c.color;
              existing.icono = existing.icono || c.icono;
            }
          }
        });

        console.log('🔁 Columnas procesadas para Kanban (unicas):', uniqueCols.map(c => ({ id: c.id, titulo: c.titulo })));
        // Si estamos en offset, comprobar si el workflow cambió y limpiar overrides locales
        try {
          if ((tipo || '').toString().toLowerCase() === 'offset') {
            const newSig = uniqueCols.map(c => c.id).join(',');
            const oldSig = loadOffsetWorkflowSignature();
            if (oldSig !== newSig) {
              console.log('🧹 Workflow offset cambió: limpiando overrides locales');
              clearOffsetSubstageOverrides();
              saveOffsetWorkflowSignature(newSig);
            }
          }
        } catch (e) {
          console.warn('Error comprobando workflow signature', e);
        }
        setColumnas(uniqueCols);
        return uniqueCols;
      }
      return null;
    } catch (err) {
      console.error('Error cargando workflow', err);
    }
  };

  const cargarOrdenes = async (colsParam, operacionesPreviewParam = operacionesPreview) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${apiUrl}/api/ordenTrabajo/produccion/ordenes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al cargar órdenes de producción');
      }

      const data = await response.json();
      console.log('📦 Órdenes recibidas del backend:', data);
      // Debug: log each order's id, estado and tipo_orden to diagnose filtering
      try {
        if (Array.isArray(data.ordenes)) {
          data.ordenes.forEach(o => console.debug(`🔎 Orden recibido id=${o.id} numero=${o.numero_orden} estado='${o.estado}' tipo_orden='${o.tipo_orden}'`));
        }
      } catch (e) {
        console.error('Error al depurar órdenes recibidas', e);
      }

      // Inicializar las columnas vacías dinámicamente
      const colsToUse = colsParam || columnas;
      const ordenesAgrupadas = {};
      colsToUse.forEach(c => { ordenesAgrupadas[c.id] = []; });
      let pendientesAgrupadas = [];

      // Filtrar por tipo de orden (offset|digital)
      const allOrdenes = (data.ordenes || []);
      // Log counts per tipo_orden for debugging
      const countsByTipo = allOrdenes.reduce((acc, o) => {
        const t = ((o.tipo_orden || 'offset') + '').toString().toLowerCase();
        acc[t] = (acc[t] || 0) + 1;
        return acc;
      }, {});
      console.debug('📊 Conteo por tipo_orden recibido:', countsByTipo);
      let ordenesFiltradas = allOrdenes.filter(o => {
        const tipoOrdenRaw = (o.tipo_orden || '').toString().toLowerCase().trim();
        const esDigitalPorEstado = Boolean(o.estado_digital_key) || Boolean(o.estado_orden_digital_id);
        const tipoInferido = tipoOrdenRaw === 'digital' || esDigitalPorEstado ? 'digital' : 'offset';
        const keep = tipoInferido === workflowType;
        if (!keep) {
          console.debug(
            `⛔ Orden ${o.id} filtrada (tipo_raw='${tipoOrdenRaw}', tipo_inferido='${tipoInferido}', workflowType='${workflowType}')`,
          );
        }
        return keep;
      });

      setAvisoKanban('');

      const conEstadoDigital = allOrdenes.filter(o => Boolean(o.estado_digital_key) || Boolean(o.estado_orden_digital_id)).length;
      const sinEstadoDigital = allOrdenes.filter(o => ((o.tipo_orden || '').toString().toLowerCase().trim() === 'digital') && !o.estado_digital_key && !o.estado_orden_digital_id).length;
      console.debug(`✅ Órdenes tras filtrado por tipo ('${workflowType}'): ${ordenesFiltradas.length} de ${allOrdenes.length}`);

      // Filtrar por número de orden si hay búsqueda activa
      if (busquedaActiva && busquedaActiva.trim() !== '') {
        const busqueda = busquedaActiva.toLowerCase().trim();
        ordenesFiltradas = ordenesFiltradas.filter(orden => 
          orden.numero_orden?.toLowerCase().includes(busqueda)
        );
      }

      setKanbanDebug({
        totalRecibidas: allOrdenes.length,
        totalFiltradas: ordenesFiltradas.length,
        workflowType,
        conEstadoDigital,
        sinEstadoDigital,
      });

      // Agrupar las órdenes por estado utilizando aliases definidos en columnas
      const normalize = (s) => {
        if (!s) return '';
        try {
          return s.toString()
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .trim()
            .replace(/^en\s+/, '')
            .replace(/[_\s]+/g, ' ');
        } catch (e) {
          return s.toString().toLowerCase().trim().replace(/[_\s]+/g, ' ');
        }
      };

      if (ordenesFiltradas && Array.isArray(ordenesFiltradas)) {
        const unmatched = new Set();
        const pendientes = [];
        const estadosSinAsignar = new Set(['pendiente', 'por iniciar', 'sin iniciar', '']);

        ordenesFiltradas.forEach(orden => {
          const estadoRaw = String(orden.estado || '');
          const estadoNorm = normalize(estadoRaw);

          if (estadosSinAsignar.has(estadoNorm)) {
            pendientes.push({ ...orden, responsable_actual: orden.vendedor || 'Sin asignar' });
            return;
          }

          let matched = false;
          for (let i = 0; i < colsToUse.length; i++) {
            const col = colsToUse[i];
            // build a robust alias set including normalized aliases, titulo and id variants
            const aliases = new Set((col.aliases || []).map(a => normalize(a)));
            aliases.add(normalize(col.titulo || ''));
            const colIdNorm = normalize(col.id || '');
            aliases.add(colIdNorm);
            aliases.add(colIdNorm.replace(/[_\s]+/g, ''));
            aliases.add(colIdNorm.replace(/[_\s]+/g, ' '));
            // add singular/plural heuristic
            if (colIdNorm.endsWith('s')) aliases.add(colIdNorm.replace(/s$/, ''));
            else aliases.add(colIdNorm + 's');

            const aliasArray = Array.from(aliases).filter(Boolean);

            // Match if estado equals or includes an alias, or viceversa
            const aliasMatch = aliasArray.some(a => a && (estadoNorm === a || estadoNorm.includes(a) || a.includes(estadoNorm)));
            const idMatch = colIdNorm && (estadoNorm === colIdNorm || estadoNorm.includes(colIdNorm) || colIdNorm.includes(estadoNorm));

            if (aliasMatch || idMatch) {
              console.debug(`🧭 Match orden ${orden.id} estado='${estadoRaw}' -> columna='${col.id}' (estadoNorm='${estadoNorm}')`);
              ordenesAgrupadas[col.id].push({ ...orden, responsable_actual: orden.vendedor || orden.preprensa || orden.prensa || orden.terminados || 'Sin asignar' });
              matched = true;
              break;
            } else {
              console.debug(`--- intentar orden ${orden.id} estado='${estadoRaw}' contra columna='${col.id}': aliases=${JSON.stringify(aliasArray)}`);
            }
          }
          if (!matched) {
            // Fallback: si no coincide con ninguna columna, va a pendientes
            pendientes.push({ ...orden, responsable_actual: orden.vendedor || 'Sin asignar' });
            unmatched.add(estadoRaw);
          }
        });

        // Ordenar de más reciente a más antiguo (mayor id primero)
        pendientes.sort((a, b) => (b.id || 0) - (a.id || 0));
        Object.keys(ordenesAgrupadas).forEach((k) => {
          ordenesAgrupadas[k].sort((a, b) => (b.id || 0) - (a.id || 0));
        });
        pendientesAgrupadas = pendientes;
        if (unmatched.size > 0) console.warn('⚠️ Estados sin match en Kanban (ir a aliases en workflow):', Array.from(unmatched));
      }

      console.log('✅ Órdenes agrupadas:', ordenesAgrupadas);
      // Aplicar overrides locales de sub-etapa para workflow offset (solo visual, cliente)
      try {
        if ((workflowType || '').toString().toLowerCase() === 'offset') {
          const overrides = loadOffsetSubstageOverrides();
          Object.entries(overrides).forEach(([ordenId, overrideColId]) => {
            if (!overrideColId) return;
            for (const colId of Object.keys(ordenesAgrupadas)) {
              const idx = (ordenesAgrupadas[colId] || []).findIndex(o => String(o.id) === String(ordenId));
              if (idx >= 0) {
                const order = ordenesAgrupadas[colId][idx];
                const targetCol = (colsToUse || []).find(c => c.id === overrideColId);
                if (targetCol) {
                  const orderEstadoKey = (order.estado_offset_key || order.estado || order.estado_digital_key || '').toString().toLowerCase();
                  const targetDbEstado = (targetCol.db_estado || targetCol.id || '').toString().toLowerCase();
                  if (targetDbEstado && (orderEstadoKey.includes(targetDbEstado) || targetDbEstado.includes(orderEstadoKey))) {
                    // mover al override
                    ordenesAgrupadas[colId].splice(idx, 1);
                    if (!ordenesAgrupadas[targetCol.id]) ordenesAgrupadas[targetCol.id] = [];
                    ordenesAgrupadas[targetCol.id].unshift(order);
                  }
                }
                break;
              }
            }
          });
        }
      } catch (e) {
        console.warn('Error aplicando overrides de sub-etapa', e);
      }

      const previewPrefix = `${workflowType}:`;
      Object.entries(operacionesPreviewParam).forEach(([key, operacion]) => {
        if (!key.startsWith(previewPrefix) || !operacion?.etapaId) return;
        const ordenId = key.slice(previewPrefix.length);
        let ordenPreview = null;

        for (const etapaId of Object.keys(ordenesAgrupadas)) {
          const index = ordenesAgrupadas[etapaId].findIndex((item) => String(item.id) === ordenId);
          if (index >= 0) {
            [ordenPreview] = ordenesAgrupadas[etapaId].splice(index, 1);
            break;
          }
        }

        const pendienteIndex = pendientesAgrupadas.findIndex((item) => String(item.id) === ordenId);
        if (!ordenPreview && pendienteIndex >= 0) {
          [ordenPreview] = pendientesAgrupadas.splice(pendienteIndex, 1);
        }
        if (!ordenPreview) return;

        const etapaDestino = String(operacion.etapaId);
        if (ordenesAgrupadas[etapaDestino]) {
          ordenesAgrupadas[etapaDestino].unshift({ ...ordenPreview, estado: etapaDestino });
        } else {
          pendientesAgrupadas.unshift(ordenPreview);
        }
      });

      setOrdenesPendientes(pendientesAgrupadas);
      setOrdenes(ordenesAgrupadas);

      // ── Sincronizar qaGates desde el backend (fuente de verdad) ─────────
      // Esto evita que el localStorage tenga gates 'aprobado' de órdenes antiguas
      // que contaminen nuevas órdenes con el mismo ID o datos sucios.
      try {
        const gatesRes = await fetch(`${apiUrl}/api/ordenTrabajo/produccion/qa/estados`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (gatesRes.ok) {
          const gatesData = await gatesRes.json();
          const gatesFromBackend = {};
          (gatesData.gates || []).forEach((g) => {
            gatesFromBackend[`${g.orden_trabajo_id}:${g.etapa_id}`] = {
              estado: g.estado,
              updatedAt: g.updated_at,
            };
          });
          localStorage.setItem(QA_STORAGE_KEY, JSON.stringify(gatesFromBackend));
          setQaGates(gatesFromBackend);
        }
      } catch (err) {
        console.warn('No se pudo sincronizar gates QA desde backend:', err);
      }
      // ────────────────────────────────────────────────────────────────────
    } catch (error) {
      console.error('❌ Error al cargar órdenes:', error);
      setAvisoKanban('No se pudieron cargar ordenes de Kanban. Revisa token/permisos o endpoint.');
      // Mantener las columnas vacías en caso de error
      const colsToUse = colsParam || columnas;
      const empty = {};
      colsToUse.forEach(c => { empty[c.id] = []; });
      setOrdenes(empty);
      setOrdenesPendientes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, orden) => {
    setDraggedItem(orden);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, nuevoEstado) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem.estado === nuevoEstado) {
      setDraggedItem(null);
      return;
    }

    // NOTA: Esta funcionalidad está deshabilitada temporalmente
    // Más adelante, cada área reportará el cambio de estado desde su propia interfaz
    alert('⚠️ La actualización de estados se realizará desde las interfaces específicas de cada área (Preprensa, Prensa, Acabados, etc.)');
    setDraggedItem(null);
    
    /* CÓDIGO COMENTADO PARA FUTURA IMPLEMENTACIÓN
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${apiUrl}/api/ordenTrabajo/produccion/${draggedItem.id}/estado`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!response.ok) {
        throw new Error('Error al actualizar el estado');
      }

      // Actualizar el estado local
      const ordenActualizada = { ...draggedItem, estado: nuevoEstado };
      
      setOrdenes(prev => ({
        ...prev,
        [draggedItem.estado]: prev[draggedItem.estado].filter(o => o.id !== draggedItem.id),
        [nuevoEstado]: [...prev[nuevoEstado], ordenActualizada]
      }));

      // Notificación
      window.dispatchEvent(new CustomEvent("nueva-notificacion", {
        detail: {
          titulo: "Estado actualizado",
          mensaje: `Orden #${draggedItem.numero_orden} movida a ${nuevoEstado.replace('_', ' ')}`,
          tipo: "success",
          fecha: new Date().toLocaleString()
        }
      }));
      
      // Recargar las órdenes
      cargarOrdenes();
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al actualizar el estado de la orden');
    } finally {
      setDraggedItem(null);
    }
    */
  };

  const ejecutarBusqueda = () => {
    setBusquedaActiva(busquedaNumero);
  };

  const limpiarBusqueda = () => {
    setBusquedaNumero('');
    setBusquedaActiva('');
  };

  const restablecerPreview = async () => {
    try {
      localStorage.removeItem(OPERACIONES_PREVIEW_KEY);
    } catch (error) {
      console.error('No se pudo limpiar la vista previa de operaciones del Kanban:', error);
      setAvisoKanban('No se pudo limpiar la vista previa guardada en este navegador.');
      return;
    }
    setOperacionesPreview({});
    await cargarOrdenes(columnas, {});
  };

  const handleKeyPressBusqueda = (e) => {
    if (e.key === 'Enter') {
      ejecutarBusqueda();
    }
  };

  const getUrgenciaColor = (fechaEntrega) => {
    if (!fechaEntrega) return 'border-gray-200';
    
    const hoy = new Date();
    const entrega = new Date(fechaEntrega);
    const diasRestantes = Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24));
    
    if (diasRestantes < 0) return 'border-red-400 bg-red-50';
    if (diasRestantes <= 1) return 'border-orange-400 bg-orange-50';
    if (diasRestantes <= 3) return 'border-yellow-400 bg-yellow-50';
    return 'border-gray-200';
  };

  const getUrgenciaTexto = (fechaEntrega) => {
    if (!fechaEntrega) return '';
    
    const hoy = new Date();
    const entrega = new Date(fechaEntrega);
    const diasRestantes = Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24));
    
    if (diasRestantes < 0) return 'VENCIDA';
    if (diasRestantes === 0) return 'HOY';
    if (diasRestantes === 1) return 'MAÑANA';
    return `${diasRestantes} días`;
  };

  const openOrdenModal = async (ordenOrId) => {
    try {
      const id = (ordenOrId && typeof ordenOrId === 'object') ? ordenOrId.id : ordenOrId;
      const token = localStorage.getItem('token');
      const response = await fetch(`${apiUrl}/api/ordenTrabajo/orden/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Error al cargar detalle de la orden');
      const data = await response.json();
      setOrdenDetalleModal(data);
      setShowOrdenModal(true);
    } catch (e) {
      console.error('Error abriendo modal de orden:', e);
    }
  };

  const closeOrdenModal = () => {
    setShowOrdenModal(false);
    setOrdenDetalleModal(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Vista Kanban - Producción</h1>
            <p className="text-gray-600">Seguimiento visual del flujo de producción</p>
                 {/* Filtros */}
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Buscar por número de orden..."
                value={busquedaNumero}
                onChange={(e) => setBusquedaNumero(e.target.value)}
                onKeyPress={handleKeyPressBusqueda}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64"
              />
              <button
                onClick={ejecutarBusqueda}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                title="Buscar orden"
              >
                <FaFilter className="h-4 w-4" />
                Buscar
              </button>
              {busquedaActiva && (
                <button
                  onClick={limpiarBusqueda}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
                  title="Limpiar búsqueda"
                >
                  <FaTimes className="h-4 w-4" />
                  Limpiar
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {/* (Sidebar toggle moved to Sidebar component) */}

              <button
                  onClick={async () => { setWorkflowType('offset'); await refreshWorkflowAndOrders('offset'); }}
                className={`px-3 py-2 rounded-md text-sm ${workflowType==='offset' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
              >
                Offset
              </button>
              <button
                  onClick={async () => { setWorkflowType('digital'); await refreshWorkflowAndOrders('digital'); }}
                className={`px-3 py-2 rounded-md text-sm ${workflowType==='digital' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
              >
                Digital
              </button>
              <button
                onClick={() => cargarOrdenes()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FaSync className="h-4 w-4" />
                Actualizar
              </button>
            </div>
          </div>
          </div>
          
     
          {showOrdenModal && (
            <OrdenDetalleModal
              ordenDetalle={ordenDetalleModal}
              onClose={closeOrdenModal}
              onEdit={(id) => { closeOrdenModal(); navigate(`/ordendeTrabajo/editar/${id}`); }}
              onViewPDF={(id) => { window.open(`${apiUrl}/api/ordenTrabajo/${id}/preview`, '_blank'); }}
              canEdit={false}
            />
          )}

        </div>
      </div>

  

      {/* Kanban Board */}
      <div className="pb-6">
        <div className="mb-3 flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
          <FaExclamationTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
          <p className="flex-1">
            <strong>Vista previa de interfaz:</strong> los cambios de etapa y tiempos se guardan solo en este navegador.
            No actualizan el servidor ni son visibles para otros usuarios.
          </p>
          {Object.keys(operacionesPreview).length > 0 && (
            <button
              onClick={restablecerPreview}
              className="flex-shrink-0 font-semibold underline hover:text-blue-700"
            >
              Restablecer vista previa
            </button>
          )}
        </div>
        {avisoKanban && (
          <div className="mb-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            {avisoKanban}
          </div>
        )}


        {/* Scrollbar superior sincronizado */}
        <div
          ref={scrollTopRef}
          onScroll={handleScrollTop}
          className="overflow-x-auto mb-1"
          style={{ height: '12px' }}
        >
          <div ref={mirrorInnerRef} style={{ height: '1px', width: '3000px' }} />
        </div>

        <div ref={scrollBoardRef} onScroll={handleScrollBoard} className="overflow-x-auto pb-2">
        <div ref={scrollInnerRef} className="flex gap-6" style={{ width: 'max-content' }}>

          {/* Columna fija de Pendientes */}
          <div className="bg-amber-50 rounded-lg p-2 flex-shrink-0" style={{ minWidth: '220px' }}>
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-amber-200">
              <FaClock className="h-5 w-5 text-amber-600" />
              <h3 className="font-semibold text-amber-800">Pendientes</h3>
              <span className="ml-auto px-2 py-1 text-xs font-medium bg-amber-200 text-amber-800 rounded-full">
                {ordenesPendientes.length}
              </span>
            </div>
            <div className="space-y-2">
              {ordenesPendientes.map((orden) => (
                <div
                  key={`pend-${orden.id}`}
                  onClick={() => openOrdenModal(orden)}
                  className={`bg-white rounded shadow-sm border ${getUrgenciaColor(orden.fecha_entrega)} p-2 cursor-pointer hover:shadow-md transition-shadow text-sm`}
                  style={{ lineHeight: '1.05' }}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-gray-900">#{orden.numero_orden}</span>
                    {orden.fecha_entrega && (
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        getUrgenciaTexto(orden.fecha_entrega) === 'VENCIDA' ? 'bg-red-100 text-red-800' :
                        getUrgenciaTexto(orden.fecha_entrega) === 'HOY' ? 'bg-orange-100 text-orange-800' :
                        getUrgenciaTexto(orden.fecha_entrega) === 'MAÑANA' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {getUrgenciaTexto(orden.fecha_entrega)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">{orden.nombre_cliente}</p>
                  <p className="text-xs text-gray-600 line-clamp-2">{orden.concepto}</p>
                  {orden.fecha_entrega && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <FaCalendarAlt className="h-3 w-3" />
                      <span>{new Date(orden.fecha_entrega).toLocaleDateString()}</span>
                    </div>
                  )}
                  {/* Acciones y asignación inicial de proceso */}
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/produccion/seguimiento/${orden.id}`); }}
                        className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                      >
                        Ver trazabilidad
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/ordendeTrabajo/editar/${orden.id}?modo=lectura`); }}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                      >
                        Ver orden de trabajo
                      </button>
                    </div>
                  </div>
                  <div className="mt-1 border-t border-gray-100 pt-1">
                    {(() => {
                      const selectorKey = `pend:${orden.id}`;
                      const selectorAbierto = selectorProcesoAbierto === selectorKey;
                      return (
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!selectorAbierto) {
                                const r = e.currentTarget.getBoundingClientRect();
                                setDropdownCoords({ top: r.bottom + 4, left: r.left, width: r.width });
                              }
                              setSelectorProcesoAbierto(selectorAbierto ? null : selectorKey);
                            }}
                            className="w-full text-[11px] px-2 py-1 rounded bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors flex items-center justify-between gap-1"
                          >
                            <span>Elegir proceso inicial</span>
                            <span>{selectorAbierto ? '▲' : '▼'}</span>
                          </button>
                          {selectorAbierto && (
                            <div
                              className="fixed z-[9999] bg-white border border-gray-200 rounded shadow-lg py-1"
                              style={{ top: dropdownCoords.top, left: dropdownCoords.left, minWidth: dropdownCoords.width }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {(() => {
                                const opciones = columnasVisibles.filter(
                                  (etapa) => !['cancelado', 'liberado', 'entregado'].includes(String(etapa.id).toLowerCase()),
                                );
                                return opciones.map((etapa) => {
                                  return (
                                    <button
                                      key={etapa.id}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        abrirConfirmacionProceso(orden, etapa.id, etapa.titulo || etapa.id);
                                      }}
                                      className="w-full text-left px-3 py-1.5 text-[11px] text-gray-700 hover:bg-amber-50 hover:text-amber-800 transition-colors"
                                    >
                                      {etapa.titulo || etapa.id}
                                    </button>
                                  );
                                });
                              })()}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
              {ordenesPendientes.length === 0 && (
                <div className="text-center py-6 text-gray-400">
                  <p className="text-sm">No hay órdenes pendientes</p>
                </div>
              )}
            </div>
          </div>

        {columnasVisibles.map((columna) => {
          const IconoColumna = columna.icono;
          const ordenesColumna = ordenes[columna.id] || [];
          const gruposEstado = [
            { id: 'en_cola', titulo: 'En cola', estilos: 'border-amber-200 bg-amber-50 text-amber-800' },
            { id: 'en_proceso', titulo: 'En proceso', estilos: 'border-green-200 bg-green-50 text-green-800' },
            { id: 'terminado', titulo: tituloEtapaTerminada(columna), estilos: 'border-gray-200 bg-gray-100 text-gray-700' },
          ];
          const estadoDeOrden = (orden) => {
            const operacion = operacionesPreview[operacionPreviewKey(orden.id)];
            return operacion?.etapaId === columna.id ? operacion.estado : 'en_cola';
          };
          const renderTarjeta = (orden) => {
            const esEntregada = esEstadoTerminalEntrega(orden, columna.id);
            const operacion = operacionesPreview[operacionPreviewKey(orden.id)];
            const estadoOperacion = estadoDeOrden(orden);
            const etapasOperativas = columnas.filter(
              (item) => !['pendiente', 'liberado', 'entregado', 'cancelado'].includes(String(item.id).toLowerCase()),
            );
            const indiceEtapa = etapasOperativas.findIndex((item) => item.id === columna.id);
            const etapasDisponibles = etapasOperativas.filter(
              (item) => etapasOperativas.indexOf(item) > indiceEtapa
                && !(operacion?.etapasCompletadas || []).includes(item.id),
            );
            const tiempoActivo = (operacion?.tiempoAcumuladoMs || 0)
              + (estadoOperacion === 'en_curso' && operacion?.iniciadoEn
                ? Math.max(0, relojPreview - Number(operacion.iniciadoEn))
                : 0);
            const minutos = Math.floor(tiempoActivo / 60000);
            const tiempoFormateado = minutos < 1
              ? 'menos de 1 min'
              : minutos < 60
                ? `${minutos} min`
                : `${Math.floor(minutos / 60)} h ${minutos % 60} min`;
            return (
              <div
                key={orden.id}
                draggable={!esEntregada}
                onDragStart={!esEntregada ? (e) => handleDragStart(e, orden) : undefined}
                onClick={!esEntregada ? () => openOrdenModal(orden) : undefined}
                className={`bg-white rounded shadow-sm border ${getUrgenciaColor(orden.fecha_entrega)} p-2 ${esEntregada ? 'cursor-default' : 'cursor-pointer hover:shadow-md'} transition-shadow text-sm`}
                style={{ lineHeight: '1.05' }}
              >
                <div className="mb-1 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">#{orden.numero_orden}</span>
                    {orden.fecha_entrega && (
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                        getUrgenciaTexto(orden.fecha_entrega) === 'VENCIDA' ? 'bg-red-100 text-red-800' :
                        getUrgenciaTexto(orden.fecha_entrega) === 'HOY' ? 'bg-orange-100 text-orange-800' :
                        getUrgenciaTexto(orden.fecha_entrega) === 'MAÑANA' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {getUrgenciaTexto(orden.fecha_entrega)}
                      </span>
                    )}
                  </div>
                  {!esEntregada && (
                    <button
                      onClick={(e) => { e.stopPropagation(); openOrdenModal(orden); }}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      <FaEye className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mb-1 truncate text-sm font-medium text-gray-900">{orden.nombre_cliente}</p>
                <p className="mb-2 line-clamp-2 text-xs text-gray-600">{orden.concepto}</p>
                <div className="space-y-1 text-xs text-gray-500">
                  {orden.responsable_actual && (
                    <div className="flex items-center gap-1"><FaUser className="h-3 w-3" /><span>{orden.responsable_actual}</span></div>
                  )}
                  {orden.fecha_entrega && (
                    <div className="flex items-center gap-1"><FaCalendarAlt className="h-3 w-3" /><span>{new Date(orden.fecha_entrega).toLocaleDateString()}</span></div>
                  )}
                </div>

                <div className="mt-2 border-t border-gray-100 pt-2">
                  {estadoOperacion === 'pausado' && (
                    <div className="mb-2 rounded border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-900">
                      <strong>En pausa</strong>
                      {operacion?.pausas?.length > 0 && (
                        <p className="mt-1 break-words">{operacion.pausas[operacion.pausas.length - 1].motivo}</p>
                      )}
                    </div>
                  )}
                  {operacion?.historialPausas?.length > 0 && (
                    <details className="mb-2 text-[10px] text-gray-600">
                      <summary className="cursor-pointer">Historial de pausas ({operacion.historialPausas.length})</summary>
                      <ul className="mt-1 space-y-1">
                        {operacion.historialPausas.map((pausa, index) => (
                          <li key={`${pausa.fecha}-${index}`}>
                            <strong>{pausa.etapaTitulo}:</strong> {pausa.motivo}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {operacion?.etapasCompletadas?.length > 0 && (
                    <p className="mb-2 text-[10px] leading-4 text-green-700">
                      Etapas completadas: {operacion.etapasCompletadas
                        .map((id) => columnas.find((item) => item.id === id)?.titulo || id)
                        .join(' · ')}
                    </p>
                  )}
                  <div className="mb-2 grid grid-cols-2 gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/produccion/seguimiento/${orden.id}`); }}
                      className="rounded bg-green-100 px-2 py-1 text-xs text-green-700 hover:bg-green-200"
                    >
                      Ver trazabilidad
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/ordendeTrabajo/editar/${orden.id}?modo=lectura`); }}
                      className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-700 hover:bg-blue-200"
                    >
                      Ver orden de trabajo
                    </button>
                  </div>

                  {!esEntregada && estadoOperacion !== 'finalizado' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-gray-600">
                        <span>{estadoOperacion === 'pausado' ? 'Tiempo activo' : 'Tiempo trabajado'}: {tiempoFormateado}</span>
                      </div>
                      {estadoOperacion === 'en_curso' ? (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); finalizarProcesoPreview(orden, columna.id); }}
                            className="w-full rounded bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                                Finalizar proceso
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); abrirPausaProcesoPreview(orden, columna); }}
                            className="w-full rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            Pausar proceso
                          </button>
                        </>
                      ) : estadoOperacion === 'pausado' ? (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); reanudarProcesoPreview(orden, columna.id); }}
                            className="w-full rounded bg-green-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            Reanudar proceso
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); finalizarProcesoPreview(orden, columna.id); }}
                            className="w-full rounded bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            Finalizar proceso
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={(e) => { e.stopPropagation(); iniciarProcesoPreview(orden, columna.id); }}
                          className="w-full rounded bg-green-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                        >
                          Iniciar proceso
                        </button>
                      )}
                    </div>
                  )}
                  {!esEntregada && estadoOperacion === 'finalizado' && etapasDisponibles.length > 0 && (() => {
                    const selectorKey = `siguiente:${orden.id}:${columna.id}`;
                    const selectorAbierto = selectorProcesoAbierto === selectorKey;
                    return (
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!selectorAbierto) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setDropdownCoords({ top: rect.bottom + 4, left: rect.left, width: rect.width });
                            }
                            setSelectorProcesoAbierto(selectorAbierto ? null : selectorKey);
                          }}
                          className="w-full rounded bg-green-700 px-2 py-1.5 text-xs font-semibold text-white hover:bg-green-800"
                        >
                          Iniciar proceso <span className="ml-1">{selectorAbierto ? '▲' : '▼'}</span>
                        </button>
                        {selectorAbierto && (
                          <div
                            className="fixed z-[9999] rounded border border-gray-200 bg-white py-1 shadow-lg"
                            style={{ top: dropdownCoords.top, left: dropdownCoords.left, minWidth: dropdownCoords.width }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {etapasDisponibles.map((etapa) => (
                              <button
                                key={etapa.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  iniciarSiguienteProcesoPreview(orden, etapa);
                                }}
                                className="w-full px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-green-50 hover:text-green-800"
                              >
                                {etapa.titulo}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          };

          return (
            <div
              key={columna.id}
              className={`bg-${columna.color}-50 rounded-lg p-2 flex-shrink-0`}
              style={{ minWidth: '220px' }}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, columna.id)}
            >
              {/* Header de la columna */}
              <div className={`flex items-center gap-2 mb-3 pb-2 border-b border-${columna.color}-200`}>
                <IconoColumna className={`h-5 w-5 text-${columna.color}-600`} />
                <h3 className={`font-semibold text-${columna.color}-800`}>
                  {columna.titulo}
                </h3>
                <span className={`ml-auto px-2 py-1 text-xs font-medium bg-${columna.color}-200 text-${columna.color}-800 rounded-full`}>
                  {ordenesColumna.length}
                </span>
              </div>

              <div className="space-y-3">
                {gruposEstado.map((grupo) => {
                  const ordenesGrupo = ordenesColumna.filter((orden) => {
                    const estado = estadoDeOrden(orden);
                    return grupo.id === 'en_cola'
                      ? !['en_curso', 'pausado', 'finalizado'].includes(estado)
                      : grupo.id === 'en_proceso'
                        ? ['en_curso', 'pausado'].includes(estado)
                        : estado === 'finalizado';
                  });
                  return (
                    <section key={grupo.id} className={`rounded-md border ${grupo.estilos}`}>
                      <div className="flex items-center justify-between border-b border-inherit px-2 py-1.5">
                        <h4 className="text-[11px] font-bold">{grupo.titulo}</h4>
                        <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold">
                          {ordenesGrupo.length}
                        </span>
                      </div>
                      <div className="space-y-2 p-1.5">
                        {ordenesGrupo.map(renderTarjeta)}
                        {ordenesGrupo.length === 0 && (
                          <p className="py-2 text-center text-[10px] text-gray-400">Sin órdenes</p>
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          );
        })}
        </div>{/* fin scrollInnerRef */}
        </div>{/* fin scrollBoardRef */}
      </div>

      {registroEjecucion && (() => {
        const { orden, etapa } = registroEjecucion;
        const idxEtapa = columnas.findIndex((c) => c.id === etapa.id);
        const etapaAnterior = idxEtapa > 0 ? columnas[idxEtapa - 1] : null;
        const cantRecibida = etapaAnterior
          ? getTimestamp(orden.id, etapaAnterior.id).cantidad_entregada
          : null;
        return (
          <ModalRegistroEjecucion
            orden={orden}
            etapa={etapa}
            fechaInicioEtapa={getTimestamp(orden.id, etapa.id).inicio_fecha}
            horaInicioEtapa={getTimestamp(orden.id, etapa.id).inicio_hora}
            cantidadRecibida={cantRecibida}
            onConfirmar={async (ejecucionGuardada, cantidadEntregada) => {
              saveCantidadEntregada(orden.id, etapa.id, cantidadEntregada);
              const gateCreado = await upsertQaQueue(orden, etapa);
              if (!gateCreado) return;
              saveQaState(orden.id, etapa.id, 'pendiente');
              setRegistroEjecucion(null);
            }}
            onCancelar={() => setRegistroEjecucion(null)}
          />
        );
      })()}

      <ModalConfirmacionProceso
        datos={confirmacionProceso}
        onConfirmar={handleConfirmarProceso}
        onCancelar={() => setConfirmacionProceso(null)}
      />
      <ModalPausaProceso
        datos={pausaProceso}
        motivo={motivoPausa}
        setMotivo={setMotivoPausa}
        onConfirmar={pausarProcesoPreview}
        onCancelar={() => setPausaProceso(null)}
      />
    </div>
  );
};

export default VistaKanban;
