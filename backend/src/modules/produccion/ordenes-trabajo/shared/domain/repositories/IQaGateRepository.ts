export interface CreateQaGateInput {
  orden_trabajo_id: number;
  etapa_id: string;
  etapa_titulo?: string | null;
  ejecucion_etapa_id?: number | null;
  created_by?: string | null;
}

export interface UpdateQaGateInput {
  estado?: string | null;
  resultado_control?: string | null;
  inspector?: string | null;
  turno?: string | null;
  maquina_equipo?: string | null;
  unidad_medida?: string | null;
  lote_version_arte?: string | null;
  motivo_no_conformidad?: string | null;
  accion_correctiva?: string | null;
  observaciones?: string | null;
  cierre_qa_responsable?: string | null;
  cierre_qa_fecha?: string | null;
  cierre_qa_hora?: string | null;
  updated_by?: string | null;
}

export interface QaGateHistoryFilters {
  desde?: string;
  hasta?: string;
  estado?: string;
  inspector?: string;
  etapa_id?: string;
  numero_orden?: string;
  page?: number;
  limit?: number;
}

export interface IQaGateRepository {
  getOrdenEstado(ordenId: number): Promise<any | null>;
  create(input: CreateQaGateInput): Promise<any>;
  update(gateId: number, input: UpdateQaGateInput): Promise<any | null>;
  findByOrden(ordenId: number): Promise<any[]>;
  getPendientes(): Promise<any[]>;
  getEstados(): Promise<any[]>;
  getHistorial(filters: QaGateHistoryFilters): Promise<{
    historial: any[];
    total: number;
    kpis: any;
  }>;
}
