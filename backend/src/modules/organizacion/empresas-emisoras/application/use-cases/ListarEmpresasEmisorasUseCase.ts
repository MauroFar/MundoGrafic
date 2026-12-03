import type { EmpresaEmisoraRepository } from "../../domain/repositories/EmpresaEmisoraRepository";

export class ListarEmpresasEmisorasUseCase {
  constructor(private readonly repository: EmpresaEmisoraRepository) {}

  execute() {
    return this.repository.findAll();
  }
}
