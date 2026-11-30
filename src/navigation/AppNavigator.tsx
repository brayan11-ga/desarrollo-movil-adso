import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type {
  HomeStackParamList,
  RootTabParamList,
} from './types';

import HomeScreen from '../screens/HomeScreen';
import CreateScreen from '../screens/CreateScreen';
import DetailScreen from '../screens/DetailScreen';
import EditScreen from '../screens/EditScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useFavoritesStore } from '../stores/favoritesStore';
import { services as previousServices } from '../data/mockData';
import { useItems } from '../hooks/useItems';
import { resolveFavoriteServices } from '../utils/resolveFavoriteServices';
import { COLORS, TYPOGRAPHY } from '../theme';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: styles.scene,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerTintColor: COLORS.primary,
        headerShadowVisible: true,
      }}
    >
      <Stack.Screen
        name="HomeList"
        component={HomeScreen}
        options={{ title: 'Servicios', headerShown: false }}
      />

      <Stack.Screen
        name="HomeDetail"
        component={DetailScreen}
        options={{ title: 'Detalle del servicio' }}
      />
      <Stack.Screen
        name="CreateService"
        component={CreateScreen}
        options={{ title: 'Nuevo servicio' }}
      />
      <Stack.Screen
        name="EditService"
        component={EditScreen}
        options={{ title: 'Editar servicio' }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { bottom } = useSafeAreaInsets();
  // El badge se actualiza cuando cambia el total, sin suscribir todo el store.
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const favoritesReady = useFavoritesStore((state) => state.hydrationStatus === 'ready');
  const { data } = useItems({ enabled: false });
  const favoriteCount = resolveFavoriteServices(
    favoriteIds,
    data?.services,
    previousServices,
  ).length;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        sceneStyle: styles.scene,
        tabBarStyle: [styles.tabBar, { height: 56 + bottom }],
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIconSize: 23,
        tabBarIconStyle: styles.tabIcon,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          title: 'Inicio',
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                color={color}
                size={size}
                aria-hidden
              />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'Favoritos',
          tabBarBadge: favoritesReady && favoriteCount > 0 ? favoriteCount : undefined,
          tabBarBadgeStyle: styles.tabBadge,
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
              <Ionicons
                name={focused ? 'heart' : 'heart-outline'}
                color={color}
                size={size}
                aria-hidden
              />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Configuración',
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
              <Ionicons
                name={focused ? 'settings' : 'settings-outline'}
                color={color}
                size={size}
                aria-hidden
              />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused, color, size }) => (
            <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
              <Ionicons
                name={focused ? 'person-circle' : 'person-circle-outline'}
                color={color}
                size={size}
                aria-hidden
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  scene: {
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.brand,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabItem: {
    paddingHorizontal: 2,
  },
  tabLabel: {
    fontSize: TYPOGRAPHY.size.caption,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  tabBadge: {
    color: COLORS.onPrimary,
    backgroundColor: COLORS.primary,
    borderColor: COLORS.surface,
    borderWidth: 1,
    fontSize: TYPOGRAPHY.size.caption,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  tabIcon: {
    width: 52,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  tabIconActive: {
    backgroundColor: COLORS.primarySoft,
  },
});
