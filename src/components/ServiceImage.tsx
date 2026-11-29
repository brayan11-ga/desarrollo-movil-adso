import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ServiceImageProps {
  uri: string;
  name: string;
  height?: number;
}

export default function ServiceImage({ uri, name, height }: ServiceImageProps) {
  const sizeStyle = height !== undefined ? { height } : styles.fill;

  if (!uri.trim()) {
    return (
      <View style={[styles.frame, styles.placeholder, sizeStyle]}>
        <Ionicons name="image-outline" size={26} color={COLORS.primary} aria-hidden />
        <Text style={styles.caption}>Sin imagen</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.frame, sizeStyle]}
      resizeMode="cover"
      accessibilityLabel={name}
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    alignSelf: "stretch",
  },
  fill: {
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primarySoft,
  },
  caption: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
});
