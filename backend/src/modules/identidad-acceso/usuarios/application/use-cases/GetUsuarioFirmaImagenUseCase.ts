import type { FirmaImagen, FirmaImagenStorage } from "../ports/FirmaImagenStorage";

export class GetUsuarioFirmaImagenUseCase {
  constructor(private readonly storage: FirmaImagenStorage) {}

  execute(userId: string, filename: string): Promise<FirmaImagen | null> {
    return this.storage.get(userId, filename);
  }
}
