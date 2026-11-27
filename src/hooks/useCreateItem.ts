import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createService } from "../services/servicesApi";
import { syncConfirmedService } from "../services/servicesQueries";

// Guarda el servicio y actualiza el catálogo si el servidor confirma la creación.
export function useCreateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createService,
    networkMode: "always",
    retry: false,
    onSuccess: (service) => syncConfirmedService(queryClient, service, "create"),
  });
}
