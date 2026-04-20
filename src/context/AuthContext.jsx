import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAccessToken, getUser, setTokens, setUser, clearTokens } from '../utils/tokenHelpers';
import { loginApi, registerApi } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    const savedUser = getUser();
    if (token && savedUser) {
      setAccessToken(token);
      setUserState(savedUser);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await loginApi(email, password);
    const user = { id: data.userId, email: data.email, role: data.role, name: data.email };
    setTokens(data.accessToken, data.refreshToken);
    setUser(user);
    setAccessToken(data.accessToken);
    setUserState(user);
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const { data } = await registerApi(name, email, password);
    const user = { id: data.userId, email: data.email, role: data.role, name };
    setTokens(data.accessToken, data.refreshToken);
    setUser(user);
    setAccessToken(data.accessToken);
    setUserState(user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setAccessToken(null);
    setUserState(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
