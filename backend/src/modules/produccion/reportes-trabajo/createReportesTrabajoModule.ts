import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateReporteUseCase } from "./application/use-cases/CreateReporteUseCase";
import { DeleteReporteUseCase } from "./application/use-cases/DeleteReporteUseCase";
import { GetFechasReporteUseCase } from "./application/use-cases/GetFechasReporteUseCase";
import { GetReporteCatalogosUseCase } from "./application/use-cases/GetReporteCatalogosUseCase";
import { GetContextoReporteUsuarioUseCase } from "./application/use-cases/GetContextoReporteUsuarioUseCase";
import { ListReportesUseCase } from "./application/use-cases/ListReportesUseCase";
import { UpdateReporteUseCase } from "./application/use-cases/UpdateReporteUseCase";
import { PgReporteTrabajoRepository } from "./infrastructure/persistence/repositories/PgReporteTrabajoRepository";
import { ReporteTrabajoController } from "./presentation/controllers/ReporteTrabajoController";
import { createReporteTrabajoRoutes } from "./presentation/routes/reporteTrabajoRoutes";

export interface ReportesTrabajoModule {
  routes: ReturnType<typeof createReporteTrabajoRoutes>;
}

export const createReportesTrabajoModule = (database: Database, access: IdentityAccessApi): ReportesTrabajoModule => {
  const repository = new PgReporteTrabajoRepository(database);
  const controller = new ReporteTrabajoController(
    new ListReportesUseCase(repository),
    new CreateReporteUseCase(repository),
    new UpdateReporteUseCase(repository),
    new DeleteReporteUseCase(repository),
    new GetFechasReporteUseCase(repository),
    new GetReporteCatalogosUseCase(repository),
    new GetContextoReporteUsuarioUseCase(repository),
  );

  return { routes: createReporteTrabajoRoutes(controller, access) };
};
