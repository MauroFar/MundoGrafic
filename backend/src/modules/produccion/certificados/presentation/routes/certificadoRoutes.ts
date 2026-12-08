import { Router } from "express";

import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { CertificadoController } from "../controllers/CertificadoController";

export const createCertificadoRoutes = (controller: CertificadoController, access: IdentityAccessApi) => {
  const router = Router();

  const canRead   = [access.authenticate(), access.requirePermission("certificados", "leer")];
  const canCreate = [access.authenticate(), access.requirePermission("certificados", "crear")];
  const canEdit   = [access.authenticate(), access.requirePermission("certificados", "editar")];
  const canDelete = [access.authenticate(), access.requirePermission("certificados", "eliminar")];

  // ── Rutas específicas ANTES de /:id ─────────────────────────────────────────
  router.get("/next-number",      ...canRead,   controller.nextNumber);
  router.get("/caracteristicas",  ...canRead,   controller.catalogo);

  // ── CRUD + PDF ───────────────────────────────────────────────────────────────
  router.get("/",          ...canRead,   controller.listar);
  router.get("/:id/pdf",   ...canRead,   controller.pdf);
  router.get("/:id/preview", ...canRead, controller.preview);
  router.get("/:id",       ...canRead,   controller.obtenerPorId);
  router.post("/",         ...canCreate, controller.crear);
  router.put("/:id",       ...canEdit,   controller.editar);
  router.delete("/:id",    ...canDelete, controller.eliminar);

  return router;
};
