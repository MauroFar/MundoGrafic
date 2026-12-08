import type { FirmaImagenStorage } from "../ports/FirmaImagenStorage";

export class DeleteUsuarioFirmaImagenUseCase {
  constructor(private readonly storage: FirmaImagenStorage) {}

  execute(userId: string, filename: string): Promise<void> {
    return this.storage.delete(userId, filename);
  }
}
