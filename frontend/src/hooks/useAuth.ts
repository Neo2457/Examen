import { useState, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const TOKEN_KEY = 'jwt_token';
const USUARIO_KEY = 'jwt_usuario';

export interface UsuarioSesion {
  id: number;
  nombre: string;
  email: string;
}

function getTokenGuardado(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function getUsuarioGuardado(): UsuarioSesion | null {
  const raw = localStorage.getItem(USUARIO_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UsuarioSesion;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(getTokenGuardado);
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(getUsuarioGuardado);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const guardarSesion = (nuevoToken: string, nuevoUsuario: UsuarioSesion) => {
    localStorage.setItem(TOKEN_KEY, nuevoToken);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  };

  const login = useCallback(async (email: string, password: string) => {
    setCargando(true);
    setError(null);
    try {
      const { token: t, usuario: u } = await authApi.login(email, password);
      guardarSesion(t, u);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al iniciar sesión');
    } finally {
      setCargando(false);
    }
  }, []);

  const register = useCallback(async (nombre: string, email: string, password: string) => {
    setCargando(true);
    setError(null);
    try {
      const { token: t, usuario: u } = await authApi.register(nombre, email, password);
      guardarSesion(t, u);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al registrarse');
    } finally {
      setCargando(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    setToken(null);
    setUsuario(null);
    setError(null);
  }, []);

  return {
    token,
    usuario,
    autenticado: token !== null,
    cargando,
    error,
    login,
    register,
    logout,
  };
}
