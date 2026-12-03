import type { Database } from "../../../../../db/database";
import { Router } from "express";
import type { TokenService } from "../../application/ports/TokenService";

import { AuthController } from "../controllers/AuthController";
import { LoginUseCase } from "../../application/use-cases/LoginUseCase";
import { PgAuthUserRepository } from "../../infrastructure/persistence/repositories/PgAuthUserRepository";
import { BcryptPasswordHasher } from "../../../usuarios/infrastructure/security/BcryptPasswordHasher";

export const createAuthRoutes = (client: Database, tokenService: TokenService) => {
  const router = Router();
  const authUserRepository = new PgAuthUserRepository(client);
  const passwordHasher = new BcryptPasswordHasher();
  const loginUseCase = new LoginUseCase(authUserRepository, passwordHasher, tokenService);
  const authController = new AuthController(loginUseCase);

  router.post("/login", authController.login);

  return router;
};
