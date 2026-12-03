import { Router } from "express";
import type { Database } from "../../db/database";
import { JwtTokenService } from "./autenticacion/infrastructure/security/JwtTokenService";
import { createAuthRoutes } from "./autenticacion/presentation/routes/authRoutes";
import { createUsuarioRoutes } from "./usuarios/presentation/routes/usuarioRoutes";
import { createPermisoRoutes } from "./autorizacion/presentation/routes/permisos/permisoRoutes";
import { createRolRoutes } from "./autorizacion/presentation/routes/roles/rolRoutes";
import { createIdentityAccessApi } from "./createIdentityAccessApi";

export interface IdentityAccessModule {
  authenticationRoutes: Router;
  apiRoutes: Router;
}

export const createIdentityAccessModule = (database: Database): IdentityAccessModule => {
  const tokenService = new JwtTokenService();
  const access = createIdentityAccessApi(database, tokenService);
  const apiRoutes = Router();

  apiRoutes.use("/usuarios", createUsuarioRoutes(database, access));
  apiRoutes.use("/roles", createRolRoutes(database, access));
  apiRoutes.use("/permisos", createPermisoRoutes(database, access));

  return {
    authenticationRoutes: createAuthRoutes(database, tokenService),
    apiRoutes,
  };
};
  