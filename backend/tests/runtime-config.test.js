const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadConfig } = require("../dist/config/env.js");

const validEnvironment = {
  DB_HOST: "localhost",
  DB_NAME: "mundografic_test",
  DB_USER: "test_user",
  DB_PASSWORD: "test_password",
};

test("loads defaults and validates the PostgreSQL settings", () => {
  assert.deepEqual(loadConfig(validEnvironment), {
    port: 3002,
    maintenanceFlagFile: "/var/www/mundografic/maintenance.on",
    postgres: {
      host: "localhost",
      port: 5432,
      database: "mundografic_test",
      user: "test_user",
      password: "test_password",
    },
  });
});

test("accepts instance-specific ports and maintenance path", () => {
  const config = loadConfig({
    ...validEnvironment,
    PORT: "4001",
    DB_PORT: "5433",
    MAINTENANCE_FLAG_FILE: "/tmp/maintenance.on",
  });

  assert.equal(config.port, 4001);
  assert.equal(config.postgres.port, 5433);
  assert.equal(config.maintenanceFlagFile, "/tmp/maintenance.on");
});

test("rejects missing database settings and invalid ports", () => {
  assert.throws(() => loadConfig({}), /DB_PASSWORD/);
  assert.throws(() => loadConfig({ ...validEnvironment, PORT: "70000" }), /PORT/);
  assert.throws(() => loadConfig({ ...validEnvironment, DB_PORT: "not-a-port" }), /DB_PORT/);
});
