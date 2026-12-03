import type { RequestHandler } from "express";
import { VerificarPermisoUseCase } from "../../application/use-cases/permisos/VerificarPermisoUseCase";
import { userHasAdminRole } from "../../domain/policies/userRoles";

export const createCheckPermissionMiddleware =
  (verifyPermission: VerificarPermisoUseCase) =>
  (moduleId: string, action: "crear" | "leer" | "editar" | "eliminar"): RequestHandler =>
  async (req, res, next) => {
    const userId = req.user?.id;
    if (typeof userId !== "number") {
      return res.status(401).json({ error: "No autenticado" });
    }

    try {
      const allowed = await verifyPermission.execute(
        userId,
        moduleId,
        action,
        userHasAdminRole(req.user),
      );

      if (!allowed) {
        return res.status(403).json({
          error: "Permiso denegado",
          message: `No tienes permiso para ${action} en ${moduleId}`,
        });
      }

      return next();
    } catch (error) {
      console.error("Error al verificar permisos:", error);
      return res.status(500).json({ error: "Error al verificar permisos" });
    }
  };
