export interface CreateOrdenLegacyInput {
  nombre_cliente: string;
  orden_compra?: string | null;
  contacto?: string | null;
  email?: string | null;
  telefono?: string | null;
  fecha_creacion?: string | null;
  fecha_entrega?: string | null;
  fecha_aprobacion_artes?: string | null;
  notas_observaciones?: string | null;
  id_cotizacion?: number | null;
  id_detalle_cotizacion?: number | null;
  tipo_orden: string;
  created_by: number;
  artes_aprobados?: boolean;
  estado_orden_offset_id?: number | null;
  estado_orden_digital_id?: number | null;
}

export interface UpdateOrdenLegacyInput {
  nombre_cliente?: string;
  orden_compra?: string | null;
  contacto?: string | null;
  email?: string | null;
  telefono?: string | null;
  fecha_creacion?: string | null;
  fecha_entrega?: string | null;
  fecha_aprobacion_artes?: string | null;
  notas_observaciones?: string | null;
  id_detalle_cotizacion?: number | null;
  tipo_orden?: string;
  artes_aprobados?: boolean | null;
  updated_by: number;
  estado_orden_offset_id?: number | null;
  estado_orden_digital_id?: number | null;
  observacion_produccion?: string | null;
  motivo_cancelacion?: string | null;
}

export interface ListOrdenLegacyFilters {
  busqueda?: string;
  concepto?: string;
  material?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  limite?: number;
  tipo_orden?: string;
  id_cotizacion?: number;
}

export interface OrdenLegacyTrazabilidadRaw {
  envioRow: any | null;
  artesRow: any | null;
  inicioRow: any | null;
}

export interface IOrdenLegacyRepository {
  create(input: CreateOrdenLegacyInput): Promise<{ id: number; numero_orden: string }>;
  update(id: number, input: UpdateOrdenLegacyInput): Promise<any>;
  findByIdFull(id: number): Promise<any | null>;
  delete(id: number): Promise<boolean>;
  getProximoNumero(): Promise<string>;
  listar(filters: ListOrdenLegacyFilters): Promise<any[]>;
  aprobarArtes(id: number, fechaEntrega: string, fechaAprobacion: string | null, userId: number | null): Promise<any>;
  enviarAProduccion(
    id: number,
    estadoId: number,
    tipoOrden: string,
    observacion: string | null,
    userId: number | null,
  ): Promise<any>;
  vincularCotizacion(id: number, cotizacionId: number, userId: number | null): Promise<any>;
  fueEnviadaAProduccion(id: number): Promise<boolean>;
  getTipoOrden(id: number): Promise<string | null>;
  linkPedidoToOrden(
    pedidoId: number,
    ordenId: number,
    numeroOrden: string,
    fechaAprobacion: string | null,
    fechaEntrega: string | null,
  ): Promise<void>;
  getTrazabilidadRaw(id: number): Promise<OrdenLegacyTrazabilidadRaw>;
}
