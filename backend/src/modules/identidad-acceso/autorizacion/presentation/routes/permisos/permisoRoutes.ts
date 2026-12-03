import type { Database } from "../../../../../../db/database";
import { Router } from "express";

import type { IdentityAccessApi } from "../../../../IdentityAccessApi";
import { PgPermisoRepository } from "../../../infrastructure/persistence/repositories/permisos/PgPermisoRepository";
import { GetModulosDisponiblesUseCase } from "../../../application/use-cases/permisos/GetModulosDisponiblesUseCase";
import { GetPermisosUsuarioUseCase } from "../../../application/use-cases/permisos/GetPermisosUsuarioUseCase";
import { UpdatePermisosUsuarioUseCase } from "../../../application/use-cases/permisos/UpdatePermisosUsuarioUseCase";
import { VerificarPermisoUseCase } from "../../../application/use-cases/permisos/VerificarPermisoUseCase";
import { PermisoController } from "../../controllers/permisos/PermisoController";

export const createPermisoRoutes = (client: Database, access: IdentityAccessApi) => {
  const router = Router();

  const repo            = new PgPermisoRepository(client);
  const modulosUseCase  = new GetModulosDisponiblesUseCase(repo);
  const getUseCase      = new GetPermisosUsuarioUseCase(repo);
  const updateUseCase   = new UpdatePermisosUsuarioUseCase(repo);
  const verificarUseCase = new VerificarPermisoUseCase(repo);
  const controller      = new PermisoController(modulosUseCase, getUseCase, updateUseCase, verificarUseCase, repo);

  // Orden importa: rutas específicas antes que /:param
  router.get("/modulos-disponibles", access.authenticate(), controller.modulosDisponibles);
  router.get("/catalogo", access.authenticate(), access.requireAdmin, controller.catalogo);
  router.get("/mis-permisos/actual", access.authenticate(), controller.misPermisos);
  router.get("/:usuarioId", access.authenticate(), access.requireAdmin, controller.getByUsuario);
  router.put("/:usuarioId", access.authenticate(), access.requireAdmin, controller.update);
  router.post("/verificar", access.authenticate(), controller.verificar);

  return router;
};
