const assert = require("node:assert/strict");
const { test } = require("node:test");

const {
  AdministrarCatalogosDigitalesUseCase,
  CategoriaProcesoDigitalInvalidaError,
} = require("../dist/modules/produccion/costos-digitales/application/use-cases/AdministrarCatalogosDigitalesUseCase");
const {
  GestionarConfiguracionComercialUseCase,
  MargenBaseInvalidoError,
} = require("../dist/modules/produccion/costos-digitales/application/use-cases/GestionarConfiguracionComercialUseCase");

test("rejects invalid process categories before accessing persistence", async () => {
  let createCalls = 0;
  const useCase = new AdministrarCatalogosDigitalesUseCase({
    crearProceso: async () => {
      createCalls += 1;
    },
  });

  assert.throws(
    () => useCase.crearProceso({ categoria: "invalida" }, null),
    CategoriaProcesoDigitalInvalidaError,
  );
  assert.equal(createCalls, 0);
});

test("creates the default commercial configuration only when missing", async () => {
  const configuredData = {
    configuracion: { id: 1, nombre: "Configuración principal", activo: true },
    margenes: [],
    plazos: [],
  };
  let reads = 0;
  let createdBy = null;
  const useCase = new GestionarConfiguracionComercialUseCase({
    obtenerConfiguracionComercial: async () => {
      reads += 1;
      return reads === 1
        ? { configuracion: null, margenes: [], plazos: [] }
        : configuredData;
    },
    crearConfiguracionComercial: async (usuarioId) => {
      createdBy = usuarioId;
    },
  });

  const result = await useCase.obtenerConfiguracionComercial(42);

  assert.deepEqual(result, configuredData);
  assert.equal(reads, 2);
  assert.equal(createdBy, 42);
});

test("enforces the minimum commercial margin in application logic", async () => {
  let createCalls = 0;
  const useCase = new GestionarConfiguracionComercialUseCase({
    crearMargen: async () => {
      createCalls += 1;
    },
  });

  await assert.rejects(
    useCase.crearMargen({ porcentaje: 29.99 }, null),
    MargenBaseInvalidoError,
  );
  assert.equal(createCalls, 0);
});
