export interface IProduccionRepository {
  getOrdenesEnProduccion(): Promise<any[]>;
  getWorkflowDigital(): Promise<any[]>;
  getWorkflowOffset(): Promise<any[]>;
  getMetricas(): Promise<any>;
  getActividades(limit?: number): Promise<any[]>;
  getTrazabilidad(ordenId: number): Promise<any | null>;
  getTipoYEstado(ordenId: number): Promise<any | null>;
  ensurePendienteDigital(): Promise<number>;
  ensureCancelado(tipo: "digital" | "offset"): Promise<number>;
  cancelarOrden(
    id: number,
    estadoCanceladoId: number,
    tipo: "digital" | "offset",
    motivo: string,
    userId: number | null,
  ): Promise<any | null>;
  registrarHistorial(
    tabla: "digital" | "offset",
    ordenId: number,
    estadoId: number,
    userId: number | null,
    nota: string | null,
  ): Promise<void>;
  updateEstadoOrden(
    id: number,
    estadoId: number,
    isDigital: boolean,
  ): Promise<any | null>;
  updateResponsablesOffset(
    id: number,
    campos: { preprensa?: string; prensa?: string; terminados?: string },
  ): Promise<void>;
}
