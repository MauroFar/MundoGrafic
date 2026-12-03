const assert = require("node:assert/strict");
const { test } = require("node:test");
const { PostgresDatabase } = require("../dist/db/database.js");

const createFakePool = () => {
  const calls = [];
  let nextConnectionId = 0;

  return {
    calls,
    async query(text) {
      calls.push({ connection: "pool", text });
      return { rows: [], rowCount: 0 };
    },
    async end() {
      calls.push({ connection: "pool", text: "END" });
    },
    async connect() {
      const connection = `connection-${++nextConnectionId}`;
      calls.push({ connection, text: "CONNECT" });

      return {
        async query(text) {
          calls.push({ connection, text });
          return { rows: [], rowCount: 0 };
        },
        release() {
          calls.push({ connection, text: "RELEASE" });
        },
      };
    },
  };
};

test("keeps concurrent transactions on separate connections", async () => {
  const pool = createFakePool();
  const database = new PostgresDatabase(pool);

  await Promise.all([
    database.transaction(async () => {
      await database.query("FIRST A");
      await new Promise((resolve) => setTimeout(resolve, 5));
      await database.query("LAST A");
    }),
    database.transaction(async () => {
      await database.query("FIRST B");
      await new Promise((resolve) => setTimeout(resolve, 5));
      await database.query("LAST B");
    }),
  ]);

  const transactionConnections = [...new Set(
    pool.calls.filter((call) => call.connection !== "pool").map((call) => call.connection),
  )];

  assert.equal(transactionConnections.length, 2);
  for (const connection of transactionConnections) {
    const statements = pool.calls
      .filter((call) => call.connection === connection)
      .map((call) => call.text);

    assert.equal(statements[0], "CONNECT");
    assert.equal(statements[1], "BEGIN");
    assert.ok(statements.includes("COMMIT"));
    assert.equal(statements[statements.length - 1], "RELEASE");
    assert.equal(statements.includes("FIRST A"), statements.includes("LAST A"));
    assert.equal(statements.includes("FIRST B"), statements.includes("LAST B"));
    assert.notEqual(statements.includes("FIRST A"), statements.includes("FIRST B"));
  }
});

test("rolls back failed transactions and releases the connection", async () => {
  const pool = createFakePool();
  const database = new PostgresDatabase(pool);

  await assert.rejects(
    database.transaction(async () => {
      await database.query("WRITE");
      throw new Error("transaction failed");
    }),
    /transaction failed/,
  );

  assert.deepEqual(
    pool.calls.map((call) => call.text),
    ["CONNECT", "BEGIN", "WRITE", "ROLLBACK", "RELEASE"],
  );
});

test("uses the pool directly for queries outside transactions", async () => {
  const pool = createFakePool();
  const database = new PostgresDatabase(pool);

  await database.query("SELECT 1");

  assert.deepEqual(pool.calls, [{ connection: "pool", text: "SELECT 1" }]);
});

test("closes the pool during application shutdown", async () => {
  const pool = createFakePool();
  const database = new PostgresDatabase(pool);

  await database.close();

  assert.deepEqual(pool.calls, [{ connection: "pool", text: "END" }]);
});
