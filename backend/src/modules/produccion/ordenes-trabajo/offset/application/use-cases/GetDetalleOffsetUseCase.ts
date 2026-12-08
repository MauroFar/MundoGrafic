import type { IOrdenOffsetRepository } from '../../domain/repositories/IOrdenOffsetRepository';
import { DetalleOrdenOffsetData } from '../../domain/entities/types';

export class GetDetalleOffsetUseCase {
  constructor(private readonly repo: IOrdenOffsetRepository) {}

  async execute(ordenTrabajoId: number): Promise<DetalleOrdenOffsetData | null> {
    return await this.repo.findDetalleByOrdenId(ordenTrabajoId);
  }
}
