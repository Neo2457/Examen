import { useCallback, useEffect, useState } from 'react';
import { usuariosApi, type UsuarioListado, type UsuarioFormData } from '../api/usuarios.api';

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioListado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setUsuarios(await usuariosApi.listar());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar usuarios');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const crear = useCallback(async (data: UsuarioFormData) => {
    const nuevo = await usuariosApi.crear(data);
    setUsuarios((prev) => [nuevo, ...prev]);
  }, []);

  const actualizar = useCallback(async (id: number, data: UsuarioFormData) => {
    const actualizado = await usuariosApi.actualizar(id, data);
    setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)));
  }, []);

  const eliminar = useCallback(async (id: number) => {
    await usuariosApi.eliminar(id);
    setUsuarios((prev) => prev.filter((u) => u.id !== id));
  }, []);

  return { usuarios, cargando, error, recargar: cargar, crear, actualizar, eliminar };
}
