import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { translations } from '../utils/translations';
import { COCA_PRICE, formatBRL } from '../utils/constants';

const AppContext = createContext();

const API_BASE = `http://${window.location.hostname}:3001`;

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('coca_session');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('coca_theme') || 'dark');
  const [language, setLanguage] = useState(() => localStorage.getItem('coca_language') || 'pt-BR');

  useEffect(() => {
    localStorage.setItem('coca_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('coca_language', language);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  // `t` só muda quando o idioma muda, evitando re-render em cascata dos consumidores.
  const t = useCallback((key, variables = {}) => {
    let text = translations[language]?.[key] || translations['pt-BR']?.[key] || key;
    // {price} está disponível em qualquer texto (valor atual da coca)
    const vars = { price: formatBRL(COCA_PRICE, language), ...variables };
    for (const vKey in vars) {
      text = text.replace(`{${vKey}}`, vars[vKey]);
    }
    return text;
  }, [language]);

  const handleLogin = useCallback((username, password) => {
    let loggedUser = null;
    if (username.toUpperCase() === 'ADMIN' && password === 'Cais@123') {
      loggedUser = { username: 'Administrador', role: 'ADMIN' };
    } else if (username.toUpperCase() === 'GERAL' && password === '123') {
      loggedUser = { username: 'Colaborador', role: 'GERAL' };
    }

    if (loggedUser) {
      setUser(loggedUser);
      localStorage.setItem('coca_session', JSON.stringify(loggedUser));
      return true;
    }
    return false;
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('coca_session');
  }, []);

  const value = useMemo(
    () => ({ user, theme, setTheme, language, setLanguage, t, handleLogin, handleLogout, API_BASE }),
    [user, theme, language, t, handleLogin, handleLogout]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => useContext(AppContext);
