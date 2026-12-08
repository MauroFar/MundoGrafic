import type { ReporteTrabajoRepository } from "../../domain/repositories/ReporteTrabajoRepository";

export class GetContextoReporteUsuarioUseCase {
  constructor(private readonly repository: ReporteTrabajoRepository) {}

  execute(userId: number) {
    return this.repository.getContextoUsuario(userId);
  }
}
