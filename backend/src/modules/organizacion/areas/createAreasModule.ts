import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateAreaUseCase } from "./application/use-cases/CreateAreaUseCase";
import { DeleteAreaUseCase } from "./application/use-cases/DeleteAreaUseCase";
import { GetActiveAreasUseCase } from "./application/use-cases/GetActiveAreasUseCase";
import { GetAllAreasUseCase } from "./application/use-cases/GetAllAreasUseCase";
import { GetAreaByIdUseCase } from "./application/use-cases/GetAreaByIdUseCase";
import { UpdateAreaUseCase } from "./application/use-cases/UpdateAreaUseCase";
import { PgAreaRepository } from "./infrastructure/persistence/repositories/PgAreaRepository";
import { AreaController } from "./presentation/controllers/AreaController";
import { createAreaRoutes } from "./presentation/routes/areaRoutes";

export interface AreasModule {
  routes: ReturnType<typeof createAreaRoutes>;
}

export const createAreasModule = (database: Database, access: IdentityAccessApi): AreasModule => {
  const repository = new PgAreaRepository(database);
  const controller = new AreaController(
    new GetActiveAreasUseCase(repository),
    new GetAllAreasUseCase(repository),
    new GetAreaByIdUseCase(repository),
    new CreateAreaUseCase(repository),
    new UpdateAreaUseCase(repository),
    new DeleteAreaUseCase(repository),
  );

  return { routes: createAreaRoutes(controller, access) };
};
