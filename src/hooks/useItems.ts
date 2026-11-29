import { useQuery } from "@tanstack/react-query";
import { getServices } from "../services/servicesApi";

// Consulta el catálogo y comparte el resultado entre Inicio y Favoritos.
export function useItems({ enabled = true } = {}) {
  return useQuery({ queryKey: ["services"], queryFn: getServices, enabled });
}
