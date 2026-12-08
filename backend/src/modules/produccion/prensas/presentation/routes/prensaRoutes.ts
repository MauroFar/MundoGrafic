import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { PrensaController } from "../controllers/PrensaController";

export const createPrensaRoutes = (
  access: IdentityAccessApi,
  controller: PrensaController,
) => {
  const router = Router();

  router.get("/", access.authenticate(), controller.listar);
  router.get("/todas", access.authenticate(), controller.listarTodas);
  router.post("/", access.authenticate(), controller.crear);
  router.put("/:id", access.authenticate(), controller.editar);
  router.delete("/:id", access.authenticate(), controller.desactivar);

  return router;
};
