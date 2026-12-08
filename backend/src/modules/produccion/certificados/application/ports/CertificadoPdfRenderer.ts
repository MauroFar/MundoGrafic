import type { Certificado, CertificadoMedicion } from "../../domain/entities/Certificado";

export interface CertificadoPdfRenderer {
  loadLogo(): Promise<string>;
  loadFirmaPorNombre(nombre: string | null | undefined): Promise<string>;
  generateHtml(
    certificado: Certificado,
    caracteristicas: CertificadoMedicion[],
    logoBase64: string,
    firmaAprobadoBase64?: string,
  ): string;
  generatePdf(html: string): Promise<Buffer>;
}
