import { AppError } from "../../../../../shared/errors/AppError";
import type { ClienteUpdateInput } from "../../domain/entities/Cliente";
import { ClienteEmailConflictError } from "../../domain/errors/ClienteEmailConflictError";
import type { ClienteRepository } from "../../domain/repositories/ClienteRepository";
import { normalizeClienteOptionalString } from "../normalizeClienteOptionalString";

export class UpdateClienteUseCase {
  constructor(private readonly clienteRepository: ClienteRepository) {}

  async execute(
    id: number,
    input: Partial<Omit<ClienteUpdateInput, "id" | "userId">> | null,
    userId: number | null | undefined,
  ) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("ID de cliente invalido", 400);
    }

    const currentClient = await this.clienteRepository.findById(id);
    if (!currentClient) {
      throw new AppError("Cliente no encontrado", 404);
    }

    const normalizedInput = {
      nombre: input?.nombre !== undefined ? normalizeClienteOptionalString(input.nombre) : currentClient.nombre,
      empresa: input?.empresa !== undefined ? normalizeClienteOptionalString(input.empresa) : currentClient.empresa,
      direccion: input?.direccion !== undefined ? normalizeClienteOptionalString(input.direccion) : currentClient.direccion,
      telefono: input?.telefono !== undefined ? normalizeClienteOptionalString(input.telefono) : currentClient.telefono,
      email: input?.email !== undefined ? normalizeClienteOptionalString(input.email) : currentClient.email,
      ruc_cedula: input?.ruc_cedula !== undefined ? normalizeClienteOptionalString(input.ruc_cedula) : currentClient.ruc_cedula,
      estado: input?.estado || currentClient.estado || "activo",
      notas: input?.notas !== undefined ? normalizeClienteOptionalString(input.notas) : currentClient.notas,
    };

    const hasRelations = await this.clienteRepository.hasRelatedDocuments(id);
    const protectedFields = ["nombre", "empresa", "ruc_cedula"] as const;

    const hasProtectedChanges = protectedFields.some((field) => {
      const currentValue = String(currentClient[field as keyof typeof currentClient] ?? "").trim();
      const nextValue = String(normalizedInput[field] ?? "").trim();
      return currentValue !== nextValue;
    });

    if (hasRelations && hasProtectedChanges) {
      throw new AppError("No se puede editar el nombre, la empresa o el RUC/Cédula de un cliente con cotizaciones u órdenes de trabajo asociadas", 409);
    }

    const nombre = String(normalizedInput.nombre || "").trim();
    if (!nombre) {
      throw new AppError("Nombre de contacto es obligatorio", 400);
    }

    const updateInput: ClienteUpdateInput = {
      id,
      nombre,
      empresa: normalizedInput.empresa,
      direccion: normalizedInput.direccion,
      telefono: normalizedInput.telefono,
      email: normalizedInput.email,
      ruc_cedula: normalizedInput.ruc_cedula,
      estado: normalizedInput.estado,
      notas: normalizedInput.notas,
      userId: userId || null,
    };

    if (await this.clienteRepository.findDuplicateEmail(updateInput.email ?? null, id)) {
      throw new AppError("Ya existe un cliente con ese email", 409);
    }

    try {
      return await this.clienteRepository.update(updateInput);
    } catch (error) {
      if (error instanceof ClienteEmailConflictError) {
        throw new AppError(error.message, 409);
      }

      throw error;
    }
  }
}
