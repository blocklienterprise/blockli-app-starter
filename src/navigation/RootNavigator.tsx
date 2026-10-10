import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ExampleScreen } from "../custom-development/ExampleScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { PostDetailScreen } from "../screens/PostDetailScreen";
import { colors } from "../theme";
import type { HomeStackParamList, RootTabParamList } from "./types";

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="Posts" component={HomeScreen} options={{ title: "Home" }} />
      <HomeStack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: "" }} />
    </HomeStack.Navigator>
  );
}

// The app's tabs. Add your own screens here.
export function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIconStyle: { display: "none" },
        tabBarLabelStyle: { fontSize: 14, fontWeight: "600" },
      }}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} options={{ headerShown: false }} />
      <Tab.Screen name="Custom" component={ExampleScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}
