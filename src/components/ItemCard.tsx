
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Service } from "../types";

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
          <Text style={styles.name}>{service.name}</Text>

          <Text style={styles.description}>{service.description}</Text>

          <View style={styles.footer}>
            <Text style={styles.price}>
              ${service.price.toLocaleString("es-CO")}
            </Text>
            <Text style={styles.duration}>{service.duration}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    ...Platform.select({
      android: {
        elevation: 3,
        shadowColor: "#0C2942",
      },
      default: {
        boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 12, color: "#0C29421A" }],
      },
    }),
  },
  cardFrame: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D7E6F0",
    overflow: "hidden",
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  imageFrame: {
    aspectRatio: 2,
    backgroundColor: "#E0F2FE",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  content: {
    padding: 16,
  },
  name: {
    color: "#0C2942",
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    marginBottom: 4,
  },
  description: {
    color: "#52677B",
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: 12,
    rowGap: 8,
    borderTopWidth: 1,
    borderTopColor: "#D7E6F0",
    paddingTop: 12,
  },
  price: {
    flexShrink: 1,
    color: "#0369A1",
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "800",
  },
  duration: {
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
});
