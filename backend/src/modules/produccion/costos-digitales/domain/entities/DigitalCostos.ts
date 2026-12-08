export type TipoProductoDigital = {
  id: number;
  nombre: string;
  activo: boolean;
  usuario_creacion_id?: number | null;
  usuario_modificacion_id?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type MaterialDigital = {
  id: number;
  nombre: string;
  unidad: string;
  tipo_cobro: string;
  costo_unitario: number;
  estado: string;
  orden?: number;
  tipo_producto_ids?: number[];
  usuario_creacion_id?: number | null;
  usuario_modificacion_id?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type ProcesoDigital = {
  id: number;
  nombre: string;
  categoria: "impresion" | "terminado" | "otro" | null;
  tipo_cobro: string;
  precio: number;
  estado: string;
  orden?: number;
  tipo_producto_ids?: number[];
  usuario_creacion_id?: number | null;
  usuario_modificacion_id?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type CostoOperativoDigital = {
  id: number;
  concepto: string;
  tipo_cobro: string;
  costo_fijo: number;
  estado: string;
  orden?: number;
  tipo_producto_ids?: number[];
  usuario_creacion_id?: number | null;
  usuario_modificacion_id?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type MargenComercial = {
  id: number;
  configuracion_comercial_id: number;
  nombre: string;
  porcentaje: number;
  activo: boolean;
  orden: number;
  usuario_modificacion_id?: number | null;
  updated_at?: string;
};

export type PlazoComercial = {
  id: number;
  configuracion_comercial_id: number;
  nombre: string;
  dias: number;
  recargo_porcentaje: number;
  activo: boolean;
  orden: number;
  usuario_modificacion_id?: number | null;
  updated_at?: string;
};

export type ConfiguracionComercial = {
  id: number;
  nombre: string;
  activo: boolean;
  usuario_modificacion_id?: number | null;
  updated_at?: string;
};

export type ConfiguracionComercialData = {
  configuracion: ConfiguracionComercial | null;
  margenes: MargenComercial[];
  plazos: PlazoComercial[];
};
