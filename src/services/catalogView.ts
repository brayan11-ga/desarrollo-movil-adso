import type { ItemsPerPage, SortOrder } from "../hooks/usePreferences";
import type { Service } from "../types";

function normalizeSearch(value: string): string {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function getCatalogServices(
  services: readonly Service[],
  searchText: string,
  sortOrder: SortOrder,
): readonly Service[] {
  const query = normalizeSearch(searchText);
  const filtered = query.length === 0
    ? services
    : services.filter((service) =>
        [service.name, service.description, service.category].some((field) =>
          normalizeSearch(field).includes(query),
        ),
      );

  switch (sortOrder) {
    case "name":
      return [...filtered].sort((first, second) => first.name.localeCompare(second.name, "es"));
    case "price-asc":
      return [...filtered].sort((first, second) => first.price - second.price);
    case "price-desc":
      return [...filtered].sort((first, second) => second.price - first.price);
    case "default":
      return filtered;
  }
}

export function getCatalogPage(
  services: readonly Service[],
  requestedPage: number,
  itemsPerPage: ItemsPerPage,
) {
  const pageCount = Math.ceil(services.length / itemsPerPage);
  const currentPage = Math.max(1, Math.min(requestedPage, pageCount));
  const start = (currentPage - 1) * itemsPerPage;

  return {
    currentPage,
    pageCount,
    pageServices: services.slice(start, start + itemsPerPage),
  };
}
