export interface DestinatarioEmail {
  email: string;
  tipo: "to" | "cc" | "bcc";
  nombre?: string;
}

export interface SendCotizacionEmailInput {
  userId: number;
  defaultEmail: string;
  asunto?: string;
  mensaje?: string;
  nombrePDF: string;
  codigoCotizacion: string;
  destinatarios?: DestinatarioEmail[];
  pdfBuffer: Buffer;
}

export interface CotizacionEmailSender {
  sendCotizacionEmail(input: SendCotizacionEmailInput): Promise<void>;
}
