import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { isConnectionError } from "../services/api";
import { getServiceById } from "../services/servicesApi";
import { forgetMissingService, serviceDetailKey } from "../services/servicesQueries";
import { readServicesCache } from "../storage/servicesCache";

// Consulta un servicio cuando la pantalla recibe su ID.
export function useItemById(id: string) {
  const client = useQueryClient();
  const queryKey = serviceDetailKey(id);

  return useQuery({
    queryKey,
    networkMode: "always",
    retry: false,
    refetchOnReconnect: true,
    queryFn: async ({ signal }) => {
      try {
        return await getServiceById(id, signal);
      } catch (error) {
        if (!signal.aborted && isAxiosError(error) && error.response?.status === 404) {
          await forgetMissingService(client, id, signal);
          return null;
        }

        if (isConnectionError(error)) {
          if (client.getQueryData(queryKey) === null) return null;

          const cached = (await readServicesCache())?.services.find((service) => service.id === id);
          if (cached) return cached;
        }

        throw error;
      }
    },
    enabled: id.length > 0,
  });
}
