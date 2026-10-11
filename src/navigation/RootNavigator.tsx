import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { buildAppNavigation, MORE_ROUTE } from "@blocklienterprise/core";
import { useBlockli, useNavigationConfig } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { ExampleScreen } from "../custom-development/ExampleScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { MoreScreen } from "../screens/MoreScreen";
import { PostDetailScreen } from "../screens/PostDetailScreen";
import { colors } from "../theme";
import { useMenuLabel } from "./menuLabel";
import { MenuItemScreen } from "./moduleScreens";
import type { RootStackParamList } from "./types";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

// The tab bar. The tabs are not declared here: they are the menu the site owner
// set up in WordPress for the signed-in member, so two members can see different
// tabs. To change which screen an item opens, edit moduleScreens.tsx.
function Tabs() {
  const { config, authToken, apiFetch } = useBlockli();
  const { navigation, loading, error, refresh } = useNavigationConfig({
    config,
    authToken,
    apiFetch,
  });
  const menu = React.useMemo(() => buildAppNavigation(navigation), [navigation]);
  const label = useMenuLabel();

  if (!navigation && loading) {
    return <ScreenState busy title="Loading" />;
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIconStyle: { display: "none" },
        tabBarLabelStyle: { fontSize: 14, fontWeight: "600" },
      }}
    >
      {/* item.id is unique; item.route is shared by every website-page item. */}
      {menu.tabbar.map((item) => (
        <Tab.Screen
          key={item.id ?? item.route}
          name={item.id ?? item.route}
          options={{ title: label(item.label, item.route) }}
        >
          {() => <MenuItemScreen item={item} />}
        </Tab.Screen>
      ))}
      {/* Always shown in this starter, because its example screens and the
          account screen live here. */}
      <Tab.Screen name={MORE_ROUTE} options={{ title: label(menu.overflow?.label, "More") }}>
        {() => (
          <MoreScreen
            items={menu.more}
            error={navigation ? undefined : error}
            onRetry={refresh}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// The tabs, plus the screens that open on top of them.
export function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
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
