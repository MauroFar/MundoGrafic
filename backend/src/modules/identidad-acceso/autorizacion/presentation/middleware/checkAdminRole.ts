import type { RequestHandler } from "express";
import { IsAdminUseCase } from "../../application/use-cases/IsAdminUseCase";
import { userHasAdminRole } from "../../domain/policies/userRoles";

export const createCheckAdminRoleMiddleware =
  (isAdmin: IsAdminUseCase): RequestHandler =>
  async (req, res, next) => {
    const userId = req.user?.id;
    if (typeof userId !== "number") {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    try {
      if (userHasAdminRole(req.user) || await isAdmin.execute(userId)) {
        return next();
      }

      return res.status(403).json({
        error: "Acceso denegado",
        mensaje: "Se requiere rol de administrador del sistema",
      });
    } catch (error) {
      console.error("Error al verificar permisos de administrador:", error);
      return res.status(500).json({
        error: "Error al verificar permisos de administrador",
      });
    }
  };
