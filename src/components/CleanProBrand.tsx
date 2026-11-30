import { Image, StyleSheet, Text, View } from "react-native";

import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

const logo = require("../../assets/branding/logo.png");

export default function CleanProBrand() {
  return (
    <View style={styles.brand}>
      <Image source={logo} style={styles.logo} accessible={false} />
      <Text style={styles.name}>CleanPro</Text>
      <Text style={styles.tagline}>Tu espacio, impecable.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: "center", gap: SPACING.xs },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  name: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
});
