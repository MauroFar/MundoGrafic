import type {
  CreateDetalleDigitalInput,
  DetalleOrdenDigitalData,
} from "../entities/types";

export interface UpsertDetalleDigitalInput {
  orden_trabajo_id: number;
  adherencia?: string | null;
  lote_material?: string | null;
  lote_produccion?: string | null;
  tipo_impresion?: string | null;
  troquel?: string | null;
  codigo_troquel?: string | null;
  terminado_etiqueta?: string | null;
  terminados_especiales?: string | null;
  cantidad_por_rollo?: string | null;
  proveedor_material?: string | null;
  espesor?: string | null;
  material?: string | null;
  impresion?: string | null;
  observaciones?: string | null;
  numero_salida?: string | null;
  trazabilidad_proceso?: any;
  vendedor?: string | null;
  preprensa_responsable?: string | null;
  impresion_responsable?: string | null;
  laminado_responsable?: string | null;
  barnizado_responsable?: string | null;
  troquelado_flexible_responsable?: string | null;
  troquelado_plano_responsable?: string | null;
  rebobinado_responsable?: string | null;
  refilado_termoencogible_responsable?: string | null;
  sellado_termoencogible_responsable?: string | null;
  corte_termoencogible_responsable?: string | null;
  terminado_responsable?: string | null;
  liberacion_producto?: string | null;
  facturado?: string | null;
  vendedor_cantidad_final?: string | null;
  preprensa_cantidad_final?: string | null;
  prensa_cantidad_final?: string | null;
  laminado_barnizado_cantidad_final?: string | null;
  troquelado_cantidad_final?: string | null;
  terminados_cantidad_final?: string | null;
  liberacion_producto_cantidad_final?: string | null;
}

export interface CreateProductoDigitalFullInput {
  orden_trabajo_id: number;
  orden: number;
  cantidad?: number | null;
  cod_mg?: string | null;
  cod_cliente?: string | null;
  producto?: string | null;
  avance?: number | null;
  medida_ancho?: string | null;
  medida_alto?: string | null;
  cavidad?: number | null;
  metros_impresos?: number | null;
  gap_horizontal?: string | null;
  gap_vertical?: string | null;
  tamano_papel_ancho?: string | null;
  tamano_papel_largo?: string | null;
  numero_salida?: string | null;
  info_tecnica?: Record<string, any> | null;
}

export interface IOrdenDigitalRepository {
  createDetalle(input: CreateDetalleDigitalInput): Promise<DetalleOrdenDigitalData>;
  findDetalleByOrdenId(ordenTrabajoId: number): Promise<DetalleOrdenDigitalData | null>;
  upsertDetalleCompleto(input: UpsertDetalleDigitalInput): Promise<void>;
  deleteProductosByOrden(ordenTrabajoId: number): Promise<void>;
  createProductoFull(input: CreateProductoDigitalFullInput): Promise<void>;
  listProductosByOrden(ordenTrabajoId: number): Promise<any[]>;
}
