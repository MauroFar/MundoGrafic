import type { ListaPedidoRepository } from "../../domain/repositories/ListaPedidoRepository";
import type { TipoPedido } from "../../domain/entities/ListaPedido";

export class ListPedidosUseCase {
  constructor(private readonly repo: ListaPedidoRepository) {}
  async execute(tipo?: TipoPedido, cotizacionId?: number) {
    return this.repo.findAll(tipo, cotizacionId);
  }
}
