import { CertificadoRepository } from "../../domain/repositories/CertificadoRepository";

export class GetCaracteristicasCatalogoUseCase {
  constructor(private readonly repo: CertificadoRepository) {}
  async execute() { return this.repo.getCatalogoCar(); }
}
