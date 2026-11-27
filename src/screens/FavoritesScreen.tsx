import { Ionicons } from "@expo/vector-icons";

import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ItemCard from "../components/ItemCard";
import type { Service } from "../types";
import { useFavoritesStore } from "../stores/favoritesStore";
import { services } from "../data/mockData";
import type { RootTabParamList } from "../navigation/types";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

export default function FavoritesScreen() {
  const navigation =
    useNavigation<BottomTabNavigationProp<RootTabParamList>>();

  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  // Resolvemos los IDs contra el catálogo sin duplicar objetos en el store.
  const favoriteServices = services.filter((service) =>
    favoriteIds.includes(service.id),
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.column, styles.intro]}>
          <Text accessibilityRole="header" aria-level={2} style={styles.title}>
            Mis servicios favoritos
          </Text>
          <Text style={styles.subtitle}>
            Aquí encontrarás los servicios que guardaste.
          </Text>
        </View>
      </View>

      {favoriteServices.length === 0 ? (
        <View style={[styles.column, styles.emptyContainer]}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="heart-outline"
                size={28}
                color={COLORS.primary}
                aria-hidden
              />
            </View>
            <Text
              accessibilityRole="header"
              aria-level={3}
              style={styles.emptyTitle}
            >
              Aún no tienes favoritos
            </Text>
            <Text style={styles.emptyText}>
              Explora los servicios y pulsa el corazón de una tarjeta o
              “Agregar a favoritos” en el detalle de los que te interesen.
            </Text>
          </View>
        </View>
      ) : (
        <FlatList<Service>
          data={favoriteServices}
          extraData={favoriteIds}
          keyExtractor={(item: Service) => item.id}
          renderItem={({ item }: { item: Service }) => (
            <View style={styles.column}>
              <ItemCard
                service={item}
                isFavorite={true}
                onToggleFavorite={() => removeFavorite(item.id)}
                onPress={() =>
                  navigation.navigate("Home", {
                    screen: "HomeDetail",
                    params: {
                      id: item.id,
                      name: item.name,
                    },
                  })
                }
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  intro: {
    paddingVertical: SPACING.section,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  list: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.heroBottom,
  },
  separator: {
    height: SPACING.lg,
  },
  emptyContainer: {
    paddingTop: SPACING.xl,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.section,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.heading,
    lineHeight: TYPOGRAPHY.lineHeight.heading,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
    marginBottom: SPACING.sm,
  },
  emptyText: {
    alignSelf: "stretch",
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
});
