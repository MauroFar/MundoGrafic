import type { IEstadoOrdenDigitalRepository } from '../../domain/repositories/IEstadoOrdenDigitalRepository';
import { EstadoOrdenDigitalData } from '../../domain/entities/types';

export class GetDigitalEstadosUseCase {
  constructor(private readonly repo: IEstadoOrdenDigitalRepository) {}

  async execute(): Promise<EstadoOrdenDigitalData[]> {
    return await this.repo.getActiveStates();
  }
}
