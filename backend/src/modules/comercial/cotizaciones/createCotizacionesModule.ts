import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { ApproveCotizacionUseCase } from "./application/use-cases/ApproveCotizacionUseCase";
import { CreateCotizacionDetalleUseCase } from "./application/use-cases/CreateCotizacionDetalleUseCase";
import { CreateCotizacionUseCase } from "./application/use-cases/CreateCotizacionUseCase";
import { DeleteCotizacionUseCase } from "./application/use-cases/DeleteCotizacionUseCase";
import { GenerateCotizacionPdfUseCase } from "./application/use-cases/GenerateCotizacionPdfUseCase";
import { GetCotizacionByIdUseCase } from "./application/use-cases/GetCotizacionByIdUseCase";
import { GetCotizacionDetallesUseCase } from "./application/use-cases/GetCotizacionDetallesUseCase";
import { GetNextCotizacionCodeUseCase } from "./application/use-cases/GetNextCotizacionCodeUseCase";
import { ListCotizacionesUseCase } from "./application/use-cases/ListCotizacionesUseCase";
import { PreviewCotizacionPdfUseCase } from "./application/use-cases/PreviewCotizacionPdfUseCase";
import { RejectCotizacionUseCase } from "./application/use-cases/RejectCotizacionUseCase";
import { ReplaceCotizacionDetallesUseCase } from "./application/use-cases/ReplaceCotizacionDetallesUseCase";
import { SendCotizacionEmailUseCase } from "./application/use-cases/SendCotizacionEmailUseCase";
import { UpdateCotizacionUseCase } from "./application/use-cases/UpdateCotizacionUseCase";
import type { CotizacionesOrdenesApi } from "./application/ports/CotizacionesOrdenesApi";
import { PgCotizacionCodeRepository } from "./infrastructure/persistence/PgCotizacionCodeRepository";
import { PgCotizacionCommandRepository } from "./infrastructure/persistence/PgCotizacionCommandRepository";
import { PgCotizacionDetalleRepository } from "./infrastructure/persistence/PgCotizacionDetalleRepository";
import { PgCotizacionQueryRepository } from "./infrastructure/persistence/PgCotizacionQueryRepository";
import { CotizacionDocumentDataService } from "./infrastructure/services/CotizacionDocumentDataService";
import { CotizacionEmailService } from "./infrastructure/services/CotizacionEmailService";
import { CotizacionPdfRendererService } from "./infrastructure/services/CotizacionPdfService";
import { CotizacionCodeController } from "./presentation/controllers/CotizacionCodeController";
import { CotizacionCommandController } from "./presentation/controllers/CotizacionCommandController";
import { CotizacionDetalleController } from "./presentation/controllers/CotizacionDetalleController";
import { CotizacionDocumentController } from "./presentation/controllers/CotizacionDocumentController";
import { CotizacionQueryController } from "./presentation/controllers/CotizacionQueryController";
import { createCotizacionesModuleRoutes } from "./presentation/routes/cotizacionesModuleRoutes";

export interface CotizacionesModule {
  routes: ReturnType<typeof createCotizacionesModuleRoutes>;
  ordenesApi: CotizacionesOrdenesApi;
}

export const createCotizacionesModule = (database: Database, access: IdentityAccessApi): CotizacionesModule => {
  const codeRepository = new PgCotizacionCodeRepository(database);
  const queryRepository = new PgCotizacionQueryRepository(database);
  const commandRepository = new PgCotizacionCommandRepository(database);
  const detailRepository = new PgCotizacionDetalleRepository(database);
  const documentDataService = new CotizacionDocumentDataService(database);
  const emailService = new CotizacionEmailService(database);
  const pdfRenderer = new CotizacionPdfRendererService();

  const controllers = {
    codigo: new CotizacionCodeController(new GetNextCotizacionCodeUseCase(codeRepository)),
    consulta: new CotizacionQueryController(
      new ListCotizacionesUseCase(queryRepository),
      new GetCotizacionByIdUseCase(queryRepository),
    ),
    comandos: new CotizacionCommandController(
      new CreateCotizacionUseCase(commandRepository),
      new UpdateCotizacionUseCase(commandRepository),
      new DeleteCotizacionUseCase(commandRepository),
      new ApproveCotizacionUseCase(commandRepository),
      new RejectCotizacionUseCase(commandRepository),
    ),
    detalles: new CotizacionDetalleController(
      new GetCotizacionDetallesUseCase(detailRepository),
      new CreateCotizacionDetalleUseCase(detailRepository),
      new ReplaceCotizacionDetallesUseCase(detailRepository),
    ),
    documentos: new CotizacionDocumentController(
      new GenerateCotizacionPdfUseCase(documentDataService, pdfRenderer),
      new SendCotizacionEmailUseCase(documentDataService, pdfRenderer, emailService),
      new PreviewCotizacionPdfUseCase(pdfRenderer),
    ),
  };

  return {
    routes: createCotizacionesModuleRoutes(access, controllers),
    ordenesApi: queryRepository,
  };
};
