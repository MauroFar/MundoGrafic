export interface SaveEjecucionInput {
  orden_trabajo_id: number;
  etapa_id: string;
  etapa_titulo?: string | null;
  operario: string;
  fecha_inicio?: string | null;
  hora_inicio?: string | null;
  fecha_fin?: string | null;
  hora_fin?: string | null;
  datos_etapa?: any;
  reproceso?: boolean;
  motivo_reproceso?: string | null;
  observaciones?: string | null;
  created_by?: string | null;
}

export interface IEjecucionEtapaRepository {
  save(input: SaveEjecucionInput): Promise<any>;
  findByOrden(ordenId: number): Promise<any[]>;
  updateFin(
    ordenId: number,
    etapaId: string,
    fechaFin: string,
    horaFin: string,
  ): Promise<any | null>;
}
