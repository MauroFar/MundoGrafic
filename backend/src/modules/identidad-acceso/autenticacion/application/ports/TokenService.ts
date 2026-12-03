import { AuthenticatedUser } from "../../domain/entities/AuthenticatedUser";

export interface TokenClaims {
  id: number;
  rol?: string;
  roles?: string[];
  [claim: string]: unknown;
}

export interface TokenService {
  sign(payload: AuthenticatedUser): string;
  verify(token: string): TokenClaims;
}
