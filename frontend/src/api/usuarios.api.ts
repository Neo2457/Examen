export interface UsuarioListado {
  id: number;
  nombre: string;
  email: string;
  creadoEn: string;
}

export interface UsuarioFormData {
  nombre: string;
  email: string;
  password?: string;
}

export class UsuarioApiError extends Error {
  public readonly errores?: { campo: string; mensaje: string }[];
  constructor(mensaje: string, errores?: { campo: string; mensaje: string }[]) {
    super(mensaje);
    this.name = 'UsuarioApiError';
    this.errores = errores;
  }
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('jwt_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function pedir<T>(url: string, opciones?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, opciones);
  } catch {
    throw new UsuarioApiError('No se pudo conectar con el servidor.');
  }
  if (res.status === 204) return undefined as T;
  const cuerpo = await res.json().catch(() => null);
  if (!res.ok) throw new UsuarioApiError(cuerpo?.mensaje ?? 'Error de servidor', cuerpo?.errores);
  return cuerpo?.datos as T;
}

export const usuariosApi = {
  listar(): Promise<UsuarioListado[]> {
    return pedir('/api/usuarios', { headers: getAuthHeaders() });
  },

  crear(data: UsuarioFormData): Promise<UsuarioListado> {
    return pedir('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
  },

  actualizar(id: number, data: UsuarioFormData): Promise<UsuarioListado> {
    return pedir(`/api/usuarios/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
  },

  eliminar(id: number): Promise<void> {
    return pedir(`/api/usuarios/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
};
