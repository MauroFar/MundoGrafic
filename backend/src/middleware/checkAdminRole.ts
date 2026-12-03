import type { Database } from "../db/database";
import { createIdentityAccessApi } from "../modules/identidad-acceso";

export const checkAdminRole = (database: Database) =>
  createIdentityAccessApi(database).requireAdmin;

export default checkAdminRole;
