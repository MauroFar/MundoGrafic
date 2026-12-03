import type { Request, Response } from "express";
import { ListarEmpresasEmisorasUseCase } from "../../application/use-cases/ListarEmpresasEmisorasUseCase";

export class EmpresaEmisoraController {
  constructor(private readonly listarEmpresasEmisoras: ListarEmpresasEmisorasUseCase) {}

  listar = async (_request: Request, response: Response): Promise<void> => {
    try {
      response.json(await this.listarEmpresasEmisoras.execute());
    } catch (error) {
      console.error("Error al obtener las empresas emisoras:", error);
      response.status(500).json({ error: "Error al obtener los datos" });
    }
  };
}
