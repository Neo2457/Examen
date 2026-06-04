import { useState } from 'react';
import { useClientes } from './hooks/useClientes';
import { ClienteTabla } from './components/ClienteTabla';
import { ClienteForm } from './components/ClienteForm';
import { ConfirmarEliminar } from './components/ConfirmarEliminar';
import { Modal } from './components/Modal';
import type { Cliente, ClienteFormData } from './types/cliente';

export default function App() {
  const { clientes, cargando, error, recargar, crear, actualizar, eliminar } =
    useClientes();

  // Estado de UI para los modales.
  const [formAbierto, setFormAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [clienteAEliminar, setClienteAEliminar] = useState<Cliente | null>(null);

  const abrirCrear = () => {
    setClienteEditando(null);
    setFormAbierto(true);
  };

  const abrirEditar = (cliente: Cliente) => {
    setClienteEditando(cliente);
    setFormAbierto(true);
  };

  const cerrarForm = () => {
    setFormAbierto(false);
    setClienteEditando(null);
  };

  const guardar = async (data: ClienteFormData) => {
    if (clienteEditando) {
      await actualizar(clienteEditando.id, data);
    } else {
      await crear(data);
    }
    cerrarForm();
  };

  const confirmarEliminar = async () => {
    if (!clienteAEliminar) return;
    await eliminar(clienteAEliminar.id);
    setClienteAEliminar(null);
  };

  return (
    <div className="app">
      <header className="encabezado">
        <div>
          <h1>Gestor de Clientes</h1>
          <p className="subtitulo">
            {clientes.length}{' '}
            {clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}
          </p>
        </div>
        <button className="btn btn-primario" onClick={abrirCrear}>
          + Nuevo cliente
        </button>
      </header>

      <main className="contenido">
        {cargando && <p className="estado">Cargando clientes...</p>}

        {!cargando && error && (
          <div className="alerta alerta-error">
            <span>{error}</span>
            <button className="btn btn-pequeno btn-secundario" onClick={recargar}>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && (
          <ClienteTabla
            clientes={clientes}
            onEditar={abrirEditar}
            onEliminar={setClienteAEliminar}
          />
        )}
      </main>

      <Modal
        titulo={clienteEditando ? 'Editar cliente' : 'Nuevo cliente'}
        abierto={formAbierto}
        onCerrar={cerrarForm}
      >
        <ClienteForm
          clienteInicial={clienteEditando}
          onGuardar={guardar}
          onCancelar={cerrarForm}
        />
      </Modal>

      <ConfirmarEliminar
        cliente={clienteAEliminar}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setClienteAEliminar(null)}
      />
    </div>
  );
}
