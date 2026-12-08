import type { IProductoOffsetRepository } from '../../domain/repositories/IProductoOffsetRepository';
import { ProductoOrdenOffsetData } from '../../domain/entities/types';

export class GetProductosOffsetUseCase {
  constructor(private readonly repo: IProductoOffsetRepository) {}

  async execute(ordenTrabajoId: number): Promise<ProductoOrdenOffsetData[]> {
    return await this.repo.listByOrden(ordenTrabajoId);
  }
}
