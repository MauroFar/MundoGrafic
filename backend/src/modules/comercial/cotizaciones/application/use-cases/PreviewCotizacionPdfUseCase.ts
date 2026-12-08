import type { CotizacionPdfRenderer } from "../ports/CotizacionDocumentPorts";

export class PreviewCotizacionPdfUseCase {
  constructor(private readonly cotizacionPdfRenderer: CotizacionPdfRenderer) {}

  async execute(cotizacion: any, detalles: any[]) {
    const pdfBuffer = await this.cotizacionPdfRenderer.render(cotizacion, detalles);
    return pdfBuffer.toString("base64");
  }
}
