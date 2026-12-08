import { Router } from "express";
import type { Database } from "../../db/database";
import { JwtTokenService } from "./autenticacion/infrastructure/security/JwtTokenService";
import { LoginUseCase } from "./autenticacion/application/use-cases/LoginUseCase";
import { AuthController } from "./autenticacion/presentation/controllers/AuthController";
import { PgAuthUserRepository } from "./autenticacion/infrastructure/persistence/repositories/PgAuthUserRepository";
import { createAuthRoutes } from "./autenticacion/presentation/routes/authRoutes";
import type { PasswordHasher } from "./application/ports/PasswordHasher";
import { BcryptPasswordHasher } from "./shared/infrastructure/security/BcryptPasswordHasher";
import { createUsuarioRoutes } from "./usuarios/presentation/routes/usuarioRoutes";
import { createUsuarioFirmaModule } from "./usuarios";
import { UsuarioController } from "./usuarios/presentation/controllers/UsuarioController";
import { PgUsuarioRepository } from "./usuarios/infrastructure/persistence/repositories/PgUsuarioRepository";
import { ListUsuariosUseCase } from "./usuarios/application/use-cases/ListUsuariosUseCase";
import { ListVendedoresUseCase } from "./usuarios/application/use-cases/ListVendedoresUseCase";
import { CreateUsuarioUseCase } from "./usuarios/application/use-cases/CreateUsuarioUseCase";
import { UpdateUsuarioUseCase } from "./usuarios/application/use-cases/UpdateUsuarioUseCase";
import { DeleteUsuarioUseCase } from "./usuarios/application/use-cases/DeleteUsuarioUseCase";
import { GetUsuarioFirmaUseCase } from "./usuarios/application/use-cases/GetUsuarioFirmaUseCase";
import { UpdateUsuarioFirmaUseCase } from "./usuarios/application/use-cases/UpdateUsuarioFirmaUseCase";
import { createPermisoRoutes } from "./autorizacion/presentation/routes/permisos/permisoRoutes";
import { createRolRoutes } from "./autorizacion/presentation/routes/roles/rolRoutes";
import { createIdentityAccessApiFromRepository } from "./createIdentityAccessApi";
import type { IdentityAccessApi } from "./IdentityAccessApi";
import { PgPermisoRepository } from "./autorizacion/infrastructure/persistence/repositories/permisos/PgPermisoRepository";
import { PgRolRepository } from "./autorizacion/infrastructure/persistence/repositories/roles/PgRolRepository";
import { GetModulosDisponiblesUseCase } from "./autorizacion/application/use-cases/permisos/GetModulosDisponiblesUseCase";
import { GetPermisosUsuarioUseCase } from "./autorizacion/application/use-cases/permisos/GetPermisosUsuarioUseCase";
import { UpdatePermisosUsuarioUseCase } from "./autorizacion/application/use-cases/permisos/UpdatePermisosUsuarioUseCase";
import { VerificarPermisoUseCase } from "./autorizacion/application/use-cases/permisos/VerificarPermisoUseCase";
import { IsAdminUseCase } from "./autorizacion/application/use-cases/IsAdminUseCase";
import { PermisoController } from "./autorizacion/presentation/controllers/permisos/PermisoController";
import { GetActiveRolesUseCase } from "./autorizacion/application/use-cases/roles/GetActiveRolesUseCase";
import { GetAllRolesUseCase } from "./autorizacion/application/use-cases/roles/GetAllRolesUseCase";
import { GetRolByIdUseCase } from "./autorizacion/application/use-cases/roles/GetRolByIdUseCase";
import { CreateRolUseCase } from "./autorizacion/application/use-cases/roles/CreateRolUseCase";
import { UpdateRolUseCase } from "./autorizacion/application/use-cases/roles/UpdateRolUseCase";
import { DeleteRolUseCase } from "./autorizacion/application/use-cases/roles/DeleteRolUseCase";
import { RolController } from "./autorizacion/presentation/controllers/roles/RolController";

export interface IdentityAccessModule {
  authenticationRoutes: Router;
  apiRoutes: Router;
  access: IdentityAccessApi;
}

export const createIdentityAccessModule = (database: Database): IdentityAccessModule => {
  const tokenService = new JwtTokenService();
  const passwordHasher: PasswordHasher = new BcryptPasswordHasher();

  const usuarioRepository = new PgUsuarioRepository(database);
  const authUserRepository = new PgAuthUserRepository(database);
  const permisoRepository = new PgPermisoRepository(database);
  const rolRepository = new PgRolRepository(database);

  const isAdminUseCase = new IsAdminUseCase(permisoRepository);
  const access = createIdentityAccessApiFromRepository(permisoRepository, tokenService);
  const usuarioController = new UsuarioController(
    new ListUsuariosUseCase(usuarioRepository),
    new ListVendedoresUseCase(usuarioRepository),
    new CreateUsuarioUseCase(usuarioRepository, passwordHasher),
    new UpdateUsuarioUseCase(usuarioRepository, passwordHasher),
    new DeleteUsuarioUseCase(usuarioRepository),
    new GetUsuarioFirmaUseCase(usuarioRepository),
    new UpdateUsuarioFirmaUseCase(usuarioRepository),
  );
  const authController = new AuthController(
    new LoginUseCase(authUserRepository, passwordHasher, tokenService),
  );
  const permisoController = new PermisoController(
    new GetModulosDisponiblesUseCase(permisoRepository),
    new GetPermisosUsuarioUseCase(permisoRepository),
    new UpdatePermisosUsuarioUseCase(permisoRepository),
    new VerificarPermisoUseCase(permisoRepository),
    isAdminUseCase,
  );
  const rolController = new RolController(
    new GetActiveRolesUseCase(rolRepository),
    new GetAllRolesUseCase(rolRepository),
    new GetRolByIdUseCase(rolRepository),
    new CreateRolUseCase(rolRepository),
    new UpdateRolUseCase(rolRepository),
    new DeleteRolUseCase(rolRepository),
  );
  const apiRoutes = Router();

  apiRoutes.use("/usuarios", createUsuarioRoutes(access, usuarioController));
  apiRoutes.use("/firmas", createUsuarioFirmaModule(access).routes);
  apiRoutes.use("/roles", createRolRoutes(access, rolController));
  apiRoutes.use("/permisos", createPermisoRoutes(access, permisoController));

  return {
    authenticationRoutes: createAuthRoutes(authController),
    apiRoutes,
    access,
  };
};
  