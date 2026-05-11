import React, { createContext, useContext, useState, useEffect } from "react";
import { fetcher, setAuthToken } from "../api/fetcher";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyToken = (token) => {
    setAuthToken(token);
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
      } catch (err) {
        console.error("Failed to decode token", err);
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  const refreshToken = async () => {
    try {
      const response = await fetcher("/auth/refresh", { method: "POST" });
      const token = response.data?.token || response.token;
      applyToken(token);
      return token;
    } catch {
      applyToken(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (credentials) => {
    const response = await fetcher("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    const token = response.data?.token || response.token;
    applyToken(token);

    return response;
  };

  const logout = async () => {
    try {
      await fetcher("/auth/logout", { method: "POST" });
    } catch (err) {
      console.warn("Logout request failed, clearing local state.", err);
    }
    applyToken(null);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshToken, loading, isAuthenticated, isAdmin }}>
      {!loading ? children : null}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
