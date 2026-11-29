const assert = require("node:assert/strict");
const { test } = require("node:test");
const loadModule = require("./helpers/loadModule.cjs");

const { resolveFavoriteServices } = loadModule("../src/utils/resolveFavoriteServices.ts");

const historical = { id: "service-home-general" };
const available = { id: "remote-1" };

test("durante carga o error inicial muestra solo favoritos históricos resolubles", () => {
  const favorites = Object.freeze([historical.id, available.id, "retired"]);

  assert.deepEqual(resolveFavoriteServices(favorites, undefined, [historical]), [historical]);
  assert.deepEqual(favorites, [historical.id, available.id, "retired"]);
});

test("resuelve los favoritos desde un catálogo recuperado de caché", () => {
  const favorites = [available.id, historical.id, "retired"];
  const cachedCatalog = { source: "storage", services: [available, { id: "unselected" }] };

  assert.deepEqual(resolveFavoriteServices(favorites, cachedCatalog.services, [historical]), [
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
