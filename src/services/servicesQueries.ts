import { QueryCache, QueryClient, queryOptions } from "@tanstack/react-query";

import { createServicesSnapshot, readServicesCache, saveServicesCache, type ServicesSnapshot } from "../storage/servicesCache";
import type { Service } from "../types";
import { isConnectionError } from "./api";
import { getServices } from "./servicesApi";

type CatalogResult = ServicesSnapshot & { source: "server" | "storage" };

const catalogKey = ["services"] as const;
export const serviceDetailKey = (id: string) => [...catalogKey, id] as const;

export const catalogQueryOptions = queryOptions({
  queryKey: catalogKey,
  networkMode: "always",
  retry: false,
  refetchOnReconnect: true,
  queryFn: async ({ signal }): Promise<CatalogResult> => {
    try {
      const services = await getServices(signal);
      return { ...createServicesSnapshot(services), source: "server" };
    } catch (error) {
      if (!isConnectionError(error)) throw error;

      const cached = await readServicesCache();
      if (cached) return { ...cached, source: "storage" };

      throw error;
    }
  },
});

export function createAppQueryClient(): QueryClient {
  const client = new QueryClient({
    queryCache: new QueryCache({
      onSuccess(_data, query) {
        if (query.queryKey.length === 1 && query.queryKey[0] === catalogKey[0]) {
          const catalog = client.getQueryData(catalogQueryOptions.queryKey);
          // Solo persiste descargas aceptadas por TanStack Query, nunca respuestas canceladas.
          if (catalog?.source === "server") void saveServicesCache(catalog);
        }
      },
    }),
  });
  return client;
}

async function changeStoredCatalog(
  client: QueryClient,
  change: (services: Service[]) => Service[],
  signal?: AbortSignal,
): Promise<CatalogResult | undefined> {
  const key = catalogQueryOptions.queryKey;
  const stored = client.getQueryData(key) ? null : await readServicesCache();
  if (signal?.aborted) return;

  const current = client.getQueryData(key) ?? (stored && { ...stored, source: "storage" as const });
  if (!current) return;

  const services = change(current.services);
  if (services === current.services) return current;

  const updated = { ...current, services };
  client.setQueryData(key, updated);
  await saveServicesCache(updated);
  return updated;
}

export async function syncConfirmedService(
  client: QueryClient,
  service: Service,
  operation: "create" | "update",
): Promise<void> {
  const detailKey = serviceDetailKey(service.id);

  // Descarta consultas que comenzaron antes de la confirmación del servidor.
  await Promise.all([
    client.cancelQueries({ queryKey: catalogKey, exact: true }),
    client.cancelQueries({ queryKey: detailKey, exact: true }),
  ]);
  client.setQueryData(detailKey, service);

  let exists = false;
  const catalog = await changeStoredCatalog(client, (services) => {
    exists = services.some(({ id }) => id === service.id);
    return exists
      ? services.map((item) => item.id === service.id ? service : item)
      : [...services, service];
  });

  if (!catalog || operation === "create" || !exists) {
    // Recupera la lista completa si falta y conserva el orden del servidor al crear.
    await client.invalidateQueries({ queryKey: catalogKey, exact: true, refetchType: "none" });
    await client.prefetchQuery(catalogQueryOptions);
  }
}

export async function forgetMissingService(client: QueryClient, id: string, signal: AbortSignal) {
  const wasFetching = client.isFetching({ queryKey: catalogKey, exact: true }) > 0;
  await client.cancelQueries({ queryKey: catalogKey, exact: true });

  const catalog = await changeStoredCatalog(client, (services) => {
    const remaining = services.filter((service) => service.id !== id);
    return remaining.length === services.length ? services : remaining;
  }, signal);

  if (wasFetching && !catalog) {
    void client.prefetchQuery(catalogQueryOptions);
  }
}
