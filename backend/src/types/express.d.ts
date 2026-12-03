import type { Permiso } from "../modules/identidad-acceso/autorizacion/domain/entities/permisos/Permiso";

declare global {
  namespace Express {
    export interface Request {
      user?: any;
      modulePermissions?: Pick<
        Permiso,
        "modulo" | "puede_crear" | "puede_leer" | "puede_editar" | "puede_eliminar"
      >;
    }
  }
}

export {};
