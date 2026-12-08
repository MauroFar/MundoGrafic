import type { CategoriaInstruccionOffset } from '../../domain/entities/InstruccionOffset';
import type { InstruccionOffsetRepository } from '../../domain/repositories/InstruccionOffsetRepository';

export class ListInstruccionesOffsetUseCase {
  constructor(private readonly repo: InstruccionOffsetRepository) {}

  execute(categoria: CategoriaInstruccionOffset) {
    return this.repo.findAll(categoria);
  }
}
