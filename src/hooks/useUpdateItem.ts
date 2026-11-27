import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ServiceFormData } from "../schemas/serviceSchema";
import { updateService } from "../services/servicesApi";
import type { Service } from "../types";

export function useUpdateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ServiceFormData }) => updateService(id, data),
    onSuccess: async (service, { id }) => {
      const catalogKey = ["services"];
      const detailKey = ["services", id];

      // Una consulta iniciada antes del guardado puede traer datos anteriores.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: catalogKey, exact: true }),
        queryClient.cancelQueries({ queryKey: detailKey, exact: true }),
      ]);

      queryClient.setQueryData(detailKey, service);
      const catalog = queryClient.getQueryData<Service[]>(catalogKey);
      if (catalog?.some((item) => item.id === id)) {
        queryClient.setQueryData(catalogKey, catalog.map((item) => item.id === id ? service : item));
      } else {
        void queryClient.invalidateQueries({ queryKey: catalogKey, exact: true });
      }
    },
  });
}
