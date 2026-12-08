import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { InstruccionOffsetController } from "../controllers/InstruccionOffsetController";

export const createInstruccionOffsetRoutes = (
  access: IdentityAccessApi,
  controller: InstruccionOffsetController,
) => {
  const router = Router();

  router.get("/:categoria", access.authenticate(), controller.listar);
  router.post("/:categoria", access.authenticate(), controller.crear);

  return router;
};
