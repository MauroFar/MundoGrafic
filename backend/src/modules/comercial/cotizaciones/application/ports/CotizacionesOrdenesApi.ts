export interface DatosCotizacionOrden {
  nombre_cliente: string;
  empresa_cliente: string | null;
  telefono_cliente: string | null;
  email_cliente: string | null;
  direccion_cliente: string | null;
  numero_cotizacion: string | null;
  cotizacion_id: number;
}

export interface CotizacionVinculable {
  id: number;
  codigo_cotizacion: string;
  fecha: string | Date;
  estado: string;
  nombre_cliente: string;
  empresa_cliente: string | null;
  primer_detalle: string | null;
}

export interface CotizacionesOrdenesApi {
  getDatosCotizacion(cotizacionId: number): Promise<DatosCotizacionOrden | null>;
  getCotizacionesVinculables(busqueda?: string, limite?: number): Promise<CotizacionVinculable[]>;
}
