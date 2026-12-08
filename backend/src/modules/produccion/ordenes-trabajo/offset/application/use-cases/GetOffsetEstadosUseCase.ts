import type { IEstadoOrdenOffsetRepository } from '../../domain/repositories/IEstadoOrdenOffsetRepository';
import { EstadoOrdenOffsetData } from '../../domain/entities/types';

export class GetOffsetEstadosUseCase {
  constructor(private readonly repo: IEstadoOrdenOffsetRepository) {}

  async execute(): Promise<EstadoOrdenOffsetData[]> {
    return await this.repo.getActiveStates();
  }
}
