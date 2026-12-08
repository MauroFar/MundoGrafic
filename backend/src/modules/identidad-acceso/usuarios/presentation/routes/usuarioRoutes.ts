import { Router } from "express";

import type { IdentityAccessApi } from "../../../IdentityAccessApi";
import { UsuarioController } from "../controllers/UsuarioController";

export const createUsuarioRoutes = (
  access: IdentityAccessApi,
  usuarioController: UsuarioController,
) => {
  const router = Router();

  router.get("/", access.authenticate(), access.requireModuleRead("usuarios"), usuarioController.listar);
  router.get("/vendedores", access.authenticate(), usuarioController.listarVendedores);
  router.post("/", access.authenticate(), access.requirePermission("usuarios", "crear"), usuarioController.crear);
  router.put("/:id", access.authenticate(), access.requirePermission("usuarios", "editar"), usuarioController.editar);
  router.delete("/:id", access.authenticate(), access.requirePermission("usuarios", "eliminar"), usuarioController.eliminar);
  router.put("/:id/firma", access.authenticate(), access.requirePermission("usuarios", "editar"), usuarioController.actualizarFirma);
  router.get("/:id/firma", access.authenticate(), access.requirePermission("usuarios", "leer"), usuarioController.obtenerFirma);

  return router;
};
