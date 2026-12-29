import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCalculator, FaCog, FaDollarSign, FaEdit, FaTrash, FaCheckCircle } from 'react-icons/fa';
import {
  obtenerTiposProductoDigitales,
  crearTipoProductoDigital,
  actualizarTipoProductoDigital,
  eliminarTipoProductoDigital,
  obtenerMaterialesDigitales,
  crearMaterialDigital,
  actualizarMaterialDigital,
  eliminarMaterialDigital,
  obtenerProcesosDigitales,
  crearProcesoDigital,
  actualizarProcesoDigital,
  eliminarProcesoDigital,
  obtenerCostosOperativosDigitales,
  crearCostoOperativoDigital,
  actualizarCostoOperativoDigital,
  eliminarCostoOperativoDigital,
  obtenerConfiguracionComercialDigital,
  crearMargenComercial,
  actualizarMargenComercial,
  eliminarMargenComercial,
  crearPlazoComercial,
  actualizarPlazoComercial,
  eliminarPlazoComercial,
} from '../api/digitalCostosService';

const MARGEN_MINIMO = 30;

const emptyTipoProducto = { nombre: '', activo: true };
const emptyMaterial = { nombre: '', unidad: 'Metro', tipo_cobro: 'metro', costo_unitario: '', estado: 'Activo', orden: 9999, tipo_producto_ids: [] };
const emptyProceso = { nombre: '', categoria: '', tipo_cobro: 'metro', precio: '', estado: 'Activo', orden: 9999, tipo_producto_ids: [] };
const emptyOperativo = { concepto: '', tipo_cobro: 'metro', costo_fijo: '', estado: 'Activo', orden: 9999, tipo_producto_ids: [] };
const emptyMargen = { nombre: '', porcentaje: '', activo: true, orden: 1 };
const emptyPlazo = { nombre: '', dias: '', recargo_porcentaje: '', activo: true, orden: 1 };

const offsetTabsConfig = {
  'tipos-producto': {
    formTitle: 'Nuevo tipo de producto',
    listTitle: 'Tipos de producto Offset',
    fields: [
      { type: 'text', label: 'Nombre', placeholder: 'Ej: Caja plegadiza' },
      { type: 'checkbox', label: 'Activo', checked: true },
    ],
    columns: ['Nombre', 'Estado', 'Acciones'],
  },
  materiales: {
    formTitle: 'Nuevo material / papel',
    listTitle: 'Materiales y papeles registrados',
    fields: [
      { type: 'text', label: 'Nombre del material o papel', placeholder: 'Ej: Couche 300 g' },
      { type: 'text', label: 'Unidad', placeholder: 'Ej: Pliego' },
      {
        type: 'select',
        label: 'Tipo de cobro',
        options: [
          ['pliego', 'Por pliego'],
          ['fijo', 'Costo fijo'],
          ['millar', 'Por millar'],
        ],
      },
      { type: 'product-types' },
      { type: 'number', label: 'Costo por unidad ($)', placeholder: '0.00' },
      { type: 'number', label: 'Orden de aparición', placeholder: '1' },
      { type: 'select', label: 'Estado', options: [['Activo', 'Activo'], ['Inactivo', 'Inactivo']] },
    ],
    columns: ['Nombre', 'Unidad', 'Tipo cobro', 'Costo', 'Orden', 'Estado', 'Acciones'],
  },
  procesos: {
    formTitle: 'Nuevo proceso o acabado',
    listTitle: 'Procesos y acabados Offset',
    fields: [
      { type: 'text', label: 'Nombre del proceso o acabado', placeholder: 'Ej: Plastificado' },
      {
        type: 'select',
        label: 'Campo en la cotización',
        options: [
          ['impresion', 'Impresión'],
          ['terminado', 'Acabado'],
          ['otro', 'Otros'],
        ],
      },
      {
        type: 'select',
        label: 'Tipo de cobro',
        options: [
          ['pliego', 'Por pliego'],
          ['fijo', 'Costo fijo'],
          ['millar', 'Por millar'],
        ],
      },
      { type: 'product-types' },
      { type: 'number', label: 'Precio ($)', placeholder: '0.00' },
      { type: 'number', label: 'Orden de aparición', placeholder: '1' },
      { type: 'select', label: 'Estado', options: [['Activo', 'Activo'], ['Inactivo', 'Inactivo']] },
    ],
    columns: ['Nombre', 'Campo en cotización', 'Tipo', 'Precio', 'Orden', 'Estado', 'Acciones'],
  },
  operativos: {
    formTitle: 'Nuevo costo operativo',
    listTitle: 'Costos operativos y fijos',
    fields: [
      { type: 'text', label: 'Nombre del concepto', placeholder: 'Ej: Preparación de prensa' },
      {
        type: 'select',
        label: 'Tipo de cobro',
        options: [
          ['pliego', 'Por pliego'],
          ['fijo', 'Costo fijo'],
          ['millar', 'Por millar'],
        ],
      },
      { type: 'product-types' },
      { type: 'number', label: 'Costo ($)', placeholder: '0.00' },
      { type: 'number', label: 'Orden de aparición', placeholder: '1' },
      { type: 'select', label: 'Estado', options: [['Activo', 'Activo'], ['Inactivo', 'Inactivo']] },
    ],
    columns: ['Concepto', 'Tipo cobro', 'Costo', 'Orden', 'Estado', 'Acciones'],
  },
};


const ParametrosCostos = () => {
  const navigate = useNavigate();
  const [modalAbierto, setModalAbierto] = useState(true);
  const [tipoSeleccionado, setTipoSeleccionado] = useState(null);
  const [activeTab, setActiveTab] = useState('materiales');

  const [tiposProducto, setTiposProducto] = useState([]);
  const [tipoProductoForm, setTipoProductoForm] = useState(emptyTipoProducto);
  const [tipoProductoEditId, setTipoProductoEditId] = useState(null);
  const [tipoProductoFeedback, setTipoProductoFeedback] = useState({ type: '', message: '' });
  const [isSubmittingTipoProducto, setIsSubmittingTipoProducto] = useState(false);

  const [materiales, setMateriales] = useState([]);
  const [materialForm, setMaterialForm] = useState(emptyMaterial);
  const [materialEditId, setMaterialEditId] = useState(null);

  const [procesos, setProcesos] = useState([]);
  const [procesoForm, setProcesoForm] = useState(emptyProceso);
  const [procesoEditId, setProcesoEditId] = useState(null);

  const [operativos, setOperativos] = useState([]);
  const [operativoForm, setOperativoForm] = useState(emptyOperativo);
  const [operativoEditId, setOperativoEditId] = useState(null);

  const [margenes, setMargenes] = useState([]);
  const [plazos, setPlazos] = useState([]);
  const [margenForm, setMargenForm] = useState(emptyMargen);
  const [plazoForm, setPlazoForm] = useState(emptyPlazo);
  const [margenEditId, setMargenEditId] = useState(null);
  const [plazoEditId, setPlazoEditId] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    onConfirm: null,
  });

  useEffect(() => {
    const cargarDigital = async () => {
      try {
        const [tiposProductoData, materialesData, procesosData, operativosData, configData] = await Promise.all([
          obtenerTiposProductoDigitales(),
          obtenerMaterialesDigitales(),
          obtenerProcesosDigitales(),
          obtenerCostosOperativosDigitales(),
          obtenerConfiguracionComercialDigital(),
        ]);

        setTiposProducto(tiposProductoData || []);
        setMateriales(materialesData);
        setProcesos(procesosData);
        setOperativos(operativosData);
        setMargenes(configData?.margenes || []);
        setPlazos(configData?.plazos || []);
      } catch (error) {
        console.error("Error cargando parámetros digitales:");
      }
    };

    if (tipoSeleccionado === 'digital' || tipoSeleccionado === 'comercial') {
      cargarDigital();
    }
  }, [tipoSeleccionado]);

  const handleSelectTipo = (tipo) => {
    setTipoSeleccionado(tipo);
    setModalAbierto(false);
  };

  const handleCancel = () => {
    setModalAbierto(false);
    navigate('/administracion');
  };

  const abrirConfirmacion = ({ title, message, onConfirm, confirmText = 'Confirmar', cancelText = 'Cancelar' }) => {
    setConfirmModal({ isOpen: true, title, message, confirmText, cancelText, onConfirm });
  };

  const cerrarConfirmacion = () => {
    setConfirmModal({ isOpen: false, title: '', message: '', confirmText: 'Confirmar', cancelText: 'Cancelar', onConfirm: null });
  };

  const handleTipoProductoSubmit = async (e) => {
    e.preventDefault();

    const nombre = tipoProductoForm.nombre.trim();
    if (!nombre) {
      setTipoProductoFeedback({ type: 'error', message: 'Debes ingresar un nombre para el tipo de producto.' });
      return;
    }

    if (isSubmittingTipoProducto) {
      return;
    }

    abrirConfirmacion({
      title: tipoProductoEditId ? 'Actualizar tipo de producto' : 'Agregar tipo de producto',
      message: tipoProductoEditId
        ? `¿Deseas guardar los cambios del tipo de producto "${nombre}"?`
        : `¿Deseas agregar el tipo de producto "${nombre}"?`,
      confirmText: tipoProductoEditId ? 'Guardar cambios' : 'Agregar',
      onConfirm: async () => {
        setIsSubmittingTipoProducto(true);
        setTipoProductoFeedback({ type: '', message: '' });

        try {
          if (tipoProductoEditId) {
            const updated = await actualizarTipoProductoDigital(Number(tipoProductoEditId), {
              nombre,
              activo: tipoProductoForm.activo,
            });
            setTiposProducto((prev) => prev.map((item) => item.id === tipoProductoEditId ? updated : item));
            setTipoProductoEditId(null);
            setTipoProductoFeedback({ type: 'success', message: 'Tipo de producto actualizado correctamente.' });
          } else {
            const created = await crearTipoProductoDigital({
              nombre,
              activo: tipoProductoForm.activo,
            });
            setTiposProducto((prev) => [...prev, created]);
            setTipoProductoFeedback({ type: 'success', message: 'Tipo de producto agregado correctamente.' });
          }
          setTipoProductoForm(emptyTipoProducto);
        } catch (error) {
          console.error("Error guardando tipo de producto:");
          const errorMessage = error?.response?.data?.error || error?.response?.data?.message || 'No se pudo guardar el tipo de producto. Revisa permisos o conexión con la base de datos.';
          setTipoProductoFeedback({ type: 'error', message: errorMessage });
        } finally {
          setIsSubmittingTipoProducto(false);
        }
      },
    });
  };

  const toggleSeleccionProducto = (listaActual, productoId) => {
    const ids = new Set(listaActual || []);
    if (ids.has(productoId)) {
      ids.delete(productoId);
    } else {
      ids.add(productoId);
    }
    return [...ids];
  };

  const reorderItems = (items, draggedId, targetId) => {
    if (!draggedId || !targetId || String(draggedId) === String(targetId)) {
      return items;
    }

    const next = [...items];
    const fromIndex = next.findIndex((item) => String(item.id) === String(draggedId));
    const toIndex = next.findIndex((item) => String(item.id) === String(targetId));

    if (fromIndex === -1 || toIndex === -1) {
      return items;
    }

    const [movedItem] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, movedItem);

    return next.map((item, index) => ({
      ...item,
      orden: index + 1,
    }));
  };

  const handleReorderMateriales = async (draggedId, targetId) => {
    const reordered = reorderItems(materiales, draggedId, targetId);
    if (reordered === materiales || reordered.length === 0) return;

    try {
      setMateriales(reordered);
      await Promise.all(
        reordered.map((item) =>
          actualizarMaterialDigital(item.id, {
            nombre: item.nombre,
            unidad: item.unidad,
            tipo_cobro: item.tipo_cobro || 'metro',
            tipo_producto_ids: item.tipo_producto_ids || [],
            costo_unitario: Number(item.costo_unitario || 0),
            estado: item.estado,
            orden: Number(item.orden ?? 9999),
          })
        )
      );
    } catch (error) {
      console.error("Error reordenando materiales:");
      const refreshed = await obtenerMaterialesDigitales();
      setMateriales(refreshed || []);
    }
  };

  const handleReorderProcesos = async (draggedId, targetId) => {
    const reordered = reorderItems(procesos, draggedId, targetId);
    if (reordered === procesos || reordered.length === 0) return;

    try {
      setProcesos(reordered);
      await Promise.all(
        reordered.map((item) =>
          actualizarProcesoDigital(item.id, {
            nombre: item.nombre,
            categoria: item.categoria,
            tipo_cobro: item.tipo_cobro,
            tipo_producto_ids: item.tipo_producto_ids || [],
            precio: Number(item.precio || 0),
            estado: item.estado,
            orden: Number(item.orden ?? 9999),
          })
        )
      );
    } catch (error) {
      console.error("Error reordenando procesos:");
      const refreshed = await obtenerProcesosDigitales();
      setProcesos(refreshed || []);
    }
  };

  const handleReorderOperativos = async (draggedId, targetId) => {
    const reordered = reorderItems(operativos, draggedId, targetId);
    if (reordered === operativos || reordered.length === 0) return;

    try {
      setOperativos(reordered);
      await Promise.all(
        reordered.map((item) =>
          actualizarCostoOperativoDigital(item.id, {
            concepto: item.concepto,
            tipo_cobro: item.tipo_cobro || 'metro',
            tipo_producto_ids: item.tipo_producto_ids || [],
            costo_fijo: Number(item.costo_fijo || 0),
            estado: item.estado,
            orden: Number(item.orden ?? 9999),
          })
        )
      );
    } catch (error) {
      console.error("Error reordenando costos operativos:");
      const refreshed = await obtenerCostosOperativosDigitales();
      setOperativos(refreshed || []);
    }
  };

  const handleMaterialSubmit = async (e) => {
    e.preventDefault();
    if (!materialForm.nombre.trim()) return;

    abrirConfirmacion({
      title: materialEditId ? 'Actualizar material' : 'Agregar material',
      message: materialEditId
        ? `¿Deseas guardar los cambios del material "${materialForm.nombre.trim()}"?`
        : `¿Deseas agregar el material "${materialForm.nombre.trim()}"?`,
      confirmText: materialEditId ? 'Guardar cambios' : 'Agregar',
      onConfirm: async () => {
        try {
          if (materialEditId) {
            const updated = await actualizarMaterialDigital(Number(materialEditId), {
              nombre: materialForm.nombre,
              unidad: materialForm.unidad,
              tipo_cobro: materialForm.tipo_cobro,
              tipo_producto_ids: materialForm.tipo_producto_ids,
              costo_unitario: Number(materialForm.costo_unitario),
              estado: materialForm.estado,
              orden: Number(materialForm.orden ?? 9999),
            });
            setMateriales((prev) => prev.map((item) => item.id === materialEditId ? updated : item));
            setMaterialEditId(null);
          } else {
            const created = await crearMaterialDigital({
              nombre: materialForm.nombre,
              unidad: materialForm.unidad,
              tipo_cobro: materialForm.tipo_cobro,
              tipo_producto_ids: materialForm.tipo_producto_ids,
              costo_unitario: Number(materialForm.costo_unitario),
              estado: materialForm.estado,
              orden: Number(materialForm.orden ?? 9999),
            });
            setMateriales((prev) => [...prev, created]);
          }
          setMaterialForm(emptyMaterial);
        } catch (error) {
          console.error("Error guardando material:");
        }
      },
    });
  };

  const handleProcesoSubmit = async (e) => {
    e.preventDefault();
    if (!procesoForm.nombre.trim() || !procesoForm.categoria) return;

    abrirConfirmacion({
      title: procesoEditId ? 'Actualizar proceso' : 'Agregar proceso',
      message: procesoEditId
        ? `¿Deseas guardar los cambios del proceso "${procesoForm.nombre.trim()}"?`
        : `¿Deseas agregar el proceso "${procesoForm.nombre.trim()}"?`,
      confirmText: procesoEditId ? 'Guardar cambios' : 'Agregar',
      onConfirm: async () => {
        try {
          if (procesoEditId) {
            const updated = await actualizarProcesoDigital(Number(procesoEditId), {
              nombre: procesoForm.nombre,
              categoria: procesoForm.categoria,
              tipo_cobro: procesoForm.tipo_cobro,
              tipo_producto_ids: procesoForm.tipo_producto_ids,
              precio: Number(procesoForm.precio),
              estado: procesoForm.estado,
              orden: Number(procesoForm.orden ?? 9999),
            });
            setProcesos((prev) => prev.map((item) => item.id === procesoEditId ? updated : item));
            setProcesoEditId(null);
          } else {
            const created = await crearProcesoDigital({
              nombre: procesoForm.nombre,
              categoria: procesoForm.categoria,
              tipo_cobro: procesoForm.tipo_cobro,
              tipo_producto_ids: procesoForm.tipo_producto_ids,
              precio: Number(procesoForm.precio),
              estado: procesoForm.estado,
              orden: Number(procesoForm.orden ?? 9999),
            });
            setProcesos((prev) => [...prev, created]);
          }
          setProcesoForm(emptyProceso);
        } catch (error) {
          console.error("Error guardando proceso:");
        }
      },
    });
  };

  const handleOperativoSubmit = async (e) => {
    e.preventDefault();
    if (!operativoForm.concepto.trim()) return;

    abrirConfirmacion({
      title: operativoEditId ? 'Actualizar costo operativo' : 'Agregar costo operativo',
      message: operativoEditId
        ? `¿Deseas guardar los cambios del concepto "${operativoForm.concepto.trim()}"?`
        : `¿Deseas agregar el concepto "${operativoForm.concepto.trim()}"?`,
      confirmText: operativoEditId ? 'Guardar cambios' : 'Agregar',
      onConfirm: async () => {
        try {
          if (operativoEditId) {
            const updated = await actualizarCostoOperativoDigital(Number(operativoEditId), {
              concepto: operativoForm.concepto,
              tipo_cobro: operativoForm.tipo_cobro,
              tipo_producto_ids: operativoForm.tipo_producto_ids,
              costo_fijo: Number(operativoForm.costo_fijo),
              estado: operativoForm.estado,
              orden: Number(operativoForm.orden ?? 9999),
            });
            setOperativos((prev) => prev.map((item) => item.id === operativoEditId ? updated : item));
            setOperativoEditId(null);
          } else {
            const created = await crearCostoOperativoDigital({
              concepto: operativoForm.concepto,
              tipo_cobro: operativoForm.tipo_cobro,
              tipo_producto_ids: operativoForm.tipo_producto_ids,
              costo_fijo: Number(operativoForm.costo_fijo),
              estado: operativoForm.estado,
              orden: Number(operativoForm.orden ?? 9999),
            });
            setOperativos((prev) => [...prev, created]);
          }
          setOperativoForm(emptyOperativo);
        } catch (error) {
          console.error("Error guardando costo operativo:");
        }
      },
    });
  };

  const handleMargenSubmit = async (e) => {
    e.preventDefault();
    if (!margenForm.nombre.trim()) return;

    const porcentaje = Number(margenForm.porcentaje ?? 0);
    if (porcentaje < MARGEN_MINIMO) {
      return;
    }

    try {
      const config = await obtenerConfiguracionComercialDigital();
      const configId = config?.configuracion?.id;
      if (!configId) return;

      if (margenEditId) {
        const updated = await actualizarMargenComercial(Number(margenEditId), {
          nombre: margenForm.nombre,
          porcentaje,
          activo: margenForm.activo,
          orden: Number(margenForm.orden),
        });
        setMargenes((prev) => prev.map((item) => item.id === margenEditId ? updated : item));
        setMargenEditId(null);
      } else {
        const created = await crearMargenComercial({
          configuracion_comercial_id: configId,
          nombre: margenForm.nombre,
          porcentaje,
          activo: margenForm.activo,
          orden: Number(margenForm.orden),
        });
        setMargenes((prev) => [...prev, created]);
      }
      setMargenForm(emptyMargen);
    } catch (error) {
      console.error("Error guardando margen:");
    }
  };

  const handlePlazoSubmit = async (e) => {
    e.preventDefault();
    if (!plazoForm.nombre.trim()) return;

    try {
      const config = await obtenerConfiguracionComercialDigital();
      const configId = config?.configuracion?.id;
      if (!configId) return;

      if (plazoEditId) {
        const updated = await actualizarPlazoComercial(Number(plazoEditId), {
          nombre: plazoForm.nombre,
          dias: Number(plazoForm.dias),
          recargo_porcentaje: Number(plazoForm.recargo_porcentaje),
          activo: plazoForm.activo,
          orden: Number(plazoForm.orden),
        });
        setPlazos((prev) => prev.map((item) => item.id === plazoEditId ? updated : item));
        setPlazoEditId(null);
      } else {
        const created = await crearPlazoComercial({
          configuracion_comercial_id: configId,
          nombre: plazoForm.nombre,
          dias: Number(plazoForm.dias),
          recargo_porcentaje: Number(plazoForm.recargo_porcentaje),
          activo: plazoForm.activo,
          orden: Number(plazoForm.orden),
        });
        setPlazos((prev) => [...prev, created]);
      }
      setPlazoForm(emptyPlazo);
    } catch (error) {
      console.error("Error guardando plazo:");
    }
  };

  const renderTipoProductoTab = () => (
    <div className="grid xl:grid-cols-[380px_1fr] gap-6">
      <form onSubmit={handleTipoProductoSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          {tipoProductoEditId ? 'Editar tipo de producto' : 'Nuevo tipo de producto'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              value={tipoProductoForm.nombre}
              onChange={(e) => setTipoProductoForm({ ...tipoProductoForm, nombre: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Etiqueta"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={tipoProductoForm.activo}
              onChange={(e) => setTipoProductoForm({ ...tipoProductoForm, activo: e.target.checked })}
              className="h-4 w-4 text-emerald-600 border-slate-300 rounded"
            />
            <label className="text-sm text-gray-700">Activo</label>
          </div>

          {tipoProductoFeedback.message && (
            <div className={`rounded-lg px-3 py-2 text-sm border ${tipoProductoFeedback.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
              {tipoProductoFeedback.message}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmittingTipoProducto}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg"
            >
              {isSubmittingTipoProducto ? 'Guardando...' : (tipoProductoEditId ? 'Guardar cambios' : 'Agregar tipo')}
            </button>
            {tipoProductoEditId && (
              <button
                type="button"
                onClick={() => {
                  setTipoProductoEditId(null);
                  setTipoProductoForm(emptyTipoProducto);
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-lg"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Tipos de producto digitales</h3>
          <span className="text-sm text-slate-600">{tiposProducto.length} registros</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Nombre</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Estado</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tiposProducto.map((item) => (
                <tr key={item.id} className="border-t border-slate-200">
                  <td className="px-4 py-3 text-gray-800">{item.nombre}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${item.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTipoProductoEditId(item.id);
                          setTipoProductoForm({ nombre: item.nombre, activo: item.activo });
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          abrirConfirmacion({
                            title: 'Eliminar tipo de producto',
                            message: `¿Deseas eliminar el tipo de producto "${item.nombre}"?`,
                            confirmText: 'Eliminar',
                            onConfirm: async () => {
                              await eliminarTipoProductoDigital(item.id);
                              setTiposProducto((prev) => prev.filter((i) => i.id !== item.id));
                            },
                          });
                        }}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderMaterialesTab = () => (
    <div className="grid xl:grid-cols-[380px_1fr] gap-6">
      <form onSubmit={handleMaterialSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          {materialEditId ? 'Editar material' : 'Nuevo material / sustrato'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del material</label>
            <input
              type="text"
              value={materialForm.nombre}
              onChange={(e) => setMaterialForm({ ...materialForm, nombre: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Polipropileno Metalizado P1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidad</label>
              <input
                type="text"
                value={materialForm.unidad}
                onChange={(e) => setMaterialForm({ ...materialForm, unidad: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de cobro</label>
              <select
                value={materialForm.tipo_cobro}
                onChange={(e) => setMaterialForm({ ...materialForm, tipo_cobro: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="metro">Por Metro</option>
                <option value="fijo">Costo Fijo</option>
                <option value="millar">Por Millar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aplica a productos</label>
            <div className="grid grid-cols-2 gap-2">
              {tiposProducto.length === 0 ? (
                <p className="text-sm text-gray-500 col-span-2">No hay tipos de producto creados todavía.</p>
              ) : (
                tiposProducto.map((tipo) => (
                  <label key={tipo.id} className="flex items-center gap-2 text-sm text-gray-700 bg-white border border-slate-200 rounded-lg px-2 py-2">
                    <input
                      type="checkbox"
                      checked={(materialForm.tipo_producto_ids || []).includes(tipo.id)}
                      onChange={() => setMaterialForm({
                        ...materialForm,
                        tipo_producto_ids: toggleSeleccionProducto(materialForm.tipo_producto_ids, tipo.id),
                      })}
                    />
                    <span>{tipo.nombre}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo por unidad ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={materialForm.costo_unitario}
              onChange={(e) => setMaterialForm({ ...materialForm, costo_unitario: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="0.40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orden de aparición</label>
            <input
              type="number"
              min="1"
              value={materialForm.orden}
              onChange={(e) => setMaterialForm({ ...materialForm, orden: e.target.value === '' ? 9999 : Number(e.target.value) })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={materialForm.estado}
              onChange={(e) => setMaterialForm({ ...materialForm, estado: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg">
              {materialEditId ? 'Guardar cambios' : 'Agregar material'}
            </button>
            {materialEditId && (
              <button
                type="button"
                onClick={() => {
                  setMaterialEditId(null);
                  setMaterialForm(emptyMaterial);
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-lg"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Materiales registrados</h3>
          <span className="text-sm text-slate-600">{materiales.length} items</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Nombre</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Unidad</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Tipo cobro</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Costo</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Orden</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Estado</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {materiales.map((item) => (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(item.id));
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const draggedId = e.dataTransfer.getData('text/plain');
                    handleReorderMateriales(draggedId, item.id);
                  }}
                  className="border-t border-slate-200 cursor-move hover:bg-emerald-50"
                >
                  <td className="px-4 py-3 text-gray-800">{item.nombre}</td>
                  <td className="px-4 py-3 text-gray-700">{item.unidad}</td>
                  <td className="px-4 py-3 text-gray-700">{item.tipo_cobro || 'metro'}</td>
                  <td className="px-4 py-3 text-gray-700">${Number(item.costo_unitario || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-700">{Number(item.orden ?? 9999)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${item.estado === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMaterialEditId(item.id);
                          setMaterialForm({
                            nombre: item.nombre,
                            unidad: item.unidad,
                            tipo_cobro: item.tipo_cobro || 'metro',
                            costo_unitario: item.costo_unitario,
                            estado: item.estado,
                            orden: Number(item.orden ?? 9999),
                            tipo_producto_ids: item.tipo_producto_ids || [],
                          });
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          abrirConfirmacion({
                            title: 'Eliminar material',
                            message: `¿Deseas eliminar el material "${item.nombre}"?`,
                            confirmText: 'Eliminar',
                            onConfirm: async () => {
                              await eliminarMaterialDigital(item.id);
                              setMateriales((prev) => prev.filter((i) => i.id !== item.id));
                            },
                          });
                        }}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderProcesosTab = () => (
    <div className="grid xl:grid-cols-[380px_1fr] gap-6">
      <form onSubmit={handleProcesoSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          {procesoEditId ? 'Editar proceso / insumo' : 'Nuevo proceso o insumo'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del proceso o insumo</label>
            <input
              type="text"
              value={procesoForm.nombre}
              onChange={(e) => setProcesoForm({ ...procesoForm, nombre: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Barniz Brillante"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Campo del detalle de cotización</label>
            <select
              value={procesoForm.categoria}
              onChange={(e) => setProcesoForm({ ...procesoForm, categoria: e.target.value })}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Selecciona el campo</option>
              <option value="impresion">Impresión</option>
              <option value="terminado">Terminado</option>
              <option value="otro">Otros (no mostrar en detalle)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de cobro</label>
            <select
              value={procesoForm.tipo_cobro}
              onChange={(e) => setProcesoForm({ ...procesoForm, tipo_cobro: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="metro">Por Metro</option>
              <option value="fijo">Costo Fijo</option>
              <option value="millar">Por Millar</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aplica a productos</label>
            <div className="grid grid-cols-2 gap-2">
              {tiposProducto.length === 0 ? (
                <p className="text-sm text-gray-500 col-span-2">No hay tipos de producto creados todavía.</p>
              ) : (
                tiposProducto.map((tipo) => (
                  <label key={tipo.id} className="flex items-center gap-2 text-sm text-gray-700 bg-white border border-slate-200 rounded-lg px-2 py-2">
                    <input
                      type="checkbox"
                      checked={(procesoForm.tipo_producto_ids || []).includes(tipo.id)}
                      onChange={() => setProcesoForm({
                        ...procesoForm,
                        tipo_producto_ids: toggleSeleccionProducto(procesoForm.tipo_producto_ids, tipo.id),
                      })}
                    />
                    <span>{tipo.nombre}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={procesoForm.precio}
              onChange={(e) => setProcesoForm({ ...procesoForm, precio: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="0.25"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orden de aparición</label>
            <input
              type="number"
              min="1"
              value={procesoForm.orden}
              onChange={(e) => setProcesoForm({ ...procesoForm, orden: e.target.value === '' ? 9999 : Number(e.target.value) })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={procesoForm.estado}
              onChange={(e) => setProcesoForm({ ...procesoForm, estado: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg">
              {procesoEditId ? 'Guardar cambios' : 'Agregar proceso'}
            </button>
            {procesoEditId && (
              <button
                type="button"
                onClick={() => {
                  setProcesoEditId(null);
                  setProcesoForm(emptyProceso);
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-lg"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Procesos y acabados</h3>
          <span className="text-sm text-slate-600">{procesos.length} registros</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Nombre</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Campo en cotización</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Tipo</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Precio</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Orden</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Estado</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {procesos.map((item) => (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(item.id));
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const draggedId = e.dataTransfer.getData('text/plain');
                    handleReorderProcesos(draggedId, item.id);
                  }}
                  className="border-t border-slate-200 cursor-move hover:bg-emerald-50"
                >
                  <td className="px-4 py-3 text-gray-800">{item.nombre}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {item.categoria === 'impresion'
                      ? 'Impresión'
                      : item.categoria === 'terminado'
                        ? 'Terminado'
                        : item.categoria === 'otro'
                          ? 'Otros'
                          : 'Sin clasificar'}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{item.tipo_cobro}</td>
                  <td className="px-4 py-3 text-gray-700">${Number(item.precio).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-700">{Number(item.orden ?? 9999)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${item.estado === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setProcesoEditId(item.id);
                          setProcesoForm({
                            nombre: item.nombre,
                            categoria: item.categoria || '',
                            tipo_cobro: item.tipo_cobro,
                            tipo_producto_ids: item.tipo_producto_ids || [],
                            precio: item.precio,
                            estado: item.estado,
                            orden: Number(item.orden ?? 9999),
                          });
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          abrirConfirmacion({
                            title: 'Eliminar proceso',
                            message: `¿Deseas eliminar el proceso "${item.nombre}"?`,
                            confirmText: 'Eliminar',
                            onConfirm: async () => {
                              await eliminarProcesoDigital(item.id);
                              setProcesos((prev) => prev.filter((i) => i.id !== item.id));
                            },
                          });
                        }}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderOperativosTab = () => (
    <div className="grid xl:grid-cols-[380px_1fr] gap-6">
      <form onSubmit={handleOperativoSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          {operativoEditId ? 'Editar costo operativo' : 'Nuevo costo operativo'}
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del concepto</label>
            <input
              type="text"
              value={operativoForm.concepto}
              onChange={(e) => setOperativoForm({ ...operativoForm, concepto: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Arranque - Costo Fijo"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de cobro</label>
            <select
              value={operativoForm.tipo_cobro}
              onChange={(e) => setOperativoForm({ ...operativoForm, tipo_cobro: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="metro">Por Metro</option>
              <option value="fijo">Costo Fijo</option>
              <option value="millar">Por Millar</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aplica a productos</label>
            <div className="grid grid-cols-2 gap-2">
              {tiposProducto.length === 0 ? (
                <p className="text-sm text-gray-500 col-span-2">No hay tipos de producto creados todavía.</p>
              ) : (
                tiposProducto.map((tipo) => (
                  <label key={tipo.id} className="flex items-center gap-2 text-sm text-gray-700 bg-white border border-slate-200 rounded-lg px-2 py-2">
                    <input
                      type="checkbox"
                      checked={(operativoForm.tipo_producto_ids || []).includes(tipo.id)}
                      onChange={() => setOperativoForm({
                        ...operativoForm,
                        tipo_producto_ids: toggleSeleccionProducto(operativoForm.tipo_producto_ids, tipo.id),
                      })}
                    />
                    <span>{tipo.nombre}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo fijo ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={operativoForm.costo_fijo}
              onChange={(e) => setOperativoForm({ ...operativoForm, costo_fijo: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="20.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orden de aparición</label>
            <input
              type="number"
              min="1"
              value={operativoForm.orden}
              onChange={(e) => setOperativoForm({ ...operativoForm, orden: e.target.value === '' ? 9999 : Number(e.target.value) })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={operativoForm.estado}
              onChange={(e) => setOperativoForm({ ...operativoForm, estado: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg">
              {operativoEditId ? 'Guardar cambios' : 'Agregar concepto'}
            </button>
            {operativoEditId && (
              <button
                type="button"
                onClick={() => {
                  setOperativoEditId(null);
                  setOperativoForm(emptyOperativo);
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-lg"
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Costos operativos y fijos</h3>
          <span className="text-sm text-slate-600">{operativos.length} conceptos</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-700">Concepto</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Tipo cobro</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Costo fijo</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Orden</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Estado</th>
                <th className="px-4 py-3 font-semibold text-slate-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {operativos.map((item) => (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(item.id));
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const draggedId = e.dataTransfer.getData('text/plain');
                    handleReorderOperativos(draggedId, item.id);
                  }}
                  className="border-t border-slate-200 cursor-move hover:bg-emerald-50"
                >
                  <td className="px-4 py-3 text-gray-800">{item.concepto}</td>
                  <td className="px-4 py-3 text-gray-700">{item.tipo_cobro || 'metro'}</td>
                  <td className="px-4 py-3 text-gray-700">${Number(item.costo_fijo || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-700">{Number(item.orden ?? 9999)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${item.estado === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {item.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOperativoEditId(item.id);
                          setOperativoForm({
                            concepto: item.concepto,
                            tipo_cobro: item.tipo_cobro || 'metro',
                            tipo_producto_ids: item.tipo_producto_ids || [],
                            costo_fijo: item.costo_fijo,
                            estado: item.estado,
                            orden: Number(item.orden ?? 9999),
                          });
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          abrirConfirmacion({
                            title: 'Eliminar costo operativo',
                            message: `¿Deseas eliminar el concepto "${item.concepto}"?`,
                            confirmText: 'Eliminar',
                            onConfirm: async () => {
                              await eliminarCostoOperativoDigital(item.id);
                              setOperativos((prev) => prev.filter((i) => i.id !== item.id));
                            },
                          });
                        }}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderOffsetTab = () => {
    const section = offsetTabsConfig[activeTab];
    if (!section) return null;

    return (
      <div>
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-800">
          <FaCheckCircle className="mt-0.5 shrink-0" />
          <p className="text-sm">
            Esta es la interfaz de Offset. Los campos y acciones se habilitarán cuando se conecten el backend y la base de datos.
          </p>
        </div>

        <div className="grid xl:grid-cols-[380px_1fr] gap-6">
          <form onSubmit={(event) => event.preventDefault()} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{section.formTitle}</h3>
            <fieldset disabled className="min-w-0 space-y-4 border-0 p-0">
              {section.fields.map((field) => (
                <div key={field.label || field.type}>
                  {field.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox" defaultChecked={field.checked} />
                      {field.label}
                    </label>
                  ) : field.type === 'product-types' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Aplica a productos</label>
                      <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-gray-500">
                        Los tipos de producto se podrán seleccionar cuando se configure este catálogo.
                      </p>
                    </div>
                  ) : (
                    <>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                      {field.type === 'select' ? (
                        <select className="w-full border border-slate-300 rounded-lg px-3 py-2">
                          <option value="">Selecciona una opción</option>
                          {field.options.map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          min={field.type === 'number' ? '0' : undefined}
                          step={field.type === 'number' ? '0.01' : undefined}
                          placeholder={field.placeholder}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        />
                      )}
                    </>
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled
                className="w-full bg-sky-600 text-white font-semibold py-2.5 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Guardar
              </button>
            </fieldset>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-gray-800">{section.listTitle}</h3>
              <span className="text-sm text-slate-600">0 registros</span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left">
                  <tr>
                    {section.columns.map((column) => (
                      <th key={column} className="px-4 py-3 font-semibold text-slate-700">{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td colSpan={section.columns.length} className="px-4 py-8 text-center text-gray-500">
                      Los registros de Offset aparecerán aquí cuando se conecte el backend.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'tipos-producto', label: 'Tipo Producto', icon: <FaCog /> },
    { id: 'materiales', label: 'Materiales / Papeles', icon: <FaCog /> },
    { id: 'procesos', label: 'Impresión y Acabados', icon: <FaCalculator /> },
    { id: 'operativos', label: 'Costos Operativos y Fijos', icon: <FaDollarSign /> },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-amber-100 text-amber-700 rounded-full p-2">
                <FaEdit className="text-lg" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">{confirmModal.title}</h3>
                <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">{confirmModal.message}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={cerrarConfirmacion}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium"
              >
                {confirmModal.cancelText}
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (confirmModal.onConfirm) {
                    await confirmModal.onConfirm();
                  }
                  cerrarConfirmacion();
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAbierto && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-gray-800">Selecciona el tipo de costo</h2>
              <p className="text-gray-600 mt-2">
                Elige la modalidad de cotización que deseas configurar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleSelectTipo('offset')}
                className="bg-sky-600 hover:bg-sky-700 text-white rounded-xl p-5 text-left transition-colors shadow-sm"
              >
                <div className="text-lg font-bold mb-1">Offset</div>
                <div className="text-sm opacity-90">Papeles, tintas y procesos de impresión.</div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTipo('digital')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl p-5 text-left transition-colors shadow-sm"
              >
                <div className="text-lg font-bold mb-1">Digital</div>
                <div className="text-sm opacity-90">Impresión digital y tiempos de producción.</div>
              </button>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  setTipoSeleccionado('comercial');
                  setModalAbierto(false);
                }}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl p-4 text-left transition-colors shadow-sm"
              >
                <div className="text-lg font-bold mb-1">Configuración comercial</div>
                <div className="text-sm opacity-90">Márgenes y plazos de crédito para el cotizador.</div>
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Parámetros de Costos</h1>
          <p className="text-gray-600 mt-1">
            {tipoSeleccionado
              ? `Configuración activa: ${tipoSeleccionado === 'offset' ? 'Offset' : 'Digital'}`
              : 'Configura los valores base para la calculadora de cotizaciones.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {tipoSeleccionado && (
            <button
              type="button"
              onClick={() => setModalAbierto(true)}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              Cambiar tipo
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/administracion')}
            className="inline-flex items-center gap-2 bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
          >
            <FaArrowLeft />
            Volver
          </button>
        </div>
      </div>

      {tipoSeleccionado === 'digital' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-5">
            <div className="flex items-center gap-3 text-white">
              <div className="bg-white/15 rounded-full p-3">
                <FaCalculator className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Área Digital</h2>
                <p className="text-emerald-50 text-sm">Administración de materiales, procesos y costos operativos</p>
              </div>
            </div>
          </div>

          <div className="p-5 border-b border-slate-200">
            <div className="flex flex-wrap gap-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'tipos-producto' && renderTipoProductoTab()}
            {activeTab === 'materiales' && renderMaterialesTab()}
            {activeTab === 'procesos' && renderProcesosTab()}
            {activeTab === 'operativos' && renderOperativosTab()}
          </div>
        </div>
      ) : tipoSeleccionado === 'comercial' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-5">
            <div className="flex items-center gap-3 text-white">
              <div className="bg-white/15 rounded-full p-3">
                <FaDollarSign className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Configuración Comercial</h2>
                <p className="text-amber-50 text-sm">Márgenes y plazos de crédito del cotizador</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid xl:grid-cols-2 gap-6">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <h3 className="text-lg font-bold text-amber-800 mb-3">Márgenes</h3>
                <p className="text-sm text-amber-700 mb-4">
                  Define los porcentajes de utilidad que aplicará el cotizador.
                </p>

                <form onSubmit={handleMargenSubmit} className="space-y-3 mb-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      type="text"
                      value={margenForm.nombre}
                      onChange={(e) => setMargenForm({ ...margenForm, nombre: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                      placeholder="Ej: Margen base"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Porcentaje</label>
                      <input
                        type="number"
                        step="0.01"
                        value={margenForm.porcentaje}
                        onChange={(e) => setMargenForm({ ...margenForm, porcentaje: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        placeholder="33"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Orden</label>
                      <input
                        type="number"
                        value={margenForm.orden}
                        onChange={(e) => setMargenForm({ ...margenForm, orden: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        placeholder="1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={margenForm.activo}
                      onChange={(e) => setMargenForm({ ...margenForm, activo: e.target.checked })}
                    />
                    Activo
                  </div>

                  <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white rounded-lg py-2.5 font-semibold">
                    {margenEditId ? 'Guardar margen' : 'Agregar margen'}
                  </button>
                </form>

                <div className="space-y-3">
                  {margenes.length === 0 ? (
                    <p className="text-sm text-gray-500">No hay márgenes registrados.</p>
                  ) : margenes.map((item) => (
                    <div key={item.id} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-amber-200">
                      <div>
                        <div className="font-semibold text-gray-800">{item.nombre}</div>
                        <div className="text-xs text-gray-500">{item.activo ? 'Activo' : 'Inactivo'}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-800">{Number(item.porcentaje).toFixed(2)}%</span>
                        <button type="button" onClick={() => { setMargenEditId(item.id); setMargenForm({ nombre: item.nombre, porcentaje: item.porcentaje, activo: item.activo, orden: item.orden }); }} className="text-blue-600"><FaEdit /></button>
                        <button type="button" onClick={async () => { await eliminarMargenComercial(item.id); setMargenes((prev) => prev.filter((x) => x.id !== item.id)); }} className="text-red-600"><FaTrash /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                <h3 className="text-lg font-bold text-slate-800 mb-3">Plazos de crédito</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Define los incrementos por días de crédito del cliente.
                </p>

                <form onSubmit={handlePlazoSubmit} className="space-y-3 mb-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      type="text"
                      value={plazoForm.nombre}
                      onChange={(e) => setPlazoForm({ ...plazoForm, nombre: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                      placeholder="Ej: 60 días"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Días</label>
                      <input
                        type="number"
                        value={plazoForm.dias}
                        onChange={(e) => setPlazoForm({ ...plazoForm, dias: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        placeholder="60"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Recargo %</label>
                      <input
                        type="number"
                        step="0.01"
                        value={plazoForm.recargo_porcentaje}
                        onChange={(e) => setPlazoForm({ ...plazoForm, recargo_porcentaje: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        placeholder="5"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Orden</label>
                      <input
                        type="number"
                        value={plazoForm.orden}
                        onChange={(e) => setPlazoForm({ ...plazoForm, orden: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2"
                        placeholder="1"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700 pt-7">
                      <input
                        type="checkbox"
                        checked={plazoForm.activo}
                        onChange={(e) => setPlazoForm({ ...plazoForm, activo: e.target.checked })}
                      />
                      Activo
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-slate-700 hover:bg-slate-800 text-white rounded-lg py-2.5 font-semibold">
                    {plazoEditId ? 'Guardar plazo' : 'Agregar plazo'}
                  </button>
                </form>

                <div className="space-y-3">
                  {plazos.length === 0 ? (
                    <p className="text-sm text-gray-500">No hay plazos registrados.</p>
                  ) : plazos.map((item) => (
                    <div key={item.id} className="flex justify-between items-center bg-white rounded-lg px-3 py-2 border border-slate-200">
                      <div>
                        <div className="font-semibold text-gray-800">{item.nombre}</div>
                        <div className="text-xs text-gray-500">{item.activo ? 'Activo' : 'Inactivo'}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-gray-800">{item.dias} días / +{Number(item.recargo_porcentaje).toFixed(2)}%</span>
                        <button type="button" onClick={() => { setPlazoEditId(item.id); setPlazoForm({ nombre: item.nombre, dias: item.dias, recargo_porcentaje: item.recargo_porcentaje, activo: item.activo, orden: item.orden }); }} className="text-blue-600"><FaEdit /></button>
                        <button type="button" onClick={async () => { await eliminarPlazoComercial(item.id); setPlazos((prev) => prev.filter((x) => x.id !== item.id)); }} className="text-red-600"><FaTrash /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 border border-dashed border-amber-300 bg-amber-50 rounded-2xl p-5">
              <p className="text-sm text-amber-800">
                <strong>Nota:</strong> esta sección no pertenece al CRUD de insumos, sino a la configuración comercial global del cotizador para que aplique márgenes y plazos de crédito automáticamente al precio final.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-sky-500 to-indigo-600 px-6 py-5">
            <div className="flex items-center gap-3 text-white">
              <div className="bg-white/15 rounded-full p-3">
                <FaCalculator className="text-2xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Área Offset</h2>
                <p className="text-sky-50 text-sm">Administración de materiales, procesos y costos operativos</p>
              </div>
            </div>
          </div>

          <div className="p-5 border-b border-slate-200">
            <div className="flex flex-wrap gap-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {renderOffsetTab()}
          </div>
        </div>
      )}
    </div>
  );
};

export default ParametrosCostos;
