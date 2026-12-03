import type { Database } from "../db/database";
import { createIdentityAccessApi } from "../modules/identidad-acceso";
import type { IdentityAccessAction } from "../modules/identidad-acceso";

export const checkPermission = (
  database: Database,
  moduleId: string,
  action: IdentityAccessAction,
) => createIdentityAccessApi(database).requirePermission(moduleId, action);

export default checkPermission;
