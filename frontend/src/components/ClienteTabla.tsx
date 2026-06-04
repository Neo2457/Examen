import type { Cliente } from '../types/cliente';

interface ClienteTablaProps {
  clientes: Cliente[];
  onEditar: (cliente: Cliente) => void;
  onEliminar: (cliente: Cliente) => void;
}

/** Tabla con el listado de clientes y acciones por fila. */
export function ClienteTabla({ clientes, onEditar, onEliminar }: ClienteTablaProps) {
  if (clientes.length === 0) {
    return (
      <div className="vacio">
        <p>No hay clientes registrados todavía.</p>
        <p className="vacio-sub">Usa el botón "Nuevo cliente" para agregar el primero.</p>
      </div>
    );
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre completo</th>
            <th>Email</th>
            <th>Empresa</th>
            <th>Teléfono</th>
            <th className="col-acciones">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td data-label="ID">{cliente.id}</td>
              <td data-label="Nombre">{cliente.nombreCompleto}</td>
              <td data-label="Email">{cliente.email}</td>
              <td data-label="Empresa">{cliente.empresa}</td>
              <td data-label="Teléfono">{cliente.telefono || '—'}</td>
              <td data-label="Acciones" className="col-acciones">
                <button
                  className="btn btn-pequeno btn-secundario"
                  onClick={() => onEditar(cliente)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-pequeno btn-peligro"
                  onClick={() => onEliminar(cliente)}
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
