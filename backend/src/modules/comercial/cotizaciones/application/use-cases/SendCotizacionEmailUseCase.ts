import type {
  CotizacionDocumentDataProvider,
  CotizacionPdfRenderer,
} from "../ports/CotizacionDocumentPorts";
import type { CotizacionEmailSender, DestinatarioEmail } from "../ports/CotizacionEmailSender";

export interface SendCotizacionEmailCommand {
  cotizacionId: number;
  userId: number;
  email: string;
  asunto?: string;
  mensaje?: string;
  nombrePDF?: string;
  destinatarios?: DestinatarioEmail[];
}

export class SendCotizacionEmailUseCase {
  constructor(
    private readonly cotizacionDocumentDataProvider: CotizacionDocumentDataProvider,
    private readonly cotizacionPdfRenderer: CotizacionPdfRenderer,
    private readonly cotizacionEmailSender: CotizacionEmailSender,
  ) {}

  async execute(command: SendCotizacionEmailCommand) {
    const data = await this.cotizacionDocumentDataProvider.getCotizacionDocumentData(command.cotizacionId);
    if (!data) {
      return { type: "not_found" as const };
    }

    const pdfBuffer = await this.cotizacionPdfRenderer.render(data.cotizacion, data.detalles);

    await this.cotizacionEmailSender.sendCotizacionEmail({
      userId: command.userId,
      defaultEmail: command.email,
      asunto: command.asunto,
      mensaje: command.mensaje,
      nombrePDF: command.nombrePDF || "",
      codigoCotizacion: data.cotizacion.codigo_cotizacion,
      destinatarios: command.destinatarios,
      pdfBuffer,
    });

    return { type: "ok" as const };
  }
}
