import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ServiceFormData } from "../schemas/serviceSchema";
import { updateService } from "../services/servicesApi";
import { syncConfirmedService } from "../services/servicesQueries";

export function useUpdateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ServiceFormData }) => updateService(id, data),
    networkMode: "always",
    retry: false,
    onSuccess: (service) => syncConfirmedService(queryClient, service, "update"),
  });
}
