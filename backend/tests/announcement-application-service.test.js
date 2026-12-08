const test = require("node:test");
const assert = require("node:assert/strict");
const {
  AnnouncementApplicationError,
  AnnouncementApplicationService,
} = require("../dist/modules/comunicacion/anuncios/application/AnnouncementApplicationService");

test("publishes announcements and preserves the existing activity history", () => {
  const service = new AnnouncementApplicationService();
  service.publish("Aviso inicial", "Mensaje inicial");
  service.recordAction({ userId: 7, action: "seen" });

  const published = service.publish("", "Nuevo mensaje");

  assert.equal(published.active, true);
  assert.equal(published.title, "Actualización programada");
  assert.equal(published.message, "Nuevo mensaje");
  assert.equal(published.activity.length, 1);
  assert.deepEqual(published.votes, { agree: 0, disagree: 0, total: 0 });
});

test("validates actions and requires an active announcement", () => {
  const service = new AnnouncementApplicationService();

  assert.throws(
    () => service.recordAction({ action: " " }),
    (error) => error instanceof AnnouncementApplicationError && error.status === 400,
  );
  assert.throws(
    () => service.recordAction({ action: "seen" }),
    (error) => error instanceof AnnouncementApplicationError && error.status === 409,
  );
});

test("votes, broadcasts updates, and clears announcement state", () => {
  const service = new AnnouncementApplicationService();
  const events = [];
  service.subscribe((event) => events.push(event));
  service.publish("Aviso", "Mensaje");

  const firstVote = service.vote({ userId: "user-1", vote: "agree" });
  const changedVote = service.vote({ userId: "user-1", vote: "disagree", comment: "Revisar" });

  assert.deepEqual(firstVote.snapshot.votes, { agree: 1, disagree: 0, total: 1 });
  assert.deepEqual(changedVote.snapshot.votes, { agree: 0, disagree: 1, total: 1 });
  assert.equal(changedVote.snapshot.comments[0].comment, "Revisar");
  assert.equal(events.at(-1).type, "announcement");

  const previous = service.clear();
  assert.equal(previous.active, true);
  assert.equal(service.getSnapshot().active, false);
  assert.equal(events.at(-1).type, "clear");
});
