import { useCallback, useEffect, useState } from 'react';
import { clientesApi } from '../api/clientes.api';
import type { Cliente, ClienteFormData } from '../types/cliente';

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await clientesApi.listar();
      setClientes(datos);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar clientes');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const crear = useCallback(async (data: ClienteFormData) => {
    const nuevo = await clientesApi.crear(data);
    setClientes((prev) => [nuevo, ...prev]);
  }, []);

  const actualizar = useCallback(async (id: number, data: ClienteFormData) => {
    const actualizado = await clientesApi.actualizar(id, data);
    setClientes((prev) => prev.map((c) => (c.id === id ? actualizado : c)));
  }, []);

  const eliminar = useCallback(async (id: number) => {
    await clientesApi.eliminar(id);
    setClientes((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { clientes, cargando, error, recargar: cargar, crear, actualizar, eliminar };
}
