import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { RegistroOperarioController } from "../controllers/RegistroOperarioController";

export const createRegistroOperarioRoutes = (
  access: IdentityAccessApi,
  controller: RegistroOperarioController,
) => {
  const router = Router();

  const roles = ["admin", "ejecutivo", "impresion", "usuario"] as string[];

  router.get("/", access.authenticate(roles), controller.listar);
  router.post("/", access.authenticate(roles), controller.crear);

  return router;
};
