import type { Service } from "../types";

export function resolveFavoriteServices(
  favoriteIds: readonly string[],
  remoteServices: readonly Service[] | undefined,
  historicalServices: readonly Service[],
): Service[] {
  const remainingIds = new Set(favoriteIds);
  return [...(remoteServices ?? []), ...historicalServices].filter(
    (service) => remainingIds.delete(service.id),
  );
}
