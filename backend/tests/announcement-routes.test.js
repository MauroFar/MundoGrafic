const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { createAnnouncementModule } = require("../dist/modules/comunicacion/anuncios");

test("keeps the announcement HTTP routes and response contract", async (t) => {
  const app = express();
  app.use(express.json());
  app.use("/api/system/announcement", createAnnouncementModule().routes);

  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections?.();
  }));
  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/system/announcement`;
  const get = (path = "") => fetch(`${baseUrl}${path}`);
  const post = (path, body = {}) => fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const initial = await get();
  assert.equal(initial.status, 200);
  assert.equal((await initial.json()).active, false);

  const invalid = await post("", { message: " " });
  assert.equal(invalid.status, 400);

  const published = await post("", { title: "Aviso", message: "Mensaje" });
  assert.equal(published.status, 200);
  assert.equal((await published.json()).announcement.active, true);

  const action = await post("/action", { action: "seen", userId: "user-1" });
  assert.equal(action.status, 200);
  assert.equal((await action.json()).action, "seen");

  const vote = await post("/vote", { vote: "agree", userId: "user-1" });
  assert.equal(vote.status, 200);
  assert.equal((await vote.json()).vote, "agree");

  const cleared = await post("/clear");
  assert.equal(cleared.status, 200);
  assert.equal((await cleared.json()).cleared, true);
});
