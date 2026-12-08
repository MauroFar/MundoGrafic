import type {
  ConfiguracionComercial,
  ConfiguracionComercialData,
  MargenComercial,
  PlazoComercial,
} from "../entities/DigitalCostos";

export interface ConfiguracionComercialRepository {
  obtenerConfiguracionComercial(): Promise<ConfiguracionComercialData>;
  crearConfiguracionComercial(usuarioId: number | null): Promise<ConfiguracionComercial>;

  crearMargen(input: Partial<MargenComercial>, usuarioId: number | null): Promise<MargenComercial>;
  actualizarMargen(
    id: number,
    input: Partial<MargenComercial>,
    usuarioId: number | null,
  ): Promise<MargenComercial | null>;
  eliminarMargen(id: number): Promise<boolean>;

  crearPlazo(input: Partial<PlazoComercial>, usuarioId: number | null): Promise<PlazoComercial>;
  actualizarPlazo(
    id: number,
    input: Partial<PlazoComercial>,
    usuarioId: number | null,
  ): Promise<PlazoComercial | null>;
  eliminarPlazo(id: number): Promise<boolean>;
}
