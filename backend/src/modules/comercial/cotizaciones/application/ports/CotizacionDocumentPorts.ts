export interface CotizacionDocumento {
  id: number;
  codigo_cotizacion: string;
  [key: string]: unknown;
}

export interface CotizacionDocumentoData {
  cotizacion: CotizacionDocumento;
  detalles: Array<Record<string, unknown>>;
}

export interface CotizacionDocumentDataProvider {
  getCotizacionDocumentData(id: number): Promise<CotizacionDocumentoData | null>;
}

export interface CotizacionPdfRenderer {
  render(cotizacion: CotizacionDocumento, detalles: Array<Record<string, unknown>>): Promise<Buffer>;
}
