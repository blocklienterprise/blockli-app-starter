import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ExampleScreen } from "../custom-development/ExampleScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { PostDetailScreen } from "../screens/PostDetailScreen";
import { FixedTabs } from "./FixedTabs";
import { MenuItemScreen } from "./moduleScreens";
import { SiteMenuTabs } from "./SiteMenuTabs";
import type { RootStackParamList } from "./types";

type TabBarMode = "fixed" | "site-menu";

// Where the tab bar comes from.
//   "fixed"      The tabs declared in FixedTabs.tsx. Simple, and the same for
//                every member.
//   "site-menu"  The tab bar and More menu the site owner set up in WordPress,
//                which can differ per member. Already built in SiteMenuTabs.tsx;
//                changing this value is all it takes to switch.
const TAB_BAR = "fixed" as TabBarMode;

const Stack = createNativeStackNavigator<RootStackParamList>();

// The tabs, plus the screens that open on top of them.
export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Tabs"
        component={TAB_BAR === "site-menu" ? SiteMenuTabs : FixedTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="MenuItem" options={({ route }) => ({ title: route.params.title })}>
        {({ route }) => <MenuItemScreen item={route.params.item} />}
      </Stack.Screen>
      <Stack.Screen name="Posts" component={HomeScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: "" }} />
      <Stack.Screen name="Example" component={ExampleScreen} />
      <Stack.Screen name="Account" component={AccountScreen} />
    </Stack.Navigator>
  );
}
