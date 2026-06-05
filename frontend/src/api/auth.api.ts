const BASE_URL = '/api/auth';

export interface AuthResponse {
  token: string;
  usuario: { id: number; nombre: string; email: string };
}

export class ApiError extends Error {
  public readonly errores?: { campo: string; mensaje: string }[];
  constructor(mensaje: string, errores?: { campo: string; mensaje: string }[]) {
    super(mensaje);
    this.name = 'ApiError';
    this.errores = errores;
  }
}

async function pedir<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor.');
  }

  const cuerpo = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      cuerpo?.mensaje ?? 'Error de servidor',
      cuerpo?.errores,
    );
  }
  return cuerpo?.datos as T;
}

export const authApi = {
  login(email: string, password: string): Promise<AuthResponse> {
    return pedir<AuthResponse>(`${BASE_URL}/login`, { email, password });
  },

  register(nombre: string, email: string, password: string): Promise<AuthResponse> {
    return pedir<AuthResponse>(`${BASE_URL}/register`, { nombre, email, password });
  },
};
