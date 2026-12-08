import type { FirmaImagenStorage } from "../ports/FirmaImagenStorage";

export class ListUsuarioFirmaImagenesUseCase {
  constructor(private readonly storage: FirmaImagenStorage) {}

  execute(userId: string): Promise<string[]> {
    return this.storage.list(userId);
  }
}
