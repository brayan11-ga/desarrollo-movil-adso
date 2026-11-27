import { StatusBar } from "expo-status-bar";
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from "react-native";
import ItemCard from "../components/ItemCard";
import { services } from "../data/mockData";
import type { Service } from "../types";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

const logo = require("../../assets/branding/logo.png");
const androidNavigationBarSpace = 48;

export default function HomeScreen() {
  const [searchText, setSearchText] = useState("");

  const filteredServices = useMemo(() => {
    const query = normalizeSearch(searchText);

    if (query.length === 0) {
      return services;
    }

    return services.filter((service) =>
      [service.name, service.description, service.category].some((field) =>
        normalizeSearch(field).includes(query),
      ),
    );
  }, [searchText]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Service>) => (
      <View style={styles.column}>
        <ItemCard service={item} />
      </View>
    ),
    [],
  );

  const renderSeparator = useCallback(
    () => <View style={styles.separator} />,
    [],
  );

  const renderEmptyState = useCallback(() => {
    const query = searchText.trim();

    return (
      <View style={styles.column}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon} accessible={false}>
            <View style={styles.emptyIconLens} />
            <View style={styles.emptyIconHandle} />
          </View>
          <Text
            accessibilityRole="header"
            aria-level={3}
            style={styles.emptyTitle}
          >
            No encontramos servicios
          </Text>
          <Text style={styles.emptyMessage}>
            {query.length > 0
              ? `No hay coincidencias para “${query}”. Prueba otro término o limpia la búsqueda.`
              : "Por ahora no hay servicios disponibles."}
          </Text>
        </View>
      </View>
    );
  }, [searchText]);

  const listHeader = (
    <View>
      <View style={styles.header}>
        <View style={[styles.column, styles.headerContent]}>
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

      <View style={[styles.column, styles.searchSection]}>
        <Text
          accessibilityRole="header"
          aria-level={2}
          style={styles.searchTitle}
        >
          ¿Qué necesitas limpiar?
        </Text>
        <View style={styles.searchField}>
          <TextInput
            accessibilityLabel="Buscar servicios de limpieza"
            autoCapitalize="none"
            clearButtonMode="never"
            onChangeText={setSearchText}
            onSubmitEditing={Keyboard.dismiss}
            placeholder="Busca por servicio o categoría"
            placeholderTextColor={COLORS.placeholder}
            returnKeyType="search"
            style={styles.input}
            underlineColorAndroid="transparent"
            value={searchText}
          />
          {searchText.length > 0 ? (
            <Pressable
              accessibilityLabel="Limpiar búsqueda"
              accessibilityRole="button"
              onPress={() => setSearchText("")}
              style={({ pressed }) => [
                styles.clearButton,
                pressed && styles.clearButtonPressed,
              ]}
            >
              <Text style={styles.clearButtonText}>Limpiar</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.catalogHeader}>
          <Text
            accessibilityRole="header"
            aria-level={2}
            style={styles.catalogTitle}
          >
            Nuestros servicios
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.resultCount}>
            {filteredServices.length} de {services.length} servicios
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
      <StatusBar style="dark" />
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        contentInsetAdjustmentBehavior="always"
        data={filteredServices}
        ItemSeparatorComponent={renderSeparator}
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={
          <Text style={[styles.column, styles.footer]}>
            Calidad y confianza en cada espacio.
          </Text>
        }
        ListHeaderComponent={listHeader}
        onScrollBeginDrag={() => Keyboard.dismiss()}
        renderItem={renderItem}
      />
    </KeyboardAvoidingView>
  );
}

function normalizeSearch(value: string): string {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primarySoft,
    paddingTop: Platform.OS === "android" ? NativeStatusBar.currentHeight : 0,
  },
  list: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom:
      SPACING.heroBottom +
      (Platform.OS === "android" ? androidNavigationBarSpace : 0),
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
  searchSection: {
    paddingTop: SPACING.section,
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
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    borderRadius: 10,
    outlineColor: COLORS.primary,
    outlineOffset: -2,
    paddingHorizontal: SPACING.md,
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
  clearButtonPressed: {
    transform: [{ scale: 0.98 }],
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
  separator: {
    height: SPACING.lg,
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
    backgroundColor: COLORS.primarySoft,
    borderRadius: 22,
    marginBottom: SPACING.md,
  },
  emptyIconLens: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 15,
    height: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  emptyIconHandle: {
    position: "absolute",
    top: 27,
    left: 24,
    width: 9,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.primary,
    transform: [{ rotate: "45deg" }],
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
