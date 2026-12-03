import type { Database } from "../../../db/database";
import { Router } from "express";

import { AuthController } from "../../controllers/auth/AuthController";
import { LoginUseCase } from "../../../application/use-cases/auth/LoginUseCase";
import { PgAuthUserRepository } from "../../../infrastructure/persistence/repositories/auth/PgAuthUserRepository";
import { JwtTokenService } from "../../../infrastructure/security/JwtTokenService";

export const createAuthRoutes = (client: Database) => {
  const router = Router();
  const authUserRepository = new PgAuthUserRepository(client);
  const tokenService = new JwtTokenService();
  const loginUseCase = new LoginUseCase(authUserRepository, tokenService);
  const authController = new AuthController(loginUseCase);

  router.post("/login", authController.login);

  return router;
};
