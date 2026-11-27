import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Service } from "../types";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ItemCardProps {
  service: Service;
}

export default function ItemCard({ service }: ItemCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={() => {
        console.log(`Servicio seleccionado: ${service.name}`);
      }}
    >
      <View style={styles.cardFrame}>
        <View style={styles.imageFrame}>
          <Image
            source={service.image}
            style={styles.image}
            resizeMode="cover"
            accessible={false}
          />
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
  cardFrame: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  imageFrame: {
    aspectRatio: 2,
    backgroundColor: COLORS.primarySoft,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    padding: SPACING.card,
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
