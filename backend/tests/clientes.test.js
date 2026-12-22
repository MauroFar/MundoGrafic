const assert = require("node:assert/strict");
const test = require("node:test");

const { CreateClienteUseCase } = require("../dist/modules/comercial/clientes/application/use-cases/CreateClienteUseCase");
const { UpdateClienteUseCase } = require("../dist/modules/comercial/clientes/application/use-cases/UpdateClienteUseCase");
const { PgClienteRepository } = require("../dist/modules/comercial/clientes/infrastructure/persistence/repositories/PgClienteRepository");

test("update converts explicit null and blank optional fields to null", async () => {
  let savedInput;
  const repository = {
    findById: async () => ({
      id: 8,
      nombre: "Cliente",
      empresa: "Empresa",
      direccion: "Dirección",
      telefono: "0999999999",
      email: "cliente@example.com",
      ruc_cedula: "123",
      estado: "activo",
      notas: "Nota",
    }),
    hasRelatedDocuments: async () => false,
    findDuplicateEmail: async () => false,
    update: async (input) => {
      savedInput = input;
      return input;
    },
  };
  const useCase = new UpdateClienteUseCase(repository);

  await useCase.execute(8, { email: null, direccion: "  " }, 3);

  assert.equal(savedInput.email, null);
  assert.equal(savedInput.direccion, null);
});

test("create rejects an existing email before writing", async () => {
  let createCalled = false;
  const repository = {
    findDuplicateEmail: async () => true,
    create: async () => {
      createCalled = true;
    },
  };
  const useCase = new CreateClienteUseCase(repository);

  await assert.rejects(useCase.execute({ nombre: "Cliente", email: "a@example.com" }, 1), {
    name: "AppError",
    statusCode: 409,
  });
  assert.equal(createCalled, false);
});

test("create and update allow different contacts to share a RUC", async () => {
  let createdInput;
  let updatedInput;
  const repository = {
    findById: async () => ({
      id: 8,
      nombre: "Contacto actual",
      empresa: "Empresa",
      direccion: null,
      telefono: null,
      email: null,
      ruc_cedula: "179028338001",
      estado: "activo",
      notas: "",
    }),
    hasRelatedDocuments: async () => false,
    findDuplicateEmail: async () => false,
    create: async (input) => {
      createdInput = input;
      return input;
    },
    update: async (input) => {
      updatedInput = input;
      return input;
    },
  };

  await new CreateClienteUseCase(repository).execute(
    { nombre: "Nuevo contacto", empresa: "Otra empresa", ruc_cedula: "179028338001" },
    1,
  );
  await new UpdateClienteUseCase(repository).execute(8, { telefono: "0999999999" }, 1);

  assert.equal(createdInput.ruc_cedula, "179028338001");
  assert.equal(updatedInput.ruc_cedula, "179028338001");
  assert.equal(updatedInput.telefono, "0999999999");
});

test("create persists the row and generated code inside one transaction", async () => {
  let transactionCount = 0;
  const statements = [];
  const database = {
    transaction: async (operation) => {
      transactionCount += 1;
      return operation();
    },
    query: async (sql) => {
      statements.push(sql);
      if (sql.includes("INSERT INTO clientes")) return { rows: [{ id: 12 }] };
      return { rows: [] };
    },
  };
  const repository = new PgClienteRepository(database);

  await repository.create({ nombre: "Cliente", email: null });

  assert.equal(transactionCount, 1);
  assert.equal(statements.length, 2);
  assert.match(statements[0], /INSERT INTO clientes/);
  assert.match(statements[1], /UPDATE clientes SET codigo_cliente/);
});

test("a database unique-index conflict is returned as HTTP conflict", async () => {
  const database = {
    transaction: async (operation) => operation(),
    query: async (sql) => {
      if (sql.includes("SELECT EXISTS")) return { rows: [{ exists: false }] };
      if (sql.includes("INSERT INTO clientes")) {
        const error = new Error("duplicate key");
        error.code = "23505";
        error.constraint = "ux_clientes_email_normalized";
        throw error;
      }
      return { rows: [] };
    },
  };
  const useCase = new CreateClienteUseCase(new PgClienteRepository(database));

  await assert.rejects(useCase.execute({ nombre: "Cliente", email: "a@example.com" }, 1), {
    name: "AppError",
    statusCode: 409,
  });
});

