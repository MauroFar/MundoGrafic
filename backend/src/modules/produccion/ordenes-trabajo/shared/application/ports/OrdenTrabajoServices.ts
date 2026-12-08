export interface SendOrdenPdfEmailInput {
  to: string;
  subject: string;
  text: string;
  filename: string;
  pdf: Buffer;
}

export interface OrdenEmailSender {
  sendOrdenPdf(input: SendOrdenPdfEmailInput): Promise<void>;
}

export interface OrdenPdfGenerator {
  getOrdenConDetalle(id: number): Promise<{ orden: any; detalle: any } | null>;
  generateEtiquetaPdfFromPayload(payload: any): Promise<Buffer>;
  generateDigitalPdfFromPayload(orden: any, detalle: any): Promise<Buffer>;
  generateOffsetPdfFromPayload(orden: any, detalle: any): Promise<Buffer>;
  generatePdf(id: number): Promise<Buffer | null>;
}
