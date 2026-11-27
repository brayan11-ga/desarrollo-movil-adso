import { StatusBar } from "expo-status-bar";
import {
  Image,
  Platform,
  ScrollView,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ItemCard from "../components/ItemCard";
import { services } from "../data/mockData";

const logo = require("../../assets/branding/logo.png");
const androidNavigationBarSpace = 48;

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView style={styles.scroll} contentInsetAdjustmentBehavior="always">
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

        <View style={[styles.column, styles.catalog]}>
          <View style={styles.catalogHeader}>
            <Text
              accessibilityRole="header"
              aria-level={2}
              style={styles.catalogTitle}
            >
              Nuestros servicios
            </Text>
            <Text style={styles.serviceCount}>{services.length} servicios</Text>
          </View>

          <View style={styles.list}>
            {services.map((service) => (
              <ItemCard key={service.id} service={service} />
            ))}
          </View>

          <Text style={styles.footer}>
            Calidad y confianza en cada espacio.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#E0F2FE",
    paddingTop: Platform.OS === "android" ? NativeStatusBar.currentHeight : 0,
  },
  scroll: {
    flex: 1,
    backgroundColor: "#F0F9FF",
  },
  column: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  header: {
    backgroundColor: "#E0F2FE",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerContent: {
    paddingTop: 24,
    paddingBottom: 32,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#0369A1",
  },
  brand: {
    flexShrink: 1,
    color: "#0369A1",
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "800",
  },
  title: {
    color: "#0C2942",
    fontSize: 38,
    lineHeight: 44,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subtitle: {
    maxWidth: 320,
    color: "#52677B",
    fontSize: 15,
    lineHeight: 23,
  },
  catalog: {
    paddingTop: 24,
    paddingBottom: 32 + (Platform.OS === "android" ? androidNavigationBarSpace : 0),
  },
  catalogHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: 12,
    rowGap: 8,
    marginBottom: 16,
  },
  catalogTitle: {
    flexShrink: 1,
    color: "#0C2942",
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "700",
  },
  serviceCount: {
    flexShrink: 1,
    color: "#0369A1",
    backgroundColor: "#E0F2FE",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  list: {
    gap: 16,
  },
  footer: {
    marginTop: 24,
    textAlign: "center",
    color: "#52677B",
    fontSize: 13,
    lineHeight: 18,
  },
});
