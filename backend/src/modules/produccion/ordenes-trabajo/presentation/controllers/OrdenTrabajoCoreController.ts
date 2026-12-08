import type { CotizacionesOrdenesApi } from "../../../../comercial/cotizaciones";
import { userHasAdminRole } from "../../../../../shared/security/userRoles";
import type { OrdenesTrabajoRoutesDependencies } from "../routes/OrdenesTrabajoRouteDependencies";
import { handleRouteError } from "../http/handleRouteError";

export class OrdenTrabajoCoreController {
  constructor(
    private readonly cotizaciones: CotizacionesOrdenesApi,
    private readonly dependencies: OrdenesTrabajoRoutesDependencies,
  ) {}

  private get useCases() {
    return this.dependencies.useCases;
  }

  private get cases() {
    return this.dependencies.cases.core;
  }

  private handle(res: any, error: unknown) {
    return handleRouteError(res, error);
  }

  getDatosCotizacion = async (req: any, res: any) => {
    try {
      const datos = await this.cotizaciones.getDatosCotizacion(parseInt(req.params.id, 10));
      if (!datos) return res.status(404).json({ message: "Cotización no encontrada" });
      res.json(datos);
    } catch (error) {
      this.handle(res, error);
    }
  };

  getCotizacionesVinculables = async (req: any, res: any) => {
    try {
      const busqueda = String(req.query.busqueda || "").trim();
      const limite = Math.min(Math.max(Number(req.query.limite || 10), 1), 50);
      res.json(await this.cotizaciones.getCotizacionesVinculables(busqueda || undefined, limite));
    } catch (error) {
      this.handle(res, error);
    }
  };

  getProximoNumero = async (_req: any, res: any) => {
    try {
      res.json({ proximoNumero: await this.useCases.obtenerProximoNumero() });
    } catch (error) {
      this.handle(res, error);
    }
  };

  crear = async (req: any, res: any) => {
    try {
      const userId = req.user.id;
      if (!String(req.body?.nombre_cliente || "").trim()) {
        return res.status(400).json({
          error: "Errores de validación",
          details: [{ field: "nombre_cliente", message: "El campo Cliente es obligatorio" }],
        });
      }

      const result = await this.cases.create.execute(req.body, userId);
      res.status(201).json({
        message: "Orden de trabajo creada correctamente",
        id: result.id,
        numero_orden: result.numero_orden,
      });
    } catch (error) {
      this.handle(res, error);
    }
  };

  listar = async (req: any, res: any) => {
    try {
      const {
        busqueda,
        concepto,
        material,
        fechaDesde,
        fechaHasta,
        limite,
        tipo_orden,
        id_cotizacion,
      } = req.query;
      let idCot: number | undefined;
      if (id_cotizacion !== undefined && String(id_cotizacion).trim() !== "") {
        idCot = Number(id_cotizacion);
        if (!Number.isInteger(idCot) || idCot <= 0) {
          return res.status(400).json({ error: "id_cotizacion inválido" });
        }
      }

      const rows = await this.useCases.listarOrdenes({
        busqueda: busqueda ? String(busqueda) : undefined,
        concepto: concepto ? String(concepto) : undefined,
        material: material ? String(material) : undefined,
        fechaDesde: fechaDesde ? String(fechaDesde) : undefined,
        fechaHasta: fechaHasta ? String(fechaHasta) : undefined,
        limite: limite ? Number(limite) : undefined,
        tipo_orden: tipo_orden ? String(tipo_orden) : undefined,
        id_cotizacion: idCot,
      });
      res.json(rows);
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerPorId = async (req: any, res: any) => {
    try {
      const orden = await this.cases.getById.execute(parseInt(req.params.id, 10));
      if (!orden) return res.status(404).json({ error: "Orden no encontrada" });
      res.json(orden);
    } catch (error) {
      this.handle(res, error);
    }
  };

  editar = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const userId = req.user.id;
      const bloqueada = await this.useCases.fueEnviadaAProduccion(id);
      if (bloqueada && !userHasAdminRole(req.user)) {
        return res.status(409).json({
          error: "No se puede actualizar la orden porque ya fue enviada a producción. Solo un admin puede editarla. Usa Crear como Nueva.",
        });
      }
      const orden = await this.cases.update.execute(id, req.body, userId);
      res.json({ message: "Orden actualizada correctamente", orden });
    } catch (error) {
      this.handle(res, error);
    }
  };

  eliminar = async (req: any, res: any) => {
    try {
      await this.cases.delete.execute(parseInt(req.params.id, 10));
      res.json({ message: "Orden eliminada correctamente" });
    } catch (error) {
      this.handle(res, error);
    }
  };

  aprobarArtes = async (req: any, res: any) => {
    try {
      const result = await this.cases.approveArtwork.execute(
        parseInt(req.params.id, 10),
        req.body.fecha_entrega,
        req.body.fecha_aprobacion_artes,
        req.user?.id ?? null,
      );
      res.json(result);
    } catch (error: any) {
      if (error.message?.includes("fecha")) {
        return res.status(400).json({ error: error.message });
      }
      if (error.message?.includes("enviada")) {
        return res.status(409).json({ error: error.message });
      }
      this.handle(res, error);
    }
  };

  enviarProduccion = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const observacion = String(req.body?.observacion || "").trim() || null;
      res.json(await this.cases.sendToProduction.execute(id, observacion, req.user?.id ?? null));
    } catch (error: any) {
      if (error.message?.includes("artes") || error.message?.includes("cancelada")) {
        return res.status(409).json({ error: error.message });
      }
      this.handle(res, error);
    }
  };

  cancelarProduccion = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const motivo = String(req.body?.motivo || "").trim();
      res.json(await this.cases.cancelProduction.execute(id, motivo, req.user?.id ?? null));
    } catch (error: any) {
      if (error.message?.includes("motivo")) {
        return res.status(400).json({ error: error.message });
      }
      if (error.message?.includes("pendiente") || error.message?.includes("enviada")) {
        return res.status(409).json({ error: error.message });
      }
      this.handle(res, error);
    }
  };

  vincularCotizacion = async (req: any, res: any) => {
    try {
      const cotizacionId = Number(req.body?.cotizacion_id);
      if (!Number.isInteger(cotizacionId) || cotizacionId <= 0) {
        return res.status(400).json({ error: "cotizacion_id inválido" });
      }

      const { orden, cotizacion } = await this.useCases.vincularCotizacion(
        parseInt(req.params.id, 10),
        cotizacionId,
        req.user?.id ?? null,
        (id) => this.cotizaciones.getDatosCotizacion(id),
      );
      res.json({ success: true, message: "Cotización vinculada correctamente", orden, cotizacion });
    } catch (error) {
      this.handle(res, error);
    }
  };

  previewEtiquetas = async (req: any, res: any) => {
    try {
      const pdf = await this.dependencies.pdfService.generateEtiquetaPdfFromPayload(req.body || {});
      res.json({ success: true, pdf: `data:application/pdf;base64,${pdf.toString("base64")}` });
    } catch (error) {
      this.handle(res, error);
    }
  };

  previewDigital = async (req: any, res: any) => {
    try {
      const { orden, detalle } = req.body || {};
      if (!orden || !detalle) {
        return res.status(400).json({ success: false, error: "Faltan datos" });
      }
      const pdf = await this.dependencies.pdfService.generateDigitalPdfFromPayload(orden, detalle);
      res.json({ success: true, pdf: `data:application/pdf;base64,${pdf.toString("base64")}` });
    } catch (error) {
      this.handle(res, error);
    }
  };

  previewOffset = async (req: any, res: any) => {
    try {
      const { orden, detalle } = req.body || {};
      if (!orden || !detalle) {
        return res.status(400).json({ success: false, error: "Faltan datos" });
      }
      const pdf = await this.dependencies.pdfService.generateOffsetPdfFromPayload(orden, detalle);
      res.json({ success: true, pdf: `data:application/pdf;base64,${pdf.toString("base64")}` });
    } catch (error) {
      this.handle(res, error);
    }
  };

  descargarPdf = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const pdf = await this.dependencies.pdfService.generatePdf(id);
      if (!pdf) return res.status(404).json({ error: "Orden no encontrada" });
      const data = await this.dependencies.pdfService.getOrdenConDetalle(id);
      const numero = data?.orden?.numero_orden ?? id;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="orden_trabajo_${numero}.pdf"`);
      res.setHeader("Cache-Control", "no-cache");
      res.send(pdf);
    } catch (error) {
      this.handle(res, error);
    }
  };

  previewPdf = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const pdf = await this.dependencies.pdfService.generatePdf(id);
      if (!pdf) return res.status(404).json({ success: false, error: "Orden no encontrada" });
      res.json({ success: true, pdf: `data:application/pdf;base64,${pdf.toString("base64")}` });
    } catch (error) {
      this.handle(res, error);
    }
  };

  enviarCorreo = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const { email, asunto, mensaje } = req.body;
      if (!email) return res.status(400).json({ error: "El correo electrónico es requerido" });

      const data = await this.dependencies.pdfService.getOrdenConDetalle(id);
      if (!data) return res.status(404).json({ error: "Orden no encontrada" });
      const pdf = await this.dependencies.pdfService.generatePdf(id);
      if (!pdf) return res.status(500).json({ error: "Error al generar el PDF" });

      await this.dependencies.emailService.sendOrdenPdf({
        to: email,
        subject: asunto || `Orden de Trabajo #${data.orden.numero_orden}`,
        text: mensaje || "Adjunto encontrará la orden de trabajo solicitada.",
        filename: `orden_trabajo_${data.orden.numero_orden}.pdf`,
        pdf,
      });
      res.json({ success: true, message: "Correo enviado correctamente" });
    } catch (error) {
      this.handle(res, error);
    }
  };

  obtenerPorIdNumerico = async (req: any, res: any) => {
    try {
      const id = parseInt(req.params.id, 10);
      const orden = await this.cases.getById.execute(id);
      if (!orden) return res.status(404).json({ error: "Orden de trabajo no encontrada" });
      res.json(orden);
    } catch (error) {
      this.handle(res, error);
    }
  };
}
