const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { compileFunction } = require("node:vm");
const { zodResolver } = require("@hookform/resolvers/zod");
const { MutationObserver, QueryClient, QueryObserver } = require("@tanstack/react-query");
const axios = require("axios");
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

const { getServiceFormValues, serviceSchema } = loadModule("../src/schemas/serviceSchema.ts");
const existingService = {
  id: "service/7",
  name: "Limpieza de oficina",
  description: "Limpieza general",
  category: "Comercial",
  price: 50000,
  duration: "2 horas",
  image: "https://example.com/oficina.jpg",
};
const { id, ...existingFields } = existingService;
const catalogKey = ["services"];
const detailKey = ["services", id];

function createMutation(queryClient, updateService) {
  const { useUpdateItem } = loadModule("../src/hooks/useUpdateItem.ts", {
    "@tanstack/react-query": {
      useQueryClient: () => queryClient,
      useMutation: (options) => new MutationObserver(queryClient, options),
    },
    "../services/servicesApi": { updateService },
  });
  return useUpdateItem();
}

test("precarga los seis campos y valida el payload de edición con el resolver real", async () => {
  const values = getServiceFormValues(existingService);
  assert.deepEqual(values, { ...existingFields, price: "50000" });

  const resolveForm = zodResolver(serviceSchema);
  const options = { fields: {}, shouldUseNativeValidation: false };
  const invalid = await resolveForm({ ...values, price: "12,50" }, undefined, options);
  assert.deepEqual(Object.keys(invalid.errors), ["price"]);

  const result = await resolveForm({ ...values, price: " 62000 ", image: "", description: " " }, undefined, options);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.values, { ...existingFields, price: 62000, image: "", description: "" });
});

test("envía PUT al ID codificado y normaliza la respuesta sin cambiar la identidad", async () => {
  const payload = serviceSchema.parse({ ...getServiceFormValues(existingService), description: "", image: "" });
  const apiClient = axios.create({
    // El adaptador intercepta el envío antes de hacer cualquier petición de red.
    adapter: async (config) => {
      assert.equal(config.method, "put");
      assert.equal(config.url, "/services/service%2F7");
      assert.deepEqual(JSON.parse(config.data), payload);
      const { image, ...response } = payload;
      return { data: { ...response, description: null }, status: 200, statusText: "OK", headers: {}, config };
    },
  });
  const { updateService } = loadModule("../src/services/servicesApi.ts", { "./api": { apiClient } });
  assert.deepEqual(await updateService(id, payload), { ...payload, id });
});

test("actualiza lista y detalle sin perder el ID favorito ni aceptar respuestas anteriores", { timeout: 3000 }, async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());
  const other = { ...existingService, id: "another", name: "Limpieza de ventanas" };
  const updated = { ...existingService, name: "Oficinas y salas" };
  queryClient.setQueryData(catalogKey, [existingService, other]);
  queryClient.setQueryData(detailKey, existingService);
  queryClient.setQueryData(["services", other.id], other);

  const previousResponse = Promise.withResolvers();
  const requests = Promise.allSettled([
    queryClient.fetchQuery({ queryKey: catalogKey, queryFn: async () => {
      await previousResponse.promise;
      return [existingService, other];
    } }),
    queryClient.fetchQuery({ queryKey: detailKey, queryFn: async () => {
      await previousResponse.promise;
      return existingService;
    } }),
  ]);
  assert.equal(queryClient.getQueryState(catalogKey).fetchStatus, "fetching");
  assert.equal(queryClient.getQueryState(detailKey).fetchStatus, "fetching");

  const mutation = createMutation(queryClient, async (serviceId) => {
    assert.equal(serviceId, id);
    return updated;
  });
  await mutation.mutate({ id, data: { ...existingFields, name: updated.name } });
  assert.equal(queryClient.getQueryState(catalogKey).fetchStatus, "idle");
  assert.equal(queryClient.getQueryState(detailKey).fetchStatus, "idle");

  previousResponse.resolve();
  await requests;
  await new Promise(setImmediate);

  const catalog = queryClient.getQueryData(catalogKey);
  assert.deepEqual(catalog, [updated, other]);
  assert.deepEqual(catalog.filter((item) => item.id === id), [updated]);
  assert.deepEqual(queryClient.getQueryData(detailKey), updated);
  assert.deepEqual(queryClient.getQueryData(["services", other.id]), other);
});

test("refresca el catálogo activo cuando todavía no contiene el servicio", { timeout: 3000 }, async (t) => {
  const queryClient = new QueryClient();
  t.after(() => queryClient.clear());
  const updated = { ...existingService, price: 62000 };
  const firstRequest = Promise.withResolvers();
  const loaded = Promise.withResolvers();
  let requests = 0;
  const observer = new QueryObserver(queryClient, {
    queryKey: catalogKey,
    queryFn: () => ++requests === 1 ? firstRequest.promise : Promise.resolve([updated]),
  });
  t.after(observer.subscribe((result) => {
    if (result.isSuccess) loaded.resolve(result.data);
  }));

  const mutation = createMutation(queryClient, async () => updated);
  await mutation.mutate({ id, data: { ...existingFields, price: updated.price } });
  firstRequest.resolve([existingService]);

  assert.deepEqual(await loaded.promise, [updated]);
  assert.equal(requests, 2);
  assert.deepEqual(queryClient.getQueryData(detailKey), updated);
});
