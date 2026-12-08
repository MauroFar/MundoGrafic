import { Router } from "express";
import type { IdentityAccessApi } from "../../../../identidad-acceso";
import { ChatController } from "../controllers/ChatController";

export const createChatRoutes = (
  access: IdentityAccessApi,
  controller: ChatController,
) => {
  const router = Router();

  router.get("/usuarios", access.authenticate(), controller.getUsuarios);

  return router;
};
