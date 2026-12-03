import type { Database } from "../../../../../../db/database";
import { Router } from "express";

import type { IdentityAccessApi } from "../../../../IdentityAccessApi";
import { PgRolRepository } from "../../../infrastructure/persistence/repositories/roles/PgRolRepository";
import { GetActiveRolesUseCase } from "../../../application/use-cases/roles/GetActiveRolesUseCase";
import { GetAllRolesUseCase } from "../../../application/use-cases/roles/GetAllRolesUseCase";
import { GetRolByIdUseCase } from "../../../application/use-cases/roles/GetRolByIdUseCase";
import { CreateRolUseCase } from "../../../application/use-cases/roles/CreateRolUseCase";
import { UpdateRolUseCase } from "../../../application/use-cases/roles/UpdateRolUseCase";
import { DeleteRolUseCase } from "../../../application/use-cases/roles/DeleteRolUseCase";
import { RolController } from "../../controllers/roles/RolController";

export const createRolRoutes = (client: Database, access: IdentityAccessApi) => {
  const router = Router();

  const rolRepository = new PgRolRepository(client);
  const getActiveRolesUseCase = new GetActiveRolesUseCase(rolRepository);
  const getAllRolesUseCase = new GetAllRolesUseCase(rolRepository);
  const getRolByIdUseCase = new GetRolByIdUseCase(rolRepository);
  const createRolUseCase = new CreateRolUseCase(rolRepository);
  const updateRolUseCase = new UpdateRolUseCase(rolRepository);
  const deleteRolUseCase = new DeleteRolUseCase(rolRepository);

  const rolController = new RolController(
    getActiveRolesUseCase,
    getAllRolesUseCase,
    getRolByIdUseCase,
    createRolUseCase,
    updateRolUseCase,
    deleteRolUseCase,
  );

  router.get("/", access.authenticate(), rolController.listarActivos);
  router.get("/all", access.authenticate(), access.requireAdmin, rolController.listarTodos);
  router.get("/:id", access.authenticate(), access.requireAdmin, rolController.obtenerPorId);
  router.post("/", access.authenticate(), access.requireAdmin, rolController.crear);
  router.put("/:id", access.authenticate(), access.requireAdmin, rolController.editar);
  router.delete("/:id", access.authenticate(), access.requireAdmin, rolController.eliminar);

  return router;
};
