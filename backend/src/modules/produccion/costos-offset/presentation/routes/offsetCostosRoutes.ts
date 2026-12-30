import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { OffsetCostosController } from "../controllers/OffsetCostosController";

export const createOffsetCostosRoutes = (
  controller: OffsetCostosController,
  access: IdentityAccessApi,
) => {
  const router = Router();

  router.use(access.authenticate());

  router.get("/tipos-trabajo", controller.listarTiposTrabajo);
  router.post("/tipos-trabajo", access.requireAdmin, controller.crearTipoTrabajo);
  router.put("/tipos-trabajo/:id", access.requireAdmin, controller.actualizarTipoTrabajo);
  router.delete("/tipos-trabajo/:id", access.requireAdmin, controller.eliminarTipoTrabajo);

  router.get("/parametros", controller.listarParametros);
  router.post("/parametros", access.requireAdmin, controller.crearParametro);
  router.put("/parametros/:id", access.requireAdmin, controller.actualizarParametro);
  router.delete("/parametros/:id", access.requireAdmin, controller.eliminarParametro);

  router.get("/maquinas", controller.listarMaquinas);
  router.post("/maquinas", access.requireAdmin, controller.crearMaquina);
  router.put("/maquinas/:id", access.requireAdmin, controller.actualizarMaquina);
  router.delete("/maquinas/:id", access.requireAdmin, controller.eliminarMaquina);

  return router;
};
