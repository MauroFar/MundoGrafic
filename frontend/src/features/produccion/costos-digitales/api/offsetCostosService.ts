import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3002";
const BASE_URL = `${API_URL}/api/offset-costos`;

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export type CategoriaCostoOffset =
  | "papel"
  | "preprensa"
  | "impresion"
  | "laminado"
  | "stamping_selectivo"
  | "troquel_uv"
  | "troquelado_corte"
  | "pegado"
  | "cajas_envio";

export type UnidadCobroOffset =
  | "pliego"
  | "fijo"
  | "plancha"
  | "millar_impresion"
  | "millar_piezas"
  | "pieza"
  | "caja"
  | "cm2_lamina"
  | "cm2_x_laminas";

export type TipoMaquinaOffset = "prensa" | "troqueladora" | "pegadora";

export interface TipoTrabajoOffset {
  id: number;
  codigo: string;
  nombre: string;
  activo: boolean;
  orden: number;
}

export interface ParametroCostoOffset {
  id: number;
  concepto: string;
  categoria: CategoriaCostoOffset;
  unidad_cobro: UnidadCobroOffset;
  precio_general: number | string | null;
  precio_pm: number | string | null;
  precio_cd: number | string | null;
  tipo_maquina_precio: TipoMaquinaOffset | null;
  precio_variable_por_cotizacion: boolean;
  descripcion_cobro: string | null;
  estado: "Activo" | "Inactivo";
  orden: number;
  tipo_trabajo_ids: number[];
}

export interface MaquinaOffset {
  id: number;
  nombre: string;
  tipo_maquina: TipoMaquinaOffset;
  medida_maxima_ancho_cm: number | string | null;
  medida_maxima_alto_cm: number | string | null;
  velocidad_minima_hora: number | null;
  velocidad_maxima_hora: number | null;
  costo_operativo_millar: number | string | null;
  costo_comercial_millar: number | string | null;
  estado: "Activo" | "Inactivo";
  orden: number;
}

export const listarTiposTrabajoOffset = async (): Promise<TipoTrabajoOffset[]> => {
  const { data } = await axios.get(`${BASE_URL}/tipos-trabajo`, getAuthHeaders());
  return data;
};

export const crearTipoTrabajoOffset = async (payload: Partial<TipoTrabajoOffset>) => {
  const { data } = await axios.post(`${BASE_URL}/tipos-trabajo`, payload, getAuthHeaders());
  return data as TipoTrabajoOffset;
};

export const actualizarTipoTrabajoOffset = async (id: number, payload: Partial<TipoTrabajoOffset>) => {
  const { data } = await axios.put(`${BASE_URL}/tipos-trabajo/${id}`, payload, getAuthHeaders());
  return data as TipoTrabajoOffset;
};

export const eliminarTipoTrabajoOffset = async (id: number) => {
  const { data } = await axios.delete(`${BASE_URL}/tipos-trabajo/${id}`, getAuthHeaders());
  return data;
};

export const listarParametrosOffset = async (): Promise<ParametroCostoOffset[]> => {
  const { data } = await axios.get(`${BASE_URL}/parametros`, getAuthHeaders());
  return data;
};

export const crearParametroOffset = async (payload: Partial<ParametroCostoOffset>) => {
  const { data } = await axios.post(`${BASE_URL}/parametros`, payload, getAuthHeaders());
  return data as ParametroCostoOffset;
};

export const actualizarParametroOffset = async (id: number, payload: Partial<ParametroCostoOffset>) => {
  const { data } = await axios.put(`${BASE_URL}/parametros/${id}`, payload, getAuthHeaders());
  return data as ParametroCostoOffset;
};

export const eliminarParametroOffset = async (id: number) => {
  const { data } = await axios.delete(`${BASE_URL}/parametros/${id}`, getAuthHeaders());
  return data;
};

export const listarMaquinasOffset = async (): Promise<MaquinaOffset[]> => {
  const { data } = await axios.get(`${BASE_URL}/maquinas`, getAuthHeaders());
  return data;
};

export const crearMaquinaOffset = async (payload: Partial<MaquinaOffset>) => {
  const { data } = await axios.post(`${BASE_URL}/maquinas`, payload, getAuthHeaders());
  return data as MaquinaOffset;
};

export const actualizarMaquinaOffset = async (id: number, payload: Partial<MaquinaOffset>) => {
  const { data } = await axios.put(`${BASE_URL}/maquinas/${id}`, payload, getAuthHeaders());
  return data as MaquinaOffset;
};

export const eliminarMaquinaOffset = async (id: number) => {
  const { data } = await axios.delete(`${BASE_URL}/maquinas/${id}`, getAuthHeaders());
  return data;
};
