import type { ReporteTrabajoRepository } from "../../domain/repositories/ReporteTrabajoRepository";
import type { ReporteTrabajoFilters } from "../../domain/entities/ReporteTrabajo";

export class ListReportesUseCase {
  constructor(private readonly repo: ReporteTrabajoRepository) {}
  async execute(filters: ReporteTrabajoFilters) {
    return this.repo.findByFilters(filters);
  }
}
