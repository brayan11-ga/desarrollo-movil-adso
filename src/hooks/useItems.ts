import { useQuery } from "@tanstack/react-query";
import { catalogQueryOptions } from "../services/servicesQueries";

// Consulta el catálogo y comparte el resultado entre Inicio y Favoritos.
export function useItems() {
  return useQuery(catalogQueryOptions);
}
