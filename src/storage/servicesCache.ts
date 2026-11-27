import AsyncStorage from "@react-native-async-storage/async-storage";
import { z } from "zod";

import type { Service } from "../types";

const CACHE_KEY = "cleanpro-services-cache";

const snapshotSchema = z.object({
  updatedAt: z.number().int().nonnegative().max(8.64e15),
  services: z.array(z.object({
    id: z.string().min(1),
    name: z.string(),
    description: z.string(),
    category: z.string(),
    price: z.number(),
    duration: z.string(),
    image: z.string(),
  })).refine((services) => new Set(services.map(({ id }) => id)).size === services.length),
});

export interface ServicesSnapshot {
  services: Service[];
  updatedAt: number;
}

export function createServicesSnapshot(services: Service[]): ServicesSnapshot {
  return snapshotSchema.parse({ services, updatedAt: Date.now() });
}

// Ordena las escrituras locales para que la más antigua no termine después de la nueva.
let pendingChange: Promise<unknown> = Promise.resolve();

function changeCache(operation: () => Promise<void>): Promise<boolean> {
  const change = pendingChange.then(operation).then(() => true, () => false);
  pendingChange = change;
  return change;
}

export function saveServicesCache(snapshot: ServicesSnapshot): Promise<boolean> {
  return changeCache(async () => {
    const data = snapshotSchema.parse(snapshot);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
  });
}

export async function readServicesCache(): Promise<ServicesSnapshot | null> {
  await pendingChange;
  try {
    const stored = await AsyncStorage.getItem(CACHE_KEY);
    if (stored === null) return null;

    const data = snapshotSchema.safeParse(JSON.parse(stored));
    return data.success ? data.data : null;
  } catch {
    return null;
  }
}

export function removeServicesCache(): Promise<boolean> {
  return changeCache(() => AsyncStorage.removeItem(CACHE_KEY));
}
