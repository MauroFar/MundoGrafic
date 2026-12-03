import type { RequestHandler } from "express";

export type IdentityAccessAction = "crear" | "leer" | "editar" | "eliminar";

export interface IdentityAccessApi {
  authenticate(roles?: string[]): RequestHandler;
  requirePermission(moduleId: string, action: IdentityAccessAction): RequestHandler;
  requireModuleRead(moduleId: string): RequestHandler;
  requireAdmin: RequestHandler;
}
