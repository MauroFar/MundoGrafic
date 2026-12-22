export class ClienteEmailConflictError extends Error {
  constructor() {
    super("Ya existe un cliente con ese email");
    this.name = "ClienteEmailConflictError";
  }
}
