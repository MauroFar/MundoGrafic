import type {
  CreateProductoOffsetInput,
  ProductoOrdenOffsetData,
} from "../entities/types";

export interface IProductoOffsetRepository {
  create(input: CreateProductoOffsetInput): Promise<ProductoOrdenOffsetData>;
  listByOrden(ordenTrabajoId: number): Promise<ProductoOrdenOffsetData[]>;
}
