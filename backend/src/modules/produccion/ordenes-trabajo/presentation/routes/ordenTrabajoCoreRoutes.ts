import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { OrdenTrabajoCoreController } from "../controllers/OrdenTrabajoCoreController";

export const createOrdenTrabajoCoreRoutes = (
  access: IdentityAccessApi,
  controller: OrdenTrabajoCoreController,
) => {
  const router = Router();

  router.get("/datosCotizacion/:id", access.authenticate(), controller.getDatosCotizacion);
  router.get(
    "/cotizaciones-vinculables",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.getCotizacionesVinculables,
  );
  router.get("/proximoNumero", access.authenticate(), controller.getProximoNumero);
  router.post(
    "/crearOrdenTrabajo",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "crear"),
    controller.crear,
  );
  router.get(
    "/listar",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "leer"),
    controller.listar,
  );
  router.get(
    "/orden/:id",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "leer"),
    controller.obtenerPorId,
  );
  router.put(
    "/editarOrden/:id",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.editar,
  );
  router.delete(
    "/eliminar/:id",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "eliminar"),
    controller.eliminar,
  );
  router.put(
    "/:id/aprobar-artes",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.aprobarArtes,
  );
  router.put(
    "/:id/enviar-produccion",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.enviarProduccion,
  );
  router.put(
    "/:id/cancelar-produccion",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.cancelarProduccion,
  );
  router.put(
    "/:id/vincular-cotizacion",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
    controller.vincularCotizacion,
  );
  router.post("/etiquetas/preview", access.authenticate(), controller.previewEtiquetas);
  router.post("/digital/preview-data", access.authenticate(), controller.previewDigital);
  router.post("/offset/preview-data", access.authenticate(), controller.previewOffset);
  router.get("/:id(\\d+)/pdf", access.authenticate(), controller.descargarPdf);
  router.get("/:id(\\d+)/preview", access.authenticate(), controller.previewPdf);
  router.post(
    "/:id(\\d+)/enviar-correo",
    access.authenticate(),
    controller.enviarCorreo,
  );
  router.get(
    "/:id(\\d+)",
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "leer"),
    controller.obtenerPorIdNumerico,
  );

  return router;
};
