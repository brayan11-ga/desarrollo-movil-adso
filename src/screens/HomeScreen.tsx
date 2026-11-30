
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ActivityIndicator,
  FlatList,
  Image,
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

const logo = require("../../assets/branding/logo.png");

export default function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList, "HomeList">>();
  const { top } = useSafeAreaInsets();

  // Cada selector suscribe únicamente los IDs o la acción que necesita la pantalla.
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const favoritesReady = useFavoritesStore((state) => state.hydrationStatus === "ready");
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
      <View style={styles.column}>
        <ItemCard
          service={item}
          compact={compactMode}
          isFavorite={favoritesReady && favoriteIds.includes(item.id)}
          favoriteDisabled={!favoritesReady}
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
      </View>
    ),
    [navigation, favoriteIds, favoritesReady, addFavorite, removeFavorite, compactMode],
  );

  const renderSeparator = useCallback(
    () => <View style={compactMode ? styles.compactSeparator : styles.separator} />,
    [compactMode],
  );

  const renderEmptyState = useCallback(() => {
    const query = searchText.trim();

    return (
      <View style={styles.column}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="search-outline"
              size={23}
              color={COLORS.primary}
              aria-hidden
            />
          </View>
          <Text style={styles.emptyTitle}>No encontramos servicios</Text>
          <Text style={styles.emptyMessage}>
            {query.length > 0
              ? `No hay coincidencias para “${query}”. Prueba otro término o limpia la búsqueda.`
              : "Por ahora no hay servicios disponibles."}
          </Text>
        </View>
      </View>
    );
  }, [searchText]);

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: top }]}>
        <ServiceQueryStatus message="Cargando servicios…" />
      </View>
    );
  }

  const errorMessage = isConnectionError(error)
    ? "No se pudo conectar."
    : "No se pudo cargar el catálogo.";
  const catalogError = isError ? (
    <ServiceQueryStatus
      message={data === undefined
        ? errorMessage
        : `${errorMessage} Se muestran los últimos servicios disponibles.`}
      onRetry={() => void refetch()}
    />
  ) : null;

  if (catalogError && data === undefined) {
    return (
      <View style={[styles.container, { paddingTop: top }]}>
        {catalogError}
      </View>
    );
  }

  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === pageCount;

  const listHeader = (
    <View>
      <View style={styles.header}>
        <View style={[styles.column, styles.headerContent, { paddingTop: Math.max(top, SPACING.heroTop) }]}>
          <View style={styles.brandRow}>
            <Image
              source={logo}
              style={styles.logo}
              resizeMode="contain"
              accessible={false}
            />
            <Text style={styles.brand}>CleanPro</Text>
          </View>
          <Text accessibilityRole="header" style={styles.title}>
            Tu espacio, impecable.
          </Text>
          <Text style={styles.subtitle}>
            Servicios de limpieza pensados para tu tranquilidad.
          </Text>
        </View>
      </View>

      {catalogError}
      {catalog?.source === "storage" && (
        <View style={[styles.column, styles.offlineWrapper]}>
          <View style={styles.offlineNotice}>
            <View style={styles.offlineHeader}>
              <View style={styles.offlineIconWrap}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={20}
                  color={COLORS.primary}
                  aria-hidden
                />
              </View>
              <View style={styles.offlineTextGroup}>
                <Text accessibilityLiveRegion="polite" style={styles.offlineTitle}>
                  Mostrando datos sin conexión
                </Text>
                <Text style={styles.offlineDate}>
                  Última descarga del catálogo: {new Date(catalog.updatedAt).toLocaleString("es-CO")}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isFetching }}
              disabled={isFetching}
              onPress={() => void refetch()}
              style={({ pressed }) => [
                styles.offlineRetryButton,
                isFetching && styles.disabledButton,
                pressed && !isFetching && styles.buttonPressed,
              ]}
            >
              {isFetching ? (
                <ActivityIndicator size="small" color={COLORS.textSecondary} aria-hidden />
              ) : (
                <Ionicons name="refresh-outline" size={18} color={COLORS.onPrimary} aria-hidden />
              )}
              <Text style={[styles.offlineRetryText, isFetching && styles.disabledButtonText]}>
                Reintentar conexión
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={[styles.column, styles.searchSection]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate("CreateService")}
          style={({ pressed }) => [styles.createButton, pressed && styles.buttonPressed]}
        >
          <Ionicons name="add-circle-outline" size={22} color={COLORS.onPrimary} aria-hidden />
          <Text style={styles.createButtonText}>Nuevo servicio</Text>
        </Pressable>

        <Text style={styles.searchTitle}>¿Qué necesitas limpiar?</Text>
        <View style={styles.searchField}>
          <Ionicons
            name="search-outline"
            size={20}
            color={COLORS.muted}
            style={styles.searchIcon}
            aria-hidden
          />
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
              style={({ pressed }) => [styles.clearButton, pressed && styles.buttonPressed]}
            >
              <Text style={styles.clearButtonText}>Limpiar</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.catalogHeader}>
          <Text style={styles.catalogTitle}>Catálogo</Text>
          <Text style={styles.resultCount}>
            {filteredServices.length} de {data?.length ?? 0} servicios
          </Text>
        </View>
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
          <Text style={[styles.column, styles.footer]}>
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
        <View style={styles.paginationBar}>
          <View style={styles.pagination}>
            <Pressable
              accessibilityLabel="Página anterior"
              accessibilityRole="button"
              accessibilityState={{ disabled: isFirstPage }}
              disabled={isFirstPage}
              onPress={() => changePage(currentPage - 1)}
              style={({ pressed }) => [
                styles.pageButton,
                styles.prevPageButton,
                isFirstPage && styles.disabledButton,
                pressed && !isFirstPage && styles.buttonPressed,
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={16}
                color={isFirstPage ? COLORS.muted : COLORS.primary}
                aria-hidden
              />
              <Text style={[styles.prevPageText, isFirstPage && styles.disabledButtonText]}>
                Anterior
              </Text>
            </Pressable>

            <Text accessibilityLiveRegion="polite" style={styles.pageLabel}>
              Página {currentPage} de {pageCount}
            </Text>

            <Pressable
              accessibilityLabel="Página siguiente"
              accessibilityRole="button"
              accessibilityState={{ disabled: isLastPage }}
              disabled={isLastPage}
              onPress={() => changePage(currentPage + 1)}
              style={({ pressed }) => [
                styles.pageButton,
                styles.nextPageButton,
                isLastPage && styles.disabledButton,
                pressed && !isLastPage && styles.buttonPressed,
              ]}
            >
              <Text style={[styles.nextPageText, isLastPage && styles.disabledButtonText]}>
                Siguiente
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={isLastPage ? COLORS.muted : COLORS.onPrimary}
                aria-hidden
              />
            </Pressable>
          </View>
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
    paddingBottom: SPACING.heroBottom,
  },
  column: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
  },
  header: {
    backgroundColor: COLORS.primarySoft,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerContent: {
    paddingTop: SPACING.heroTop,
    paddingBottom: SPACING.heroBottom,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },
  brand: {
    flexShrink: 1,
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.brand,
    lineHeight: TYPOGRAPHY.lineHeight.brand,
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.title,
    lineHeight: TYPOGRAPHY.lineHeight.title,
    fontWeight: TYPOGRAPHY.weight.heavy,
    letterSpacing: -0.8,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    maxWidth: 320,
    color: COLORS.subtitle,
    fontSize: TYPOGRAPHY.size.subtitle,
    lineHeight: TYPOGRAPHY.lineHeight.subtitle,
  },
  offlineWrapper: {
    paddingTop: SPACING.lg,
  },
  offlineNotice: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  offlineHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.md,
  },
  offlineIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineTextGroup: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  offlineTitle: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  offlineDate: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
  offlineRetryButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  offlineRetryText: {
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  searchSection: {
    paddingTop: SPACING.section,
  },
  createButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xl,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  createButtonText: {
    flexShrink: 1,
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  searchTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    marginBottom: SPACING.md,
  },
  searchField: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    columnGap: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: SPACING.xs,
  },
  searchIcon: {
    marginLeft: SPACING.sm,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    borderRadius: 10,
    paddingLeft: SPACING.xs,
    paddingRight: SPACING.md,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.subtitle,
  },
  clearButton: {
    minWidth: 64,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primarySoft,
  },
  clearButtonText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  catalogHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: SPACING.md,
    rowGap: SPACING.sm,
    marginTop: SPACING.section,
    marginBottom: SPACING.lg,
  },
  catalogTitle: {
    flexShrink: 1,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.sectionHeading,
    lineHeight: TYPOGRAPHY.lineHeight.sectionHeading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  resultCount: {
    flexShrink: 1,
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 999,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  paginationBar: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
  },
  pagination: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  pageButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
    borderRadius: 12,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  prevPageButton: {
    backgroundColor: COLORS.primarySoft,
  },
  nextPageButton: {
    backgroundColor: COLORS.primary,
  },
  prevPageText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  nextPageText: {
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  disabledButton: {
    backgroundColor: COLORS.disabled,
  },
  disabledButtonText: {
    color: COLORS.muted,
  },
  pageLabel: {
    flexShrink: 1,
    textAlign: "center",
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  separator: {
    height: SPACING.lg,
  },
  compactSeparator: {
    height: SPACING.sm,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.section,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  emptyMessage: {
    alignSelf: "stretch",
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
  footer: {
    textAlign: "center",
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    paddingTop: SPACING.section,
  },
});
