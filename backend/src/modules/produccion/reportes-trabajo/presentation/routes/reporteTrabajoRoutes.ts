import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { ReporteTrabajoController } from "../controllers/ReporteTrabajoController";

export const createReporteTrabajoRoutes = (controller: ReporteTrabajoController, access: IdentityAccessApi) => {
  const router = Router();

  router.get("/catalogos", access.authenticate(), access.requirePermission("reportes", "leer"), controller.catalogos);
  router.get("/mi-contexto", access.authenticate(), controller.miContexto);
  router.get("/fechas", access.authenticate(), access.requirePermission("reportes", "leer"), controller.fechas);
  router.get("/", access.authenticate(), access.requirePermission("reportes", "leer"), controller.listar);
  router.post("/", access.authenticate(), access.requirePermission("reportes", "crear"), controller.crear);
  router.put("/:id", access.authenticate(), access.requirePermission("reportes", "editar"), controller.editar);
  router.delete("/:id", access.authenticate(), access.requirePermission("reportes", "eliminar"), controller.eliminar);

  return router;
};
