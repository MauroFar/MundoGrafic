import type {
  EstadoOrdenOffsetData,
  EstadoOrdenOffsetHistorialData,
} from "../entities/types";

export interface IEstadoOrdenOffsetRepository {
  getActiveStates(): Promise<EstadoOrdenOffsetData[]>;
  getStateById(id: number): Promise<EstadoOrdenOffsetData | null>;
  getStateByKey(key: string): Promise<EstadoOrdenOffsetData | null>;
  findStateByKeyOrTitle(value: string): Promise<EstadoOrdenOffsetData | null>;
  getPendingStateId(): Promise<number | null>;
  getHistoryByOrdenId(ordenTrabajoId: number): Promise<EstadoOrdenOffsetHistorialData[]>;
  updateOrdenState(ordenTrabajoId: number, estadoId: number): Promise<void>;
  createHistory(
    ordenTrabajoId: number,
    estadoId: number,
    usuarioId: number | null,
    nota?: string | null,
  ): Promise<void>;
}
