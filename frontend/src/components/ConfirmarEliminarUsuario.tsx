import { useState } from 'react';
import { Modal } from './Modal';
import type { UsuarioListado } from '../api/usuarios.api';

interface ConfirmarEliminarUsuarioProps {
  usuario: UsuarioListado | null;
  onConfirmar: () => Promise<void>;
  onCancelar: () => void;
}

export function ConfirmarEliminarUsuario({
  usuario,
  onConfirmar,
  onCancelar,
}: ConfirmarEliminarUsuarioProps) {
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manejarConfirmar = async () => {
    setEliminando(true);
    setError(null);
    try {
      await onConfirmar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al eliminar');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <Modal titulo="Eliminar usuario" abierto={usuario !== null} onCerrar={onCancelar}>
      {error && <div className="alerta alerta-error">{error}</div>}
      <p>
        ¿Seguro que deseas eliminar a <strong>{usuario?.nombre}</strong>? Esta
        acción no se puede deshacer.
      </p>
      <div className="form-acciones">
        <button className="btn btn-secundario" onClick={onCancelar} disabled={eliminando}>
          Cancelar
        </button>
        <button className="btn btn-peligro" onClick={manejarConfirmar} disabled={eliminando}>
          {eliminando ? 'Eliminando...' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  );
}
