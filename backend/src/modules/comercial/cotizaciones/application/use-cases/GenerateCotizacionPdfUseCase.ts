import type {
  CotizacionDocumentDataProvider,
  CotizacionPdfRenderer,
} from "../ports/CotizacionDocumentPorts";

export class GenerateCotizacionPdfUseCase {
  constructor(
    private readonly cotizacionDocumentDataProvider: CotizacionDocumentDataProvider,
    private readonly cotizacionPdfRenderer: CotizacionPdfRenderer,
  ) {}

  async execute(id: number) {
    const data = await this.cotizacionDocumentDataProvider.getCotizacionDocumentData(id);
    if (!data) {
      return { type: "not_found" as const };
    }

    const pdfBuffer = await this.cotizacionPdfRenderer.render(data.cotizacion, data.detalles);

    return {
      type: "ok" as const,
      cotizacion: data.cotizacion,
      pdfBuffer,
    };
  }
}
