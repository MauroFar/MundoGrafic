import { AppError } from "../../../../../shared/errors/AppError";
import type { ClienteCreateInput } from "../../domain/entities/Cliente";
import { ClienteEmailConflictError } from "../../domain/errors/ClienteEmailConflictError";
import type { ClienteRepository } from "../../domain/repositories/ClienteRepository";
import { normalizeClienteOptionalString } from "../normalizeClienteOptionalString";

export class CreateClienteUseCase {
  constructor(private readonly clienteRepository: ClienteRepository) {}

  async execute(input: Partial<Omit<ClienteCreateInput, "userId">> | null, userId: number | null | undefined) {
    const nombre = normalizeClienteOptionalString(input?.nombre);
    if (!nombre) {
      throw new AppError("Nombre de contacto es obligatorio", 400);
    }

    const clienteInput: ClienteCreateInput = {
      nombre,
      empresa: normalizeClienteOptionalString(input?.empresa),
      direccion: normalizeClienteOptionalString(input?.direccion),
      telefono: normalizeClienteOptionalString(input?.telefono),
      email: normalizeClienteOptionalString(input?.email),
      ruc_cedula: normalizeClienteOptionalString(input?.ruc_cedula),
      estado: input?.estado || "activo",
      notas: normalizeClienteOptionalString(input?.notas),
      userId: userId || null,
    };

    if (await this.clienteRepository.findDuplicateEmail(clienteInput.email ?? null)) {
      throw new AppError("Ya existe un cliente con ese email", 409);
    }

    try {
      return await this.clienteRepository.create(clienteInput);
    } catch (error) {
      if (error instanceof ClienteEmailConflictError) {
        throw new AppError(error.message, 409);
      }

      throw error;
    }
  }
}
