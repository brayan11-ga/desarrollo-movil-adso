import { useQuery } from "@tanstack/react-query";
import { catalogQueryOptions } from "../services/servicesQueries";

// Comparte el catálogo con Inicio, Favoritos y su contador.
export function useItems({ enabled = true } = {}) {
  return useQuery({ ...catalogQueryOptions, enabled });
}
