import type { Database } from "../../../../db/database";
import { RucRepository } from "../../../../domain/repositories/rucs/RucRepository";
import { Ruc } from "../../../../domain/entities/rucs/Ruc";

export class PgRucRepository implements RucRepository {
  constructor(private readonly client: Database) {}

  async findAll(): Promise<Ruc[]> {
    const r = await this.client.query(
      "SELECT id, ruc, descripcion FROM rucs ORDER BY ruc"
    );
    return r.rows;
  }
}
