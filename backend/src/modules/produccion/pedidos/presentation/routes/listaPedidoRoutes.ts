import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { ListaPedidoController } from "../controllers/ListaPedidoController";

export const createListaPedidoRoutes = (controller: ListaPedidoController, access: IdentityAccessApi) => {
  const router = Router();

  router.get("/", access.authenticate(), access.requirePermission("lista_pedidos", "leer"), controller.listar);
  router.get("/:id", access.authenticate(), access.requirePermission("lista_pedidos", "leer"), controller.obtenerPorId);
  router.post("/", access.authenticate(), access.requirePermission("lista_pedidos", "crear"), controller.crear);
  router.put("/:id", access.authenticate(), access.requirePermission("lista_pedidos", "editar"), controller.editar);
  router.delete("/:id", access.authenticate(), access.requirePermission("lista_pedidos", "eliminar"), controller.eliminar);

  return router;
};
