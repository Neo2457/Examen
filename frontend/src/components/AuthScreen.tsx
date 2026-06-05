import { useState, FormEvent } from 'react';

interface AuthScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (nombre: string, email: string, password: string) => Promise<void>;
  cargando: boolean;
  error: string | null;
}

interface Requisito {
  texto: string;
  cumplido: (p: string) => boolean;
}

const REQUISITOS: Requisito[] = [
  { texto: 'Mínimo 8 caracteres',      cumplido: (p) => p.length >= 8 },
  { texto: 'Al menos una mayúscula',   cumplido: (p) => /[A-Z]/.test(p) },
  { texto: 'Al menos una minúscula',   cumplido: (p) => /[a-z]/.test(p) },
  { texto: 'Al menos un número',       cumplido: (p) => /[0-9]/.test(p) },
];

function passwordValida(p: string): boolean {
  return REQUISITOS.every((r) => r.cumplido(p));
}

function InputPassword({
  id,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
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
        required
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

function ChecklistPassword({ password }: { password: string }) {
  if (password.length === 0) return null;
  return (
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
  );
}

export function AuthScreen({ onLogin, onRegister, cargando, error }: AuthScreenProps) {
  const [modo, setModo] = useState<'login' | 'registro'>('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regNombre, setRegNombre] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPassword2, setRegPassword2] = useState('');
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorLocal(null);
    await onLogin(loginEmail, loginPassword);
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorLocal(null);
    if (!passwordValida(regPassword)) {
      setErrorLocal('La contraseña no cumple todos los requisitos');
      return;
    }
    if (regPassword !== regPassword2) {
      setErrorLocal('Las contraseñas no coinciden');
      return;
    }
    await onRegister(regNombre, regEmail, regPassword);
  };

  const mensajeError = errorLocal ?? error;

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-titulo">Gestor de Clientes</h1>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${modo === 'login' ? 'auth-tab--activo' : ''}`}
            onClick={() => { setModo('login'); setErrorLocal(null); }}
            type="button"
          >
            Iniciar sesión
          </button>
          <button
            className={`auth-tab ${modo === 'registro' ? 'auth-tab--activo' : ''}`}
            onClick={() => { setModo('registro'); setErrorLocal(null); }}
            type="button"
          >
            Registrarse
          </button>
        </div>

        {mensajeError && (
          <div className="alerta alerta-error">{mensajeError}</div>
        )}

        {modo === 'login' ? (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="campo">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                required
                disabled={cargando}
              />
            </div>
            <div className="campo">
              <label htmlFor="login-password">Contraseña</label>
              <InputPassword
                id="login-password"
                value={loginPassword}
                onChange={setLoginPassword}
                placeholder="••••••••"
                disabled={cargando}
              />
            </div>
            <button className="btn btn-primario btn-full" type="submit" disabled={cargando}>
              {cargando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <div className="campo">
              <label htmlFor="reg-nombre">Nombre</label>
              <input
                id="reg-nombre"
                type="text"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                placeholder="Tu nombre"
                required
                disabled={cargando}
              />
            </div>
            <div className="campo">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                required
                disabled={cargando}
              />
            </div>
            <div className="campo">
              <label htmlFor="reg-password">Contraseña</label>
              <InputPassword
                id="reg-password"
                value={regPassword}
                onChange={setRegPassword}
                placeholder="Crea una contraseña segura"
                disabled={cargando}
              />
              <ChecklistPassword password={regPassword} />
            </div>
            <div className="campo">
              <label htmlFor="reg-password2">Confirmar contraseña</label>
              <InputPassword
                id="reg-password2"
                value={regPassword2}
                onChange={setRegPassword2}
                placeholder="Repite la contraseña"
                disabled={cargando}
              />
              {regPassword2.length > 0 && regPassword !== regPassword2 && (
                <span className="mensaje-error">Las contraseñas no coinciden</span>
              )}
            </div>
            <button
              className="btn btn-primario btn-full"
              type="submit"
              disabled={cargando || !passwordValida(regPassword) || regPassword !== regPassword2}
            >
              {cargando ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
