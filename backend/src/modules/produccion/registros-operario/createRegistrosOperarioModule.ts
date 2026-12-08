import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateRegistroOperarioUseCase } from "./application/use-cases/CreateRegistroOperarioUseCase";
import { ListRegistrosOperarioUseCase } from "./application/use-cases/ListRegistrosOperarioUseCase";
import { PgRegistroOperarioRepository } from "./infrastructure/persistence/repositories/PgRegistroOperarioRepository";
import { RegistroOperarioController } from "./presentation/controllers/RegistroOperarioController";
import { createRegistroOperarioRoutes } from "./presentation/routes/registroOperarioRoutes";

export interface RegistrosOperarioModule {
  routes: ReturnType<typeof createRegistroOperarioRoutes>;
}

export const createRegistrosOperarioModule = (
  database: Database,
  access: IdentityAccessApi,
): RegistrosOperarioModule => {
  const repository = new PgRegistroOperarioRepository(database);
  const controller = new RegistroOperarioController(
    new ListRegistrosOperarioUseCase(repository),
    new CreateRegistroOperarioUseCase(repository),
  );

  return { routes: createRegistroOperarioRoutes(access, controller) };
};
