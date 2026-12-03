import { AsyncLocalStorage } from "node:async_hooks";
import type { Pool, PoolClient, QueryResult, QueryResultRow } from "pg";

export interface Database {
  query<R extends QueryResultRow = any>(
    text: string,
    values?: any[],
  ): Promise<QueryResult<R>>;
  transaction<T>(operation: () => Promise<T>): Promise<T>;
}

export class PostgresDatabase implements Database {
  private readonly transactionClient = new AsyncLocalStorage<PoolClient>();

  constructor(private readonly pool: Pool) {}

  close(): Promise<void> {
    return this.pool.end();
  }

  query<R extends QueryResultRow = any>(
    text: string,
    values?: any[],
  ): Promise<QueryResult<R>> {
    const executor = this.transactionClient.getStore() ?? this.pool;
    return executor.query<R>(text, values);
  }

  async transaction<T>(operation: () => Promise<T>): Promise<T> {
    if (this.transactionClient.getStore()) {
      return operation();
    }

    const client = await this.pool.connect();
    let transactionStarted = false;

    try {
      await client.query("BEGIN");
      transactionStarted = true;

      const result = await this.transactionClient.run(client, operation);
      await client.query("COMMIT");
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          console.error("Error al revertir la transacción de PostgreSQL:", rollbackError);
        }
      }

      throw error;
    } finally {
      client.release();
    }
  }
}
