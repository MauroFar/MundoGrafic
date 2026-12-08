const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  OrdenTrabajoRouteUseCases,
} = require("../dist/modules/produccion/ordenes-trabajo/shared/application/use-cases/OrdenTrabajoRouteUseCases");

test("prevents QA gates for orders that are already delivered or invoiced", async () => {
  let createCalls = 0;
  const useCases = new OrdenTrabajoRouteUseCases({
    ordenRepo: {},
    produccionRepo: {},
    ejecucionRepo: {},
    estadoDigital: {},
    estadoOffset: {},
    qaRepo: {
      getOrdenEstado: async () => ({
        tipo_orden: "digital",
        estado_digital_key: "entregado",
      }),
      create: async () => {
        createCalls += 1;
      },
    },
  });

  await assert.rejects(
    useCases.crearQaGate(12, "impresion", "Impresión", "operario"),
    (error) => error.status === 409,
  );
  assert.equal(createCalls, 0);
});
