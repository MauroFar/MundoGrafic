import type { IOrdenDigitalRepository } from '../../domain/repositories/IOrdenDigitalRepository';
import { DetalleOrdenDigitalData } from '../../domain/entities/types';

export class GetDetalleDigitalUseCase {
  constructor(private readonly repo: IOrdenDigitalRepository) {}

  async execute(ordenTrabajoId: number): Promise<DetalleOrdenDigitalData | null> {
    return await this.repo.findDetalleByOrdenId(ordenTrabajoId);
  }
}
