
export interface FirmaImagen {
  content: Uint8Array;
  contentType: string;
}

export interface FirmaImagenStorage {
  save(userId: string, originalName: string, content: Uint8Array): Promise<string>;
  list(userId: string): Promise<string[]>;
  get(userId: string, filename: string): Promise<FirmaImagen | null>;
  delete(userId: string, filename: string): Promise<void>;
}
