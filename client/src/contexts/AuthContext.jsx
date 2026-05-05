import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const initialState = {
  user: null,
  isLoading: true,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload, isLoading: false };
    case 'LOGOUT':
      return { ...state, user: null, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    default:
      return state;
  }
};

const parseCookies = () => {
  return document.cookie.split('; ').reduce((acc, currentCookie) => {
    const [name, value] = currentCookie.split('=');
    acc[name] = value;
    return acc;
  }, {});
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const cookies = parseCookies();
    if (cookies.user_info) {
      try {
        const decodedUser = JSON.parse(decodeURIComponent(cookies.user_info));
        dispatch({ type: 'LOGIN', payload: decodedUser });
      } catch (error) {
        console.error("Failed to parse user_info cookie", error);
        dispatch({ type: 'LOGOUT' });
      }
    } else {
      dispatch({ type: 'LOGOUT' });
    }

    const handleRefreshFailed = () => {
      dispatch({ type: 'LOGOUT' });
    };

    window.addEventListener('auth:refresh_failed', handleRefreshFailed);
    return () => window.removeEventListener('auth:refresh_failed', handleRefreshFailed);
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    dispatch({ type: 'LOGIN', payload: data.user });
    return data;
  };

  const signup = async (userData) => {
    const { data } = await api.post('/auth/signup', userData);
    dispatch({ type: 'LOGIN', payload: data.user });
    return data;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    dispatch({ type: 'LOGOUT' });
  };

  const updateFollowedTeams = (newFollowedTeams) => {
    dispatch({ type: 'UPDATE_USER', payload: { followedTeams: newFollowedTeams } });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout, updateFollowedTeams }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
