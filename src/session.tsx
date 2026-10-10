import React from "react";
import type { useBlockliSession } from "@blocklienterprise/runtime";

// The session owns sign-in, sign-out and config loading. It is created once in
// App.tsx and shared here so any screen can call useSession().logout().
export type Session = ReturnType<typeof useBlockliSession>;

const SessionContext = React.createContext<Session | null>(null);

export const SessionProvider = SessionContext.Provider;

export function useSession(): Session {
  const session = React.useContext(SessionContext);
  if (!session) {
    throw new Error("useSession must be used inside <SessionProvider>.");
  }
  return session;
}
