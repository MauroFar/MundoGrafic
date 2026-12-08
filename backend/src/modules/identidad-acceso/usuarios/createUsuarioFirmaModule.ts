import type { IdentityAccessApi } from "../IdentityAccessApi";
import { DeleteUsuarioFirmaImagenUseCase } from "./application/use-cases/DeleteUsuarioFirmaImagenUseCase";
import { GetUsuarioFirmaImagenUseCase } from "./application/use-cases/GetUsuarioFirmaImagenUseCase";
import { ListUsuarioFirmaImagenesUseCase } from "./application/use-cases/ListUsuarioFirmaImagenesUseCase";
import { SaveUsuarioFirmaImagenUseCase } from "./application/use-cases/SaveUsuarioFirmaImagenUseCase";
import { FileSystemFirmaImagenStorage } from "./infrastructure/storage/FileSystemFirmaImagenStorage";
import { UsuarioFirmaImagenController } from "./presentation/controllers/UsuarioFirmaImagenController";
import { createUsuarioFirmaRoutes } from "./presentation/routes/usuarioFirmaRoutes";

export interface UsuarioFirmaModule {
  routes: ReturnType<typeof createUsuarioFirmaRoutes>;
}

export const createUsuarioFirmaModule = (access: IdentityAccessApi): UsuarioFirmaModule => {
  const storage = new FileSystemFirmaImagenStorage();
  const controller = new UsuarioFirmaImagenController(
    new SaveUsuarioFirmaImagenUseCase(storage),
    new ListUsuarioFirmaImagenesUseCase(storage),
    new GetUsuarioFirmaImagenUseCase(storage),
    new DeleteUsuarioFirmaImagenUseCase(storage),
  );

  return { routes: createUsuarioFirmaRoutes(controller, access) };
};
