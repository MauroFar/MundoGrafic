import { Router } from "express";
import { AuthController } from "../controllers/AuthController";

export const createAuthRoutes = (authController: AuthController) => {
  const router = Router();
  router.post("/login", authController.login);

  return router;
};
