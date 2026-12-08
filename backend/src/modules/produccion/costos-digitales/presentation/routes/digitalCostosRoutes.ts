import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { DigitalCostosController } from "../controllers/DigitalCostosController";

export const createDigitalCostosRoutes = (controller: DigitalCostosController, access: IdentityAccessApi) => {
  const router = Router();

  router.use(access.authenticate());

  router.get("/tipo-productos", controller.listarTiposProducto);
  router.post("/tipo-productos", access.requireAdmin, controller.crearTipoProducto);
  router.put("/tipo-productos/:id", access.requireAdmin, controller.actualizarTipoProducto);
  router.delete("/tipo-productos/:id", access.requireAdmin, controller.eliminarTipoProducto);

  router.get("/materiales", controller.listarMateriales);
  router.post("/materiales", access.requireAdmin, controller.crearMaterial);
  router.put("/materiales/:id", access.requireAdmin, controller.actualizarMaterial);
  router.delete("/materiales/:id", access.requireAdmin, controller.eliminarMaterial);

  router.get("/procesos", controller.listarProcesos);
  router.post("/procesos", access.requireAdmin, controller.crearProceso);
  router.put("/procesos/:id", access.requireAdmin, controller.actualizarProceso);
  router.delete("/procesos/:id", access.requireAdmin, controller.eliminarProceso);

  router.get("/costos-operativos", controller.listarCostosOperativos);
  router.post("/costos-operativos", access.requireAdmin, controller.crearCostoOperativo);
  router.put("/costos-operativos/:id", access.requireAdmin, controller.actualizarCostoOperativo);
  router.delete("/costos-operativos/:id", access.requireAdmin, controller.eliminarCostoOperativo);

  router.get("/configuracion-comercial", controller.obtenerConfiguracionComercial);
  router.post("/configuracion-comercial/margenes", access.requireAdmin, controller.crearMargen);
  router.put("/configuracion-comercial/margenes/:id", access.requireAdmin, controller.actualizarMargen);
  router.delete("/configuracion-comercial/margenes/:id", access.requireAdmin, controller.eliminarMargen);
  router.post("/configuracion-comercial/plazos", access.requireAdmin, controller.crearPlazo);
  router.put("/configuracion-comercial/plazos/:id", access.requireAdmin, controller.actualizarPlazo);
  router.delete("/configuracion-comercial/plazos/:id", access.requireAdmin, controller.eliminarPlazo);

  return router;
};
