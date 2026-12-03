import type { Database } from "../../../../db/database";
import { AuthUserRecord, AuthUserRepository } from "../../../../domain/repositories/auth/AuthUserRepository";

export class PgAuthUserRepository implements AuthUserRepository {
  constructor(private readonly client: Database) {}

  async findByLoginIdentifier(loginIdentifier: string): Promise<AuthUserRecord | null> {
    const result = await this.client.query(
      `SELECT
         u.id,
         u.rol,
         u.nombre,
         u.apellido,
         u.email,
         u.celular,
         u.password_hash,
         u.nombre_usuario,
         ARRAY(
           SELECT DISTINCT assigned.nombre
           FROM (
             SELECT r.nombre
             FROM usuarios_roles ur
             JOIN roles r ON r.id = ur.rol_id
             WHERE ur.usuario_id = u.id
             UNION
             SELECT u.rol
           ) assigned
           WHERE assigned.nombre IS NOT NULL
           ORDER BY assigned.nombre
         ) AS roles
       FROM usuarios u
       WHERE u.email = $1 OR u.nombre_usuario = $1
       LIMIT 1`,
      [loginIdentifier],
    );

    return result.rows[0] ?? null;
  }
}
