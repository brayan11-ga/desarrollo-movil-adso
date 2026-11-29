import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ServiceImageProps {
  uri: string;
  name: string;
}

export default function ServiceImage({ uri, name }: ServiceImageProps) {
  if (!uri.trim()) {
    return (
      <View style={[styles.frame, styles.placeholder]}>
        <Ionicons name="image-outline" size={26} color={COLORS.primary} aria-hidden />
        <Text style={styles.caption}>Sin imagen</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={styles.frame}
      resizeMode="cover"
      accessibilityLabel={name}
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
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
