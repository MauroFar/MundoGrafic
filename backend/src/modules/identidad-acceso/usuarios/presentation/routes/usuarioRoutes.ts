import type { Database } from "../../../../../db/database";
import { Router } from "express";

import type { IdentityAccessApi } from "../../../IdentityAccessApi";
import { UsuarioController } from "../controllers/UsuarioController";
import { ListUsuariosUseCase } from "../../application/use-cases/ListUsuariosUseCase";
import { ListVendedoresUseCase } from "../../application/use-cases/ListVendedoresUseCase";
import { CreateUsuarioUseCase } from "../../application/use-cases/CreateUsuarioUseCase";
import { UpdateUsuarioUseCase } from "../../application/use-cases/UpdateUsuarioUseCase";
import { DeleteUsuarioUseCase } from "../../application/use-cases/DeleteUsuarioUseCase";
import { GetUsuarioFirmaUseCase } from "../../application/use-cases/GetUsuarioFirmaUseCase";
import { UpdateUsuarioFirmaUseCase } from "../../application/use-cases/UpdateUsuarioFirmaUseCase";
import { PgUsuarioRepository } from "../../infrastructure/persistence/repositories/PgUsuarioRepository";
import { BcryptPasswordHasher } from "../../infrastructure/security/BcryptPasswordHasher";

export const createUsuarioRoutes = (client: Database, access: IdentityAccessApi) => {
  const router = Router();

  const usuarioRepository = new PgUsuarioRepository(client);
  const listUsuariosUseCase = new ListUsuariosUseCase(usuarioRepository);
  const listVendedoresUseCase = new ListVendedoresUseCase(usuarioRepository);
  const passwordHasher = new BcryptPasswordHasher();
  const createUsuarioUseCase = new CreateUsuarioUseCase(usuarioRepository, passwordHasher);
  const updateUsuarioUseCase = new UpdateUsuarioUseCase(usuarioRepository, passwordHasher);
  const deleteUsuarioUseCase = new DeleteUsuarioUseCase(usuarioRepository);
  const getUsuarioFirmaUseCase = new GetUsuarioFirmaUseCase(usuarioRepository);
  const updateUsuarioFirmaUseCase = new UpdateUsuarioFirmaUseCase(usuarioRepository);
  const usuarioController = new UsuarioController(
    listUsuariosUseCase,
    listVendedoresUseCase,
    createUsuarioUseCase,
    updateUsuarioUseCase,
    deleteUsuarioUseCase,
    getUsuarioFirmaUseCase,
    updateUsuarioFirmaUseCase,
  );

  router.get("/", access.authenticate(), access.requireModuleRead("usuarios"), usuarioController.listar);
  router.get("/vendedores", access.authenticate(), usuarioController.listarVendedores);
  router.post("/", access.authenticate(), access.requirePermission("usuarios", "crear"), usuarioController.crear);
  router.put("/:id", access.authenticate(), access.requirePermission("usuarios", "editar"), usuarioController.editar);
  router.delete("/:id", access.authenticate(), access.requirePermission("usuarios", "eliminar"), usuarioController.eliminar);
  router.put("/:id/firma", access.authenticate(), access.requirePermission("usuarios", "editar"), usuarioController.actualizarFirma);
  router.get("/:id/firma", access.authenticate(), access.requirePermission("usuarios", "leer"), usuarioController.obtenerFirma);

  return router;
};
