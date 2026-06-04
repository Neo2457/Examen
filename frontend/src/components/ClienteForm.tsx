import { useState, type FormEvent } from 'react';
import type {
  Cliente,
  ClienteFormData,
  ErroresFormulario,
} from '../types/cliente';
import { ApiError } from '../api/clientes.api';

interface ClienteFormProps {
  clienteInicial?: Cliente | null;
  onGuardar: (data: ClienteFormData) => Promise<void>;
  onCancelar: () => void;
}

const FORM_VACIO: ClienteFormData = {
  nombreCompleto: '',
  email: '',
  telefono: '',
  empresa: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


export function ClienteForm({
  clienteInicial,
  onGuardar,
  onCancelar,
}: ClienteFormProps) {
  const [form, setForm] = useState<ClienteFormData>(
    clienteInicial
      ? {
          nombreCompleto: clienteInicial.nombreCompleto,
          email: clienteInicial.email,
          telefono: clienteInicial.telefono ?? '',
          empresa: clienteInicial.empresa,
        }
      : FORM_VACIO,
  );
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const actualizarCampo = (campo: keyof ClienteFormData, valor: string) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => ({ ...prev, [campo]: undefined }));
  };

  const validar = (): boolean => {
    const nuevos: ErroresFormulario = {};

    if (!form.nombreCompleto.trim()) {
      nuevos.nombreCompleto = 'El nombre completo es requerido';
    }
    if (!form.email.trim()) {
      nuevos.email = 'El email es requerido';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nuevos.email = 'El formato del email no es válido';
    }
    if (!form.empresa.trim()) {
      nuevos.empresa = 'La empresa es requerida';
    }

    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const manejarEnvio = async (e: FormEvent) => {
    e.preventDefault();
    setErrorGeneral(null);

    if (!validar()) return;

    const datos: ClienteFormData = {
      nombreCompleto: form.nombreCompleto.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      empresa: form.empresa.trim(),
    };

    setEnviando(true);
    try {
      await onGuardar(datos);
    } catch (err) {
      if (err instanceof ApiError && err.errores?.length) {
        const mapeados: ErroresFormulario = {};
        for (const { campo, mensaje } of err.errores) {
          if (campo in FORM_VACIO) {
            mapeados[campo as keyof ClienteFormData] = mensaje;
          }
        }
        setErrores(mapeados);
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral(err instanceof Error ? err.message : 'Error al guardar');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={manejarEnvio} noValidate>
      {errorGeneral && <div className="alerta alerta-error">{errorGeneral}</div>}

      <div className="campo">
        <label htmlFor="nombreCompleto">
          Nombre completo <span className="requerido">*</span>
        </label>
        <input
          id="nombreCompleto"
          type="text"
          value={form.nombreCompleto}
          onChange={(e) => actualizarCampo('nombreCompleto', e.target.value)}
          className={errores.nombreCompleto ? 'input-error' : ''}
        />
        {errores.nombreCompleto && (
          <span className="mensaje-error">{errores.nombreCompleto}</span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="email">
          Email <span className="requerido">*</span>
        </label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={(e) => actualizarCampo('email', e.target.value)}
          className={errores.email ? 'input-error' : ''}
        />
        {errores.email && <span className="mensaje-error">{errores.email}</span>}
      </div>

      <div className="campo">
        <label htmlFor="empresa">
          Empresa <span className="requerido">*</span>
        </label>
        <input
          id="empresa" type="text" value={form.empresa} max-length="11"
          onChange={(e) => actualizarCampo('empresa', e.target.value)}
          className={errores.empresa ? 'input-error' : ''}
        />
        {errores.empresa && (
          <span className="mensaje-error">{errores.empresa}</span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="telefono">Teléfono (opcional)</label>
        <input
          id="telefono"
          type="number"
          value={form.telefono}
          onChange={(e) => actualizarCampo('telefono', e.target.value)}
        />
      </div>

      <div className="form-acciones">
        <button
          type="button"
          className="btn btn-secundario"
          onClick={onCancelar}
          disabled={enviando}
        >
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
