import * as Notifications from "expo-notifications";

// Push notifications: the SDK keeps this phone registered while a member is
// signed in (usePushRegistration in App.tsx) and removes it on sign-out
// (useForgetPhone in AccountScreen). How a push looks when it arrives while the
// app is open stays here, with the app.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
