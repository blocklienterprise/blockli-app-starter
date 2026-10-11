import React from "react";
import type { NavigationItem } from "@blocklienterprise/core";

import { ScreenState } from "../components/ScreenState";
import { AccountScreen } from "../screens/AccountScreen";
import { useMenuLabel } from "./menuLabel";

type MenuItemScreenProps = { item: NavigationItem };

// Used by the WordPress-driven tab bar (SiteMenuTabs.tsx).
// Which screen opens for each kind of menu item. Every item in the site's menu
// has a `module`: activity, groups, members, profile, forums, notifications,
// courses, shop, page or webview. When you build the screen for one, add it
// here and it appears wherever the site owner placed that item.
const MODULE_SCREENS: Record<string, React.ComponentType<MenuItemScreenProps>> = {
  profile: AccountScreen,
};

// Shown for a menu item this app has no screen for yet.
function NotBuiltScreen({ item }: MenuItemScreenProps) {
  const label = useMenuLabel();
  const module = item.module ?? item.route;

  return (
    <ScreenState
      title={`"${label(item.label, module)}" is not built yet`}
      message={`The site's menu has an item with module "${module}", and this app has no screen for it. Add one to MODULE_SCREENS in src/navigation/moduleScreens.tsx.`}
    />
  );
}

export function MenuItemScreen({ item }: MenuItemScreenProps) {
  const Screen = MODULE_SCREENS[item.module ?? item.route] ?? NotBuiltScreen;
  return <Screen item={item} />;
}
