import { JwtTokenService } from "./autenticacion/infrastructure/security/JwtTokenService";
import { createAuthenticationMiddleware } from "./autenticacion/presentation/middleware/auth";

export { createIdentityAccessApi } from "./createIdentityAccessApi";
export {
  createIdentityAccessModule,
  type IdentityAccessModule,
} from "./createIdentityAccessModule";
export {
  type IdentityAccessAction,
  type IdentityAccessApi,
} from "./IdentityAccessApi";
export {
  getUserRoleNames,
  userHasAdminRole,
  userHasRole,
} from "./autorizacion/domain/policies/userRoles";

export const authRequired = createAuthenticationMiddleware(new JwtTokenService());
