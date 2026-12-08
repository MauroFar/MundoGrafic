import { Router } from "express";

import type { IdentityAccessApi } from "../../../../IdentityAccessApi";
import { RolController } from "../../controllers/roles/RolController";

export const createRolRoutes = (access: IdentityAccessApi, controller: RolController) => {
  const router = Router();

  router.get("/", access.authenticate(), controller.listarActivos);
  router.get("/all", access.authenticate(), access.requireAdmin, controller.listarTodos);
  router.get("/:id", access.authenticate(), access.requireAdmin, controller.obtenerPorId);
  router.post("/", access.authenticate(), access.requireAdmin, controller.crear);
  router.put("/:id", access.authenticate(), access.requireAdmin, controller.editar);
  router.delete("/:id", access.authenticate(), access.requireAdmin, controller.eliminar);

  return router;
};
