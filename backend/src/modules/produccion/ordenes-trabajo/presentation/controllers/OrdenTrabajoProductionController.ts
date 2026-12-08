import type { OrdenesTrabajoRoutesDependencies } from "../routes/OrdenesTrabajoRouteDependencies";
import { handleRouteError } from "../http/handleRouteError";

export class OrdenTrabajoProductionController {
  constructor(private readonly dependencies: OrdenesTrabajoRoutesDependencies) {}

  private get useCases() {
    return this.dependencies.useCases;
  }

  private get cases() {
    return this.dependencies.cases.production;
  }

  private handle(res: any, error: unknown) {
    return handleRouteError(res, error);
  }

  ordenes = async (_req: any, res: any) => {
    try {
      const ordenes = await this.useCases.obtenerOrdenesEnProduccion();
      res.json({ success: true, ordenes, total: ordenes.length });
    } catch (error) {
      this.handle(res, error);
    }
  };

  workflow = async (req: any, res: any) => {
    try {
      const tipo = String(req.query.tipo || "offset").toLowerCase();
      if (tipo === "digital") {
        const rows = await this.useCases.obtenerWorkflowDigital();
        const workflow = rows.map((row: any) => ({
          id: row.key,
          titulo: row.titulo,
          color: row.color || "gray",
          aliases: [row.key, row.titulo],
        }));
        return res.json({ success: true, workflow });
      }
      const workflow = await this.useCases.obtenerWorkflowOffset();
      res.json({ success: true, workflow });
    } catch (error) {
      this.handle(res, error);
    }
  };

  metricas = async (_req: any, res: any) => {
    try {
      res.json({ success: true, metricas: await this.useCases.obtenerMetricasProduccion() });
    } catch (error) {
      this.handle(res, error);
    }
  };

  actividades = async (req: any, res: any) => {
    try {
      const limit = Math.max(1, Math.min(50, parseInt(req.query.limit as string) || 10));
      res.json({ success: true, actividades: await this.useCases.obtenerActividadesProduccion(limit) });
    } catch (error) {
      this.handle(res, error);
    }
  };

  estados = async (_req: any, res: any) => {
    try {
      const [digital, offset] = await this.useCases.obtenerEstadosProduccion();
      res.json({ digital, offset });
    } catch (error) {
      this.handle(res, error);
    }
  };

  cambiarEstado = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      res.json(await this.cases.changeState.execute(id, req.body, req.user?.id ?? null));
    } catch (error: any) {
      if (error.status === 400) {
        return res.status(400).json({
          success: false,
          error: error.message,
          allowed: error.allowed,
        });
      }
      this.handle(res, error);
    }
  };

  trazabilidad = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return res.status(400).json({ error: "ID de orden inválido" });
      const data = await this.useCases.obtenerTrazabilidadProduccion(id);
      if (!data) return res.status(404).json({ error: "Orden no encontrada" });
      res.json(data);
    } catch (error) {
      this.handle(res, error);
    }
  };

  guardarEjecucion = async (req: any, res: any) => {
    try {
      const ordenId = parseInt(req.params.id, 10);
      const ejecucion = await this.cases.saveExecution.execute({
        ...req.body,
        orden_trabajo_id: ordenId,
        created_by: req.user?.nombre || req.user?.email || null,
      });
      res.json({ success: true, ejecucion });
    } catch (error: any) {
      if (error.message?.includes("obligatorio")) {
        return res.status(400).json({ error: error.message });
      }
      this.handle(res, error);
    }
  };

  obtenerEjecuciones = async (req: any, res: any) => {
    try {
      const ejecuciones = await this.useCases.obtenerEjecuciones(parseInt(req.params.id, 10));
      res.json({ ejecuciones });
    } catch (error) {
      this.handle(res, error);
    }
  };

  finalizarEjecucion = async (req: any, res: any) => {
    try {
      const ordenId = parseInt(req.params.id, 10);
      const { etapa_id } = req.params;
      const { fecha_fin, hora_fin } = req.body;
      if (!fecha_fin || !hora_fin) {
        return res.status(400).json({ error: "fecha_fin y hora_fin son obligatorios" });
      }
      const ejecucion = await this.useCases.finalizarEjecucion(
        ordenId,
        etapa_id,
        fecha_fin,
        hora_fin,
      );
      if (!ejecucion) {
        return res.status(404).json({ error: "No se encontró registro de ejecución para esa etapa" });
      }
      res.json({ success: true, ejecucion });
    } catch (error) {
      this.handle(res, error);
    }
  };

  crearQaGate = async (req: any, res: any) => {
    try {
      const ordenId = parseInt(req.params.id, 10);
      const { etapa_id, etapa_titulo } = req.body;
      if (!etapa_id) return res.status(400).json({ error: "etapa_id es obligatorio" });

      const gate = await this.useCases.crearQaGate(
        ordenId,
        etapa_id,
        etapa_titulo,
        req.user?.nombre || req.user?.email || null,
      );
      res.status(201).json({ success: true, gate });
    } catch (error: any) {
      if (error.status === 404 || error.status === 409) {
        return res.status(error.status).json({ error: error.message });
      }
      this.handle(res, error);
    }
  };

  actualizarQaGate = async (req: any, res: any) => {
    try {
      const gate = await this.useCases.actualizarQaGate(parseInt(req.params.gateId, 10), {
        ...req.body,
        updated_by: req.user?.nombre || req.user?.email || null,
      });
      if (!gate) return res.status(404).json({ error: "Gate no encontrado" });
      res.json({ success: true, gate });
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerQaGates = async (req: any, res: any) => {
    try {
      const gates = await this.useCases.obtenerQaGates(parseInt(req.params.id, 10));
      res.json({ gates });
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerHistorialQa = async (req: any, res: any) => {
    try {
      const { desde, hasta, estado, inspector, etapa_id, numero_orden, page, limit } = req.query as any;
      const result = await this.useCases.obtenerHistorialQa({
        desde,
        hasta,
        estado,
        inspector,
        etapa_id,
        numero_orden,
        page: Number(page || 1),
        limit: Number(limit || 50),
      });
      res.json({ ...result, page: Number(page || 1), limit: Number(limit || 50) });
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerQaPendientes = async (_req: any, res: any) => {
    try {
      res.json({ pendientes: await this.useCases.obtenerQaPendientes() });
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerEstadosQa = async (_req: any, res: any) => {
    try {
      res.json({ gates: await this.useCases.obtenerEstadosQa() });
    } catch (error) {
      this.handle(res, error);
    }
  };
}
