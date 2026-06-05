import { useState, FormEvent } from 'react';
import type { UsuarioListado, UsuarioFormData } from '../api/usuarios.api';
import { UsuarioApiError } from '../api/usuarios.api';

interface UsuarioFormProps {
  usuarioInicial?: UsuarioListado | null;
  onGuardar: (data: UsuarioFormData) => Promise<void>;
  onCancelar: () => void;
}

interface Errores {
  nombre?: string;
  email?: string;
  password?: string;
}

interface Requisito {
  texto: string;
  cumplido: (p: string) => boolean;
}

const REQUISITOS: Requisito[] = [
  { texto: 'Mínimo 8 caracteres',    cumplido: (p) => p.length >= 8 },
  { texto: 'Al menos una mayúscula', cumplido: (p) => /[A-Z]/.test(p) },
  { texto: 'Al menos una minúscula', cumplido: (p) => /[a-z]/.test(p) },
  { texto: 'Al menos un número',     cumplido: (p) => /[0-9]/.test(p) },
];

function passwordValida(p: string) {
  return REQUISITOS.every((r) => r.cumplido(p));
}

function InputPassword({
  id, value, onChange, placeholder, disabled,
}: {
  id: string; value: string; onChange: (v: string) => void;
  placeholder?: string; disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrapper">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="password-input"
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        <i className={`fa-solid ${visible ? 'fa-eye-slash' : 'fa-eye'}`} />
      </button>
    </div>
  );
}

export function UsuarioForm({ usuarioInicial, onGuardar, onCancelar }: UsuarioFormProps) {
  const esEdicion = Boolean(usuarioInicial);

  const [nombre, setNombre] = useState(usuarioInicial?.nombre ?? '');
  const [email, setEmail]   = useState(usuarioInicial?.email ?? '');
  const [password, setPassword]   = useState('');
  const [password2, setPassword2] = useState('');

  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const validar = (): boolean => {
    const e: Errores = {};
    if (!nombre.trim()) e.nombre = 'El nombre es requerido';
    if (!email.trim())  e.email  = 'El email es requerido';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Email inválido';

    if (!esEdicion) {
      if (!password) e.password = 'La contraseña es requerida';
      else if (!passwordValida(password)) e.password = 'La contraseña no cumple los requisitos';
      else if (password !== password2)    e.password = 'Las contraseñas no coinciden';
    } else if (password) {
      if (!passwordValida(password)) e.password = 'La contraseña no cumple los requisitos';
      else if (password !== password2) e.password = 'Las contraseñas no coinciden';
    }

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorGeneral(null);
    if (!validar()) return;

    const data: UsuarioFormData = { nombre: nombre.trim(), email: email.trim() };
    if (password) data.password = password;

    setEnviando(true);
    try {
      await onGuardar(data);
    } catch (err) {
      if (err instanceof UsuarioApiError && err.errores?.length) {
        const mapeados: Errores = {};
        for (const { campo, mensaje } of err.errores) {
          if (campo === 'nombre' || campo === 'email' || campo === 'password') {
            mapeados[campo] = mensaje;
          }
        }
        setErrores(mapeados);
      }
      setErrorGeneral(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setEnviando(false);
    }
  };

  const mostrarChecklist = password.length > 0;

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {errorGeneral && <div className="alerta alerta-error">{errorGeneral}</div>}

      <div className="campo">
        <label htmlFor="u-nombre">Nombre <span className="requerido">*</span></label>
        <input
          id="u-nombre" type="text" value={nombre}
          onChange={(e) => { setNombre(e.target.value); setErrores((p) => ({ ...p, nombre: undefined })); }}
          className={errores.nombre ? 'input-error' : ''}
          disabled={enviando}
        />
        {errores.nombre && <span className="mensaje-error">{errores.nombre}</span>}
      </div>

      <div className="campo">
        <label htmlFor="u-email">Email <span className="requerido">*</span></label>
        <input
          id="u-email" type="email" value={email}
          onChange={(e) => { setEmail(e.target.value); setErrores((p) => ({ ...p, email: undefined })); }}
          className={errores.email ? 'input-error' : ''}
          disabled={enviando}
        />
        {errores.email && <span className="mensaje-error">{errores.email}</span>}
      </div>

      <div className="campo">
        <label htmlFor="u-password">
          Contraseña {!esEdicion && <span className="requerido">*</span>}
          {esEdicion && <span className="campo-opcional"> (dejar vacío para no cambiar)</span>}
        </label>
        <InputPassword
          id="u-password" value={password} onChange={setPassword}
          placeholder={esEdicion ? 'Nueva contraseña (opcional)' : 'Crea una contraseña segura'}
          disabled={enviando}
        />
        {mostrarChecklist && (
          <ul className="password-checklist">
            {REQUISITOS.map((r) => {
              const ok = r.cumplido(password);
              return (
                <li key={r.texto} className={ok ? 'req-ok' : 'req-fail'}>
                  <i className={`req-icon fa-solid ${ok ? 'fa-check' : 'fa-xmark'}`} />
                  {r.texto}
                </li>
              );
            })}
          </ul>
        )}
        {errores.password && <span className="mensaje-error">{errores.password}</span>}
      </div>

      {(!esEdicion || password.length > 0) && (
        <div className="campo">
          <label htmlFor="u-password2">
            Confirmar contraseña {!esEdicion && <span className="requerido">*</span>}
          </label>
          <InputPassword
            id="u-password2" value={password2} onChange={setPassword2}
            placeholder="Repite la contraseña" disabled={enviando}
          />
          {password2.length > 0 && password !== password2 && (
            <span className="mensaje-error">Las contraseñas no coinciden</span>
          )}
        </div>
      )}

      <div className="form-acciones">
        <button type="button" className="btn btn-secundario" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
