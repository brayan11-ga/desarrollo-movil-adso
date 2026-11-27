import { useMMKVBoolean, useMMKVNumber, useMMKVString } from "react-native-mmkv";

import { preferencesStorage } from "../storage/mmkv";

export const SORT_ORDERS = ["default", "name", "price-asc", "price-desc"] as const;
export const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20] as const;

export type SortOrder = (typeof SORT_ORDERS)[number];
export type ItemsPerPage = (typeof ITEMS_PER_PAGE_OPTIONS)[number];

function isSortOrder(value: unknown): value is SortOrder {
  return SORT_ORDERS.some((order) => order === value);
}

function isItemsPerPage(value: unknown): value is ItemsPerPage {
  return ITEMS_PER_PAGE_OPTIONS.some((size) => size === value);
}

export function usePreferences() {
  const [storedSortOrder, writeSortOrder] = useMMKVString("sortOrder", preferencesStorage);
  const [storedCompactMode, writeCompactMode] = useMMKVBoolean("compactMode", preferencesStorage);
  const [storedItemsPerPage, writeItemsPerPage] = useMMKVNumber("itemsPerPage", preferencesStorage);

  return {
    sortOrder: isSortOrder(storedSortOrder) ? storedSortOrder : "default",
    compactMode: typeof storedCompactMode === "boolean" ? storedCompactMode : false,
    itemsPerPage: isItemsPerPage(storedItemsPerPage) ? storedItemsPerPage : 10,
    setSortOrder: (order: SortOrder) => writeSortOrder(order),
    setCompactMode: (enabled: boolean) => writeCompactMode(enabled),
    setItemsPerPage: (size: ItemsPerPage) => writeItemsPerPage(size),
  };
}
