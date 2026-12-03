import type { Database } from "../db/database";
import { createAuthRoutes } from "../presentation/routes/auth/authRoutes";

/**
 * Punto de montaje de autenticación.
 * La implementación vive en presentation/routes/auth/authRoutes.ts (Clean Architecture).
 */
export default (client: Database) => createAuthRoutes(client);
