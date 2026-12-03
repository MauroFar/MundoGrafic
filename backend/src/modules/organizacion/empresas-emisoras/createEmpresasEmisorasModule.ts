import { Router } from "express";
import type { Database } from "../../../db/database";
import { ListarEmpresasEmisorasUseCase } from "./application/use-cases/ListarEmpresasEmisorasUseCase";
import { PgEmpresaEmisoraRepository } from "./infrastructure/persistence/repositories/PgEmpresaEmisoraRepository";
import { EmpresaEmisoraController } from "./presentation/controllers/EmpresaEmisoraController";
import { createEmpresasEmisorasRoutes } from "./presentation/routes/empresasEmisorasRoutes";

export interface EmpresasEmisorasModule {
  routes: Router;
}

export const createEmpresasEmisorasModule = (database: Database): EmpresasEmisorasModule => {
  const repository = new PgEmpresaEmisoraRepository(database);
  const listarEmpresasEmisoras = new ListarEmpresasEmisorasUseCase(repository);
  const controller = new EmpresaEmisoraController(listarEmpresasEmisoras);

  return {
    routes: createEmpresasEmisorasRoutes(controller),
  };
};
