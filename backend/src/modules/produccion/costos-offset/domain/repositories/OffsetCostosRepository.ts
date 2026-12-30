import type {
  MaquinaOffset,
  ParametroCostoOffset,
  TipoTrabajoOffset,
} from "../entities/OffsetCostos";

export interface OffsetCostosRepository {
  listarTiposTrabajo(): Promise<TipoTrabajoOffset[]>;
  crearTipoTrabajo(input: Partial<TipoTrabajoOffset>, usuarioId: number | null): Promise<TipoTrabajoOffset>;
  actualizarTipoTrabajo(id: number, input: Partial<TipoTrabajoOffset>, usuarioId: number | null): Promise<TipoTrabajoOffset | null>;
  eliminarTipoTrabajo(id: number): Promise<boolean>;

  listarParametros(): Promise<ParametroCostoOffset[]>;
  crearParametro(input: Partial<ParametroCostoOffset>, usuarioId: number | null): Promise<ParametroCostoOffset>;
  actualizarParametro(id: number, input: Partial<ParametroCostoOffset>, usuarioId: number | null): Promise<ParametroCostoOffset | null>;
  eliminarParametro(id: number): Promise<boolean>;

  listarMaquinas(): Promise<MaquinaOffset[]>;
  crearMaquina(input: Partial<MaquinaOffset>, usuarioId: number | null): Promise<MaquinaOffset>;
  actualizarMaquina(id: number, input: Partial<MaquinaOffset>, usuarioId: number | null): Promise<MaquinaOffset | null>;
  eliminarMaquina(id: number): Promise<boolean>;
}
