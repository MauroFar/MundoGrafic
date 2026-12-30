import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { GestionarCostosOffsetUseCase } from "./application/use-cases/GestionarCostosOffsetUseCase";
import { PgOffsetCostosRepository } from "./infrastructure/persistence/PgOffsetCostosRepository";
import { OffsetCostosController } from "./presentation/controllers/OffsetCostosController";
import { createOffsetCostosRoutes } from "./presentation/routes/offsetCostosRoutes";

export interface CostosOffsetModule {
  routes: ReturnType<typeof createOffsetCostosRoutes>;
}

export const createCostosOffsetModule = (
  database: Database,
  access: IdentityAccessApi,
): CostosOffsetModule => {
  const repository = new PgOffsetCostosRepository(database);
  const costos = new GestionarCostosOffsetUseCase(repository);
  const controller = new OffsetCostosController(costos);

  return { routes: createOffsetCostosRoutes(controller, access) };
};
