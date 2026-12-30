import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "firebase/auth";
import {
  initAuth,
  loginWithGoogle,
  logoutUser,
  clearAccessToken,
  getAccessToken,
} from "../lib/firebase";

export type DriveSyncStatus = "idle" | "connected" | "syncing" | "needs_reauth";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  syncStatus: DriveSyncStatus;
  setSyncStatus: (status: DriveSyncStatus) => void;
  signIn: () => Promise<string>;
  signOut: () => Promise<void>;
  invalidateToken: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  accessToken: null,
  loading: true,
  syncStatus: "idle",
  setSyncStatus: () => {},
  signIn: async () => "",
  signOut: async () => {},
  invalidateToken: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getAccessToken());
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<DriveSyncStatus>("idle");

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setLoading(false);
        setSyncStatus(token ? "connected" : "needs_reauth");
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setLoading(false);
        setSyncStatus("idle");
      }
    );

    return () => unsubscribe();
  }, []);

  const signIn = async (): Promise<string> => {
    try {
      setSyncStatus("syncing");
      const { user: signedUser, accessToken: freshToken } = await loginWithGoogle();
      setUser(signedUser);
      setAccessToken(freshToken);
      setSyncStatus("connected");
      return freshToken;
    } catch (err) {
      setSyncStatus(user ? "needs_reauth" : "idle");
      throw err;
    }
  };

  const handleSignOut = async () => {
    await logoutUser();
    setUser(null);
    setAccessToken(null);
    setSyncStatus("idle");
  };

  const invalidateToken = () => {
    clearAccessToken();
    setAccessToken(null);
    setSyncStatus(user ? "needs_reauth" : "idle");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        syncStatus,
        setSyncStatus,
        signIn,
        signOut: handleSignOut,
        invalidateToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
