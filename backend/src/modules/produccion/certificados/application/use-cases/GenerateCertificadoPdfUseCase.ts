import { AppError } from "../../../../../shared/errors/AppError";
import { CertificadoRepository } from "../../domain/repositories/CertificadoRepository";
import type { CertificadoPdfRenderer } from "../ports/CertificadoPdfRenderer";

export class GenerateCertificadoPdfUseCase {
  constructor(
    private readonly repo: CertificadoRepository,
    private readonly pdfService: CertificadoPdfRenderer,
  ) {}

  async execute(id: number): Promise<{ buffer: Buffer; numero: string }> {
    const certificado = await this.repo.findById(id);
    if (!certificado) throw new AppError("Certificado no encontrado", 404);

    const logoBase64 = await this.pdfService.loadLogo();
    const firmaBase64 = await this.pdfService.loadFirmaPorNombre(certificado.inspeccionado_por ?? null);
    const html = this.pdfService.generateHtml(certificado, certificado.caracteristicas ?? [], logoBase64, firmaBase64);
    const buffer = await this.pdfService.generatePdf(html);

    return { buffer, numero: certificado.numero_certificado ?? String(id) };
  }
}
