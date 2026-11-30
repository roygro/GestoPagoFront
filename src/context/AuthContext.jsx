import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gestopago_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('gestopago_token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (usuario, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { usuario, password });
      const data = response.data?.datos || response.data;
      
      // El backend devuelve el token en la propiedad 'jwtToken'
      const authToken = data.jwtToken || data.token || data.jwt || (typeof data === 'string' ? data : null);
      
      let clienteId = data.clienteId || null;
      let subUsuario = data.usuario || usuario;

      // Extraer datos del payload del JWT si está presente
      if (authToken && typeof authToken === 'string' && authToken.includes('.')) {
        try {
          const payloadBase64 = authToken.split('.')[1];
          const decoded = JSON.parse(atob(payloadBase64));
          if (decoded.clienteId) clienteId = decoded.clienteId;
          if (decoded.sub) subUsuario = decoded.sub;
        } catch (e) {
          console.warn('Error al decodificar JWT payload:', e);
        }
      }

      const userData = {
        usuario: subUsuario,
        clienteId: clienteId,
        nombre: subUsuario,
        sesionActiva: data.sesionActiva,
        ...data
      };

      if (authToken) {
        localStorage.setItem('gestopago_token', authToken);
        setToken(authToken);
      }
      localStorage.setItem('gestopago_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.mensaje || err.response?.data?.message || 'Error al iniciar sesión';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout').catch(() => {});
      }
    } finally {
      localStorage.removeItem('gestopago_token');
      localStorage.removeItem('gestopago_user');
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
