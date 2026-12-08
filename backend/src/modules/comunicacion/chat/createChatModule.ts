import type { Database } from "../../../db/database";
import type { IdentityAccessApi } from "../../identidad-acceso";
import { GetChatUsuariosActivosUseCase } from "./application/use-cases/GetChatUsuariosActivosUseCase";
import { PgChatRepository } from "./infrastructure/persistence/repositories/PgChatRepository";
import { ChatController } from "./presentation/controllers/ChatController";
import { createChatRoutes } from "./presentation/routes/chatRoutes";

export interface ChatModule {
  routes: ReturnType<typeof createChatRoutes>;
}

export const createChatModule = (
  database: Database,
  access: IdentityAccessApi,
): ChatModule => {
  const repository = new PgChatRepository(database);
  const controller = new ChatController(new GetChatUsuariosActivosUseCase(repository));

  return { routes: createChatRoutes(access, controller) };
};
