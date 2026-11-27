
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/types";
import {
  Button,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from "react-native";
import ItemCard from "../components/ItemCard";
import ServiceQueryStatus from "../components/ServiceQueryStatus";
import { useItems } from "../hooks/useItems";
import { usePreferences } from "../hooks/usePreferences";
import { isConnectionError } from "../services/api";
import { getCatalogPage, getCatalogServices } from "../services/catalogView";
import type { Service } from "../types";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";
import { useFavoritesStore } from "../stores/favoritesStore";

export default function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList, "HomeList">>();

  // Cada selector suscribe únicamente los IDs o la acción que necesita la pantalla.
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const addFavorite = useFavoritesStore((state) => state.addFavorite);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  const [searchText, setSearchText] = useState("");
  const [requestedPage, setRequestedPage] = useState(1);
  const listRef = useRef<FlatList<Service>>(null);
  const { sortOrder, compactMode, itemsPerPage } = usePreferences();
  const { data: catalog, isLoading, isError, isFetching, error, refetch } = useItems();
  const data = catalog?.services;

  const filteredServices = useMemo(
    () => getCatalogServices(data ?? [], searchText, sortOrder),
    [data, searchText, sortOrder],
  );
  const { currentPage, pageCount, pageServices } = useMemo(
    () => getCatalogPage(filteredServices, requestedPage, itemsPerPage),
    [filteredServices, requestedPage, itemsPerPage],
  );

  useEffect(() => {
    setRequestedPage(1);
  }, [sortOrder, compactMode, itemsPerPage]);

  useEffect(() => {
    setRequestedPage((page) => Math.min(page, Math.max(1, pageCount)));
  }, [pageCount]);

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [currentPage]);

  function changeSearch(text: string) {
    setSearchText(text);
    setRequestedPage(1);
  }

  function changePage(page: number) {
    Keyboard.dismiss();
    setRequestedPage(page);
  }

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Service>) => (
      <ItemCard
        service={item}
        compact={compactMode}
        isFavorite={favoriteIds.includes(item.id)}
        onToggleFavorite={() =>
          favoriteIds.includes(item.id)
            ? removeFavorite(item.id)
            : addFavorite(item.id)
        }
        onPress={() =>
          navigation.navigate("HomeDetail", {
            id: item.id,
          })
        }
      />
    ),
    [navigation, favoriteIds, addFavorite, removeFavorite, compactMode],
  );

  const renderSeparator = useCallback(
    () => <View style={styles.separator} />,
    [],
  );

  const renderEmptyState = useCallback(() => {
    const query = searchText.trim();

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No encontramos servicios</Text>
        <Text style={styles.emptyMessage}>
          {query.length > 0
            ? `No hay coincidencias para “${query}”. Prueba otro término o limpia la búsqueda.`
            : "Por ahora no hay servicios disponibles."}
        </Text>
      </View>
    );
  }, [searchText]);

  if (isLoading) {
    return <ServiceQueryStatus message="Cargando servicios…" />;
  }

  if (isError) {
    return (
      <ServiceQueryStatus
        message={isConnectionError(error)
          ? "No se pudo conectar y no hay un catálogo guardado disponible."
          : "No se pudo cargar el catálogo."}
        onRetry={() => void refetch()}
      />
    );
  }

  const listHeader = (
    <View>
      <View style={styles.header}>
        <Text style={styles.brand}>CleanPro</Text>
        <Text style={styles.title}>Servicios de limpieza</Text>
        <Text style={styles.subtitle}>
          Espacios limpios, tranquilidad para ti.
        </Text>
      </View>

      {catalog?.source === "storage" && (
        <View style={styles.offlineNotice}>
          <Text accessibilityLiveRegion="polite" style={styles.offlineTitle}>
            Mostrando datos sin conexión
          </Text>
          <Text style={styles.offlineDate}>
            Última descarga del catálogo: {new Date(catalog.updatedAt).toLocaleString("es-CO")}
          </Text>
          <Button
            title="Reintentar conexión"
            color={COLORS.primary}
            disabled={isFetching}
            onPress={() => void refetch()}
          />
        </View>
      )}

      <View style={styles.searchSection}>
        <Button
          title="Nuevo servicio"
          color={COLORS.primary}
          onPress={() => navigation.navigate("CreateService")}
        />
        <Text style={styles.searchTitle}>¿Qué necesitas limpiar?</Text>
        <View style={styles.searchField}>
          <TextInput
            accessibilityLabel="Buscar servicios de limpieza"
            autoCapitalize="none"
            clearButtonMode="never"
            onChangeText={changeSearch}
            onSubmitEditing={Keyboard.dismiss}
            placeholder="Busca por servicio o categoría"
            placeholderTextColor={COLORS.placeholder}
            returnKeyType="search"
            style={styles.input}
            value={searchText}
          />
          {searchText.length > 0 ? (
            <Pressable
              accessibilityLabel="Limpiar búsqueda"
              accessibilityRole="button"
              onPress={() => changeSearch("")}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Limpiar</Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={styles.resultCount}>
          {filteredServices.length} de {data?.length ?? 0} servicios
        </Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <FlatList<Service>
        ref={listRef}
        contentContainerStyle={styles.listContent}
        data={pageServices}
        extraData={favoriteIds}
        ItemSeparatorComponent={renderSeparator}
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item: Service) => item.id}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={
          <Text style={styles.footer}>
            Calidad y confianza en cada espacio.
          </Text>
        }
        ListHeaderComponent={listHeader}
        onRefresh={refetch}
        refreshing={isFetching}
        onScrollBeginDrag={() => Keyboard.dismiss()}
        renderItem={renderItem}
      />
      {pageCount > 1 && (
        <View style={styles.pagination}>
          <Button
            title="Anterior"
            accessibilityLabel="Página anterior"
            color={COLORS.primary}
            disabled={currentPage === 1}
            onPress={() => changePage(currentPage - 1)}
          />
          <Text accessibilityLiveRegion="polite" style={styles.pageLabel}>
            Página {currentPage} de {pageCount}
          </Text>
          <Button
            title="Siguiente"
            accessibilityLabel="Página siguiente"
            color={COLORS.primary}
            disabled={currentPage === pageCount}
            onPress={() => changePage(currentPage + 1)}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: SPACING.section,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.heroTop,
    paddingBottom: SPACING.heroBottom,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brand: {
    color: COLORS.primarySoft,
    fontSize: TYPOGRAPHY.size.subtitle,
    fontWeight: TYPOGRAPHY.weight.bold,
    marginBottom: SPACING.lg,
  },
  title: {
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.title,
    fontWeight: TYPOGRAPHY.weight.heavy,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    color: COLORS.subtitle,
    fontSize: TYPOGRAPHY.size.subtitle,
    lineHeight: TYPOGRAPHY.lineHeight.subtitle,
  },
  offlineNotice: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  offlineTitle: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  offlineDate: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
  },
  searchSection: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.section,
    paddingBottom: SPACING.lg,
  },
  searchTitle: {
    marginTop: SPACING.lg,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    marginBottom: SPACING.md,
  },
  searchField: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.sm,
  },
  input: {
    flex: 1,
    minHeight: 50,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.subtitle,
  },
  clearButton: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  clearButtonText: {
    color: COLORS.accent,
    fontSize: TYPOGRAPHY.size.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  resultCount: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.size.small,
    marginTop: SPACING.sm,
  },
  pagination: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
  },
  pageLabel: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  separator: {
    height: SPACING.md,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.section,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  emptyMessage: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
  footer: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.size.small,
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
});
