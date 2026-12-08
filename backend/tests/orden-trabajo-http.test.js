const assert = require("node:assert/strict");
const { test } = require("node:test");
const express = require("express");
const { OrdenTrabajoCoreController } = require("../dist/modules/produccion/ordenes-trabajo/presentation/controllers/OrdenTrabajoCoreController");
const { createOrdenTrabajoCoreRoutes } = require("../dist/modules/produccion/ordenes-trabajo/presentation/routes/ordenTrabajoCoreRoutes");

test("protects order creation and preserves validation and success responses", async (t) => {
  const createCalls = [];
  const access = {
    authenticate: () => (req, res, next) => {
      if (req.headers.authorization !== "Bearer valid") {
        return res.status(401).json({ error: "Token requerido" });
      }
      req.user = { id: 27 };
      return next();
    },
    requirePermission: (moduleId, action) => (req, res, next) => {
      if (req.headers["x-permission"] !== `${moduleId}:${action}`) {
        return res.status(403).json({ error: "Permiso denegado" });
      }
      return next();
    },
  };
  const dependencies = {
    emailService: {},
    pdfService: {},
    useCases: {},
    cases: {
      core: {
        create: {
          execute: async (body, userId) => {
            createCalls.push({ body, userId });
            return { id: 81, numero_orden: "OT-0081" };
          },
        },
      },
    },
  };
  const controller = new OrdenTrabajoCoreController({}, dependencies);
  const app = express();
  app.use(express.json());
  app.use("/ordenTrabajo", createOrdenTrabajoCoreRoutes(access, controller));

  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections?.();
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/ordenTrabajo/crearOrdenTrabajo`;
  const post = (body, headers = {}) => fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

  const unauthenticated = await post({ nombre_cliente: "Cliente" });
  assert.equal(unauthenticated.status, 401);

  const forbidden = await post(
    { nombre_cliente: "Cliente" },
    { Authorization: "Bearer valid" },
  );
  assert.equal(forbidden.status, 403);

  const invalid = await post(
    {},
    {
      Authorization: "Bearer valid",
      "x-permission": "ordenes_trabajo:crear",
    },
  );
  assert.equal(invalid.status, 400);
  assert.deepEqual((await invalid.json()).details, [
    { field: "nombre_cliente", message: "El campo Cliente es obligatorio" },
  ]);
  assert.equal(createCalls.length, 0);

  const created = await post(
    { nombre_cliente: "Cliente" },
    {
      Authorization: "Bearer valid",
      "x-permission": "ordenes_trabajo:crear",
    },
  );
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), {
    message: "Orden de trabajo creada correctamente",
    id: 81,
    numero_orden: "OT-0081",
  });
  assert.deepEqual(createCalls, [{ body: { nombre_cliente: "Cliente" }, userId: 27 }]);
});
