import type {
  CreateDetalleOffsetInput,
  DetalleOrdenOffsetData,
  MaterialAdicionalOffsetData,
} from "../entities/types";

export interface UpsertDetalleOffsetInput {
  orden_trabajo_id: number;
  corte_material?: string | null;
  cantidad_pliegos_compra?: string | null;
  exceso?: string | null;
  total_pliegos?: string | null;
  tamano_pliego?: string | null;
  guillotina_tamano_corte?: string | null;
  guillotina_cabida_corte?: string | null;
  prensas_pliegos_imprimir?: string | null;
  prensas_cabida_impresion?: string | null;
  prensas_total_impresion?: string | null;
  tamano?: string | null;
  tamano_abierto_1?: string | null;
  tamano_cerrado_1?: string | null;
  instrucciones_impresion?: string | null;
  instrucciones_acabados?: string | null;
  instrucciones_empacado?: string | null;
  material?: string | null;
  codigo_producto?: string | null;
  impresion?: string | null;
  observaciones?: string | null;
  numero_salida?: string | null;
  prensa_seleccionada?: string | null;
  trazabilidad_proceso?: any;
  estilo_secciones_offset?: Record<string, { color: string; bold: boolean; underline: boolean }> | null;
  materiales_adicionales?: MaterialAdicionalOffsetData[] | null;
  vendedor?: string | null;
  preprensa?: string | null;
  prensa?: string | null;
  terminados?: string | null;
  facturado?: string | null;
  vendedor_cantidad_final?: string | null;
  preprensa_cantidad_final?: string | null;
  prensa_cantidad_final?: string | null;
  terminados_cantidad_final?: string | null;
}

export interface CreateProductoOffsetFullInput {
  orden_trabajo_id: number;
  orden: number;
  concepto?: string | null;
  cantidad?: number | null;
  tamano_abierto?: string | null;
  tamano_cerrado?: string | null;
  material?: string | null;
}

export interface IOrdenOffsetRepository {
  createDetalle(input: CreateDetalleOffsetInput): Promise<DetalleOrdenOffsetData>;
  findDetalleByOrdenId(ordenTrabajoId: number): Promise<DetalleOrdenOffsetData | null>;
  upsertDetalleCompleto(input: UpsertDetalleOffsetInput): Promise<void>;
  deleteProductosByOrden(ordenTrabajoId: number): Promise<void>;
  createProductoFull(input: CreateProductoOffsetFullInput): Promise<void>;
  listProductosByOrden(ordenTrabajoId: number): Promise<any[]>;
}
