import { RegistroOperarioRepository } from "../../domain/repositories/RegistroOperarioRepository";
import { RegistroOperarioFilters } from "../../domain/entities/RegistroOperario";

export class ListRegistrosOperarioUseCase {
  constructor(private readonly repo: RegistroOperarioRepository) {}
  async execute(filters: RegistroOperarioFilters) {
    return this.repo.findByFilters(filters);
  }
}
