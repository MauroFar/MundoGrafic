import type { Request, Response } from "express";
import {
  DeleteUsuarioFirmaImagenUseCase,
  GetUsuarioFirmaImagenUseCase,
  ListUsuarioFirmaImagenesUseCase,
  SaveUsuarioFirmaImagenUseCase,
} from "../../application/use-cases";

const usuarioFirmaUrl = (userId: string, filename: string): string =>
  `/api/firmas/images/${userId}/${filename}`;

export class UsuarioFirmaImagenController {
  constructor(
    private readonly saveUseCase: SaveUsuarioFirmaImagenUseCase,
    private readonly listUseCase: ListUsuarioFirmaImagenesUseCase,
    private readonly getUseCase: GetUsuarioFirmaImagenUseCase,
    private readonly deleteUseCase: DeleteUsuarioFirmaImagenUseCase,
  ) {}

  subir = async (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: "No se subió ningún archivo" });
    }

    try {
      const { userId } = req.params;
      const filename = await this.saveUseCase.execute(userId, req.file.originalname, req.file.buffer);
      return res.json({ success: true, url: usuarioFirmaUrl(userId, filename), filename });
    } catch (error) {
      console.error("Error al procesar imagen de firma:", error);
      return res.status(500).json({ error: "Error al procesar la imagen" });
    }
  };

  servir = async (req: Request, res: Response) => {
    try {
      const image = await this.getUseCase.execute(req.params.userId, req.params.filename);
      if (!image) {
        return res.status(404).json({ error: "Imagen no encontrada" });
      }

      return res.type(image.contentType).send(Buffer.from(image.content));
    } catch (error) {
      console.error("Error al obtener la imagen de firma:", error);
      return res.status(500).json({ error: "Error al obtener la imagen" });
    }
  };

  listar = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const filenames = await this.listUseCase.execute(userId);
      const images = filenames.map((filename) => ({
        filename,
        url: usuarioFirmaUrl(userId, filename),
      }));
      return res.json(images);
    } catch (error) {
      console.error("Error al obtener las imágenes de firma:", error);
      return res.status(500).json({ error: "Error al obtener las imágenes" });
    }
  };

  eliminar = async (req: Request, res: Response) => {
    try {
      await this.deleteUseCase.execute(req.params.userId, req.params.filename);
      return res.json({ success: true });
    } catch (error) {
      console.error("Error al eliminar imagen de firma:", error);
      return res.status(500).json({ error: "Error al eliminar la imagen" });
    }
  };
}
