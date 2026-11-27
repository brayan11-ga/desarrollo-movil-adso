
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Service } from "../types";
import ServiceImage from "./ServiceImage";
import type { PressableStateCallbackType } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ItemCardProps {
  service: Service;
  isFavorite: boolean;
  compact?: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}

const FAVORITE_BUTTON_SIZE = 44;

export default function ItemCard({
  service,
  isFavorite,
  compact = false,
  onToggleFavorite,
  onPress,
}: ItemCardProps) {
  return (
    <Pressable
      style={({ pressed }: PressableStateCallbackType) => [
        styles.card,
        compact && styles.compactCard,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
    >
      {!compact && <ServiceImage uri={service.image} name={service.name} height={170} />}

      <View style={[styles.content, compact && styles.compactContent]}>
        <View style={[styles.heading, compact && styles.compactHeading]}>
          <Text style={[styles.name, compact && styles.compactName]}>{service.name}</Text>

          {!compact && (
            <View style={styles.categoryBadge}>
              <Text style={styles.category}>{service.category}</Text>
            </View>
          )}
        </View>

        {!compact && <Text style={styles.description}>{service.description}</Text>}

        <View style={styles.footer}>
          <View>
            {!compact && <Text style={styles.priceLabel}>Precio estimado</Text>}
            <Text style={[styles.price, compact && styles.compactPrice]}>
              ${service.price.toLocaleString("es-CO")}
            </Text>
          </View>

          {!compact && <Text style={styles.duration}>{service.duration}</Text>}
        </View>
      </View>

      <Pressable
        accessibilityLabel={`${isFavorite ? "Quitar de" : "Agregar a"} favoritos: ${service.name}`}
        accessibilityRole="button"
        accessibilityState={{ selected: isFavorite }}
        onPress={(event) => {
          // El corazón cambia favoritos sin abrir el detalle de la tarjeta.
          event.stopPropagation();
          onToggleFavorite();
        }}
        style={styles.favoriteButton}
      >
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          color={COLORS.accent}
          size={24}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
    overflow: "hidden",
  },
  compactCard: {
    marginBottom: 0,
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  content: {
    padding: SPACING.card,
  },
  compactContent: {
    minHeight: FAVORITE_BUTTON_SIZE + SPACING.md * 2,
    paddingVertical: SPACING.md,
    paddingLeft: SPACING.lg,
    paddingRight: FAVORITE_BUTTON_SIZE + SPACING.md * 2,
  },
  favoriteButton: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    minWidth: FAVORITE_BUTTON_SIZE,
    minHeight: FAVORITE_BUTTON_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: FAVORITE_BUTTON_SIZE / 2,
    backgroundColor: COLORS.surface,
  },
  heading: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  compactHeading: {
    marginBottom: SPACING.xs,
  },
  name: {
    flex: 1,
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.text,
  },
  compactName: {
    fontSize: TYPOGRAPHY.size.subtitle,
  },
  categoryBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
  },
  category: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.caption,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  description: {
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    color: COLORS.muted,
    fontSize: TYPOGRAPHY.size.caption,
    marginBottom: SPACING.xs,
  },
  price: {
    fontSize: TYPOGRAPHY.size.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
  compactPrice: {
    fontSize: TYPOGRAPHY.size.body,
  },
  duration: {
    fontSize: TYPOGRAPHY.size.small,
    color: COLORS.textSecondary,
  },
});
