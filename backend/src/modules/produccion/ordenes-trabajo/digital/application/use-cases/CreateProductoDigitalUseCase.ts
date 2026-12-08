import type { IProductoDigitalRepository } from '../../domain/repositories/IProductoDigitalRepository';
import { CreateProductoDigitalInput, ProductoOrdenDigitalData } from '../../domain/entities/types';

export class CreateProductoDigitalUseCase {
  constructor(private readonly repo: IProductoDigitalRepository) {}

  async execute(input: CreateProductoDigitalInput): Promise<ProductoOrdenDigitalData> {
    return await this.repo.create(input);
  }
}
