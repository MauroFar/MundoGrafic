import type { IProductoDigitalRepository } from '../../domain/repositories/IProductoDigitalRepository';
import { ProductoOrdenDigitalData } from '../../domain/entities/types';

export class GetProductosDigitalUseCase {
  constructor(private readonly repo: IProductoDigitalRepository) {}

  async execute(ordenTrabajoId: number): Promise<ProductoOrdenDigitalData[]> {
    return await this.repo.listByOrden(ordenTrabajoId);
  }
}
