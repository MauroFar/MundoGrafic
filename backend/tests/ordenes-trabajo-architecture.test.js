const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const moduleRoot = path.resolve(
  __dirname,
  "../src/modules/produccion/ordenes-trabajo",
);

function listTypeScriptFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listTypeScriptFiles(fullPath);
    return entry.isFile() && entry.name.endsWith(".ts") ? [fullPath] : [];
  });
}

const sourceFiles = listTypeScriptFiles(moduleRoot);

test("domain and application layers do not import outward layers", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(moduleRoot, filePath);
    if (!/(^|\/)(domain|application)\//.test(relativePath)) return [];

    const source = readFileSync(filePath, "utf8");
    const imports = [...source.matchAll(/from\s+["']([^"']+)["']/g)];
    return imports
      .filter(([, importPath]) => /(^|\/)(infrastructure|presentation)(\/|$)/.test(importPath))
      .map(([, importPath]) => `${relativePath} -> ${importPath}`);
  });

  assert.deepEqual(violations, []);
});

test("presentation routes do not construct PostgreSQL repositories", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(moduleRoot, filePath);
    if (!/(^|\/)presentation\/routes\//.test(relativePath)) return [];

    const source = readFileSync(filePath, "utf8");
    const importsInfrastructure = /from\s+["'][^"']*\/infrastructure\//.test(source);
    const constructsPostgresRepository = /\bnew\s+Pg\w*Repository\s*\(/.test(source);
    return importsInfrastructure || constructsPostgresRepository ? [relativePath] : [];
  });

  assert.deepEqual(violations, []);
});

test("presentation routes delegate repository operations to application use cases", () => {
  const directCalls = /\b(?:ordenRepo|produccionRepo|ejecucionRepo|qaRepo|estadoDigital|estadoOffset|detalleRepo|productoRepo|estadoRepo)\.[A-Za-z0-9_]+\s*\(/;
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(moduleRoot, filePath);
    if (!/(^|\/)presentation\/routes\//.test(relativePath)) return [];
    return directCalls.test(readFileSync(filePath, "utf8")) ? [relativePath] : [];
  });

  assert.deepEqual(violations, []);
});
