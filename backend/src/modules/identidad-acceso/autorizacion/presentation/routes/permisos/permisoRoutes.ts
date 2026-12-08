import { Router } from "express";

import type { IdentityAccessApi } from "../../../../IdentityAccessApi";
import { PermisoController } from "../../controllers/permisos/PermisoController";

export const createPermisoRoutes = (access: IdentityAccessApi, controller: PermisoController) => {
  const router = Router();

  // Orden importa: rutas específicas antes que /:param
  router.get("/modulos-disponibles", access.authenticate(), controller.modulosDisponibles);
  router.get("/catalogo", access.authenticate(), access.requireAdmin, controller.catalogo);
  router.get("/mis-permisos/actual", access.authenticate(), controller.misPermisos);
  router.get("/:usuarioId", access.authenticate(), access.requireAdmin, controller.getByUsuario);
  router.put("/:usuarioId", access.authenticate(), access.requireAdmin, controller.update);
  router.post("/verificar", access.authenticate(), controller.verificar);

  return router;
};
