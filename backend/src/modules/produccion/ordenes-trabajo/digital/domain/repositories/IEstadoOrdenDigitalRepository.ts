import type {
  EstadoOrdenDigitalData,
  EstadoOrdenDigitalHistorialData,
} from "../entities/types";

export interface IEstadoOrdenDigitalRepository {
  getActiveStates(): Promise<EstadoOrdenDigitalData[]>;
  getStateById(id: number): Promise<EstadoOrdenDigitalData | null>;
  getStateByKey(key: string): Promise<EstadoOrdenDigitalData | null>;
  findStateByKeyOrTitle(value: string): Promise<EstadoOrdenDigitalData | null>;
  getPendingStateId(): Promise<number | null>;
  getHistoryByOrdenId(ordenTrabajoId: number): Promise<EstadoOrdenDigitalHistorialData[]>;
  updateOrdenState(ordenTrabajoId: number, estadoId: number): Promise<void>;
  createHistory(
    ordenTrabajoId: number,
    estadoId: number,
    usuarioId: number | null,
    nota?: string | null,
  ): Promise<void>;
}
