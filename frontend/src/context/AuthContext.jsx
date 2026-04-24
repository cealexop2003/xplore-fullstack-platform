/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 */

import React, { createContext, useState, useEffect, useContext } from 'react';
import { saveToken, saveUser, getToken, getUser, clearAuth } from '../utils/storage';
import { ROLES } from '../utils/constants';

// Create context
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Initialize auth state from storage
   */
  useEffect(() => {
    const initAuth = () => {
      const storedToken = getToken();
      const storedUser = getUser();

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
        setIsAuthenticated(true);
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  /**
   * Login user
   * @param {Object} userData - User data
   * @param {string} authToken - JWT token
   */
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);

    saveUser(userData);
    saveToken(authToken);
  };

  /**
   * Logout user
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);

    clearAuth();
  };

  /**
   * Update user data
   * @param {Object} updates - User data updates
   */
  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    saveUser(updatedUser);
  };

  /**
   * Update user role
   * @param {string} role - User role (gamemaster or solver)
   */
  const updateUserRole = async (role) => {
    const updatedUser = { ...user, role };
    setUser(updatedUser);
    saveUser(updatedUser);
    return Promise.resolve();
  };

  /**
   * Check if user is gamemaster
   * @returns {boolean}
   */
  const isGamemaster = () => {
    return user?.role === ROLES.GAMEMASTER;
  };

  /**
   * Check if user is solver
   * @returns {boolean}
   */
  const isSolver = () => {
    return user?.role === ROLES.SOLVER;
  };

  /**
   * Check if user has role selected
   * @returns {boolean}
   */
  const hasRole = () => {
    return user?.role && (user.role === ROLES.GAMEMASTER || user.role === ROLES.SOLVER);
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUser,
    updateUserRole,
    isGamemaster,
    isSolver,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: React.isValidElement.isRequired
};

/**
 * Custom hook to use auth context
 * @returns {Object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

export default AuthContext;
