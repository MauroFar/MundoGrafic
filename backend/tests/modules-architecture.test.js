const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const modulesRoot = path.resolve(__dirname, "../src/modules");

function listTypeScriptFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listTypeScriptFiles(fullPath);
    return entry.isFile() && entry.name.endsWith(".ts") ? [fullPath] : [];
  });
}

const sourceFiles = listTypeScriptFiles(modulesRoot);

test("domain and application layers do not depend on presentation or infrastructure", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(modulesRoot, filePath);
    if (!/(^|\/)(domain|application)\//.test(relativePath)) return [];

    const imports = [...readFileSync(filePath, "utf8").matchAll(/from\s+["']([^"']+)["']/g)];
    return imports
      .filter(([, importPath]) => /(^|\/)(presentation|infrastructure)(\/|$)/.test(importPath))
      .map(([, importPath]) => `${relativePath} -> ${importPath}`);
  });

  assert.deepEqual(violations, []);
});

test("presentation routes receive composed dependencies instead of databases or repositories", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(modulesRoot, filePath);
    if (!/(^|\/)presentation\/routes\//.test(relativePath)) return [];

    const source = readFileSync(filePath, "utf8");
    const violations = [];
    if (
      /\bDatabase\b|from\s+["'][^"']*\/infrastructure\/|middleware\/(?:checkPermission|checkAdminRole)/.test(
        source,
      )
    ) {
      violations.push("infrastructure dependency");
    }
    if (/\bnew\s+Pg\w*Repository\s*\(/.test(source)) {
      violations.push("PostgreSQL repository construction");
    }
    if (/\bnew\s+[A-Z]\w*UseCase\s*\(/.test(source)) {
      violations.push("use case construction");
    }
    if (/from\s+["'][^"']*domain\/repositories\//.test(source)) {
      violations.push("repository contract dependency");
    }
    return violations.map((violation) => `${relativePath}: ${violation}`);
  });

  assert.deepEqual(violations, []);
});

test("presentation routes delegate request handling to controller methods", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(modulesRoot, filePath);
    if (!/(^|\/)presentation\/routes\//.test(relativePath)) return [];
    return /\basync\s*\(\s*(?:req|_req)/.test(readFileSync(filePath, "utf8"))
      ? [relativePath]
      : [];
  });

  assert.deepEqual(violations, []);
});

test("presentation routes do not import the legacy authentication adapter", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(modulesRoot, filePath);
    if (!/(^|\/)presentation\/routes\//.test(relativePath)) return [];
    return /authRequired|middleware\/auth/.test(readFileSync(filePath, "utf8"))
      ? [relativePath]
      : [];
  });

  assert.deepEqual(violations, []);
});

test("presentation controllers do not depend on infrastructure or repository contracts", () => {
  const violations = sourceFiles.flatMap((filePath) => {
    const relativePath = path.relative(modulesRoot, filePath);
    if (!/(^|\/)presentation\/controllers\//.test(relativePath)) return [];

    const source = readFileSync(filePath, "utf8");
    return /from\s+["'][^"']*(?:infrastructure|domain\/repositories)\//.test(source)
      ? [relativePath]
      : [];
  });

  assert.deepEqual(violations, []);
});
