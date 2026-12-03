import { Router } from "express";
import { EmpresaEmisoraController } from "../controllers/EmpresaEmisoraController";

export const createEmpresasEmisorasRoutes = (controller: EmpresaEmisoraController) => {
  const router = Router();

  router.get("/", controller.listar);

  return router;
};
