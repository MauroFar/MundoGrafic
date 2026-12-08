import { ChatUsuario } from "../entities/ChatUsuario";

export interface ChatRepository {
  findUsuariosActivos(): Promise<ChatUsuario[]>;
}
