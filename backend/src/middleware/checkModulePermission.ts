import type { Database } from "../db/database";
import { createIdentityAccessApi } from "../modules/identidad-acceso";

export const checkModulePermission = (database: Database, moduleId: string) =>
  createIdentityAccessApi(database).requireModuleRead(moduleId);

export default checkModulePermission;
