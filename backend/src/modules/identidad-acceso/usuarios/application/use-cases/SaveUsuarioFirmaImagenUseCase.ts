import type { FirmaImagenStorage } from "../ports/FirmaImagenStorage";

export class SaveUsuarioFirmaImagenUseCase {
  constructor(private readonly storage: FirmaImagenStorage) {}

  execute(userId: string, originalName: string, content: Uint8Array): Promise<string> {
    return this.storage.save(userId, originalName, content);
  }
}
