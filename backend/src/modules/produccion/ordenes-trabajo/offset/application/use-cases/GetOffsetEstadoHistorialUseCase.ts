import type { IEstadoOrdenOffsetRepository } from '../../domain/repositories/IEstadoOrdenOffsetRepository';
import { EstadoOrdenOffsetHistorialData } from '../../domain/entities/types';

export class GetOffsetEstadoHistorialUseCase {
  constructor(private readonly repo: IEstadoOrdenOffsetRepository) {}

  async execute(ordenTrabajoId: number): Promise<EstadoOrdenOffsetHistorialData[]> {
    return await this.repo.getHistoryByOrdenId(ordenTrabajoId);
  }
}
