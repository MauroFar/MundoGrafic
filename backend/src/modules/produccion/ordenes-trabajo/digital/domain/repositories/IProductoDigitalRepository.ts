import type {
  CreateProductoDigitalInput,
  ProductoOrdenDigitalData,
} from "../entities/types";

export interface IProductoDigitalRepository {
  create(input: CreateProductoDigitalInput): Promise<ProductoOrdenDigitalData>;
  listByOrden(ordenTrabajoId: number): Promise<ProductoOrdenDigitalData[]>;
}
