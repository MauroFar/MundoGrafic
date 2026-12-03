import { UsuarioRepository } from "../../domain/repositories/UsuarioRepository";

export class ListUsuariosUseCase {
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  async execute() {
    return this.usuarioRepository.findAll();
  }
}
