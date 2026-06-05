import type { UsuarioListado } from '../api/usuarios.api';

interface UsuariosTablaProps {
  usuarios: UsuarioListado[];
  usuarioActualId: number;
  onEditar: (usuario: UsuarioListado) => void;
  onEliminar: (usuario: UsuarioListado) => void;
}

export function UsuariosTabla({ usuarios, usuarioActualId, onEditar, onEliminar }: UsuariosTablaProps) {
  if (usuarios.length === 0) {
    return (
      <div className="vacio">
        <p>No hay usuarios registrados todavía.</p>
        <p className="vacio-sub">Usa el botón "Nuevo usuario" para agregar el primero.</p>
      </div>
    );
  }

  const formatearFecha = (iso: string) =>
    new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Registrado</th>
            <th className="col-acciones">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id}>
              <td data-label="ID">{u.id}</td>
              <td data-label="Nombre">
                {u.nombre}
                {u.id === usuarioActualId && <span className="badge-yo"> (tú)</span>}
              </td>
              <td data-label="Email">{u.email}</td>
              <td data-label="Registrado">{formatearFecha(u.creadoEn)}</td>
              <td data-label="Acciones" className="col-acciones">
                <button
                  className="btn btn-pequeno btn-secundario"
                  onClick={() => onEditar(u)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-pequeno btn-peligro"
                  onClick={() => onEliminar(u)}
                  disabled={u.id === usuarioActualId}
                  title={u.id === usuarioActualId ? 'No puedes eliminar tu propia cuenta' : undefined}
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
