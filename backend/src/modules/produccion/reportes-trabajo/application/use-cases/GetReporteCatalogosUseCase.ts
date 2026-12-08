import type { ReporteTrabajoRepository } from "../../domain/repositories/ReporteTrabajoRepository";

export class GetReporteCatalogosUseCase {
  constructor(private readonly repository: ReporteTrabajoRepository) {}

  execute() {
    return this.repository.getCatalogos();
  }
}
