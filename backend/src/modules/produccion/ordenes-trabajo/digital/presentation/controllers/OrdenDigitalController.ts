import type { OrdenesTrabajoRoutesDependencies } from "../../../presentation/routes/OrdenesTrabajoRouteDependencies";

export class OrdenDigitalController {
  private readonly useCases: OrdenesTrabajoRoutesDependencies["cases"]["digital"];

  constructor(dependencies: OrdenesTrabajoRoutesDependencies) {
    this.useCases = dependencies.cases.digital;
  }

  estados = async (_req: any, res: any) => {
    try {
      res.json(await this.useCases.getStates.execute());
    } catch (error) {
      console.error("Error obteniendo estados digitales:", error);
      res.status(500).json({ error: "Error obteniendo estados digitales" });
    }
  };

  crearDetalle = async (req: any, res: any) => {
    try {
      const input = { ...req.body, orden_trabajo_id: parseInt(req.params.ordenId, 10) };
      res.status(201).json(await this.useCases.createDetail.execute(input));
    } catch (error) {
      console.error("Error creando detalle digital:", error);
      res.status(500).json({ error: "Error creando detalle digital" });
    }
  };

  obtenerDetalle = async (req: any, res: any) => {
    try {
      const detalle = await this.useCases.getDetail.execute(parseInt(req.params.ordenId, 10));
      if (!detalle) return res.status(404).json({ error: "Detalle no encontrado" });
      res.json(detalle);
    } catch (error) {
      console.error("Error obteniendo detalle digital:", error);
      res.status(500).json({ error: "Error obteniendo detalle digital" });
    }
  };

  crearProducto = async (req: any, res: any) => {
    try {
      const input = { ...req.body, orden_trabajo_id: parseInt(req.params.ordenId, 10) };
      res.status(201).json(await this.useCases.createProduct.execute(input));
    } catch (error) {
      console.error("Error creando producto digital:", error);
      res.status(500).json({ error: "Error creando producto digital" });
    }
  };

  listarProductos = async (req: any, res: any) => {
    try {
      const productos = await this.useCases.getProducts.execute(parseInt(req.params.ordenId, 10));
      res.json(productos);
    } catch (error) {
      console.error("Error listando productos digitales:", error);
      res.status(500).json({ error: "Error listando productos digitales" });
    }
  };

  cambiarEstado = async (req: any, res: any) => {
    try {
      const { estado, nota } = req.body;
      const result = await this.useCases.changeState.execute(
        parseInt(req.params.ordenId, 10),
        estado,
        req.user?.id ?? null,
        nota,
      );
      res.json(result);
    } catch (error) {
      console.error("Error cambiando estado digital:", error);
      res.status(500).json({ error: "Error cambiando estado digital" });
    }
  };

  historialEstados = async (req: any, res: any) => {
    try {
      const historial = await this.useCases.getStateHistory.execute(
        parseInt(req.params.ordenId, 10),
      );
      res.json(historial);
    } catch (error) {
      console.error("Error obteniendo historial de estado digital:", error);
      res.status(500).json({ error: "Error obteniendo historial de estado digital" });
    }
  };

  cancelarProduccion = async (req: any, res: any) => {
    try {
      const { motivo_cancelacion } = req.body;
      if (!motivo_cancelacion || String(motivo_cancelacion).trim() === "") {
        return res.status(400).json({ error: "El motivo de cancelación es obligatorio" });
      }

      const result = await this.useCases.cancelProduction.execute(
        parseInt(req.params.ordenId, 10),
        String(motivo_cancelacion).trim(),
        req.user?.id ?? null,
      );
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Error cancelando producción digital:", error);
      res.status(500).json({ error: "Error cancelando producción digital" });
    }
  };
}
