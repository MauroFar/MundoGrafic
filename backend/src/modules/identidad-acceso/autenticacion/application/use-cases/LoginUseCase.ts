import { AuthUserRepository } from "../../domain/repositories/AuthUserRepository";
import { LoginCredentials } from "../../domain/entities/LoginCredentials";
import { AuthenticatedUser } from "../../domain/entities/AuthenticatedUser";
import { PasswordHasher } from "../../../usuarios/application/ports/security/PasswordHasher";
import { TokenService } from "../ports/TokenService";

export interface LoginResult {
  token: string;
  user: AuthenticatedUser;
}

export class LoginUseCase {
  constructor(
    private readonly authUserRepository: AuthUserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(credentials: LoginCredentials): Promise<LoginResult> {
    const loginIdentifier = credentials.email.trim();
    const userRecord = await this.authUserRepository.findByLoginIdentifier(loginIdentifier);

    if (!userRecord) {
      throw new Error("Usuario no encontrado");
    }

    const passwordIsValid = await this.passwordHasher.verify(
      credentials.password,
      userRecord.password_hash,
    );
    if (!passwordIsValid) {
      throw new Error("Contraseña incorrecta");
    }

    const user: AuthenticatedUser = {
      id: userRecord.id,
      rol: userRecord.rol,
      roles: userRecord.roles?.length ? userRecord.roles : [userRecord.rol],
      nombre: userRecord.nombre,
      apellido: userRecord.apellido ?? null,
      email: userRecord.email,
      celular: userRecord.celular,
    };

    const token = this.tokenService.sign(user);

    return {
      token,
      user,
    };
  }
}
