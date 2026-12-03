import { PermisoRepository } from "../../domain/repositories/permisos/PermisoRepository";

export class IsAdminUseCase {
  constructor(private readonly permissionRepository: PermisoRepository) {}

  execute(userId: number): Promise<boolean> {
    return this.permissionRepository.isAdmin(userId);
  }
}
