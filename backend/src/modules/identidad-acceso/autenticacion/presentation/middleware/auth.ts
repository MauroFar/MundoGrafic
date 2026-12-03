import type { RequestHandler } from "express";
import type { TokenService } from "../../application/ports/TokenService";
import { getUserRoleNames } from "../../../autorizacion/domain/policies/userRoles";

export const createAuthenticationMiddleware =
  (tokenService: TokenService) =>
  (roles: string[] = []): RequestHandler =>
  (req, res, next) => {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(/\s+/, 2) ?? [];

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      return res.status(401).json({ error: "Token requerido" });
    }

    try {
      const payload = tokenService.verify(token);
      req.user = payload;

      const userRoles = getUserRoleNames(payload);
      const requiredRoles = roles.map((role) => role.trim().toLowerCase());
      if (requiredRoles.length && !requiredRoles.some((role) => userRoles.includes(role))) {
        return res.status(403).json({ error: "Acceso denegado" });
      }

      return next();
    } catch {
      return res.status(401).json({ error: "Token inválido" });
    }
  };