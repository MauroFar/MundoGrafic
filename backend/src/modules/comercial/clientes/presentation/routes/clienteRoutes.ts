import { Router } from "express";

import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { ClienteController } from "../controllers/ClienteController";

export const createClienteRoutes = (controller: ClienteController, access: IdentityAccessApi) => {
  const router = Router();

  router.get("/", access.authenticate(), access.requirePermission("clientes", "leer"), controller.listar);
  router.get("/buscar", access.authenticate(), access.requirePermission("clientes", "leer"), controller.buscar);
  router.get("/:id", access.authenticate(), access.requirePermission("clientes", "leer"), controller.obtenerPorId);
  router.post("/", access.authenticate(), access.requirePermission("clientes", "crear"), controller.crear);
  router.put("/:id", access.authenticate(), access.requirePermission("clientes", "editar"), controller.editar);
  router.delete("/:id", access.authenticate(), access.requirePermission("clientes", "eliminar"), controller.eliminar);

  return router;
};
