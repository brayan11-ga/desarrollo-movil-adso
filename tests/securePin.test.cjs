const assert = require("node:assert/strict");
const { test } = require("node:test");
const loadModule = require("./helpers/loadModule.cjs");

const pinKey = "cleanpro-access-pin";

function createSecureStore(entries = []) {
  const items = new Map(entries);
  const calls = [];
  return {
    items,
    calls,
    async setItemAsync(key, value) {
      calls.push(["set", key]);
      items.set(key, value);
    },
    async getItemAsync(key) {
      calls.push(["get", key]);
      return items.get(key) ?? null;
    },
    async deleteItemAsync(key) {
      calls.push(["delete", key]);
      items.delete(key);
    },
  };
}

function loadSecureStorage(secureStore, mocks = {}) {
  return loadModule("../src/storage/secureStorage.ts", {
    "expo-secure-store": secureStore,
    ...mocks,
  });
}

test("guarda y recupera cuatro dígitos como texto, conservando el cero inicial", async () => {
  const secureStore = createSecureStore();
  const storage = loadSecureStorage(secureStore);

  assert.equal(await storage.saveStoredPin("0123"), "saved");
  assert.equal(await storage.readStoredPin(), "0123");
  assert.deepEqual(secureStore.calls, [["set", pinKey], ["get", pinKey]]);
});

test("rechaza valores vacíos, longitudes incorrectas y caracteres distintos de 0 a 9", async () => {
  const secureStore = createSecureStore([[pinKey, "7610"]]);
  const storage = loadSecureStorage(secureStore);

  for (const value of ["", "123", "12345", "12A4", " 123", "1234 ", "12 4", "12-4", "1234\n", "１２３４", 1234]) {
    assert.equal(await storage.saveStoredPin(value), "invalid");
  }

  assert.deepEqual(secureStore.calls, []);
  assert.equal(secureStore.items.get(pinKey), "7610");
});

test("reemplaza y elimina el PIN sin acceder a MMKV ni a AsyncStorage", async () => {
  const unrelatedKey = "otra-clave-segura";
  const secureStore = createSecureStore([[pinKey, "4982"], [unrelatedKey, "dato ficticio"]]);
  function unexpectedAccess() { assert.fail("El PIN se maneja exclusivamente con SecureStore"); }
  const storage = loadSecureStorage(secureStore, {
    "react-native-mmkv": { createMMKV: unexpectedAccess },
    "@react-native-async-storage/async-storage": {
      getItem: unexpectedAccess,
      setItem: unexpectedAccess,
      removeItem: unexpectedAccess,
      clear: unexpectedAccess,
    },
  });

  assert.equal(await storage.saveStoredPin("8124"), "saved");
  assert.equal(await storage.readStoredPin(), "8124");
  await storage.deleteStoredPin();

  assert.equal(await storage.readStoredPin(), null);
  assert.deepEqual([...secureStore.items], [[unrelatedKey, "dato ficticio"]]);
  assert.deepEqual(secureStore.calls, [["set", pinKey], ["get", pinKey], ["delete", pinKey], ["get", pinKey]]);
});

// Ejecuta la lógica del hook con primitivas de React simuladas. No monta una pantalla nativa.
function mountPinHook(secureStore) {
  const states = [];
  const refs = [];
  let nextState;
  let nextRef;
  let mountEffect;
  const { useSecurePin } = loadModule("../src/hooks/useSecurePin.ts", {
    react: {
      useState(initial) {
        const index = nextState++;
        if (!(index in states)) states[index] = initial;
        return [states[index], (value) => { states[index] = value; }];
      },
      useRef(initial) {
        const index = nextRef++;
        return refs[index] ??= { current: initial };
      },
      useCallback(callback) { return callback; },
      useEffect(effect) { mountEffect = effect; },
    },
    "../storage/secureStorage": loadSecureStorage(secureStore),
  });

  function render() {
    nextState = 0;
    nextRef = 0;
    return useSecurePin();
  }

  const initial = render();
  const unmount = mountEffect();
  return { initial, render, unmount };
}

test("consulta SecureStore al iniciar y vuelve a leerlo al consultar el estado", async (t) => {
  const secureStore = createSecureStore([[pinKey, "0169"]]);
  const hook = mountPinHook(secureStore);
  t.after(hook.unmount);
  assert.equal(hook.initial.operation, "checking");
  await new Promise(setImmediate);

  const current = hook.render();
  assert.equal(current.hasPin, true);
  assert.equal(current.operation, null);
  assert.deepEqual(Object.keys(current).sort(), ["checkStatus", "feedback", "hasPin", "operation", "removePin", "savePin"]);

  assert.equal(await current.savePin("1X34"), false);
  assert.equal(hook.render().hasPin, true);
  assert.deepEqual(hook.render().feedback, { kind: "error", message: "El PIN debe contener exactamente cuatro dígitos del 0 al 9." });

  secureStore.items.delete(pinKey);
  assert.equal(await current.checkStatus(), true);
  assert.equal(hook.render().hasPin, false);
  assert.deepEqual(secureStore.calls, [["get", pinKey], ["get", pinKey]]);
});

test("bloquea pulsaciones simultáneas y expone los resultados de guardar y eliminar", { timeout: 3000 }, async (t) => {
  const secureStore = createSecureStore();
  const pendingWrite = Promise.withResolvers();
  const write = secureStore.setItemAsync;
  secureStore.setItemAsync = async (...args) => {
    await pendingWrite.promise;
    await write(...args);
  };
  const hook = mountPinHook(secureStore);
  t.after(hook.unmount);
  await new Promise(setImmediate);

  const current = hook.render();
  const saving = current.savePin("0529");
  assert.equal(hook.render().operation, "saving");
  assert.equal(await current.savePin("8429"), false);
  assert.equal(await current.removePin(), false);
  assert.equal(await current.checkStatus(), false);

  pendingWrite.resolve();
  assert.equal(await saving, true);
  assert.equal(hook.render().hasPin, true);
  assert.deepEqual(hook.render().feedback, { kind: "success", message: "PIN guardado correctamente." });
  assert.equal(secureStore.items.get(pinKey), "0529");
  assert.deepEqual(secureStore.calls, [["get", pinKey], ["set", pinKey]]);

  assert.equal(await hook.render().removePin(), true);
  assert.equal(hook.render().hasPin, false);
  assert.deepEqual(hook.render().feedback, { kind: "success", message: "PIN eliminado correctamente." });
  assert.equal(hook.render().operation, null);
});

test("distingue una lectura fallida de la ausencia del PIN y comunica fallos sin detalles nativos", async (t) => {
  const secureStore = createSecureStore();
  const fail = async () => { throw new Error("Detalle interno ficticio 0567"); };
  const read = t.mock.method(secureStore, "getItemAsync", fail);
  t.mock.method(secureStore, "setItemAsync", fail);
  t.mock.method(secureStore, "deleteItemAsync", fail);
  const hook = mountPinHook(secureStore);
  t.after(hook.unmount);
  await new Promise(setImmediate);

  assert.equal(hook.render().hasPin, null);
  assert.deepEqual(hook.render().feedback, { kind: "error", message: "No se pudo consultar el PIN. Vuelve a intentarlo." });
  read.mock.restore();
  assert.equal(await hook.render().checkStatus(), true);
  assert.equal(hook.render().hasPin, false);
  assert.equal(hook.render().feedback, null);

  assert.equal(await hook.render().savePin("0567"), false);
  assert.deepEqual(hook.render().feedback, { kind: "error", message: "No se pudo guardar el PIN. Vuelve a intentarlo." });
  assert.equal(await hook.render().removePin(), false);
  assert.deepEqual(hook.render().feedback, { kind: "error", message: "No se pudo eliminar el PIN. Vuelve a intentarlo." });
  assert.equal(hook.render().operation, null);
});
