const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { compileFunction } = require("node:vm");
const ts = require("typescript");

function loadModule(relativePath, mocks = {}) {
  const filename = path.join(__dirname, relativePath);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const localModule = { exports: {} };
  compileFunction(compiled.outputText, ["require", "module", "exports"], { filename })(
    (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
    localModule,
    localModule.exports,
  );
  return localModule.exports;
}

// Sustituto de MMKV en memoria para Node. No ejecuta React ni el almacenamiento nativo.
function loadPreferences(initialValues = []) {
  const values = new Map(initialValues);
  const instance = {};

  function storageHook(type) {
    return (key, storage) => {
      assert.equal(storage, instance);
      return [values.get(key), (value) => {
        assert.equal(typeof value, type);
        values.set(key, value);
      }];
    };
  }

  const mmkv = {
    createMMKV: (config) => {
      assert.deepEqual(config, { id: "cleanpro-preferences" });
      return instance;
    },
    useMMKVString: storageHook("string"),
    useMMKVBoolean: storageHook("boolean"),
    useMMKVNumber: storageHook("number"),
  };
  const storage = loadModule("../src/storage/mmkv.ts", { "react-native-mmkv": mmkv });
  const { usePreferences } = loadModule("../src/hooks/usePreferences.ts", {
    "react-native-mmkv": mmkv,
    "../storage/mmkv": storage,
  });

  return { usePreferences, values };
}

test("usa los valores predeterminados cuando no hay preferencias guardadas", () => {
  const { usePreferences, values } = loadPreferences();
  const { sortOrder, compactMode, itemsPerPage } = usePreferences();

  assert.deepEqual({ sortOrder, compactMode, itemsPerPage }, {
    sortOrder: "default",
    compactMode: false,
    itemsPerPage: 10,
  });
  assert.equal(values.size, 0);
});

test("descarta preferencias inválidas y no reemplaza las claves al leer", () => {
  for (const invalidSize of [0, 7, 10.5, NaN, "20"]) {
    const stored = [["sortOrder", "price"], ["compactMode", "true"], ["itemsPerPage", invalidSize]];
    const { usePreferences, values } = loadPreferences(stored);
    const { sortOrder, compactMode, itemsPerPage } = usePreferences();

    assert.equal(sortOrder, "default");
    assert.equal(compactMode, false);
    assert.equal(itemsPerPage, 10);
    assert.deepEqual([...values], stored);
  }
});

test("lee y actualiza las preferencias válidas en la instancia compartida del sustituto", () => {
  const { usePreferences, values } = loadPreferences([
    ["sortOrder", "price-desc"], ["compactMode", true], ["itemsPerPage", 5],
  ]);
  const preferences = usePreferences();
  assert.equal(preferences.sortOrder, "price-desc");
  assert.equal(preferences.compactMode, true);
  assert.equal(preferences.itemsPerPage, 5);

  preferences.setSortOrder("name");
  preferences.setCompactMode(false);
  preferences.setItemsPerPage(20);
  assert.deepEqual([...values], [["sortOrder", "name"], ["compactMode", false], ["itemsPerPage", 20]]);

  const updated = usePreferences();
  assert.equal(updated.sortOrder, "name");
  assert.equal(updated.compactMode, false);
  assert.equal(updated.itemsPerPage, 20);
});

const { getCatalogPage, getCatalogServices } = loadModule("../src/services/catalogView.ts");
const catalog = Object.freeze([
  { id: "ventanas", name: "Ventanas", price: 30000, description: "Aseo de vidrios", category: "Hogar" },
  { id: "banos", name: "Baños", price: 45000, description: "Desinfección profunda", category: "Residencial" },
  { id: "alfombras", name: "Alfombras", price: 25000, description: "Lavado", category: "Desinfección" },
  { id: "superficies", name: "Desinfección de superficies", price: 30000, description: "Limpieza", category: "Hogar" },
]);
const ids = (services) => services.map((service) => service.id);

test("ordena por nombre y por precio en ambas direcciones sin cambiar el catálogo original", () => {
  const originalOrder = ["ventanas", "banos", "alfombras", "superficies"];

  assert.deepEqual(ids(getCatalogServices(catalog, "", "name")), ["alfombras", "banos", "superficies", "ventanas"]);
  assert.deepEqual(ids(getCatalogServices(catalog, "", "price-asc")), ["alfombras", "ventanas", "superficies", "banos"]);
  assert.deepEqual(ids(getCatalogServices(catalog, "", "price-desc")), ["banos", "ventanas", "superficies", "alfombras"]);
  assert.deepEqual(ids(getCatalogServices(catalog, "", "default")), originalOrder);
  assert.deepEqual(ids(catalog), originalOrder);
});

test("combina la búsqueda por nombre, descripción o categoría con el orden elegido", () => {
  const query = "  DESINFECCION  ";

  assert.deepEqual(ids(getCatalogServices(catalog, query, "default")), ["banos", "alfombras", "superficies"]);
  assert.deepEqual(ids(getCatalogServices(catalog, query, "price-asc")), ["alfombras", "superficies", "banos"]);
});

test("pagina los resultados filtrados y ordenados, con límites y acceso a todos los servicios", () => {
  const services = Array.from({ length: 14 }, (_, index) => ({
    ...catalog[0],
    id: String(index + 1),
    price: index + 1,
    category: index < 12 ? "Hogar" : "Comercial",
  }));
  const results = getCatalogServices(services, "hogar", "price-desc");
  const first = getCatalogPage(results, 0, 5);
  const middle = getCatalogPage(results, 2, 5);
  const last = getCatalogPage(results, 99, 5);

  assert.equal(first.currentPage, 1);
  assert.equal(first.pageCount, 3);
  assert.equal(middle.currentPage, 2);
  assert.equal(last.currentPage, 3);
  assert.deepEqual(ids(first.pageServices), ["12", "11", "10", "9", "8"]);
  assert.deepEqual(ids(middle.pageServices), ["7", "6", "5", "4", "3"]);
  assert.deepEqual(ids(last.pageServices), ["2", "1"]);
  assert.deepEqual(getCatalogPage(results, 3, 20), { currentPage: 1, pageCount: 1, pageServices: results });
});

test("mantiene una página vacía válida cuando faltan servicios o coincidencias", () => {
  assert.deepEqual(getCatalogServices([], "", "name"), []);
  const results = getCatalogServices(catalog, "no existe", "name");
  assert.deepEqual(getCatalogPage(results, 3, 5), { currentPage: 1, pageCount: 0, pageServices: [] });
});
