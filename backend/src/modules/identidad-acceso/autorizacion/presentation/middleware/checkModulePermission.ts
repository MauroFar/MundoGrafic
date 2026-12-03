import type { RequestHandler } from "express";
import { GetPermisosUsuarioUseCase } from "../../application/use-cases/permisos/GetPermisosUsuarioUseCase";
import { IsAdminUseCase } from "../../application/use-cases/IsAdminUseCase";
import { userHasAdminRole } from "../../domain/policies/userRoles";

export const createCheckModulePermissionMiddleware =
  (getPermissions: GetPermisosUsuarioUseCase, isAdmin: IsAdminUseCase) =>
  (moduleId: string): RequestHandler =>
  async (req, res, next) => {
    const userId = req.user?.id;
    if (typeof userId !== "number") {
      return res.status(401).json({ error: "No autorizado" });
    }

    try {
      const admin = userHasAdminRole(req.user) || await isAdmin.execute(userId);
      const permissions = await getPermissions.execute(userId, admin);
      const modulePermissions = permissions.find((permission) => permission.modulo === moduleId);

      if (!modulePermissions?.puede_leer) {
        return res.status(403).json({
          error: "No tienes permisos de lectura en este módulo",
          modulo: moduleId,
        });
      }

      req.modulePermissions = modulePermissions;
      return next();
    } catch (error) {
      console.error("Error al verificar permisos del módulo:", error);
      return res.status(500).json({ error: "Error verificando permisos" });
    }
  };
