import { Router } from "express";
import type { IdentityAccessApi } from "../../../../../identidad-acceso";
import { OrdenDigitalController } from "../controllers/OrdenDigitalController";

export function createOrdenDigitalRoutes(
  access: IdentityAccessApi,
  controller: OrdenDigitalController,
) {
  const router = Router({ mergeParams: true });
  const canRead = [
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "leer"),
  ];
  const canEdit = [
    access.authenticate(),
    access.requirePermission("ordenes_trabajo", "editar"),
  ];

  router.get("/estados", ...canRead, controller.estados);
  router.post("/:ordenId/detalle", ...canEdit, controller.crearDetalle);
  router.get("/:ordenId/detalle", ...canRead, controller.obtenerDetalle);
  router.post("/:ordenId/productos", ...canEdit, controller.crearProducto);
  router.get("/:ordenId/productos", ...canRead, controller.listarProductos);
  router.post("/:ordenId/estado", ...canEdit, controller.cambiarEstado);
  router.get("/:ordenId/estado/historial", ...canRead, controller.historialEstados);
  router.put("/:ordenId/cancelar-produccion", ...canEdit, controller.cancelarProduccion);

  return router;
}
