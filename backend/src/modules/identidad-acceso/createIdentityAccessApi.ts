import type { Database } from "../../db/database";
import { JwtTokenService } from "./autenticacion/infrastructure/security/JwtTokenService";
import { createAuthenticationMiddleware } from "./autenticacion/presentation/middleware/auth";
import { GetPermisosUsuarioUseCase } from "./autorizacion/application/use-cases/permisos/GetPermisosUsuarioUseCase";
import { IsAdminUseCase } from "./autorizacion/application/use-cases/IsAdminUseCase";
import { VerificarPermisoUseCase } from "./autorizacion/application/use-cases/permisos/VerificarPermisoUseCase";
import type { PermisoRepository } from "./autorizacion/domain/repositories/permisos/PermisoRepository";
import { PgPermisoRepository } from "./autorizacion/infrastructure/persistence/repositories/permisos/PgPermisoRepository";
import { createCheckAdminRoleMiddleware } from "./autorizacion/presentation/middleware/checkAdminRole";
import { createCheckModulePermissionMiddleware } from "./autorizacion/presentation/middleware/checkModulePermission";
import { createCheckPermissionMiddleware } from "./autorizacion/presentation/middleware/checkPermission";
import type { IdentityAccessApi } from "./IdentityAccessApi";

export const createIdentityAccessApiFromRepository = (
  permissionRepository: PermisoRepository,
  tokenService = new JwtTokenService(),
): IdentityAccessApi => {
  const isAdmin = new IsAdminUseCase(permissionRepository);

  return {
    authenticate: createAuthenticationMiddleware(tokenService),
    requirePermission: createCheckPermissionMiddleware(
      new VerificarPermisoUseCase(permissionRepository),
    ),
    requireModuleRead: createCheckModulePermissionMiddleware(
      new GetPermisosUsuarioUseCase(permissionRepository),
      isAdmin,
    ),
    requireAdmin: createCheckAdminRoleMiddleware(isAdmin),
  };
};

export const createIdentityAccessApi = (
  database: Database,
  tokenService = new JwtTokenService(),
): IdentityAccessApi =>
  createIdentityAccessApiFromRepository(new PgPermisoRepository(database), tokenService);
