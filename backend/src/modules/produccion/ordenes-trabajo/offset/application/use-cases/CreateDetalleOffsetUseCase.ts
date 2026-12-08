import type { IOrdenOffsetRepository } from '../../domain/repositories/IOrdenOffsetRepository';
import { CreateDetalleOffsetInput, DetalleOrdenOffsetData } from '../../domain/entities/types';

export class CreateDetalleOffsetUseCase {
  constructor(private readonly repo: IOrdenOffsetRepository) {}

  async execute(input: CreateDetalleOffsetInput): Promise<DetalleOrdenOffsetData> {
    return await this.repo.createDetalle(input);
  }
}
