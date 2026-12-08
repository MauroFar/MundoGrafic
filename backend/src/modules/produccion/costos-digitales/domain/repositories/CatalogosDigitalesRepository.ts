import type {
  CostoOperativoDigital,
  MaterialDigital,
  ProcesoDigital,
  TipoProductoDigital,
} from "../entities/DigitalCostos";

export interface CatalogosDigitalesRepository {
  listarTiposProductoDigital(): Promise<TipoProductoDigital[]>;
  crearTipoProductoDigital(
    input: Partial<TipoProductoDigital>,
    usuarioId: number | null,
  ): Promise<TipoProductoDigital>;
  actualizarTipoProductoDigital(
    id: number,
    input: Partial<TipoProductoDigital>,
    usuarioId: number | null,
  ): Promise<TipoProductoDigital | null>;
  eliminarTipoProductoDigital(id: number): Promise<boolean>;

  listarMateriales(): Promise<MaterialDigital[]>;
  crearMaterial(input: Partial<MaterialDigital>, usuarioId: number | null): Promise<MaterialDigital>;
  actualizarMaterial(
    id: number,
    input: Partial<MaterialDigital>,
    usuarioId: number | null,
  ): Promise<MaterialDigital | null>;
  eliminarMaterial(id: number, usuarioId: number | null): Promise<boolean>;

  listarProcesos(): Promise<ProcesoDigital[]>;
  crearProceso(input: Partial<ProcesoDigital>, usuarioId: number | null): Promise<ProcesoDigital>;
  actualizarProceso(
    id: number,
    input: Partial<ProcesoDigital>,
    usuarioId: number | null,
  ): Promise<ProcesoDigital | null>;
  eliminarProceso(id: number, usuarioId: number | null): Promise<boolean>;

  listarCostosOperativos(): Promise<CostoOperativoDigital[]>;
  crearCostoOperativo(
    input: Partial<CostoOperativoDigital>,
    usuarioId: number | null,
  ): Promise<CostoOperativoDigital>;
  actualizarCostoOperativo(
    id: number,
    input: Partial<CostoOperativoDigital>,
    usuarioId: number | null,
  ): Promise<CostoOperativoDigital | null>;
  eliminarCostoOperativo(id: number, usuarioId: number | null): Promise<boolean>;
}
