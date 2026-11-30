
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ServiceImage from "../components/ServiceImage";
import ServiceQueryStatus from "../components/ServiceQueryStatus";
import { useItemById } from "../hooks/useItemById";
import { useFavoritesStore } from "../stores/favoritesStore";
import type { HomeStackParamList } from "../navigation/types";
import { services as previousServices } from "../data/mockData";
import { isConnectionError } from "../services/api";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type DetailScreenProps = NativeStackScreenProps<HomeStackParamList, "HomeDetail">;

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const { id } = route.params;

  const favoritesReady = useFavoritesStore((state) => state.hydrationStatus === "ready");
  const favorite = useFavoritesStore((state) => state.hydrationStatus === "ready" && state.favoriteIds.includes(id));
  const addFavorite = useFavoritesStore((state) => state.addFavorite);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  // Los favoritos de semana 04 tienen IDs locales que MockAPI no conoce.
  const previousService = previousServices.find((item) => item.id === id);
  const { data, isLoading, isError, error, refetch } = useItemById(previousService ? "" : id);
  const service = previousService ?? data;

  if (isLoading) {
    return <ServiceQueryStatus message="Cargando servicio…" />;
  }

  const detailError = isError ? (
    <ServiceQueryStatus
      message={isConnectionError(error)
        ? "No se pudo conectar para consultar el detalle."
        : "No se pudo cargar el detalle del servicio."}
      onRetry={() => void refetch()}
    />
  ) : null;

  if (!service && detailError) {
    return detailError;
  }

  if (!service) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.emptyState}>
            <Ionicons
              name="information-circle-outline"
              size={28}
              color={COLORS.primary}
              aria-hidden
            />
            <Text accessibilityRole="header" style={styles.emptyTitle}>
              Servicio no encontrado
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const favoriteAction = favorite ? "Quitar de favoritos" : "Agregar a favoritos";
  const favoriteLabel = favoritesReady ? favoriteAction : "Favoritos no disponibles";

  return (
    <ScrollView style={styles.container}>
      {detailError}
      <View style={styles.content}>
        <View style={styles.imageFrame}>
          <ServiceImage uri={service.image} name={service.name} />
        </View>
        <Text style={styles.category}>{service.category}</Text>
        <Text accessibilityRole="header" style={styles.title}>
          {service.name}
        </Text>
        <Text style={styles.description}>{service.description}</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoCell}>
            <Text style={styles.label}>Precio estimado</Text>
            <Text style={styles.price}>
              ${service.price.toLocaleString("es-CO")}
            </Text>
          </View>
          <View style={[styles.infoCell, styles.durationCell]}>
            <View style={styles.infoLabelRow}>
              <Ionicons
                name="time-outline"
                size={16}
                color={COLORS.primary}
                aria-hidden
              />
              <Text style={styles.label}>Duración</Text>
            </View>
            <Text style={styles.value}>{service.duration}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favoriteLabel}
          accessibilityState={{ selected: favorite, disabled: !favoritesReady }}
          disabled={!favoritesReady}
          onPress={() => (favorite ? removeFavorite(id) : addFavorite(id))}
          style={({ pressed }) => [
            styles.favoriteButton,
            favorite && styles.favoriteButtonActive,
            !favoritesReady && styles.favoriteButtonDisabled,
            pressed && styles.favoriteButtonPressed,
          ]}
        >
          <Ionicons
            name={favorite ? "heart" : "heart-outline"}
            size={22}
            color={favorite ? COLORS.primary : COLORS.onPrimary}
            aria-hidden
          />
          <Text
            style={[
              styles.favoriteButtonText,
              favorite && styles.favoriteButtonTextActive,
            ]}
          >
            {favoriteLabel}
          </Text>
        </Pressable>

        {!previousService && (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("EditService", { id })}
            style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
          >
            <Ionicons name="create-outline" size={20} color={COLORS.primary} aria-hidden />
            <Text style={styles.editButtonText}>Editar servicio</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageFrame: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    overflow: "hidden",
    marginBottom: SPACING.xl,
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.heroBottom,
  },
  category: {
    alignSelf: "flex-start",
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 999,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
    marginBottom: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
    letterSpacing: -0.4,
    marginBottom: SPACING.sm,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    marginBottom: SPACING.xl,
  },
  favoriteButton: {
    backgroundColor: COLORS.primary,
    minHeight: 52,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  favoriteButtonActive: {
    backgroundColor: COLORS.primarySoft,
  },
  favoriteButtonDisabled: { opacity: 0.65 },
  favoriteButtonPressed: {
    transform: [{ scale: 0.99 }],
  },
  favoriteButtonText: {
    flexShrink: 1,
    textAlign: "center",
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  favoriteButtonTextActive: {
    color: COLORS.primary,
  },
  editButton: {
    backgroundColor: COLORS.primarySoft,
    minHeight: 52,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  editButtonPressed: {
    transform: [{ scale: 0.99 }],
  },
  editButtonText: {
    flexShrink: 1,
    textAlign: "center",
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    flexDirection: "row",
    marginBottom: SPACING.lg,
  },
  infoCell: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.xs,
    paddingHorizontal: SPACING.card,
    paddingVertical: SPACING.lg,
  },
  durationCell: {
    borderLeftColor: COLORS.border,
    borderLeftWidth: 1,
  },
  infoLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  label: {
    flexShrink: 1,
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
  price: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
  value: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    gap: SPACING.sm,
    padding: SPACING.section,
  },
  emptyTitle: {
    textAlign: "center",
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
});
