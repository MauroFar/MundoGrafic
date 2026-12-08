import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { OrdenTrabajoProductionController } from "../controllers/OrdenTrabajoProductionController";

export const createOrdenTrabajoProductionRoutes = (
  access: IdentityAccessApi,
  controller: OrdenTrabajoProductionController,
) => {
  const router = Router();

  router.get("/produccion/ordenes", access.authenticate(), controller.ordenes);
  router.get("/produccion/workflow", access.authenticate(), controller.workflow);
  router.get("/produccion/metricas", access.authenticate(), controller.metricas);
  router.get("/produccion/actividades", access.authenticate(), controller.actividades);
  router.get(
    "/produccion/estados",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "leer"),
    controller.estados,
  );
  router.put("/produccion/:id/estado", access.authenticate(), controller.cambiarEstado);
  router.put(
    "/produccion/workflow/:id/cambiar-estado",
    access.authenticate(),
    controller.cambiarEstado,
  );
  router.get("/produccion/:id/trazabilidad", access.authenticate(), controller.trazabilidad);
  router.post("/produccion/:id/ejecucion", access.authenticate(), controller.guardarEjecucion);
  router.get(
    "/produccion/:id/ejecucion",
    access.authenticate(),
    controller.obtenerEjecuciones,
  );
  router.patch(
    "/produccion/:id/ejecucion/:etapa_id/fin",
    access.authenticate(),
    controller.finalizarEjecucion,
  );
  router.post("/produccion/:id/qa", access.authenticate(), controller.crearQaGate);
  router.put(
    "/produccion/:id/qa/:gateId",
    access.authenticate(),
    controller.actualizarQaGate,
  );
  router.get("/produccion/:id/qa", access.authenticate(), controller.obtenerQaGates);
  router.get(
    "/produccion/qa/historial",
    access.authenticate(),
    controller.obtenerHistorialQa,
  );
  router.get(
    "/produccion/qa/pendientes",
    access.authenticate(),
    controller.obtenerQaPendientes,
  );
  router.get("/produccion/qa/estados", access.authenticate(), controller.obtenerEstadosQa);

  return router;
};
