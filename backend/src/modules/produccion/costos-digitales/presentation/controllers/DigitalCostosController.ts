import type { Response, Request } from "express";
import {
  AdministrarCatalogosDigitalesUseCase,
  CategoriaProcesoDigitalInvalidaError,
} from "../../application/use-cases/AdministrarCatalogosDigitalesUseCase";
import { GestionarConfiguracionComercialUseCase } from "../../application/use-cases/GestionarConfiguracionComercialUseCase";

export class DigitalCostosController {
  constructor(
    private readonly catalogos: AdministrarCatalogosDigitalesUseCase,
    private readonly configuracionComercial: GestionarConfiguracionComercialUseCase,
  ) {}

  listarTiposProducto = async (_req: Request, res: Response) => {
    try {
      const tipos = await this.catalogos.listarTiposProductoDigital();
      return res.json(tipos);
    } catch (error) {
      console.error("Error listando tipos de producto digitales:", error);
      return res.status(500).json({ error: "Error listando tipos de producto digitales" });
    }
  };

  crearTipoProducto = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const tipo = await this.catalogos.crearTipoProductoDigital(req.body || {}, usuarioId);
      return res.status(201).json(tipo);
    } catch (error) {
      console.error("Error creando tipo de producto digital:", error);
      return res.status(500).json({ error: "Error creando tipo de producto digital" });
    }
  };

  actualizarTipoProducto = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const tipo = await this.catalogos.actualizarTipoProductoDigital(Number(req.params.id), req.body || {}, usuarioId);
      if (!tipo) {
        return res.status(404).json({ error: "Tipo de producto no encontrado" });
      }
      return res.json(tipo);
    } catch (error) {
      console.error("Error actualizando tipo de producto digital:", error);
      return res.status(500).json({ error: "Error actualizando tipo de producto digital" });
    }
  };

  eliminarTipoProducto = async (req: Request, res: Response) => {
    try {
      const ok = await this.catalogos.eliminarTipoProductoDigital(Number(req.params.id));
      if (!ok) {
        return res.status(404).json({ error: "Tipo de producto no encontrado" });
      }
      return res.json({ message: "Tipo de producto eliminado" });
    } catch (error) {
      console.error("Error eliminando tipo de producto digital:", error);
      return res.status(500).json({ error: "Error eliminando tipo de producto digital" });
    }
  };

  listarMateriales = async (_req: Request, res: Response) => {
    try {
      const materiales = await this.catalogos.listarMateriales();
      return res.json(materiales);
    } catch (error) {
      console.error("Error listando materiales digitales:", error);
      return res.status(500).json({ error: "Error listando materiales digitales" });
    }
  };

  crearMaterial = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const material = await this.catalogos.crearMaterial(req.body || {}, usuarioId);
      return res.status(201).json(material);
    } catch (error) {
      console.error("Error creando material digital:", error);
      return res.status(500).json({ error: "Error creando material digital" });
    }
  };

  actualizarMaterial = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const material = await this.catalogos.actualizarMaterial(Number(req.params.id), req.body || {}, usuarioId);
      if (!material) {
        return res.status(404).json({ error: "Material no encontrado" });
      }
      return res.json(material);
    } catch (error) {
      console.error("Error actualizando material digital:", error);
      return res.status(500).json({ error: "Error actualizando material digital" });
    }
  };

  eliminarMaterial = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const ok = await this.catalogos.eliminarMaterial(Number(req.params.id), usuarioId);
      if (!ok) {
        return res.status(404).json({ error: "Material no encontrado" });
      }
      return res.json({ message: "Material eliminado" });
    } catch (error) {
      console.error("Error eliminando material digital:", error);
      return res.status(500).json({ error: "Error eliminando material digital" });
    }
  };

  listarProcesos = async (_req: Request, res: Response) => {
    try {
      const procesos = await this.catalogos.listarProcesos();
      return res.json(procesos);
    } catch (error) {
      console.error("Error listando procesos digitales:", error);
      return res.status(500).json({ error: "Error listando procesos digitales" });
    }
  };

  crearProceso = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const proceso = await this.catalogos.crearProceso(req.body || {}, usuarioId);
      return res.status(201).json(proceso);
    } catch (error) {
      if (error instanceof CategoriaProcesoDigitalInvalidaError) {
        return res.status(400).json({ error: error.message });
      }
      console.error("Error creando proceso digital:", error);
      return res.status(500).json({ error: "Error creando proceso digital" });
    }
  };

  actualizarProceso = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const proceso = await this.catalogos.actualizarProceso(Number(req.params.id), req.body || {}, usuarioId);
      if (!proceso) {
        return res.status(404).json({ error: "Proceso no encontrado" });
      }
      return res.json(proceso);
    } catch (error) {
      if (error instanceof CategoriaProcesoDigitalInvalidaError) {
        return res.status(400).json({ error: error.message });
      }
      console.error("Error actualizando proceso digital:", error);
      return res.status(500).json({ error: "Error actualizando proceso digital" });
    }
  };

  eliminarProceso = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const ok = await this.catalogos.eliminarProceso(Number(req.params.id), usuarioId);
      if (!ok) {
        return res.status(404).json({ error: "Proceso no encontrado" });
      }
      return res.json({ message: "Proceso eliminado" });
    } catch (error) {
      console.error("Error eliminando proceso digital:", error);
      return res.status(500).json({ error: "Error eliminando proceso digital" });
    }
  };

  listarCostosOperativos = async (_req: Request, res: Response) => {
    try {
      const costos = await this.catalogos.listarCostosOperativos();
      return res.json(costos);
    } catch (error) {
      console.error("Error listando costos operativos digitales:", error);
      return res.status(500).json({ error: "Error listando costos operativos digitales" });
    }
  };

  crearCostoOperativo = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const costo = await this.catalogos.crearCostoOperativo(req.body || {}, usuarioId);
      return res.status(201).json(costo);
    } catch (error) {
      console.error("Error creando costo operativo digital:", error);
      return res.status(500).json({ error: "Error creando costo operativo digital" });
    }
  };

  actualizarCostoOperativo = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const costo = await this.catalogos.actualizarCostoOperativo(Number(req.params.id), req.body || {}, usuarioId);
      if (!costo) {
        return res.status(404).json({ error: "Costo operativo no encontrado" });
      }
      return res.json(costo);
    } catch (error) {
      console.error("Error actualizando costo operativo digital:", error);
      return res.status(500).json({ error: "Error actualizando costo operativo digital" });
    }
  };

  eliminarCostoOperativo = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const ok = await this.catalogos.eliminarCostoOperativo(Number(req.params.id), usuarioId);
      if (!ok) {
        return res.status(404).json({ error: "Costo operativo no encontrado" });
      }
      return res.json({ message: "Costo operativo eliminado" });
    } catch (error) {
      console.error("Error eliminando costo operativo digital:", error);
      return res.status(500).json({ error: "Error eliminando costo operativo digital" });
    }
  };

  obtenerConfiguracionComercial = async (_req: Request, res: Response) => {
    try {
      const usuarioId = (_req as any).user?.id ?? null;
      const configuracion = await this.configuracionComercial.obtenerConfiguracionComercial(usuarioId);
      return res.json(configuracion);
    } catch (error) {
      console.error("Error obteniendo configuración comercial:", error);
      return res.status(500).json({ error: "Error obteniendo configuración comercial" });
    }
  };

  crearMargen = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const margen = await this.configuracionComercial.crearMargen(req.body || {}, usuarioId);
      return res.status(201).json(margen);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error creando margen comercial";
      console.error("Error creando margen comercial:", error);
      return res.status(400).json({ error: message });
    }
  };

  actualizarMargen = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const margen = await this.configuracionComercial.actualizarMargen(Number(req.params.id), req.body || {}, usuarioId);
      if (!margen) {
        return res.status(404).json({ error: "Margen no encontrado" });
      }
      return res.json(margen);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error actualizando margen comercial";
      console.error("Error actualizando margen comercial:", error);
      return res.status(400).json({ error: message });
    }
  };

  eliminarMargen = async (req: Request, res: Response) => {
    try {
      const ok = await this.configuracionComercial.eliminarMargen(Number(req.params.id));
      if (!ok) {
        return res.status(404).json({ error: "Margen no encontrado" });
      }
      return res.json({ message: "Margen eliminado" });
    } catch (error) {
      console.error("Error eliminando margen comercial:", error);
      return res.status(500).json({ error: "Error eliminando margen comercial" });
    }
  };

  crearPlazo = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const plazo = await this.configuracionComercial.crearPlazo(req.body || {}, usuarioId);
      return res.status(201).json(plazo);
    } catch (error) {
      console.error("Error creando plazo comercial:", error);
      return res.status(500).json({ error: "Error creando plazo comercial" });
    }
  };

  actualizarPlazo = async (req: Request, res: Response) => {
    try {
      const usuarioId = (req as any).user?.id ?? null;
      const plazo = await this.configuracionComercial.actualizarPlazo(Number(req.params.id), req.body || {}, usuarioId);
      if (!plazo) {
        return res.status(404).json({ error: "Plazo no encontrado" });
      }
      return res.json(plazo);
    } catch (error) {
      console.error("Error actualizando plazo comercial:", error);
      return res.status(500).json({ error: "Error actualizando plazo comercial" });
    }
  };

  eliminarPlazo = async (req: Request, res: Response) => {
    try {
      const ok = await this.configuracionComercial.eliminarPlazo(Number(req.params.id));
      if (!ok) {
        return res.status(404).json({ error: "Plazo no encontrado" });
      }
      return res.json({ message: "Plazo eliminado" });
    } catch (error) {
      console.error("Error eliminando plazo comercial:", error);
      return res.status(500).json({ error: "Error eliminando plazo comercial" });
    }
  };
}
