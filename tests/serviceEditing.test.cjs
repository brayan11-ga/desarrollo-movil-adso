const assert = require("node:assert/strict");
const { test } = require("node:test");
const { zodResolver } = require("@hookform/resolvers/zod");
const reactQuery = require("@tanstack/react-query");
const { MutationObserver, QueryClient, QueryObserver } = reactQuery;
const axios = require("axios");
const loadModule = require("./helpers/loadModule.cjs");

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
const catalog = (services) => ({ services, source: "server", updatedAt: 1_700_000_000_000 });

function createMutation(queryClient, updateService, getServices) {
  const servicesQueries = loadModule("../src/services/servicesQueries.ts", {
    "../storage/servicesCache": {
      createServicesSnapshot: (services) => ({ services, updatedAt: 1_700_000_000_000 }),
      readServicesCache: async () => null,
      saveServicesCache: async () => true,
    },
    "./api": {},
    "./servicesApi": { getServices },
  });
  const { useUpdateItem } = loadModule("../src/hooks/useUpdateItem.ts", {
    "@tanstack/react-query": {
      useQueryClient: () => queryClient,
      useMutation: (options) => new MutationObserver(queryClient, options),
    },
    "../services/servicesApi": { updateService },
    "../services/servicesQueries": servicesQueries,
  });
  return { mutation: useUpdateItem(), catalogOptions: servicesQueries.catalogQueryOptions };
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
  queryClient.setQueryData(catalogKey, catalog([existingService, other]));
  queryClient.setQueryData(detailKey, existingService);
  queryClient.setQueryData(["services", other.id], other);

  const previousResponse = Promise.withResolvers();
  const requests = Promise.allSettled([
    queryClient.fetchQuery({ queryKey: catalogKey, queryFn: async () => {
      await previousResponse.promise;
      return catalog([existingService, other]);
    } }),
    queryClient.fetchQuery({ queryKey: detailKey, queryFn: async () => {
      await previousResponse.promise;
      return existingService;
    } }),
  ]);
  assert.equal(queryClient.getQueryState(catalogKey).fetchStatus, "fetching");
  assert.equal(queryClient.getQueryState(detailKey).fetchStatus, "fetching");

  const { mutation } = createMutation(queryClient, async (serviceId) => {
    assert.equal(serviceId, id);
    return updated;
  });
  await mutation.mutate({ id, data: { ...existingFields, name: updated.name } });
  assert.equal(queryClient.getQueryState(catalogKey).fetchStatus, "idle");
  assert.equal(queryClient.getQueryState(detailKey).fetchStatus, "idle");

  previousResponse.resolve();
  await requests;
  await new Promise(setImmediate);

  const result = queryClient.getQueryData(catalogKey);
  assert.deepEqual(result, catalog([updated, other]));
  assert.deepEqual(result.services.filter((item) => item.id === id), [updated]);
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
  const { mutation, catalogOptions } = createMutation(queryClient, async () => updated, () => (
    ++requests === 1 ? firstRequest.promise : Promise.resolve([updated])
  ));
  const observer = new QueryObserver(queryClient, catalogOptions);
  t.after(observer.subscribe((result) => {
    if (result.isSuccess) loaded.resolve(result.data);
  }));

  await mutation.mutate({ id, data: { ...existingFields, price: updated.price } });
  firstRequest.resolve([existingService]);

  assert.deepEqual(await loaded.promise, catalog([updated]));
  assert.equal(requests, 2);
  assert.deepEqual(queryClient.getQueryData(detailKey), updated);
});
