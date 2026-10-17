import React from "react";
import type { NavigationItem } from "@blocklienterprise/core";
import { useTranslation } from "@blocklienterprise/runtime";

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

// Shown for a menu item this app has no screen for, and in place of a screen that
// failed to draw. The item stays visible so a member can see why it is empty.
// Development builds name what to build; released apps show a translated message.
function UnavailableScreen({ item, error }: MenuItemScreenProps & { error?: string }) {
  const label = useMenuLabel();
  const { t } = useTranslation();
  const module = item.module ?? item.route;
  const title = label(item.label, module);

  if (__DEV__) {
    return (
      <ScreenState
        title={error ? `"${title}" failed to load` : `"${title}" is not built yet`}
        message={
          error
            ? `The screen for module "${module}" threw an error: ${error}`
            : `The site's menu has an item with module "${module}", and this app has no screen for it. Add one to MODULE_SCREENS in src/navigation/moduleScreens.tsx.`
        }
      />
    );
  }

  return (
    <ScreenState
      title={t("screen.unavailable.title", {
        label: title,
        defaultValue: `${title} isn't available yet`,
      })}
      message={t("screen.unavailable.message", {
        defaultValue: "This section is set up on the site, but this version of the app can't show it yet.",
      })}
    />
  );
}

// Keeps one menu item's screen from taking the whole app down if it throws while
// drawing; the member sees the unavailable message for that item instead.
class MenuItemErrorBoundary extends React.Component<
  { item: NavigationItem; children: React.ReactNode },
  { error: string }
> {
  state = { error: "" };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.error) {
      return <UnavailableScreen item={this.props.item} error={this.state.error} />;
    }
    return this.props.children;
  }
}

export function MenuItemScreen({ item }: MenuItemScreenProps) {
  const Screen = MODULE_SCREENS[item.module ?? item.route];
  if (!Screen) return <UnavailableScreen item={item} />;
  return (
    <MenuItemErrorBoundary item={item}>
      <Screen item={item} />
    </MenuItemErrorBoundary>
  );
}
