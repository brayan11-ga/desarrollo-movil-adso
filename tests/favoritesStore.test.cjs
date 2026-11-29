const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { compileFunction } = require("node:vm");
const ts = require("typescript");

const key = "cleanpro-favorites";
const filename = path.join(__dirname, "../src/stores/favoritesStore.ts");
const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
});
const evaluate = compileFunction(outputText, ["require", "module", "exports"], { filename });

function loadStore(storage) {
  const module = { exports: {} };
  evaluate(
    (name) => name === "@react-native-async-storage/async-storage" ? storage : require(name),
    module,
    module.exports,
  );
  return module.exports.useFavoritesStore;
}

function createStorage(ids) {
  return {
    saved: ids ? JSON.stringify({ state: { favoriteIds: ids }, version: 0 }) : null,
    writes: [],
    async getItem(storageKey) {
      assert.equal(storageKey, key);
      return this.saved;
    },
    async setItem(storageKey, value) {
      assert.equal(storageKey, key);
      this.writes.push(value);
      this.saved = value;
    },
    async removeItem() {
      assert.fail("La hidratación no debe borrar datos");
    },
  };
}

function waitForStatus(store, status) {
  if (store.getState().hydrationStatus === status) return Promise.resolve();
  return new Promise((resolve) => {
    const unsubscribe = store.subscribe((state) => {
      if (state.hydrationStatus === status) {
        unsubscribe();
        resolve();
      }
    });
  });
}

const options = { timeout: 2000 };

test("espera una lectura asíncrona y carga los IDs sin escribir", options, async () => {
  const storage = createStorage(["hogar"]);
  let finishRead;
  storage.getItem = () => new Promise((resolve) => { finishRead = resolve; });
  const store = loadStore(storage);

  assert.equal(store.getState().hydrationStatus, "loading");
  store.getState().addFavorite("oficinas");
  assert.deepEqual(store.getState().favoriteIds, []);
  finishRead(storage.saved);
  await waitForStatus(store, "ready");

  assert.deepEqual(store.getState().favoriteIds, ["hogar"]);
  assert.deepEqual(storage.writes, []);
});

test("agrega sin duplicar y conserva las referencias en operaciones sin cambios", options, async () => {
  const storage = createStorage();
  const store = loadStore(storage);
  await waitForStatus(store, "ready");
  const empty = Object.freeze(store.getState().favoriteIds);
  store.getState().addFavorite("hogar");
  const selected = store.getState().favoriteIds;
  store.getState().addFavorite("hogar");
  store.getState().removeFavorite("inexistente");

  assert.deepEqual(empty, []);
  assert.notEqual(selected, empty);
  assert.equal(store.getState().favoriteIds, selected);
  assert.deepEqual(selected, ["hogar"]);
  assert.equal(store.getState().isFavorite("hogar"), true);
  assert.equal(storage.writes.length, 1);
});

test("elimina un favorito sin modificar el array anterior", options, async () => {
  const store = loadStore(createStorage(["hogar", "oficinas"]));
  await waitForStatus(store, "ready");
  const before = Object.freeze(store.getState().favoriteIds);
  store.getState().removeFavorite("hogar");

  assert.deepEqual(before, ["hogar", "oficinas"]);
  assert.deepEqual(store.getState().favoriteIds, ["oficinas"]);
  assert.equal(store.getState().isFavorite("hogar"), false);
});

test("persiste exclusivamente IDs y los recupera en otro store", options, async () => {
  const storage = createStorage();
  const first = loadStore(storage);
  await waitForStatus(first, "ready");
  first.getState().addFavorite("hogar");

  assert.deepEqual(JSON.parse(storage.saved), { state: { favoriteIds: ["hogar"] }, version: 0 });

  const restarted = loadStore(storage);
  await waitForStatus(restarted, "ready");
  assert.deepEqual(restarted.getState().favoriteIds, ["hogar"]);
  assert.equal(storage.writes.length, 1);
});

test("un fallo de lectura bloquea escrituras y permite reintentar", options, async () => {
  const storage = createStorage(["hogar"]);
  const readSaved = storage.getItem.bind(storage);
  const saved = storage.saved;
  storage.getItem = async () => { throw new Error("Lectura no disponible"); };
  const store = loadStore(storage);
  await waitForStatus(store, "error");

  store.getState().addFavorite("oficinas");
  store.getState().removeFavorite("hogar");
  assert.equal(storage.saved, saved);
  assert.deepEqual(storage.writes, []);

  storage.getItem = readSaved;
  const retry = store.persist.rehydrate();
  assert.equal(store.getState().hydrationStatus, "loading");
  await retry;
  assert.equal(store.getState().hydrationStatus, "ready");
  assert.deepEqual(store.getState().favoriteIds, ["hogar"]);
  assert.deepEqual(storage.writes, []);
});

test("conserva JSON inválido tras fallar la hidratación", options, async () => {
  const storage = createStorage();
  storage.saved = "{";
  const store = loadStore(storage);
  await waitForStatus(store, "error");

  assert.equal(storage.saved, "{");
  assert.deepEqual(storage.writes, []);
});

test("conserva datos con una estructura de IDs inválida", options, async () => {
  const storage = createStorage([42]);
  const saved = storage.saved;
  const store = loadStore(storage);
  await waitForStatus(store, "error");

  assert.equal(storage.saved, saved);
  assert.deepEqual(storage.writes, []);
});

test("una suscripción al total solo registra IDs resolubles", options, async () => {
  const store = loadStore(createStorage());
  await waitForStatus(store, "ready");
  const catalogIds = ["hogar", "oficinas"];
  const selectTotal = (state) => catalogIds.filter((id) => state.favoriteIds.includes(id)).length;
  const updates = [];
  const unsubscribe = store.subscribe((next, previous) => {
    if (selectTotal(next) !== selectTotal(previous)) updates.push(selectTotal(next));
  });

  store.getState().addFavorite("histórico");
  store.getState().addFavorite("hogar");
  store.getState().addFavorite("hogar");
  store.getState().addFavorite("oficinas");
  store.getState().removeFavorite("hogar");
  unsubscribe();
  store.getState().removeFavorite("oficinas");

  assert.deepEqual(updates, [1, 2, 1]);
});
