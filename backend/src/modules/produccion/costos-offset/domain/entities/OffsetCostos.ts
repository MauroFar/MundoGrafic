export type TipoMaquinaOffset = "prensa" | "troqueladora" | "pegadora";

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
