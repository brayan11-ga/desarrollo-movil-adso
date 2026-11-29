const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { compileFunction } = require("node:vm");
const ts = require("typescript");

const filename = path.join(__dirname, "../src/utils/resolveFavoriteServices.ts");
const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const moduleExports = {};
compileFunction(outputText, ["exports"], { filename })(moduleExports);
const { resolveFavoriteServices } = moduleExports;

const historical = { id: "service-home-general" };
const available = { id: "remote-1" };

test("durante carga o error inicial muestra solo favoritos históricos resolubles", () => {
  const favorites = Object.freeze([historical.id, available.id, "retired"]);

  assert.deepEqual(resolveFavoriteServices(favorites, undefined, [historical]), [historical]);
  assert.deepEqual(favorites, [historical.id, available.id, "retired"]);
});

test("conserva favoritos resolubles con los últimos datos de una consulta fallida", () => {
  const favorites = [available.id, historical.id, "retired"];
  const cachedCatalog = [available, { id: "unselected" }];

  assert.deepEqual(resolveFavoriteServices(favorites, cachedCatalog, [historical]), [
    available,
    historical,
  ]);
});

test("excluye servicios retirados tras actualizar el catálogo", () => {
  const favorites = [available.id, historical.id];

  assert.deepEqual(resolveFavoriteServices(favorites, [], [historical]), [historical]);
  assert.deepEqual(favorites, [available.id, historical.id]);
});

test("cada ID se muestra una vez si aparece en ambos catálogos", () => {
  const remote = { ...historical, name: "Remoto" };
  const favorites = [historical.id, historical.id];

  assert.deepEqual(resolveFavoriteServices(favorites, [remote, remote], [historical]), [remote]);
});
