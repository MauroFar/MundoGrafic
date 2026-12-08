const assert = require("node:assert/strict");
const { mkdtemp, rm } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const {
  FileSystemFirmaImagenStorage,
} = require("../dist/modules/identidad-acceso/usuarios/infrastructure/storage/FileSystemFirmaImagenStorage");

test("stores, lists, reads and deletes a user signature image", async () => {
  const rootDirectory = await mkdtemp(path.join(os.tmpdir(), "mundografic-firmas-"));

  try {
    const storage = new FileSystemFirmaImagenStorage(rootDirectory);
    const imageContent = Buffer.from("signature-image");
    const filename = await storage.save("12", "firma.png", imageContent);

    assert.match(filename, /^firma_.*\.png$/);
    assert.deepEqual(await storage.list("12"), [filename]);

    const image = await storage.get("12", filename);
    assert.equal(image.contentType, "image/png");
    assert.deepEqual(image.content, imageContent);

    await storage.delete("12", filename);
    assert.equal(await storage.get("12", filename), null);
  } finally {
    await rm(rootDirectory, { recursive: true, force: true });
  }
});

test("rejects path traversal in user IDs and filenames", async () => {
  const rootDirectory = await mkdtemp(path.join(os.tmpdir(), "mundografic-firmas-"));

  try {
    const storage = new FileSystemFirmaImagenStorage(rootDirectory);
    await assert.rejects(storage.list("../12"), /ID de usuario inválido/);
    await assert.rejects(storage.get("12", "../firma.png"), /Nombre de archivo inválido/);
  } finally {
    await rm(rootDirectory, { recursive: true, force: true });
  }
});
