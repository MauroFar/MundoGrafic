import type {
  ConfiguracionComercialData,
  MargenComercial,
  PlazoComercial,
} from "../../domain/entities/DigitalCostos";
import type { ConfiguracionComercialRepository } from "../../domain/repositories/ConfiguracionComercialRepository";

export class MargenBaseInvalidoError extends Error {
  constructor() {
    super("El margen base establecido es de 30%. No se permite un valor menor.");
    this.name = "MargenBaseInvalidoError";
  }
}

export class GestionarConfiguracionComercialUseCase {
  constructor(private readonly repository: ConfiguracionComercialRepository) {}

  async obtenerConfiguracionComercial(usuarioId: number | null): Promise<ConfiguracionComercialData> {
    const data = await this.repository.obtenerConfiguracionComercial();
    if (data.configuracion) {
      return data;
    }

    await this.repository.crearConfiguracionComercial(usuarioId);
    return this.repository.obtenerConfiguracionComercial();
  }

  async crearMargen(input: Partial<MargenComercial>, usuarioId: number | null): Promise<MargenComercial> {
    this.validarMargenBase(Number(input.porcentaje ?? 0));
    return this.repository.crearMargen(input, usuarioId);
  }

  async actualizarMargen(
    id: number,
    input: Partial<MargenComercial>,
    usuarioId: number | null,
  ): Promise<MargenComercial | null> {
    if (input.porcentaje !== undefined && input.porcentaje !== null) {
      this.validarMargenBase(Number(input.porcentaje));
    }

    return this.repository.actualizarMargen(id, input, usuarioId);
  }

  eliminarMargen(id: number): Promise<boolean> {
    return this.repository.eliminarMargen(id);
  }

  crearPlazo(input: Partial<PlazoComercial>, usuarioId: number | null): Promise<PlazoComercial> {
    return this.repository.crearPlazo(input, usuarioId);
  }

  actualizarPlazo(
    id: number,
    input: Partial<PlazoComercial>,
    usuarioId: number | null,
  ): Promise<PlazoComercial | null> {
    return this.repository.actualizarPlazo(id, input, usuarioId);
  }

  eliminarPlazo(id: number): Promise<boolean> {
    return this.repository.eliminarPlazo(id);
  }

  private validarMargenBase(porcentaje: number): void {
    if (Number.isFinite(porcentaje) && porcentaje < 30) {
      throw new MargenBaseInvalidoError();
    }
  }
}
