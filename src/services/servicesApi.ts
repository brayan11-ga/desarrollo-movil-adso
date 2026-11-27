import { apiClient } from "./api";
import type { Service } from "../types";
import type { ServiceFormData } from "../schemas/serviceSchema";

type ServiceResponse = Omit<Service, "description" | "image"> & {
  description?: string | null;
  image?: string | null;
};

function normalizeService(service: ServiceResponse): Service {
  return {
    ...service,
    description: service.description ?? "",
    image: service.image ?? "",
  };
}

export async function getServices(signal?: AbortSignal): Promise<Service[]> {
  const response = await apiClient.get<ServiceResponse[]>("/services", { signal });
  return response.data.map(normalizeService);
}

export async function getServiceById(id: string, signal?: AbortSignal): Promise<Service> {
  const response = await apiClient.get<ServiceResponse>(`/services/${encodeURIComponent(id)}`, { signal });
  return normalizeService(response.data);
}

export async function createService(payload: ServiceFormData): Promise<Service> {
  const response = await apiClient.post<ServiceResponse>("/services", payload);
  return normalizeService(response.data);
}

export async function updateService(id: string, payload: ServiceFormData): Promise<Service> {
  const response = await apiClient.put<ServiceResponse>(`/services/${encodeURIComponent(id)}`, payload);
  return normalizeService({ ...response.data, id });
}
