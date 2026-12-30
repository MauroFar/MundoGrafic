import PropTypes from 'prop-types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import {
  actualizarMaquinaOffset,
  actualizarParametroOffset,
  actualizarTipoTrabajoOffset,
  crearMaquinaOffset,
  crearParametroOffset,
  crearTipoTrabajoOffset,
  eliminarMaquinaOffset,
  eliminarParametroOffset,
  eliminarTipoTrabajoOffset,
  listarMaquinasOffset,
  listarParametrosOffset,
  listarTiposTrabajoOffset,
} from '../api/offsetCostosService';

const ESTADOS = ['Activo', 'Inactivo'];
const CATEGORIAS = [
  ['papel', 'Papel'],
  ['preprensa', 'Preprensa'],
  ['impresion', 'Impresión'],
  ['laminado', 'Laminado'],
  ['stamping_selectivo', 'Stamping / Selectivo'],
  ['troquel_uv', 'Troquel / UV'],
  ['troquelado_corte', 'Troquelado / Corte'],
  ['pegado', 'Pegado'],
  ['cajas_envio', 'Cajas y envío'],
];
const UNIDADES_COBRO = [
  ['pliego', 'Por pliego'],
  ['fijo', 'Costo fijo'],
  ['plancha', 'Por plancha'],
  ['millar_impresion', 'Por millar de impresión'],
  ['millar_piezas', 'Por millar de piezas'],
  ['pieza', 'Por pieza'],
  ['caja', 'Por caja'],
  ['cm2_lamina', 'Por cm² de lámina'],
  ['cm2_x_laminas', 'Por cm² y cantidad de láminas'],
];
const TIPOS_MAQUINA = [
  ['prensa', 'Prensa'],
  ['troqueladora', 'Troqueladora'],
  ['pegadora', 'Plegadora / Pegadora'],
];

const nuevoTipoTrabajo = () => ({ codigo: '', nombre: '', activo: true, orden: 9999 });
const nuevoParametro = (categoria = 'impresion') => ({
  concepto: '',
  categoria,
  unidad_cobro: 'fijo',
  precio_general: '',
  precio_pm: '',
  precio_cd: '',
  tipo_maquina_precio: '',
  precio_variable_por_cotizacion: false,
  descripcion_cobro: '',
  estado: 'Activo',
  orden: 9999,
  tipo_trabajo_ids: [],
});
const nuevaMaquina = () => ({
  nombre: '',
  tipo_maquina: 'prensa',
  medida_maxima_ancho_cm: '',
  medida_maxima_alto_cm: '',
  velocidad_minima_hora: '',
  velocidad_maxima_hora: '',
  costo_operativo_millar: '',
  costo_comercial_millar: '',
  estado: 'Activo',
  orden: 9999,
});

const CATEGORIAS_PROCESO = CATEGORIAS.filter(([value]) => value !== 'papel' && value !== 'cajas_envio');
const LABEL_CATEGORIA = Object.fromEntries(CATEGORIAS);
const LABEL_UNIDAD = Object.fromEntries(UNIDADES_COBRO);
const LABEL_MAQUINA = Object.fromEntries(TIPOS_MAQUINA);

const errorMessage = (error, fallback) => (
  error?.response?.data?.error || error?.response?.data?.message || fallback
);

const NumberField = ({ label, value, onChange, min = 0, step = '0.01', required = false }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <input
      type="number"
      min={min}
      step={step}
      required={required}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value)}
      className="w-full border border-slate-300 rounded-lg px-3 py-2"
    />
  </div>
);

const SelectField = ({ label, value, onChange, options, required = false }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
    <select
      value={value}
      required={required}
      onChange={(event) => onChange(event.target.value)}
      className="w-full border border-slate-300 rounded-lg px-3 py-2"
    >
      {options.map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>{optionLabel}</option>
      ))}
    </select>
  </div>
);

const OffsetCostosPanel = ({ activeTab }) => {
  const [tiposTrabajo, setTiposTrabajo] = useState([]);
  const [parametros, setParametros] = useState([]);
  const [maquinas, setMaquinas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [tipoTrabajoForm, setTipoTrabajoForm] = useState(nuevoTipoTrabajo);
  const [tipoTrabajoEditId, setTipoTrabajoEditId] = useState(null);
  const [parametroForm, setParametroForm] = useState(() => nuevoParametro('papel'));
  const [parametroEditId, setParametroEditId] = useState(null);
  const [maquinaForm, setMaquinaForm] = useState(nuevaMaquina);
  const [maquinaEditId, setMaquinaEditId] = useState(null);

  const cargarDatos = useCallback(async () => {
    setError('');
    try {
      const [tipos, costos, maquinasOffset] = await Promise.all([
        listarTiposTrabajoOffset(),
        listarParametrosOffset(),
        listarMaquinasOffset(),
      ]);
      setTiposTrabajo(tipos);
      setParametros(costos);
      setMaquinas(maquinasOffset);
      return true;
    } catch (requestError) {
      setError(errorMessage(requestError, 'No se pudieron cargar los parámetros Offset.'));
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  useEffect(() => {
    if (!parametroEditId) {
      const categoria = activeTab === 'materiales' ? 'papel'
        : activeTab === 'operativos' ? 'cajas_envio'
          : 'impresion';
      setParametroForm(nuevoParametro(categoria));
    }
  }, [activeTab, parametroEditId]);

  const ejecutar = async (operation, successMessage) => {
    setGuardando(true);
    setError('');
    setFeedback('');
    try {
      await operation();
      if (await cargarDatos()) {
        setFeedback(successMessage);
      }
    } catch (requestError) {
      setError(errorMessage(requestError, 'No se pudo completar la operación.'));
    } finally {
      setGuardando(false);
    }
  };

  const parametrosVisibles = useMemo(() => {
    if (activeTab === 'materiales') return parametros.filter((item) => item.categoria === 'papel');
    if (activeTab === 'operativos') return parametros.filter((item) => item.categoria === 'cajas_envio');
    if (activeTab === 'procesos') return parametros.filter((item) => item.categoria !== 'papel' && item.categoria !== 'cajas_envio');
    return [];
  }, [activeTab, parametros]);

  const handleTipoTrabajoSubmit = (event) => {
    event.preventDefault();
    const payload = {
      ...tipoTrabajoForm,
      codigo: tipoTrabajoForm.codigo.trim().toLowerCase(),
      nombre: tipoTrabajoForm.nombre.trim(),
      orden: Number(tipoTrabajoForm.orden),
    };
    ejecutar(
      async () => {
        if (tipoTrabajoEditId) {
          await actualizarTipoTrabajoOffset(tipoTrabajoEditId, payload);
        } else {
          await crearTipoTrabajoOffset(payload);
        }
        setTipoTrabajoForm(nuevoTipoTrabajo());
        setTipoTrabajoEditId(null);
      },
      tipoTrabajoEditId ? 'Tipo de trabajo actualizado.' : 'Tipo de trabajo agregado.',
    );
  };

  const handleParametroSubmit = (event) => {
    event.preventDefault();
    const payload = {
      ...parametroForm,
      concepto: parametroForm.concepto.trim(),
      precio_general: parametroForm.precio_general === '' ? null : Number(parametroForm.precio_general),
      precio_pm: parametroForm.precio_pm === '' ? null : Number(parametroForm.precio_pm),
      precio_cd: parametroForm.precio_cd === '' ? null : Number(parametroForm.precio_cd),
      tipo_maquina_precio: parametroForm.tipo_maquina_precio || null,
      descripcion_cobro: parametroForm.descripcion_cobro.trim() || null,
      orden: Number(parametroForm.orden),
      tipo_trabajo_ids: parametroForm.tipo_trabajo_ids.map(Number),
    };
    ejecutar(
      async () => {
        if (parametroEditId) {
          await actualizarParametroOffset(parametroEditId, payload);
        } else {
          await crearParametroOffset(payload);
        }
        setParametroForm(nuevoParametro(activeTab === 'materiales' ? 'papel' : activeTab === 'operativos' ? 'cajas_envio' : 'impresion'));
        setParametroEditId(null);
      },
      parametroEditId ? 'Parámetro de costo actualizado.' : 'Parámetro de costo agregado.',
    );
  };

  const handleMaquinaSubmit = (event) => {
    event.preventDefault();
    const numericFields = [
      'medida_maxima_ancho_cm',
      'medida_maxima_alto_cm',
      'velocidad_minima_hora',
      'velocidad_maxima_hora',
      'costo_operativo_millar',
      'costo_comercial_millar',
    ];
    const payload = { ...maquinaForm, orden: Number(maquinaForm.orden) };
    numericFields.forEach((field) => {
      payload[field] = maquinaForm[field] === '' ? null : Number(maquinaForm[field]);
    });
    ejecutar(
      async () => {
        if (maquinaEditId) {
          await actualizarMaquinaOffset(maquinaEditId, payload);
        } else {
          await crearMaquinaOffset(payload);
        }
        setMaquinaForm(nuevaMaquina());
        setMaquinaEditId(null);
      },
      maquinaEditId ? 'Máquina actualizada.' : 'Máquina agregada.',
    );
  };

  const confirmDelete = (message) => window.confirm(message);

  const renderTipoTrabajo = () => (
    <div className="grid xl:grid-cols-[380px_1fr] gap-6">
      <form onSubmit={handleTipoTrabajoSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{tipoTrabajoEditId ? 'Editar tipo de trabajo' : 'Nuevo tipo de trabajo'}</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
          <input
            required
            maxLength="30"
            pattern="[a-z0-9][a-z0-9_-]*"
            disabled={Boolean(tipoTrabajoEditId)}
            value={tipoTrabajoForm.codigo}
            onChange={(event) => setTipoTrabajoForm({ ...tipoTrabajoForm, codigo: event.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 disabled:bg-slate-100"
            placeholder="Ej: empaque"
          />
          <p className="mt-1 text-xs text-gray-500">Minúsculas, números, guion o guion bajo.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
          <input
            required
            maxLength="100"
            value={tipoTrabajoForm.nombre}
            onChange={(event) => setTipoTrabajoForm({ ...tipoTrabajoForm, nombre: event.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Ej: Empaque"
          />
        </div>
        <NumberField label="Orden" value={tipoTrabajoForm.orden} step="1" onChange={(value) => setTipoTrabajoForm({ ...tipoTrabajoForm, orden: value })} />
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={tipoTrabajoForm.activo} onChange={(event) => setTipoTrabajoForm({ ...tipoTrabajoForm, activo: event.target.checked })} />
          Activo
        </label>
        <div className="flex gap-3">
          <button disabled={guardando} className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg">
            {tipoTrabajoEditId ? 'Guardar cambios' : 'Agregar tipo'}
          </button>
          {tipoTrabajoEditId && (
            <button type="button" onClick={() => { setTipoTrabajoEditId(null); setTipoTrabajoForm(nuevoTipoTrabajo()); }} className="bg-gray-200 text-gray-700 px-4 rounded-lg">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <ListHeader title="Tipos de trabajo Offset" count={tiposTrabajo.length} />
        <TableWrapper>
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left"><tr>
              {['Código', 'Nombre', 'Orden', 'Estado', 'Acciones'].map((column) => <th key={column} className="px-4 py-3 font-semibold text-slate-700">{column}</th>)}
            </tr></thead>
            <tbody>
              {tiposTrabajo.map((item) => (
                <tr key={item.id} className="border-t border-slate-200">
                  <td className="px-4 py-3">{item.codigo}</td>
                  <td className="px-4 py-3">{item.nombre}</td>
                  <td className="px-4 py-3">{item.orden}</td>
                  <td className="px-4 py-3"><StatusBadge active={item.activo} /></td>
                  <td className="px-4 py-3"><Actions
                    onEdit={() => { setTipoTrabajoEditId(item.id); setTipoTrabajoForm({ ...item }); }}
                    onDelete={() => confirmDelete(`¿Eliminar el tipo de trabajo "${item.nombre}"?`) && ejecutar(() => eliminarTipoTrabajoOffset(item.id), 'Tipo de trabajo eliminado.')}
                  /></td>
                </tr>
              ))}
              {tiposTrabajo.length === 0 && <EmptyRow colSpan={5} text="No hay tipos de trabajo registrados." />}
            </tbody>
          </table>
        </TableWrapper>
      </div>
    </div>
  );

  const renderParametros = () => {
    const categoriaInicial = activeTab === 'materiales' ? 'papel' : activeTab === 'operativos' ? 'cajas_envio' : 'impresion';
    const opcionesCategoria = activeTab === 'materiales'
      ? CATEGORIAS.filter(([value]) => value === 'papel')
      : activeTab === 'operativos'
        ? CATEGORIAS.filter(([value]) => value === 'cajas_envio')
        : CATEGORIAS_PROCESO;

    return (
      <div>
        <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          Los precios pueden definirse como generales, específicos para PM/CD o calculados según la máquina seleccionada.
        </div>
        <div className="grid xl:grid-cols-[400px_1fr] gap-6">
          <form onSubmit={handleParametroSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-xl font-bold text-gray-800">{parametroEditId ? 'Editar parámetro de costo' : activeTab === 'materiales' ? 'Nuevo material / papel' : activeTab === 'operativos' ? 'Nuevo costo operativo' : 'Nuevo proceso o acabado'}</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Concepto</label>
              <input required maxLength="180" value={parametroForm.concepto} onChange={(event) => setParametroForm({ ...parametroForm, concepto: event.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Ej: Couché brillante 300 g" />
            </div>
            {activeTab === 'procesos' && (
              <SelectField
                label="Categoría"
                value={parametroForm.categoria}
                onChange={(value) => setParametroForm({ ...parametroForm, categoria: value })}
                options={opcionesCategoria}
                required
              />
            )}
            <SelectField label="Unidad de cobro" value={parametroForm.unidad_cobro} onChange={(value) => setParametroForm({ ...parametroForm, unidad_cobro: value })} options={UNIDADES_COBRO} required />
            <div className="grid md:grid-cols-3 gap-3">
              <NumberField label="Precio general ($)" value={parametroForm.precio_general} onChange={(value) => setParametroForm({ ...parametroForm, precio_general: value })} />
              <NumberField label="Precio PM ($)" value={parametroForm.precio_pm} onChange={(value) => setParametroForm({ ...parametroForm, precio_pm: value })} />
              <NumberField label="Precio CD ($)" value={parametroForm.precio_cd} onChange={(value) => setParametroForm({ ...parametroForm, precio_cd: value })} />
            </div>
            <SelectField
              label="Precio según máquina"
              value={parametroForm.tipo_maquina_precio}
              onChange={(value) => setParametroForm({ ...parametroForm, tipo_maquina_precio: value })}
              options={[['', 'Precio ingresado arriba'], ...TIPOS_MAQUINA]}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción de cobro</label>
              <textarea maxLength="300" rows="2" value={parametroForm.descripcion_cobro} onChange={(event) => setParametroForm({ ...parametroForm, descripcion_cobro: event.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={parametroForm.precio_variable_por_cotizacion} onChange={(event) => setParametroForm({ ...parametroForm, precio_variable_por_cotizacion: event.target.checked })} />
              El precio se define para cada cotización
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Aplica a tipos de trabajo</label>
              <div className="grid grid-cols-2 gap-2">
                {tiposTrabajo.length === 0 ? <p className="col-span-2 text-sm text-gray-500">Primero registra un tipo de trabajo.</p> : tiposTrabajo.map((tipo) => (
                  <label key={tipo.id} className="flex items-center gap-2 text-sm bg-white border border-slate-200 rounded-lg px-2 py-2">
                    <input type="checkbox" checked={parametroForm.tipo_trabajo_ids.includes(tipo.id)} onChange={() => setParametroForm({ ...parametroForm, tipo_trabajo_ids: toggleId(parametroForm.tipo_trabajo_ids, tipo.id) })} />
                    {tipo.nombre}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Orden" value={parametroForm.orden} step="1" onChange={(value) => setParametroForm({ ...parametroForm, orden: value })} />
              <SelectField label="Estado" value={parametroForm.estado} onChange={(value) => setParametroForm({ ...parametroForm, estado: value })} options={ESTADOS.map((estado) => [estado, estado])} />
            </div>
            <div className="flex gap-3">
              <button disabled={guardando} className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg">
                {parametroEditId ? 'Guardar cambios' : 'Agregar parámetro'}
              </button>
              {parametroEditId && <button type="button" onClick={() => { setParametroEditId(null); setParametroForm(nuevoParametro(categoriaInicial)); }} className="bg-gray-200 text-gray-700 px-4 rounded-lg">Cancelar</button>}
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <ListHeader title={activeTab === 'materiales' ? 'Materiales y papeles' : activeTab === 'operativos' ? 'Costos operativos, cajas y envío' : 'Impresión, procesos y acabados'} count={parametrosVisibles.length} />
            <TableWrapper>
              <table className="min-w-[1000px] w-full text-sm">
                <thead className="bg-slate-50 text-left"><tr>
                  {['Concepto', 'Categoría', 'Unidad', 'General / PM / CD', 'Tipos de trabajo', 'Estado', 'Acciones'].map((column) => <th key={column} className="px-4 py-3 font-semibold text-slate-700">{column}</th>)}
                </tr></thead>
                <tbody>
                  {parametrosVisibles.map((item) => (
                    <tr key={item.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-medium text-gray-800">{item.concepto}</td>
                      <td className="px-4 py-3">{LABEL_CATEGORIA[item.categoria]}</td>
                      <td className="px-4 py-3">{LABEL_UNIDAD[item.unidad_cobro]}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatPrice(item.precio_general)} / {formatPrice(item.precio_pm)} / {formatPrice(item.precio_cd)}</td>
                      <td className="px-4 py-3">{(item.tipo_trabajo_ids || []).map((id) => tiposTrabajo.find((tipo) => tipo.id === Number(id))?.nombre).filter(Boolean).join(', ') || 'Todos'}</td>
                      <td className="px-4 py-3"><StatusBadge active={item.estado === 'Activo'} /></td>
                      <td className="px-4 py-3"><Actions
                        onEdit={() => { setParametroEditId(item.id); setParametroForm({ ...item, precio_general: item.precio_general ?? '', precio_pm: item.precio_pm ?? '', precio_cd: item.precio_cd ?? '', tipo_maquina_precio: item.tipo_maquina_precio || '', descripcion_cobro: item.descripcion_cobro || '', tipo_trabajo_ids: (item.tipo_trabajo_ids || []).map(Number) }); }}
                        onDelete={() => confirmDelete(`¿Eliminar el parámetro "${item.concepto}"?`) && ejecutar(() => eliminarParametroOffset(item.id), 'Parámetro de costo eliminado.')}
                      /></td>
                    </tr>
                  ))}
                  {parametrosVisibles.length === 0 && <EmptyRow colSpan={7} text="Todavía no hay parámetros en esta sección." />}
                </tbody>
              </table>
            </TableWrapper>
          </div>
        </div>
      </div>
    );
  };

  const renderMaquinas = () => (
    <div className="grid xl:grid-cols-[400px_1fr] gap-6">
      <form onSubmit={handleMaquinaSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{maquinaEditId ? 'Editar máquina' : 'Nueva máquina'}</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
          <input required maxLength="150" value={maquinaForm.nombre} onChange={(event) => setMaquinaForm({ ...maquinaForm, nombre: event.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Ej: Prensa CD 6 Colores" />
        </div>
        <SelectField label="Tipo de máquina" value={maquinaForm.tipo_maquina} onChange={(value) => setMaquinaForm({ ...maquinaForm, tipo_maquina: value })} options={TIPOS_MAQUINA} required />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Ancho máximo (cm)" value={maquinaForm.medida_maxima_ancho_cm} onChange={(value) => setMaquinaForm({ ...maquinaForm, medida_maxima_ancho_cm: value })} />
          <NumberField label="Alto máximo (cm)" value={maquinaForm.medida_maxima_alto_cm} onChange={(value) => setMaquinaForm({ ...maquinaForm, medida_maxima_alto_cm: value })} />
          <NumberField label="Velocidad mínima / hora" value={maquinaForm.velocidad_minima_hora} step="1" onChange={(value) => setMaquinaForm({ ...maquinaForm, velocidad_minima_hora: value })} />
          <NumberField label="Velocidad máxima / hora" value={maquinaForm.velocidad_maxima_hora} step="1" onChange={(value) => setMaquinaForm({ ...maquinaForm, velocidad_maxima_hora: value })} />
          <NumberField label="Costo operativo / millar ($)" value={maquinaForm.costo_operativo_millar} onChange={(value) => setMaquinaForm({ ...maquinaForm, costo_operativo_millar: value })} />
          <NumberField label="Costo comercial / millar ($)" value={maquinaForm.costo_comercial_millar} onChange={(value) => setMaquinaForm({ ...maquinaForm, costo_comercial_millar: value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Orden" value={maquinaForm.orden} step="1" onChange={(value) => setMaquinaForm({ ...maquinaForm, orden: value })} />
          <SelectField label="Estado" value={maquinaForm.estado} onChange={(value) => setMaquinaForm({ ...maquinaForm, estado: value })} options={ESTADOS.map((estado) => [estado, estado])} />
        </div>
        <div className="flex gap-3">
          <button disabled={guardando} className="flex-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg">{maquinaEditId ? 'Guardar cambios' : 'Agregar máquina'}</button>
          {maquinaEditId && <button type="button" onClick={() => { setMaquinaEditId(null); setMaquinaForm(nuevaMaquina()); }} className="bg-gray-200 text-gray-700 px-4 rounded-lg">Cancelar</button>}
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <ListHeader title="Máquinas Offset" count={maquinas.length} />
        <TableWrapper>
          <table className="min-w-[1000px] w-full text-sm">
            <thead className="bg-slate-50 text-left"><tr>
              {['Nombre', 'Tipo', 'Tamaño máx.', 'Velocidad / hora', 'Costo operativo / millar', 'Costo comercial / millar', 'Estado', 'Acciones'].map((column) => <th key={column} className="px-4 py-3 font-semibold text-slate-700">{column}</th>)}
            </tr></thead>
            <tbody>
              {maquinas.map((item) => (
                <tr key={item.id} className="border-t border-slate-200">
                  <td className="px-4 py-3 font-medium">{item.nombre}</td>
                  <td className="px-4 py-3">{LABEL_MAQUINA[item.tipo_maquina]}</td>
                  <td className="px-4 py-3">{item.medida_maxima_ancho_cm && item.medida_maxima_alto_cm ? `${item.medida_maxima_ancho_cm} × ${item.medida_maxima_alto_cm} cm` : '—'}</td>
                  <td className="px-4 py-3">{item.velocidad_minima_hora || '—'} / {item.velocidad_maxima_hora || '—'}</td>
                  <td className="px-4 py-3">{formatPrice(item.costo_operativo_millar)}</td>
                  <td className="px-4 py-3">{formatPrice(item.costo_comercial_millar)}</td>
                  <td className="px-4 py-3"><StatusBadge active={item.estado === 'Activo'} /></td>
                  <td className="px-4 py-3"><Actions
                    onEdit={() => { setMaquinaEditId(item.id); setMaquinaForm({ ...item, medida_maxima_ancho_cm: item.medida_maxima_ancho_cm ?? '', medida_maxima_alto_cm: item.medida_maxima_alto_cm ?? '', velocidad_minima_hora: item.velocidad_minima_hora ?? '', velocidad_maxima_hora: item.velocidad_maxima_hora ?? '', costo_operativo_millar: item.costo_operativo_millar ?? '', costo_comercial_millar: item.costo_comercial_millar ?? '' }); }}
                    onDelete={() => confirmDelete(`¿Eliminar la máquina "${item.nombre}"?`) && ejecutar(() => eliminarMaquinaOffset(item.id), 'Máquina eliminada.')}
                  /></td>
                </tr>
              ))}
              {maquinas.length === 0 && <EmptyRow colSpan={8} text="Todavía no hay máquinas registradas." />}
            </tbody>
          </table>
        </TableWrapper>
      </div>
    </div>
  );

  if (cargando) return <p className="py-8 text-center text-slate-600">Cargando parámetros Offset...</p>;

  return (
    <div>
      {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {feedback && <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{feedback}</div>}
      <div className="mb-5 flex justify-end">
        <button type="button" onClick={cargarDatos} className="text-sm font-semibold text-sky-700 hover:text-sky-900">Actualizar datos</button>
      </div>
      {activeTab === 'tipos-producto' && renderTipoTrabajo()}
      {['materiales', 'procesos', 'operativos'].includes(activeTab) && renderParametros()}
      {activeTab === 'maquinas' && renderMaquinas()}
    </div>
  );
};

const ListHeader = ({ title, count }) => (
  <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
    <h3 className="font-bold text-gray-800">{title}</h3>
    <span className="text-sm text-slate-600">{count} registros</span>
  </div>
);
ListHeader.propTypes = {
  title: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
};

const TableWrapper = ({ children }) => <div className="overflow-x-auto">{children}</div>;
TableWrapper.propTypes = { children: PropTypes.node.isRequired };

const EmptyRow = ({ colSpan, text }) => (
  <tr><td colSpan={colSpan} className="px-4 py-8 text-center text-gray-500">{text}</td></tr>
);
EmptyRow.propTypes = {
  colSpan: PropTypes.number.isRequired,
  text: PropTypes.string.isRequired,
};

const StatusBadge = ({ active }) => (
  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
    {active ? 'Activo' : 'Inactivo'}
  </span>
);
StatusBadge.propTypes = { active: PropTypes.bool.isRequired };

const Actions = ({ onEdit, onDelete }) => (
  <div className="flex gap-3">
    <button type="button" onClick={onEdit} className="text-blue-600 hover:text-blue-800" title="Editar"><FaEdit /></button>
    <button type="button" onClick={onDelete} className="text-red-600 hover:text-red-800" title="Eliminar"><FaTrash /></button>
  </div>
);
Actions.propTypes = {
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

NumberField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  min: PropTypes.number,
  step: PropTypes.string,
  required: PropTypes.bool,
};

SelectField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.string)).isRequired,
  required: PropTypes.bool,
};

OffsetCostosPanel.propTypes = {
  activeTab: PropTypes.string.isRequired,
};

const toggleId = (ids, id) => (ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]);
const formatPrice = (value) => (value === null || value === undefined || value === '' ? '—' : `$${Number(value).toFixed(4)}`);

export default OffsetCostosPanel;
