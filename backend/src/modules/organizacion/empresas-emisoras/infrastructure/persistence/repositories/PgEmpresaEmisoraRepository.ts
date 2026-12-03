import type { Database } from "../../../../../../db/database";
import type { EmpresaEmisora } from "../../../domain/entities/EmpresaEmisora";
import type { EmpresaEmisoraRepository } from "../../../domain/repositories/EmpresaEmisoraRepository";

export class PgEmpresaEmisoraRepository implements EmpresaEmisoraRepository {
  constructor(private readonly database: Database) {}

  async findAll(): Promise<EmpresaEmisora[]> {
    const result = await this.database.query(
      "SELECT id, ruc, descripcion FROM rucs ORDER BY ruc",
    );
    return result.rows;
  }
}
