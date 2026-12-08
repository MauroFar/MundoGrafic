import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { Router } from "express";
import { createOrdenDigitalRoutes } from "../../digital/presentation/routes/digitalRoutes";
import { createOrdenOffsetRoutes } from "../../offset/presentation/routes/offsetRoutes";
import { createOrdenTrabajoCoreRoutes } from "./ordenTrabajoCoreRoutes";
import { createOrdenTrabajoProductionRoutes } from "./ordenTrabajoProductionRoutes";
import type { OrdenTrabajoCoreController } from "../controllers/OrdenTrabajoCoreController";
import type { OrdenTrabajoProductionController } from "../controllers/OrdenTrabajoProductionController";
import type { OrdenDigitalController } from "../../digital/presentation/controllers/OrdenDigitalController";
import type { OrdenOffsetController } from "../../offset/presentation/controllers/OrdenOffsetController";

export interface OrdenTrabajoControllers {
  core: OrdenTrabajoCoreController;
  production: OrdenTrabajoProductionController;
  digital: OrdenDigitalController;
  offset: OrdenOffsetController;
}

export const createOrdenesTrabajoModuleRoutes = (
  access: IdentityAccessApi,
  controllers: OrdenTrabajoControllers,
) => {
  const router = Router();
  router.use(createOrdenTrabajoCoreRoutes(access, controllers.core));
  router.use(createOrdenTrabajoProductionRoutes(access, controllers.production));
  router.use("/digital", createOrdenDigitalRoutes(access, controllers.digital));
  router.use("/offset", createOrdenOffsetRoutes(access, controllers.offset));
  return router;
};
