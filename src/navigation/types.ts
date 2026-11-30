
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
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type RootStackParamList = {
  SessionLoading: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  App: NavigatorScreenParams<RootTabParamList> | undefined;
};
