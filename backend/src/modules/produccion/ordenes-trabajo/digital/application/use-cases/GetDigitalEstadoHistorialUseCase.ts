import type { IEstadoOrdenDigitalRepository } from '../../domain/repositories/IEstadoOrdenDigitalRepository';
import { EstadoOrdenDigitalHistorialData } from '../../domain/entities/types';

export class GetDigitalEstadoHistorialUseCase {
  constructor(private readonly repo: IEstadoOrdenDigitalRepository) {}

  async execute(ordenTrabajoId: number): Promise<EstadoOrdenDigitalHistorialData[]> {
    return await this.repo.getHistoryByOrdenId(ordenTrabajoId);
  }
}
