import { Router } from "express";

import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { AreaController } from "../controllers/AreaController";

export const createAreaRoutes = (controller: AreaController, access: IdentityAccessApi) => {
  const router = Router();

  router.get("/", access.authenticate(), controller.listarActivas);
  router.get("/all", access.authenticate(), access.requireAdmin, controller.listarTodas);
  router.get("/:id", access.authenticate(), access.requireAdmin, controller.obtenerPorId);
  router.post("/", access.authenticate(), access.requireAdmin, controller.crear);
  router.put("/:id", access.authenticate(), access.requireAdmin, controller.editar);
  router.delete("/:id", access.authenticate(), access.requireAdmin, controller.eliminar);

  return router;
};
