import type { IEstadoOrdenDigitalRepository } from "../../../digital/domain/repositories/IEstadoOrdenDigitalRepository";
import type { IEstadoOrdenOffsetRepository } from "../../../offset/domain/repositories/IEstadoOrdenOffsetRepository";
import type { IEjecucionEtapaRepository } from "../../domain/repositories/IEjecucionEtapaRepository";
import type { IOrdenLegacyRepository } from "../../domain/repositories/IOrdenLegacyRepository";
import type { IProduccionRepository } from "../../domain/repositories/IProduccionRepository";
import type { IQaGateRepository } from "../../domain/repositories/IQaGateRepository";

export interface OrdenTrabajoRouteUseCaseDependencies {
  ordenRepo: IOrdenLegacyRepository;
  produccionRepo: IProduccionRepository;
  ejecucionRepo: IEjecucionEtapaRepository;
  qaRepo: IQaGateRepository;
  estadoDigital: IEstadoOrdenDigitalRepository;
  estadoOffset: IEstadoOrdenOffsetRepository;
}

export class OrdenTrabajoRouteUseCases {
  constructor(private readonly dependencies: OrdenTrabajoRouteUseCaseDependencies) {}

  obtenerProximoNumero() {
    return this.dependencies.ordenRepo.getProximoNumero();
  }

  listarOrdenes(filters: Parameters<IOrdenLegacyRepository["listar"]>[0]) {
    return this.dependencies.ordenRepo.listar(filters);
  }

  fueEnviadaAProduccion(ordenId: number) {
    return this.dependencies.ordenRepo.fueEnviadaAProduccion(ordenId);
  }

  obtenerTipoOrden(ordenId: number) {
    return this.dependencies.ordenRepo.getTipoOrden(ordenId);
  }

  obtenerTipoYEstado(ordenId: number) {
    return this.dependencies.produccionRepo.getTipoYEstado(ordenId);
  }

  asegurarEstadoPendienteDigital() {
    return this.dependencies.produccionRepo.ensurePendienteDigital();
  }

  asegurarEstadoCancelado(tipo: "digital" | "offset") {
    return this.dependencies.produccionRepo.ensureCancelado(tipo);
  }

  cancelarOrden(
    ordenId: number,
    estadoId: number,
    tipo: "digital" | "offset",
    motivo: string,
    userId: number | null,
  ) {
    return this.dependencies.produccionRepo.cancelarOrden(
      ordenId,
      estadoId,
      tipo,
      motivo,
      userId,
    );
  }

  registrarHistorial(
    tipo: "digital" | "offset",
    ordenId: number,
    estadoId: number,
    userId: number | null,
    nota: string | null,
  ) {
    return this.dependencies.produccionRepo.registrarHistorial(
      tipo,
      ordenId,
      estadoId,
      userId,
      nota,
    );
  }

  obtenerTrazabilidadBase(ordenId: number) {
    return this.dependencies.ordenRepo.getTrazabilidadRaw(ordenId);
  }

  vincularPedido(
    pedidoId: number,
    ordenId: number,
    numeroOrden: string,
    fechaAprobacion: string | null,
    fechaEntrega: string | null,
  ) {
    return this.dependencies.ordenRepo.linkPedidoToOrden(
      pedidoId,
      ordenId,
      numeroOrden,
      fechaAprobacion,
      fechaEntrega,
    );
  }

  obtenerOrdenCompleta(ordenId: number) {
    return this.dependencies.ordenRepo.findByIdFull(ordenId);
  }

  async vincularCotizacion(
    ordenId: number,
    cotizacionId: number,
    userId: number | null,
    getCotizacion: (id: number) => Promise<any | null>,
  ) {
    if (await this.fueEnviadaAProduccion(ordenId)) {
      throw Object.assign(
        new Error("No se puede vincular cotización porque la orden ya fue enviada a producción."),
        { status: 409 },
      );
    }

    const cotizacion = await getCotizacion(cotizacionId);
    if (!cotizacion) {
      throw Object.assign(new Error("Cotización no encontrada"), { status: 404 });
    }

    await this.dependencies.ordenRepo.vincularCotizacion(
      ordenId,
      cotizacionId,
      userId,
    );
    const orden = await this.obtenerOrdenCompleta(ordenId);
    if (!orden) {
      throw Object.assign(new Error("Orden no encontrada"), { status: 404 });
    }
    return { orden, cotizacion };
  }

  obtenerOrdenesEnProduccion() {
    return this.dependencies.produccionRepo.getOrdenesEnProduccion();
  }

  obtenerWorkflowDigital() {
    return this.dependencies.produccionRepo.getWorkflowDigital();
  }

  obtenerWorkflowOffset() {
    return this.dependencies.produccionRepo.getWorkflowOffset();
  }

  obtenerMetricasProduccion() {
    return this.dependencies.produccionRepo.getMetricas();
  }

  obtenerActividadesProduccion(limit: number) {
    return this.dependencies.produccionRepo.getActividades(limit);
  }

  actualizarEstadoOrden(ordenId: number, estadoId: number, esDigital: boolean) {
    return this.dependencies.produccionRepo.updateEstadoOrden(
      ordenId,
      estadoId,
      esDigital,
    );
  }

  actualizarResponsablesOffset(
    ordenId: number,
    campos: { preprensa?: string; prensa?: string; terminados?: string },
  ) {
    return this.dependencies.produccionRepo.updateResponsablesOffset(ordenId, campos);
  }

  obtenerTrazabilidadProduccion(ordenId: number) {
    return this.dependencies.produccionRepo.getTrazabilidad(ordenId);
  }

  obtenerEjecuciones(ordenId: number) {
    return this.dependencies.ejecucionRepo.findByOrden(ordenId);
  }

  finalizarEjecucion(
    ordenId: number,
    etapaId: string,
    fechaFin: string,
    horaFin: string,
  ) {
    return this.dependencies.ejecucionRepo.updateFin(
      ordenId,
      etapaId,
      fechaFin,
      horaFin,
    );
  }

  async crearQaGate(
    ordenId: number,
    etapaId: string,
    etapaTitulo: string | undefined,
    createdBy: string | null,
  ) {
    const orden = await this.dependencies.qaRepo.getOrdenEstado(ordenId);
    if (!orden) {
      throw Object.assign(new Error("Orden no encontrada"), { status: 404 });
    }

    const esDigital = String(orden.tipo_orden || "").toLowerCase() === "digital";
    const estado = String(
      esDigital ? orden.estado_digital_key : orden.estado_offset_key || "",
    ).toLowerCase();
    if (["entregado", "facturado"].includes(estado)) {
      throw Object.assign(new Error("La orden ya está entregada/facturada."), {
        status: 409,
      });
    }

    return this.dependencies.qaRepo.create({
      orden_trabajo_id: ordenId,
      etapa_id: etapaId,
      etapa_titulo: etapaTitulo,
      created_by: createdBy,
    });
  }

  actualizarQaGate(
    gateId: number,
    input: Parameters<IQaGateRepository["update"]>[1],
  ) {
    return this.dependencies.qaRepo.update(gateId, input);
  }

  obtenerQaGates(ordenId: number) {
    return this.dependencies.qaRepo.findByOrden(ordenId);
  }

  obtenerHistorialQa(filters: Parameters<IQaGateRepository["getHistorial"]>[0]) {
    return this.dependencies.qaRepo.getHistorial(filters);
  }

  obtenerQaPendientes() {
    return this.dependencies.qaRepo.getPendientes();
  }

  obtenerEstadosQa() {
    return this.dependencies.qaRepo.getEstados();
  }

  obtenerEstadosProduccion() {
    return Promise.all([
      this.dependencies.estadoDigital.getActiveStates(),
      this.dependencies.estadoOffset.getActiveStates(),
    ]);
  }
}
