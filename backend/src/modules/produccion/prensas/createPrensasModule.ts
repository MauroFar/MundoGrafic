import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreatePrensaUseCase } from "./application/use-cases/CreatePrensaUseCase";
import { DeactivatePrensaUseCase } from "./application/use-cases/DeactivatePrensaUseCase";
import { ListPrensasUseCase } from "./application/use-cases/ListPrensasUseCase";
import { UpdatePrensaUseCase } from "./application/use-cases/UpdatePrensaUseCase";
import { PgPrensaRepository } from "./infrastructure/persistence/repositories/PgPrensaRepository";
import { PrensaController } from "./presentation/controllers/PrensaController";
import { createPrensaRoutes } from "./presentation/routes/prensaRoutes";

export interface PrensasModule {
  routes: ReturnType<typeof createPrensaRoutes>;
}

export const createPrensasModule = (
  database: Database,
  access: IdentityAccessApi,
): PrensasModule => {
  const repository = new PgPrensaRepository(database);
  const controller = new PrensaController(
    new ListPrensasUseCase(repository),
    new CreatePrensaUseCase(repository),
    new UpdatePrensaUseCase(repository),
    new DeactivatePrensaUseCase(repository),
  );

  return { routes: createPrensaRoutes(access, controller) };
};
