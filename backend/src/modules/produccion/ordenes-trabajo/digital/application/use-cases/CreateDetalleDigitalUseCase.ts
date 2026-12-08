import type { IOrdenDigitalRepository } from '../../domain/repositories/IOrdenDigitalRepository';
import { CreateDetalleDigitalInput, DetalleOrdenDigitalData } from '../../domain/entities/types';

export class CreateDetalleDigitalUseCase {
  constructor(private readonly repo: IOrdenDigitalRepository) {}

  async execute(input: CreateDetalleDigitalInput): Promise<DetalleOrdenDigitalData> {
    return await this.repo.createDetalle(input);
  }
}
