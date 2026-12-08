import { Router } from "express";
import type { Database } from "../../db/database";
import type { IdentityAccessApi } from "../identidad-acceso";
import { createClientesModule } from "./clientes";
import { createCotizacionesModule } from "./cotizaciones";

export interface ComercialModule {
  routes: Router;
  cotizacionesParaOrdenes: ReturnType<typeof createCotizacionesModule>["ordenesApi"];
}

export const createComercialModule = (database: Database, access: IdentityAccessApi): ComercialModule => {
  const router = Router();
  const clientes = createClientesModule(database, access);
  const cotizaciones = createCotizacionesModule(database, access);

  router.use("/clientes", clientes.routes);
  router.use(cotizaciones.routes);

  return {
    routes: router,
    cotizacionesParaOrdenes: cotizaciones.ordenesApi,
  };
};
