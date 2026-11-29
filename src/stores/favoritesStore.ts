import { create, type StateCreator } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";

interface FavoritesStore {
  // Se guarda en el teléfono.
  favoriteIds: string[];
  // Temporal: describe el resultado de la lectura de AsyncStorage. No se guarda.
  hydrationStatus: "loading" | "ready" | "error";

  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

type PersistedFavorites = Pick<FavoritesStore, "favoriteIds">;

const createFavoritesState: StateCreator<
  FavoritesStore,
  [],
  [["zustand/persist", PersistedFavorites]]
> = (setHydrationState, get, api) =>
  persist<FavoritesStore, [], [], PersistedFavorites>(
    (set, get) => ({
      favoriteIds: [],
      hydrationStatus: "loading",

      // Agrega el id solo si todavía no está (evita duplicados).
      addFavorite: (id) => {
        const { favoriteIds, hydrationStatus } = get();
        if (hydrationStatus === "ready" && !favoriteIds.includes(id)) {
          set({ favoriteIds: [...favoriteIds, id] });
        }
      },

      // Deja todos los ids menos el que queremos quitar.
      removeFavorite: (id) => {
        const { favoriteIds, hydrationStatus } = get();
        if (hydrationStatus === "ready" && favoriteIds.includes(id)) {
          set({ favoriteIds: favoriteIds.filter((favoriteId) => favoriteId !== id) });
        }
      },

      // Responde si un servicio está guardado. `get` lee el estado actual.
      isFavorite: (id) => get().favoriteIds.includes(id),
    }),
    {
      name: "cleanpro-favorites",
      storage: createJSONStorage(() => AsyncStorage),

      // Solo guardamos los favoritos; hydrationStatus es temporal.
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),

      merge: (stored, current) => {
        if (stored === undefined) {
          return current;
        }

        const ids = (stored as Partial<PersistedFavorites> | null)?.favoriteIds;
        if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
          throw new Error("Formato de favoritos guardados inválido");
        }

        return { ...current, favoriteIds: ids };
      },

      // El callback final se ejecuta cuando persist termina de leer AsyncStorage.
      onRehydrateStorage: (state) => {
        // El setter externo cambia el estado transitorio sin escribir a disco.
        if (state.hydrationStatus !== "loading") {
          setHydrationState({ hydrationStatus: "loading" });
        }

        return (_state, error) => {
          setHydrationState({ hydrationStatus: error ? "error" : "ready" });
        };
      },
    }
  )(setHydrationState, get, api);

export const useFavoritesStore = create<FavoritesStore>()(createFavoritesState);
