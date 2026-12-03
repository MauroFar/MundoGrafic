import { Pool } from 'pg';
import { PostgresDatabase } from "./database";

export interface PostgresConnectionConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export const createPostgresDatabase = (config: PostgresConnectionConfig): PostgresDatabase => {
  const pool = new Pool({
    ...config,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on("error", (error) => {
    console.error("Error en una conexión inactiva del pool de PostgreSQL:", error);
  });

  return new PostgresDatabase(pool);
};

