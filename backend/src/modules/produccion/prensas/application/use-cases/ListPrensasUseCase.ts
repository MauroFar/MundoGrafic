import type { PrensaRepository } from "../../domain/repositories/PrensaRepository";

export class ListPrensasUseCase {
  constructor(private readonly repo: PrensaRepository) {}
  async execute(soloActivas = true) {
    return soloActivas ? this.repo.findAllActive() : this.repo.findAll();
  }
}
