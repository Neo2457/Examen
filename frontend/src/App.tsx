import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useClientes } from './hooks/useClientes';
import { useUsuarios } from './hooks/useUsuarios';
import { ClienteTabla } from './components/ClienteTabla';
import { ClienteForm } from './components/ClienteForm';
import { ConfirmarEliminar } from './components/ConfirmarEliminar';
import { AuthScreen } from './components/AuthScreen';
import { UsuariosTabla } from './components/UsuariosTabla';
import { UsuarioForm } from './components/UsuarioForm';
import { ConfirmarEliminarUsuario } from './components/ConfirmarEliminarUsuario';
import { Modal } from './components/Modal';
import type { Cliente, ClienteFormData } from './types/cliente';
import type { UsuarioListado, UsuarioFormData } from './api/usuarios.api';

type Vista = 'clientes' | 'usuarios';

function MainApp({ usuarioId, nombreUsuario, onLogout }: { usuarioId: number; nombreUsuario: string; onLogout: () => void }) {
  const { clientes, cargando: cargandoClientes, error: errorClientes, recargar: recargarClientes, crear: crearCliente, actualizar: actualizarCliente, eliminar: eliminarCliente } = useClientes();
  const { usuarios, cargando: cargandoUsuarios, error: errorUsuarios, recargar: recargarUsuarios, crear: crearUsuario, actualizar: actualizarUsuario, eliminar: eliminarUsuario } = useUsuarios();

  const [vista, setVista] = useState<Vista>('clientes');

  const [clienteFormAbierto, setClienteFormAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [clienteAEliminar, setClienteAEliminar] = useState<Cliente | null>(null);

  const [usuarioFormAbierto, setUsuarioFormAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<UsuarioListado | null>(null);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState<UsuarioListado | null>(null);

  const abrirCrearCliente = () => { setClienteEditando(null); setClienteFormAbierto(true); };
  const abrirEditarCliente = (c: Cliente) => { setClienteEditando(c); setClienteFormAbierto(true); };
  const cerrarFormCliente = () => { setClienteFormAbierto(false); setClienteEditando(null); };
  const guardarCliente = async (data: ClienteFormData) => {
    if (clienteEditando) await actualizarCliente(clienteEditando.id, data);
    else await crearCliente(data);
    cerrarFormCliente();
  };
  const confirmarEliminarCliente = async () => {
    if (!clienteAEliminar) return;
    await eliminarCliente(clienteAEliminar.id);
    setClienteAEliminar(null);
  };

  const abrirCrearUsuario = () => { setUsuarioEditando(null); setUsuarioFormAbierto(true); };
  const abrirEditarUsuario = (u: UsuarioListado) => { setUsuarioEditando(u); setUsuarioFormAbierto(true); };
  const cerrarFormUsuario = () => { setUsuarioFormAbierto(false); setUsuarioEditando(null); };
  const guardarUsuario = async (data: UsuarioFormData) => {
    if (usuarioEditando) await actualizarUsuario(usuarioEditando.id, data);
    else await crearUsuario(data);
    cerrarFormUsuario();
  };
  const confirmarEliminarUsuario = async () => {
    if (!usuarioAEliminar) return;
    await eliminarUsuario(usuarioAEliminar.id);
    setUsuarioAEliminar(null);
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
        <div className="encabezado-acciones">
          <span className="usuario-sesion">
            <i className="fa-solid fa-user" /> {nombreUsuario}
          </span>
          <button className="btn btn-secundario" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`nav-tab ${vista === 'clientes' ? 'nav-tab--activo' : ''}`}
          onClick={() => setVista('clientes')}
        >
          Clientes
        </button>
        <button
          className={`nav-tab ${vista === 'usuarios' ? 'nav-tab--activo' : ''}`}
          onClick={() => setVista('usuarios')}
        >
          Usuarios
        </button>
      </nav>

      <main className="contenido">
        {vista === 'clientes' && (
          <>
            <div className="modulo-header">
              <button className="btn btn-primario" onClick={abrirCrearCliente}>
                + Nuevo cliente
              </button>
            </div>
            {cargandoClientes && <p className="estado">Cargando clientes...</p>}
            {!cargandoClientes && errorClientes && (
              <div className="alerta alerta-error">
                <span>{errorClientes}</span>
                <button className="btn btn-pequeno btn-secundario" onClick={recargarClientes}>
                  Reintentar
                </button>
              </div>
            )}
            {!cargandoClientes && !errorClientes && (
              <ClienteTabla
                clientes={clientes}
                onEditar={abrirEditarCliente}
                onEliminar={setClienteAEliminar}
              />
            )}
          </>
        )}

        {vista === 'usuarios' && (
          <>
            <div className="modulo-header">
              <button className="btn btn-primario" onClick={abrirCrearUsuario}>
                + Nuevo usuario
              </button>
            </div>
            {cargandoUsuarios && <p className="estado">Cargando usuarios...</p>}
            {!cargandoUsuarios && errorUsuarios && (
              <div className="alerta alerta-error">
                <span>{errorUsuarios}</span>
                <button className="btn btn-pequeno btn-secundario" onClick={recargarUsuarios}>
                  Reintentar
                </button>
              </div>
            )}
            {!cargandoUsuarios && !errorUsuarios && (
              <UsuariosTabla
                usuarios={usuarios}
                usuarioActualId={usuarioId}
                onEditar={abrirEditarUsuario}
                onEliminar={setUsuarioAEliminar}
              />
            )}
          </>
        )}
      </main>

      <Modal
        titulo={clienteEditando ? 'Editar cliente' : 'Nuevo cliente'}
        abierto={clienteFormAbierto}
        onCerrar={cerrarFormCliente}
      >
        <ClienteForm
          clienteInicial={clienteEditando}
          onGuardar={guardarCliente}
          onCancelar={cerrarFormCliente}
        />
      </Modal>
      <ConfirmarEliminar
        cliente={clienteAEliminar}
        onConfirmar={confirmarEliminarCliente}
        onCancelar={() => setClienteAEliminar(null)}
      />

      <Modal
        titulo={usuarioEditando ? 'Editar usuario' : 'Nuevo usuario'}
        abierto={usuarioFormAbierto}
        onCerrar={cerrarFormUsuario}
      >
        <UsuarioForm
          usuarioInicial={usuarioEditando}
          onGuardar={guardarUsuario}
          onCancelar={cerrarFormUsuario}
        />
      </Modal>
      <ConfirmarEliminarUsuario
        usuario={usuarioAEliminar}
        onConfirmar={confirmarEliminarUsuario}
        onCancelar={() => setUsuarioAEliminar(null)}
      />
    </div>
  );
}

export default function App() {
  const { autenticado, usuario, cargando, error, login, register, logout } = useAuth();

  if (!autenticado) {
    return (
      <AuthScreen
        onLogin={login}
        onRegister={register}
        cargando={cargando}
        error={error}
      />
    );
  }

  return <MainApp usuarioId={usuario!.id} nombreUsuario={usuario!.nombre} onLogout={logout} />;
}
