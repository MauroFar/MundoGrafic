import type { ClienteRepository } from "../../domain/repositories/ClienteRepository";

export class ListClientesUseCase {
  constructor(private readonly clienteRepository: ClienteRepository) {}

  async execute() {
    return this.clienteRepository.findAll();
  }
}
