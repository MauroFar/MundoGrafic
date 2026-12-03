import jwt from "jsonwebtoken";
import { AuthenticatedUser } from "../../domain/entities/AuthenticatedUser";
import { TokenClaims, TokenService } from "../../application/ports/TokenService";
import { getJwtSecret } from "./jwtConfig";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "8h") as jwt.SignOptions["expiresIn"];

export class JwtTokenService implements TokenService {
  sign(payload: AuthenticatedUser): string {
    return jwt.sign(payload, getJwtSecret(), {
      expiresIn: JWT_EXPIRES_IN,
    });
  }

  verify(token: string): TokenClaims {
    const payload = jwt.verify(token, getJwtSecret());
    if (typeof payload === "string" || typeof payload.id !== "number") {
      throw new Error("El token no contiene una identidad válida.");
    }

    return {
      ...payload,
      id: payload.id,
      rol: typeof payload.rol === "string" ? payload.rol : undefined,
      roles: Array.isArray(payload.roles)
        ? payload.roles.filter((role): role is string => typeof role === "string")
        : undefined,
    };
  }
}
