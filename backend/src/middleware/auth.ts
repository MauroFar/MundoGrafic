import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { getJwtSecret } from '../shared/security/jwtConfig';
import { getUserRoleNames } from '../shared/security/userRoles';

function authRequired(roles: string[] = []) {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    console.log('Auth middleware - Authorization header:', authHeader);
    if (!authHeader) {
      console.log('Auth middleware - Token requerido');
      return res.status(401).json({ error: 'Token requerido' });
    }

    const token = authHeader.split(' ')[1];
    try {
      const payload = jwt.verify(token, getJwtSecret());
      req.user = payload;
      console.log('Auth middleware - Token válido, payload:', payload);
      const payloadRoles = getUserRoleNames(payload);
      if (roles.length && !roles.some((role) => payloadRoles.includes(role.toLowerCase()))) {
        console.log('Auth middleware - Acceso denegado para roles:', payloadRoles);
        return res.status(403).json({ error: 'Acceso denegado' });
      }
      next();
    } catch (err: any) {
      console.log('Auth middleware - Token inválido:', err.message);
      return res.status(401).json({ error: 'Token inválido' });
    }
  };
}

export default authRequired; 