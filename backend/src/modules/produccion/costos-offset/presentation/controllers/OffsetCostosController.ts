import type { Request, Response } from "express";
import { AppError } from "../../../../../shared/errors/AppError";
import { GestionarCostosOffsetUseCase } from "../../application/use-cases/GestionarCostosOffsetUseCase";

export class OffsetCostosController {
  constructor(private readonly costos: GestionarCostosOffsetUseCase) {}

  listarTiposTrabajo = async (_req: Request, res: Response) => {
    try {
      return res.json(await this.costos.listarTiposTrabajo());
    } catch (error) {
      return this.error(res, error, "Error listando tipos de trabajo Offset");
    }
  };

  crearTipoTrabajo = async (req: Request, res: Response) => {
    try {
      const creado = await this.costos.crearTipoTrabajo(req.body || {}, this.usuarioId(req));
      return res.status(201).json(creado);
    } catch (error) {
      return this.error(res, error, "Error creando tipo de trabajo Offset");
    }
  };

  actualizarTipoTrabajo = async (req: Request, res: Response) => {
    try {
      const actualizado = await this.costos.actualizarTipoTrabajo(
        Number(req.params.id),
        req.body || {},
        this.usuarioId(req),
      );
      if (!actualizado) return res.status(404).json({ error: "Tipo de trabajo Offset no encontrado" });
      return res.json(actualizado);
    } catch (error) {
      return this.error(res, error, "Error actualizando tipo de trabajo Offset");
    }
  };

  eliminarTipoTrabajo = async (req: Request, res: Response) => {
    try {
      const eliminado = await this.costos.eliminarTipoTrabajo(Number(req.params.id));
      if (!eliminado) return res.status(404).json({ error: "Tipo de trabajo Offset no encontrado" });
      return res.json({ message: "Tipo de trabajo Offset eliminado" });
    } catch (error) {
      return this.error(res, error, "Error eliminando tipo de trabajo Offset");
    }
  };

  listarParametros = async (_req: Request, res: Response) => {
    try {
      return res.json(await this.costos.listarParametros());
    } catch (error) {
      return this.error(res, error, "Error listando parámetros de costos Offset");
    }
  };

  crearParametro = async (req: Request, res: Response) => {
    try {
      const creado = await this.costos.crearParametro(req.body || {}, this.usuarioId(req));
      return res.status(201).json(creado);
    } catch (error) {
      return this.error(res, error, "Error creando parámetro de costo Offset");
    }
  };

  actualizarParametro = async (req: Request, res: Response) => {
    try {
      const actualizado = await this.costos.actualizarParametro(
        Number(req.params.id),
        req.body || {},
        this.usuarioId(req),
      );
      if (!actualizado) return res.status(404).json({ error: "Parámetro de costo Offset no encontrado" });
      return res.json(actualizado);
    } catch (error) {
      return this.error(res, error, "Error actualizando parámetro de costo Offset");
    }
  };

  eliminarParametro = async (req: Request, res: Response) => {
    try {
      const eliminado = await this.costos.eliminarParametro(Number(req.params.id));
      if (!eliminado) return res.status(404).json({ error: "Parámetro de costo Offset no encontrado" });
      return res.json({ message: "Parámetro de costo Offset eliminado" });
    } catch (error) {
      return this.error(res, error, "Error eliminando parámetro de costo Offset");
    }
  };

  listarMaquinas = async (_req: Request, res: Response) => {
    try {
      return res.json(await this.costos.listarMaquinas());
    } catch (error) {
      return this.error(res, error, "Error listando máquinas Offset");
    }
  };

  crearMaquina = async (req: Request, res: Response) => {
    try {
      const creada = await this.costos.crearMaquina(req.body || {}, this.usuarioId(req));
      return res.status(201).json(creada);
    } catch (error) {
      return this.error(res, error, "Error creando máquina Offset");
    }
  };

  actualizarMaquina = async (req: Request, res: Response) => {
    try {
      const actualizada = await this.costos.actualizarMaquina(
        Number(req.params.id),
        req.body || {},
        this.usuarioId(req),
      );
      if (!actualizada) return res.status(404).json({ error: "Máquina Offset no encontrada" });
      return res.json(actualizada);
    } catch (error) {
      return this.error(res, error, "Error actualizando máquina Offset");
    }
  };

  eliminarMaquina = async (req: Request, res: Response) => {
    try {
      const eliminada = await this.costos.eliminarMaquina(Number(req.params.id));
      if (!eliminada) return res.status(404).json({ error: "Máquina Offset no encontrada" });
      return res.json({ message: "Máquina Offset eliminada" });
    } catch (error) {
      return this.error(res, error, "Error eliminando máquina Offset");
    }
  };

  private usuarioId(req: Request): number | null {
    const id = Number((req as any).user?.id);
    return Number.isInteger(id) && id > 0 ? id : null;
  }

  private error(res: Response, error: unknown, context: string) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    const databaseError = error as { code?: string };
    if (databaseError?.code === "23505") {
      return res.status(409).json({ error: "Ya existe un registro con esos datos" });
    }
    if (databaseError?.code === "23503") {
      return res.status(400).json({ error: "Uno de los registros relacionados no existe" });
    }

    console.error(`${context}:`, error);
    return res.status(500).json({ error: context });
  }
}
