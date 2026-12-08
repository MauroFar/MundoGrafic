import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreatePedidoUseCase } from "./application/use-cases/CreatePedidoUseCase";
import { DeletePedidoUseCase } from "./application/use-cases/DeletePedidoUseCase";
import { GetPedidoByIdUseCase } from "./application/use-cases/GetPedidoByIdUseCase";
import { ListPedidosUseCase } from "./application/use-cases/ListPedidosUseCase";
import { UpdatePedidoUseCase } from "./application/use-cases/UpdatePedidoUseCase";
import { PgListaPedidoRepository } from "./infrastructure/persistence/repositories/PgListaPedidoRepository";
import { ListaPedidoController } from "./presentation/controllers/ListaPedidoController";
import { createListaPedidoRoutes } from "./presentation/routes/listaPedidoRoutes";

export interface PedidosModule {
  routes: ReturnType<typeof createListaPedidoRoutes>;
}

export const createPedidosModule = (database: Database, access: IdentityAccessApi): PedidosModule => {
  const repository = new PgListaPedidoRepository(database);
  const controller = new ListaPedidoController(
    new ListPedidosUseCase(repository),
    new CreatePedidoUseCase(repository),
    new UpdatePedidoUseCase(repository),
    new DeletePedidoUseCase(repository),
    new GetPedidoByIdUseCase(repository),
  );

  return { routes: createListaPedidoRoutes(controller, access) };
};
