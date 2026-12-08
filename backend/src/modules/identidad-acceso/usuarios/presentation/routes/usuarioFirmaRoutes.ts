import { Router } from "express";
import multer from "multer";
import type { IdentityAccessApi } from "../../../IdentityAccessApi";
import { UsuarioFirmaImagenController } from "../controllers/UsuarioFirmaImagenController";

export const createUsuarioFirmaRoutes = (
  controller: UsuarioFirmaImagenController,
  access: IdentityAccessApi,
) => {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 10 },
    fileFilter: (_req, file, callback) => {
      if (file.mimetype.startsWith("image/")) {
        return callback(null, true);
      }
      return callback(new Error("Solo se permiten archivos de imagen"));
    },
  });

  router.post("/upload/:userId", access.authenticate(), upload.single("image"), controller.subir);
  router.get("/images/:userId/:filename", controller.servir);
  router.get("/images/:userId", access.authenticate(), controller.listar);
  router.delete("/images/:userId/:filename", access.authenticate(), controller.eliminar);

  return router;
};
