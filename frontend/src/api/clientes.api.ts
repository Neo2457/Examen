import type { Cliente, ClienteFormData } from '../types/cliente';

const BASE_URL = '/api/clientes';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('jwt_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class ApiError extends Error {
  public readonly errores?: { campo: string; mensaje: string }[];

  constructor(mensaje: string, errores?: { campo: string; mensaje: string }[]) {
    super(mensaje);
    this.name = 'ApiError';
    this.errores = errores;
  }
}

async function manejarRespuesta<T>(res: Response): Promise<T> {
  // 204 No Content (p. ej. DELETE) no trae cuerpo.
  if (res.status === 204) {
    return undefined as T;
  }

  const cuerpo = await res.json().catch(() => null);

  if (!res.ok) {
    const mensaje = cuerpo?.mensaje ?? 'Ocurrió un error al comunicarse con el servidor';
    throw new ApiError(mensaje, cuerpo?.errores);
  }

  return cuerpo?.datos as T;
}

async function pedir<T>(url: string, opciones?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, opciones);
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.',
    );
  }
  return manejarRespuesta<T>(res);
}

export const clientesApi = {
  listar(): Promise<Cliente[]> {
    return pedir<Cliente[]>(BASE_URL, { headers: getAuthHeaders() });
  },

  crear(data: ClienteFormData): Promise<Cliente> {
    return pedir<Cliente>(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
  },

  actualizar(id: number, data: ClienteFormData): Promise<Cliente> {
    return pedir<Cliente>(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data),
    });
  },

  eliminar(id: number): Promise<void> {
    return pedir<void>(`${BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  },
};
