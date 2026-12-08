import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateClienteUseCase } from "./application/use-cases/CreateClienteUseCase";
import { DeleteClienteUseCase } from "./application/use-cases/DeleteClienteUseCase";
import { GetClienteByIdUseCase } from "./application/use-cases/GetClienteByIdUseCase";
import { ListClientesUseCase } from "./application/use-cases/ListClientesUseCase";
import { SearchClientesUseCase } from "./application/use-cases/SearchClientesUseCase";
import { UpdateClienteUseCase } from "./application/use-cases/UpdateClienteUseCase";
import { PgClienteRepository } from "./infrastructure/persistence/repositories/PgClienteRepository";
import { ClienteController } from "./presentation/controllers/ClienteController";
import { createClienteRoutes } from "./presentation/routes/clienteRoutes";

export interface ClientesModule {
  routes: ReturnType<typeof createClienteRoutes>;
}

export const createClientesModule = (database: Database, access: IdentityAccessApi): ClientesModule => {
  const repository = new PgClienteRepository(database);
  const controller = new ClienteController(
    new ListClientesUseCase(repository),
    new SearchClientesUseCase(repository),
    new GetClienteByIdUseCase(repository),
    new CreateClienteUseCase(repository),
    new UpdateClienteUseCase(repository),
    new DeleteClienteUseCase(repository),
  );

  return {
    routes: createClienteRoutes(controller, access),
  };
};
