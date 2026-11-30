
import { Ionicons } from "@expo/vector-icons";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Service } from "../types";
import ServiceImage from "./ServiceImage";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ItemCardProps {
  service: Service;
  isFavorite: boolean;
  compact?: boolean;
  favoriteDisabled?: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}

export default function ItemCard({
  service,
  isFavorite,
  compact = false,
  favoriteDisabled = false,
  onToggleFavorite,
  onPress,
}: ItemCardProps) {
  const favoriteLabel = `${isFavorite ? "Quitar de" : "Agregar a"} favoritos: ${service.name}`;

  const favoriteButton = (
    <Pressable
      accessibilityLabel={favoriteDisabled ? "Favoritos no disponibles" : favoriteLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavorite, disabled: favoriteDisabled }}
      disabled={favoriteDisabled}
      onPress={(event) => {
        // El corazón cambia favoritos sin abrir el detalle de la tarjeta.
        event.stopPropagation();
        onToggleFavorite();
      }}
      style={({ pressed }) => [
        compact ? styles.compactFavoriteButton : styles.favoriteButton,
        isFavorite && styles.favoriteButtonActive,
        favoriteDisabled && styles.favoriteButtonDisabled,
        pressed && styles.favoriteButtonPressed,
      ]}
    >
      <Ionicons
        name={isFavorite ? "heart" : "heart-outline"}
        color={COLORS.primary}
        size={compact ? 22 : 24}
        aria-hidden
      />
    </Pressable>
  );

  if (compact) {
    return (
      <View style={[styles.card, styles.compactCard]}>
        <View style={[styles.cardFrame, styles.compactFrame]}>
          <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }) => [styles.compactPressArea, pressed && styles.cardPressed]}
          >
            <View style={styles.compactContent}>
              <Text style={styles.compactName}>{service.name}</Text>
              <Text style={styles.compactPrice}>
                ${service.price.toLocaleString("es-CO")}
              </Text>
            </View>
          </Pressable>
          {favoriteButton}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => pressed && styles.cardPressed}
      >
        <View style={styles.cardFrame}>
          <View style={styles.imageFrame}>
            <ServiceImage uri={service.image} name={service.name} />
          </View>

          <View style={styles.content}>
            <View style={styles.heading}>
              <Text style={styles.name}>{service.name}</Text>

              <View style={styles.categoryBadge}>
                <Text style={styles.category}>{service.category}</Text>
              </View>
            </View>

            <Text style={styles.description}>{service.description}</Text>

            <View style={styles.footer}>
              <View style={styles.priceGroup}>
                <Text style={styles.priceLabel}>Precio estimado</Text>
                <Text style={styles.price}>
                  ${service.price.toLocaleString("es-CO")}
                </Text>
              </View>

              <Text style={styles.duration}>{service.duration}</Text>
            </View>
          </View>
        </View>
      </Pressable>

      {favoriteButton}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    ...Platform.select({
      android: {
        elevation: 3,
        shadowColor: COLORS.text,
      },
      default: {
        boxShadow: [
          { offsetX: 0, offsetY: 4, blurRadius: 12, color: `${COLORS.text}1A` },
        ],
      },
    }),
  },
  compactCard: {
    borderRadius: 16,
  },
  cardFrame: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  compactFrame: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  compactPressArea: {
    flex: 1,
    minWidth: 0,
  },
  imageFrame: {
    width: "100%",
    aspectRatio: 2,
    backgroundColor: COLORS.primarySoft,
  },
  content: {
    padding: SPACING.card,
  },
  compactContent: {
    paddingVertical: SPACING.md,
    paddingLeft: SPACING.lg,
    gap: 2,
  },
  favoriteButton: {
    position: "absolute",
    zIndex: 1,
    top: SPACING.md,
    right: SPACING.md,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  compactFavoriteButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  favoriteButtonActive: {
    backgroundColor: COLORS.primarySoft,
  },
  favoriteButtonDisabled: { opacity: 0.55 },
  favoriteButtonPressed: {
    transform: [{ scale: 0.96 }],
  },
  heading: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: SPACING.md,
    rowGap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  name: {
    flexShrink: 1,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.text,
  },
  compactName: {
    fontSize: TYPOGRAPHY.size.subtitle,
    lineHeight: TYPOGRAPHY.lineHeight.subtitle,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.text,
  },
  categoryBadge: {
    flexShrink: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 999,
  },
  category: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.size.caption,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  description: {
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: SPACING.md,
    rowGap: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  priceGroup: {
    flexShrink: 1,
  },
  priceLabel: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.caption,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
  price: {
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.heavy,
    color: COLORS.primary,
  },
  compactPrice: {
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.primary,
  },
  duration: {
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
});
