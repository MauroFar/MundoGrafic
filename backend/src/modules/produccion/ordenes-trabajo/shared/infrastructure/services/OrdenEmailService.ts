import nodemailer from "nodemailer";
import type {
  OrdenEmailSender,
  SendOrdenPdfEmailInput,
} from "../../application/ports/OrdenTrabajoServices";

export type { SendOrdenPdfEmailInput } from "../../application/ports/OrdenTrabajoServices";

export class OrdenEmailService implements OrdenEmailSender {
  private readonly transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.example.com",
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER || "",
      pass: process.env.SMTP_PASS || "",
    },
  });

  async sendOrdenPdf(input: SendOrdenPdfEmailInput): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || "no-reply@mundografic.com",
      to: input.to,
      subject: input.subject,
      text: input.text,
      attachments: [{
        filename: input.filename,
        content: input.pdf,
        contentType: "application/pdf",
      }],
    });
  }
}
