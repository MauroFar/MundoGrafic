import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateInstruccionOffsetUseCase } from "./application/use-cases/CreateInstruccionOffsetUseCase";
import { ListInstruccionesOffsetUseCase } from "./application/use-cases/ListInstruccionesOffsetUseCase";
import { PgInstruccionOffsetRepository } from "./infrastructure/persistence/repositories/PgInstruccionOffsetRepository";
import { InstruccionOffsetController } from "./presentation/controllers/InstruccionOffsetController";
import { createInstruccionOffsetRoutes } from "./presentation/routes/instruccionOffsetRoutes";

export interface InstruccionesOffsetModule {
  routes: ReturnType<typeof createInstruccionOffsetRoutes>;
}

export const createInstruccionesOffsetModule = (
  database: Database,
  access: IdentityAccessApi,
): InstruccionesOffsetModule => {
  const repository = new PgInstruccionOffsetRepository(database);
  const controller = new InstruccionOffsetController(
    new ListInstruccionesOffsetUseCase(repository),
    new CreateInstruccionOffsetUseCase(repository),
  );

  return { routes: createInstruccionOffsetRoutes(access, controller) };
};
