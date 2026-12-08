import { CertificadoRepository } from "../../domain/repositories/CertificadoRepository";

export class ListCertificadosUseCase {
  constructor(private readonly repo: CertificadoRepository) {}
  async execute() { return this.repo.findAll(); }
}
