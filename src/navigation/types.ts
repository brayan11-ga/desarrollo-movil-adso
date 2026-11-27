
import type { NavigatorScreenParams } from '@react-navigation/native';

export type Service = {
  id: string;
  name: string;
};

export type HomeStackParamList = {
  HomeList: undefined;
  CreateService: undefined;
  EditService: { id: string };
  HomeDetail: {
    id: string;
  };
};

export type RootTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  Favorites: undefined;
  Settings: undefined;
};
