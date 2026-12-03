import { UsuarioRepository } from "../../domain/repositories/UsuarioRepository";

export class ListVendedoresUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async execute() {
    return this.usuarioRepository.findVendedores();
  }
}
