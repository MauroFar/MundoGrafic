import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { CreateCertificadoUseCase } from "./application/use-cases/CreateCertificadoUseCase";
import { DeleteCertificadoUseCase } from "./application/use-cases/DeleteCertificadoUseCase";
import { GenerateCertificadoPdfUseCase } from "./application/use-cases/GenerateCertificadoPdfUseCase";
import { GetCaracteristicasCatalogoUseCase } from "./application/use-cases/GetCaracteristicasCatalogoUseCase";
import { GetCertificadoByIdUseCase } from "./application/use-cases/GetCertificadoByIdUseCase";
import { GetNextCertificadoNumberUseCase } from "./application/use-cases/GetNextCertificadoNumberUseCase";
import { ListCertificadosUseCase } from "./application/use-cases/ListCertificadosUseCase";
import { PreviewCertificadoPdfUseCase } from "./application/use-cases/PreviewCertificadoPdfUseCase";
import { UpdateCertificadoUseCase } from "./application/use-cases/UpdateCertificadoUseCase";
import { PgCertificadoRepository } from "./infrastructure/persistence/repositories/PgCertificadoRepository";
import { CertificadoPdfService } from "./infrastructure/services/CertificadoPdfService";
import { CertificadoController } from "./presentation/controllers/CertificadoController";
import { createCertificadoRoutes } from "./presentation/routes/certificadoRoutes";

export interface CertificadosModule {
  routes: ReturnType<typeof createCertificadoRoutes>;
}

export const createCertificadosModule = (database: Database, access: IdentityAccessApi): CertificadosModule => {
  const repository = new PgCertificadoRepository(database);
  const pdfRenderer = new CertificadoPdfService();
  const controller = new CertificadoController(
    new ListCertificadosUseCase(repository),
    new GetCertificadoByIdUseCase(repository),
    new GetNextCertificadoNumberUseCase(repository),
    new GetCaracteristicasCatalogoUseCase(repository),
    new CreateCertificadoUseCase(repository),
    new UpdateCertificadoUseCase(repository),
    new DeleteCertificadoUseCase(repository),
    new GenerateCertificadoPdfUseCase(repository, pdfRenderer),
    new PreviewCertificadoPdfUseCase(repository, pdfRenderer),
  );

  return { routes: createCertificadoRoutes(controller, access) };
};
