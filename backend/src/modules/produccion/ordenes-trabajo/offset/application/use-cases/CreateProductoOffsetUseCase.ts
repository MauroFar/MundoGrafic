import type { IProductoOffsetRepository } from '../../domain/repositories/IProductoOffsetRepository';
import { CreateProductoOffsetInput, ProductoOrdenOffsetData } from '../../domain/entities/types';

export class CreateProductoOffsetUseCase {
  constructor(private readonly repo: IProductoOffsetRepository) {}

  async execute(input: CreateProductoOffsetInput): Promise<ProductoOrdenOffsetData> {
    return await this.repo.create(input);
  }
}
