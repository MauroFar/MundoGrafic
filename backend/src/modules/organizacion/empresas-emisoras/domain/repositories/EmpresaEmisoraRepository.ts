import type { EmpresaEmisora } from "../entities/EmpresaEmisora";

export interface EmpresaEmisoraRepository {
  findAll(): Promise<EmpresaEmisora[]>;
}
