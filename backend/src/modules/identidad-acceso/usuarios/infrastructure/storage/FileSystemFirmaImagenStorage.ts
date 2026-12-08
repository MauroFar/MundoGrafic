import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { FirmaImagen, FirmaImagenStorage } from "../../application/ports/FirmaImagenStorage";

const LISTABLE_IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif"]);
const IMAGE_CONTENT_TYPES: Record<string, string> = {
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export class FileSystemFirmaImagenStorage implements FirmaImagenStorage {
  constructor(
    private readonly rootDirectory = path.resolve(__dirname, "../../../../../../storage/firmas"),
  ) {}

  async save(userId: string, originalName: string, content: Uint8Array): Promise<string> {
    const directory = this.userDirectory(userId);
    await fs.mkdir(directory, { recursive: true });

    const extension = path.extname(path.basename(originalName));
    const filename = `firma_${Date.now()}_${randomUUID()}${extension}`;
    await fs.writeFile(this.filePath(userId, filename), content, { flag: "wx" });
    return filename;
  }

  async list(userId: string): Promise<string[]> {
    const directory = this.userDirectory(userId);
    let entries;

    try {
      entries = await fs.readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (this.isErrorCode(error, "ENOENT")) {
        return [];
      }
      throw error;
    }

    return entries
      .filter((entry) => entry.isFile() && LISTABLE_IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name);
  }

  async get(userId: string, filename: string): Promise<FirmaImagen | null> {
    const filePath = this.filePath(userId, filename);
    try {
      const content = await fs.readFile(filePath);
      const extension = path.extname(filename).toLowerCase();
      return {
        content,
        contentType: IMAGE_CONTENT_TYPES[extension] ?? "application/octet-stream",
      };
    } catch (error) {
      if (this.isErrorCode(error, "ENOENT")) {
        return null;
      }
      throw error;
    }
  }

  async delete(userId: string, filename: string): Promise<void> {
    await fs.unlink(this.filePath(userId, filename));
  }

  private userDirectory(userId: string): string {
    if (!/^\d+$/.test(userId) || Number(userId) < 1) {
      throw new Error("ID de usuario inválido");
    }

    return path.join(this.rootDirectory, userId);
  }

  private filePath(userId: string, filename: string): string {
    const safeFilename = path.basename(filename);
    if (!safeFilename || safeFilename === "." || safeFilename === ".." || safeFilename !== filename) {
      throw new Error("Nombre de archivo inválido");
    }

    return path.join(this.userDirectory(userId), safeFilename);
  }

  private isErrorCode(error: unknown, code: string): error is NodeJS.ErrnoException {
    return error instanceof Error && "code" in error && error.code === code;
  }
}
