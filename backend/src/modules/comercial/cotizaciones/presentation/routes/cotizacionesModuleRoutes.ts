import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { CotizacionCodeController } from "../controllers/CotizacionCodeController";
import { CotizacionCommandController } from "../controllers/CotizacionCommandController";
import { CotizacionDetalleController } from "../controllers/CotizacionDetalleController";
import { CotizacionDocumentController } from "../controllers/CotizacionDocumentController";
import { CotizacionQueryController } from "../controllers/CotizacionQueryController";

export interface CotizacionesControllers {
  codigo: CotizacionCodeController;
  consulta: CotizacionQueryController;
  comandos: CotizacionCommandController;
  detalles: CotizacionDetalleController;
  documentos: CotizacionDocumentController;
}

export const createCotizacionesModuleRoutes = (
  access: IdentityAccessApi,
  controllers: CotizacionesControllers,
) => {
  const router = Router();

  router.get("/cotizaciones/ultima", access.authenticate(), controllers.codigo.getNextCode);
  router.post(
    "/cotizaciones",
    access.authenticate(),
    access.requirePermission("cotizaciones", "crear"),
    controllers.comandos.crear,
  );
  router.get(
    "/cotizaciones/todas",
    access.authenticate(),
    access.requirePermission("cotizaciones", "leer"),
    controllers.consulta.listarTodas,
  );
  router.get(
    "/cotizaciones/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "leer"),
    controllers.consulta.obtenerPorId,
  );
  router.get(
    "/cotizacionesEditar/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "leer"),
    controllers.consulta.obtenerPorId,
  );
  router.put(
    "/cotizaciones/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "editar"),
    controllers.comandos.actualizar,
  );
  router.delete(
    "/cotizaciones/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "eliminar"),
    controllers.comandos.eliminar,
  );
  router.put("/cotizaciones/:id/aprobar", access.authenticate(), controllers.comandos.aprobar);
  router.put("/cotizaciones/:id/rechazar", access.authenticate(), controllers.comandos.rechazar);

  router.get(
    "/cotizacionesDetalles/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "leer"),
    controllers.detalles.obtenerPorCotizacionId,
  );
  router.post(
    "/cotizacionesDetalles",
    access.authenticate(),
    access.requirePermission("cotizaciones", "crear"),
    controllers.detalles.crear,
  );
  router.put(
    "/cotizacionesDetalles/:id",
    access.authenticate(),
    access.requirePermission("cotizaciones", "editar"),
    controllers.detalles.reemplazarPorCotizacionId,
  );

  router.get("/cotizaciones/:id/pdf", access.authenticate(), controllers.documentos.generarPdf);
  router.post("/cotizaciones/:id/enviar-correo", access.authenticate(), controllers.documentos.enviarCorreo);
  router.post("/cotizaciones/preview", access.authenticate(), controllers.documentos.previewPdf);

  return router;
};
