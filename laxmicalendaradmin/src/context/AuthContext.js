import React, { createContext, useCallback, useEffect, useReducer } from 'react';
import authApi from '../api/authApi';
import { setSessionExpiredHandler } from '../api/axiosClient';
import { authReducer, initialAuthState } from './authReducer';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  // Source of truth for "is the JWT (cookie) valid" - the token itself is httpOnly
  // and never read client-side, so auth state is derived purely from this call.
  const refreshAuth = useCallback(async () => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await authApi.getProfile();
      dispatch({ type: 'AUTH_SUCCESS', payload: data.data.admin });
    } catch {
      dispatch({ type: 'AUTH_FAILURE' });
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => dispatch({ type: 'SESSION_EXPIRED' }));
    refreshAuth();
  }, [refreshAuth]);

  const login = useCallback(async ({ usernameOrEmail, password }) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await authApi.login({ usernameOrEmail, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: data.data.admin });
    } catch (err) {
      dispatch({ type: 'AUTH_FAILURE' });
      throw err;
    }
  }, []);

  const register = useCallback(async (payload) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await authApi.register(payload);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.data.admin });
    } catch (err) {
      dispatch({ type: 'AUTH_FAILURE' });
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const value = { ...state, login, register, logout, refreshAuth };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
