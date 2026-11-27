const assert = require("node:assert/strict");
const { test } = require("node:test");
const reactQuery = require("@tanstack/react-query");
const { MutationObserver, onlineManager } = reactQuery;
const axios = require("axios");
const loadModule = require("./helpers/loadModule.cjs");

const cacheKey = "cleanpro-services-cache";
const favoritesKey = "cleanpro-favorites";
const service = {
  id: "oficina",
  name: "Limpieza de oficina",
  description: "Aseo general",
  category: "Comercial",
  price: 50000,
  duration: "2 horas",
  image: "",
};
const other = { ...service, id: "ventanas", name: "Limpieza de ventanas" };
const updated = { ...service, price: 62000 };
const { id, ...fields } = service;
const snapshot = (services) => ({ services, updatedAt: 1_700_000_000_000 });

function createStorage() {
  const entries = new Map();
  return {
    entries,
    async getItem(key) { return entries.get(key) ?? null; },
    async setItem(key, value) { entries.set(key, value); },
    async removeItem(key) { entries.delete(key); },
  };
}

function loadCache(storage) {
  return loadModule("../src/storage/servicesCache.ts", {
    "@react-native-async-storage/async-storage": storage,
  });
}

function reply(config, data, status = 200) {
  return { config, data, status, statusText: String(status), headers: {} };
}

function failConnection(config, code = "ERR_NETWORK") {
  throw new axios.AxiosError("Conexión no disponible", code, config);
}

function failHttp(config, status) {
  throw new axios.AxiosError("Error HTTP", "ERR_BAD_RESPONSE", config, undefined, reply(config, {}, status));
}

// Ejecuta las consultas y mutaciones reales sin red ni AsyncStorage nativo.
function createTestApp(t, adapter) {
  const storage = createStorage();
  const cache = loadCache(storage);
  const api = {
    ...loadModule("../src/services/api.ts"),
    apiClient: axios.create({ adapter }),
  };
  const servicesApi = loadModule("../src/services/servicesApi.ts", { "./api": api });
  const queries = loadModule("../src/services/servicesQueries.ts", {
    "../storage/servicesCache": cache,
    "./api": api,
    "./servicesApi": servicesApi,
  });
  const client = queries.createAppQueryClient();
  t.after(() => client.clear());

  function loadHook(name) {
    return loadModule(`../src/hooks/${name}.ts`, {
      "@tanstack/react-query": {
        useQuery: (options) => options,
        useQueryClient: () => client,
        useMutation: (options) => new MutationObserver(client, options),
      },
      "../services/api": api,
      "../services/servicesApi": servicesApi,
      "../services/servicesQueries": queries,
      "../storage/servicesCache": cache,
    })[name];
  }

  return { client, cache, storage, loadHook, catalog: loadHook("useItems")() };
}

test("guarda y recupera el catálogo completo y puede borrarlo conservando los favoritos", async () => {
  const storage = createStorage();
  const favorites = JSON.stringify({ state: { favoriteIds: [id] }, version: 0 });
  storage.entries.set(favoritesKey, favorites);
  const cache = loadCache(storage);
  const data = snapshot([service, other]);

  assert.equal(await cache.saveServicesCache(data), true);
  assert.deepEqual(await loadCache(storage).readServicesCache(), data);
  assert.equal(await cache.removeServicesCache(), true);
  assert.equal(await cache.readServicesCache(), null);
  assert.deepEqual([...storage.entries], [[favoritesKey, favorites]]);
});

test("distingue una caché ausente de un catálogo vacío válido", async () => {
  const cache = loadCache(createStorage());
  assert.equal(await cache.readServicesCache(), null);
  assert.equal(await cache.saveServicesCache(snapshot([])), true);
  assert.deepEqual(await cache.readServicesCache(), snapshot([]));
});

test("rechaza JSON inválido, metadatos fuera de rango y servicios mal formados o repetidos", async () => {
  const storage = createStorage();
  const cache = loadCache(storage);
  const corruptEntries = [
    "{incompleto",
    JSON.stringify({ services: [] }),
    JSON.stringify({ ...snapshot([]), updatedAt: -1 }),
    JSON.stringify(snapshot([{ ...service, price: "50000" }])),
    JSON.stringify(snapshot([service, service])),
  ];

  for (const value of corruptEntries) {
    storage.entries.set(cacheKey, value);
    assert.equal(await cache.readServicesCache(), null);
  }
});

test("maneja fallos locales de lectura, escritura y borrado y permite reintentar", async (t) => {
  const storage = createStorage();
  const cache = loadCache(storage);
  const saved = snapshot([service]);
  assert.equal(await cache.saveServicesCache(saved), true);

  const fail = async () => { throw new Error("AsyncStorage no disponible"); };
  const read = t.mock.method(storage, "getItem", fail);
  const write = t.mock.method(storage, "setItem", fail);
  const remove = t.mock.method(storage, "removeItem", fail);
  assert.equal(await cache.readServicesCache(), null);
  assert.equal(await cache.saveServicesCache(snapshot([updated])), false);
  assert.equal(await cache.removeServicesCache(), false);
  read.mock.restore();
  write.mock.restore();
  remove.mock.restore();

  assert.deepEqual(await cache.readServicesCache(), saved);
  assert.equal(await cache.saveServicesCache(snapshot([updated])), true);
  assert.equal(await cache.removeServicesCache(), true);
});

test("ordena escrituras al mismo catálogo aunque la primera tarde más", { timeout: 3000 }, async () => {
  const storage = createStorage();
  const write = storage.setItem;
  const firstWrite = Promise.withResolvers();
  const firstStarted = Promise.withResolvers();
  let writes = 0;
  storage.setItem = async (key, value) => {
    if (++writes === 1) {
      firstStarted.resolve();
      await firstWrite.promise;
    }
    await write(key, value);
  };
  const cache = loadCache(storage);
  const first = cache.saveServicesCache(snapshot([service]));
  await firstStarted.promise;
  const second = cache.saveServicesCache(snapshot([updated]));

  assert.equal(writes, 1);
  firstWrite.resolve();
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  assert.deepEqual(await cache.readServicesCache(), snapshot([updated]));
});

test("descarga un catálogo, lo usa sin red con su fecha original y lo renueva al reintentar con conexión", { timeout: 3000 }, async (t) => {
  let offline = false;
  let apiServices = [service, other];
  const app = createTestApp(t, async (config) => {
    assert.equal(config.method, "get");
    assert.equal(config.url, "/services");
    if (offline) failConnection(config);
    return reply(config, apiServices);
  });
  const isOnline = onlineManager.isOnline();
  t.after(() => onlineManager.setOnline(isOnline));

  const server = await app.client.fetchQuery(app.catalog);
  assert.equal(server.source, "server");
  assert.deepEqual(await app.cache.readServicesCache(), { services: apiServices, updatedAt: server.updatedAt });

  app.client.clear();
  offline = true;
  onlineManager.setOnline(false);
  const local = await app.client.fetchQuery(app.catalog);
  assert.deepEqual(local, { ...server, source: "storage" });

  offline = false;
  onlineManager.setOnline(true);
  apiServices = [updated, other];
  const fresh = await app.client.fetchQuery(app.catalog);
  assert.equal(fresh.source, "server");
  assert.deepEqual(await app.cache.readServicesCache(), { services: apiServices, updatedAt: fresh.updatedAt });
});

test("acepta un catálogo vacío guardado ante un timeout de conexión", async (t) => {
  const app = createTestApp(t, async (config) => failConnection(config, "ETIMEDOUT"));
  await app.cache.saveServicesCache(snapshot([]));
  assert.deepEqual(await app.client.fetchQuery(app.catalog), { ...snapshot([]), source: "storage" });
});

test("propaga un fallo de conexión sin respaldo y un HTTP 503 aunque haya respaldo", async (t) => {
  let status;
  const app = createTestApp(t, async (config) => {
    if (status) failHttp(config, status);
    failConnection(config);
  });
  await assert.rejects(app.client.fetchQuery(app.catalog), { code: "ERR_NETWORK" });

  const saved = snapshot([service]);
  await app.cache.saveServicesCache(saved);
  status = 503;
  await assert.rejects(app.client.fetchQuery(app.catalog), (error) => error.response?.status === 503);
  assert.deepEqual(await app.cache.readServicesCache(), saved);
});

test("muestra datos del servidor aunque falle el guardado y protege la copia ante datos inválidos", async (t) => {
  let apiServices = [service];
  const app = createTestApp(t, async (config) => reply(config, apiServices));
  await app.cache.saveServicesCache(snapshot([other]));
  t.mock.method(app.storage, "setItem", async () => { throw new Error("No hay espacio disponible"); });

  const catalog = await app.client.fetchQuery(app.catalog);
  assert.equal(catalog.source, "server");
  assert.deepEqual(catalog.services, [service]);
  assert.deepEqual(await app.cache.readServicesCache(), snapshot([other]));

  apiServices = [{ ...service, name: 42 }];
  await assert.rejects(app.client.fetchQuery(app.catalog), { name: "ZodError" });
  assert.deepEqual(await app.cache.readServicesCache(), snapshot([other]));
});

test("abre un detalle desde el catálogo guardado y retira la copia de un ID con 404 confirmado", async (t) => {
  let offline = true;
  const app = createTestApp(t, async (config) => {
    assert.equal(config.url, `/services/${id}`);
    if (offline) failConnection(config);
    failHttp(config, 404);
  });
  const favorites = JSON.stringify({ state: { favoriteIds: [id] }, version: 0 });
  app.storage.entries.set(favoritesKey, favorites);
  await app.cache.saveServicesCache(snapshot([service, other]));
  const detail = app.loadHook("useItemById")(id);

  assert.deepEqual(await app.client.fetchQuery(detail), service);
  offline = false;
  assert.equal(await app.client.fetchQuery(detail), null);
  assert.deepEqual(await app.cache.readServicesCache(), snapshot([other]));
  assert.equal(app.storage.entries.get(favoritesKey), favorites);

  offline = true;
  app.client.clear();
  await assert.rejects(app.client.fetchQuery(detail), { code: "ERR_NETWORK" });
});

test("incorpora una creación a la copia guardada y descarga el catálogo completo en el orden del servidor", async (t) => {
  let confirmed = false;
  const created = { ...fields, id: "nuevo", name: "Lavado de alfombras" };
  const serverOrder = [other, created, service];
  const app = createTestApp(t, async (config) => {
    if (config.method === "post") {
      confirmed = true;
      return reply(config, created, 201);
    }
    assert.equal(config.method, "get");
    assert.equal(confirmed, true);
    return reply(config, serverOrder);
  });

  await app.cache.saveServicesCache(snapshot([service, other]));
  const create = app.loadHook("useCreateItem")();
  await create.mutate(fields);

  const catalog = app.client.getQueryData(app.catalog.queryKey);
  assert.equal(catalog.source, "server");
  assert.deepEqual(catalog.services, serverOrder);
  assert.deepEqual((await app.cache.readServicesCache()).services, serverOrder);
  assert.deepEqual(app.client.getQueryData(["services", created.id]), created);
});

test("una creación confirmada sin catálogo completo no guarda una lista parcial", async (t) => {
  const created = { ...fields, id: "nuevo" };
  let attemptedFullDownload = false;
  const app = createTestApp(t, async (config) => {
    if (config.method === "post") return reply(config, created, 201);
    attemptedFullDownload = config.method === "get" && config.url === "/services";
    failConnection(config);
  });
  assert.deepEqual(await app.loadHook("useCreateItem")().mutate(fields), created);

  assert.equal(attemptedFullDownload, true);
  assert.equal(await app.cache.readServicesCache(), null);
  assert.equal(app.client.getQueryData(app.catalog.queryKey), undefined);
});

test("incorpora una edición confirmada a la copia guardada sin perder el resto del catálogo", async (t) => {
  const app = createTestApp(t, async (config) => {
    assert.equal(config.method, "put");
    assert.equal(config.url, `/services/${id}`);
    return reply(config, { ...updated, id: "id-inconsistente" });
  });
  await app.cache.saveServicesCache(snapshot([service, other]));
  await app.loadHook("useUpdateItem")().mutate({ id, data: { ...fields, price: updated.price } });

  const data = snapshot([updated, other]);
  assert.deepEqual(app.client.getQueryData(app.catalog.queryKey), { ...data, source: "storage" });
  assert.deepEqual(await app.cache.readServicesCache(), data);
});

test("una descarga anterior cancelada no sobrescribe la edición en memoria ni en disco", { timeout: 3000 }, async (t) => {
  const pendingResponse = Promise.withResolvers();
  const started = Promise.withResolvers();
  let reads = 0;
  let oldSignal;
  const app = createTestApp(t, async (config) => {
    if (config.method === "put") return reply(config, updated);
    if (++reads > 1) {
      oldSignal = config.signal;
      started.resolve();
      await pendingResponse.promise;
    }
    return reply(config, [service, other]);
  });
  await app.client.fetchQuery(app.catalog);
  const oldDownload = Promise.allSettled([app.client.fetchQuery(app.catalog)]);
  await started.promise;

  await app.loadHook("useUpdateItem")().mutate({ id, data: { ...fields, price: updated.price } });
  pendingResponse.resolve();
  await oldDownload;
  await new Promise(setImmediate);
  assert.equal(oldSignal?.aborted, true);
  assert.deepEqual(app.client.getQueryData(app.catalog.queryKey).services, [updated, other]);
  assert.deepEqual((await app.cache.readServicesCache()).services, [updated, other]);
});

test("creación y edición sin conexión fallan sin pausar, reintentar ni escribir la caché", { timeout: 3000 }, async (t) => {
  const requests = [];
  const app = createTestApp(t, async (config) => {
    requests.push(config.method);
    failConnection(config);
  });
  const isOnline = onlineManager.isOnline();
  onlineManager.setOnline(false);
  t.after(() => onlineManager.setOnline(isOnline));
  await app.cache.saveServicesCache(snapshot([service]));

  await assert.rejects(app.loadHook("useCreateItem")().mutate(fields), { code: "ERR_NETWORK" });
  await assert.rejects(app.loadHook("useUpdateItem")().mutate({ id, data: fields }), { code: "ERR_NETWORK" });
  assert.deepEqual(requests, ["post", "put"]);
  assert.deepEqual(await app.cache.readServicesCache(), snapshot([service]));
});
