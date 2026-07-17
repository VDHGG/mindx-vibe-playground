"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { HighScores, PublicUser } from "@/lib/auth/types";
import { getSessionUser, logoutLocal } from "@/lib/auth/localStore";

type AuthContextValue = {
  user: PublicUser | null;
  loading: boolean;
  refresh: () => void;
  logout: () => void;
  setUser: (user: PublicUser | null) => void;
  setHighScores: (scores: HighScores) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setUser(getSessionUser());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    logoutLocal();
    setUser(null);
  }, []);

  const setHighScores = useCallback((scores: HighScores) => {
    setUser((prev) => (prev ? { ...prev, highScores: scores } : prev));
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, logout, setUser, setHighScores }),
    [user, loading, refresh, logout, setHighScores],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
