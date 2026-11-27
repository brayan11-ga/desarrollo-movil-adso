import { Ionicons } from "@expo/vector-icons";

import { useRoute, type RouteProp } from "@react-navigation/native";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useFavoritesStore } from "../stores/favoritesStore";
import type { HomeStackParamList } from "../navigation/types";
import { services } from "../data/mockData";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type DetailRouteProp = RouteProp<HomeStackParamList, "HomeDetail">;

export default function DetailScreen() {
  const route = useRoute<DetailRouteProp>();
  const { id, name } = route.params;

  const favorite = useFavoritesStore((state) => state.isFavorite(id));
  const addFavorite = useFavoritesStore((state) => state.addFavorite);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  const service = services.find((item) => item.id === id);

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

  const favoriteLabel = favorite ? "Quitar de favoritos" : "Agregar a favoritos";

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.imageFrame}>
          <Image
            source={service.image}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={service.name}
          />
        </View>
        <Text style={styles.category}>{service.category}</Text>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>
          {name}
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
          accessibilityState={{ selected: favorite }}
          aria-pressed={favorite}
          onPress={() => (favorite ? removeFavorite(id) : addFavorite(id))}
          style={({ pressed }) => [
            styles.favoriteButton,
            favorite && styles.favoriteButtonActive,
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
    aspectRatio: 16 / 9,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    overflow: "hidden",
    marginBottom: SPACING.xl,
  },
  image: {
    width: "100%",
    height: "100%",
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
  },
  favoriteButtonActive: {
    backgroundColor: COLORS.primarySoft,
  },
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
