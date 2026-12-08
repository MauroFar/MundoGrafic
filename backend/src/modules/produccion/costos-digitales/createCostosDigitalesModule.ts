import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { AdministrarCatalogosDigitalesUseCase } from "./application/use-cases/AdministrarCatalogosDigitalesUseCase";
import { GestionarConfiguracionComercialUseCase } from "./application/use-cases/GestionarConfiguracionComercialUseCase";
import { PgDigitalCostosRepository } from "./infrastructure/persistence/repositories/PgDigitalCostosRepository";
import { DigitalCostosController } from "./presentation/controllers/DigitalCostosController";
import { createDigitalCostosRoutes } from "./presentation/routes/digitalCostosRoutes";

export interface CostosDigitalesModule {
  routes: ReturnType<typeof createDigitalCostosRoutes>;
}

export const createCostosDigitalesModule = (database: Database, access: IdentityAccessApi): CostosDigitalesModule => {
  const repository = new PgDigitalCostosRepository(database);
  const catalogos = new AdministrarCatalogosDigitalesUseCase(repository);
  const configuracionComercial = new GestionarConfiguracionComercialUseCase(repository);
  const controller = new DigitalCostosController(catalogos, configuracionComercial);

  return { routes: createDigitalCostosRoutes(controller, access) };
};
