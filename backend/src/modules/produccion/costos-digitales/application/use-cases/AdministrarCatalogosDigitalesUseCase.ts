import type {
  CostoOperativoDigital,
  MaterialDigital,
  ProcesoDigital,
  TipoProductoDigital,
} from "../../domain/entities/DigitalCostos";
import type { CatalogosDigitalesRepository } from "../../domain/repositories/CatalogosDigitalesRepository";

const CATEGORIAS_PROCESO_VALIDAS: readonly string[] = ["impresion", "terminado", "otro"];

export class CategoriaProcesoDigitalInvalidaError extends Error {
  constructor() {
    super("Selecciona una categoría válida para el proceso");
    this.name = "CategoriaProcesoDigitalInvalidaError";
  }
}

export class AdministrarCatalogosDigitalesUseCase {
  constructor(private readonly repository: CatalogosDigitalesRepository) {}

  listarTiposProductoDigital(): Promise<TipoProductoDigital[]> {
    return this.repository.listarTiposProductoDigital();
  }

  crearTipoProductoDigital(
    input: Partial<TipoProductoDigital>,
    usuarioId: number | null,
  ): Promise<TipoProductoDigital> {
    return this.repository.crearTipoProductoDigital(input, usuarioId);
  }

  actualizarTipoProductoDigital(
    id: number,
    input: Partial<TipoProductoDigital>,
    usuarioId: number | null,
  ): Promise<TipoProductoDigital | null> {
    return this.repository.actualizarTipoProductoDigital(id, input, usuarioId);
  }

  eliminarTipoProductoDigital(id: number): Promise<boolean> {
    return this.repository.eliminarTipoProductoDigital(id);
  }

  listarMateriales(): Promise<MaterialDigital[]> {
    return this.repository.listarMateriales();
  }

  crearMaterial(input: Partial<MaterialDigital>, usuarioId: number | null): Promise<MaterialDigital> {
    return this.repository.crearMaterial(input, usuarioId);
  }

  actualizarMaterial(
    id: number,
    input: Partial<MaterialDigital>,
    usuarioId: number | null,
  ): Promise<MaterialDigital | null> {
    return this.repository.actualizarMaterial(id, input, usuarioId);
  }

  eliminarMaterial(id: number, usuarioId: number | null): Promise<boolean> {
    return this.repository.eliminarMaterial(id, usuarioId);
  }

  listarProcesos(): Promise<ProcesoDigital[]> {
    return this.repository.listarProcesos();
  }

  crearProceso(input: Partial<ProcesoDigital>, usuarioId: number | null): Promise<ProcesoDigital> {
    if (!CATEGORIAS_PROCESO_VALIDAS.includes(input.categoria ?? "")) {
      throw new CategoriaProcesoDigitalInvalidaError();
    }

    return this.repository.crearProceso(input, usuarioId);
  }

  actualizarProceso(
    id: number,
    input: Partial<ProcesoDigital>,
    usuarioId: number | null,
  ): Promise<ProcesoDigital | null> {
    if (
      input.categoria !== undefined
      && input.categoria !== null
      && !CATEGORIAS_PROCESO_VALIDAS.includes(input.categoria)
    ) {
      throw new CategoriaProcesoDigitalInvalidaError();
    }

    return this.repository.actualizarProceso(id, input, usuarioId);
  }

  eliminarProceso(id: number, usuarioId: number | null): Promise<boolean> {
    return this.repository.eliminarProceso(id, usuarioId);
  }

  listarCostosOperativos(): Promise<CostoOperativoDigital[]> {
    return this.repository.listarCostosOperativos();
  }

  crearCostoOperativo(
    input: Partial<CostoOperativoDigital>,
    usuarioId: number | null,
  ): Promise<CostoOperativoDigital> {
    return this.repository.crearCostoOperativo(input, usuarioId);
  }

  actualizarCostoOperativo(
    id: number,
    input: Partial<CostoOperativoDigital>,
    usuarioId: number | null,
  ): Promise<CostoOperativoDigital | null> {
    return this.repository.actualizarCostoOperativo(id, input, usuarioId);
  }

  eliminarCostoOperativo(id: number, usuarioId: number | null): Promise<boolean> {
    return this.repository.eliminarCostoOperativo(id, usuarioId);
  }
}
