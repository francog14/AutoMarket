import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { FaLock, FaUser } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPass, setMostrarPass] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const registrationMessage = location.state?.registrationSuccess || "";

  const updateEmail = (event) => {
    setEmail(event.target.value);
    setFieldErrors((current) => ({ ...current, email: "" }));
    setError("");
  };

  const updatePassword = (event) => {
    setPassword(event.target.value);
    setFieldErrors((current) => ({ ...current, password: "" }));
    setError("");
  };

  const validateForm = () => {
    const errors = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      errors.email = "Ingresa tu correo electrónico.";
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      errors.email = "Ingresa un correo electrónico válido.";
    }

    if (!password) {
      errors.password = "Ingresa tu contraseña.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || !validateForm()) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await readResponse(response);

      if (!response.ok) {
        const message =
          response.status >= 500
            ? "El servidor no pudo completar el inicio de sesión. Inténtalo nuevamente."
            : data.message || "No pudimos iniciar sesión con esos datos.";
        throw new Error(message);
      }

      if (!data.user) {
        throw new Error("El servidor no devolvió los datos de la cuenta.");
      }

      login(data.user);
      navigate(data.user.role === "ADMIN" ? "/admin" : "/", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? "No pudimos conectar con el servidor. Revisa que el backend esté activo."
          : requestError.message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-container auth-page" aria-labelledby="login-title">
      <section className="auth-card auth-card--login">
        <header className="auth-header">
          <span className="auth-eyebrow">Tu cuenta AutoMarket</span>
          <h1 id="login-title">Bienvenido de vuelta</h1>
          <p className="auth-subtitle">
            Ingresa para guardar tus favoritos, cotizar y gestionar tus compras.
          </p>
        </header>

        <div className="auth-feedback" aria-live="polite">
          {registrationMessage && !error && (
            <div className="success-msg" role="status">
              {registrationMessage}
            </div>
          )}
          {error && (
            <div className="error-msg" role="alert">
              {error}
            </div>
          )}
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="login-email">Correo electrónico</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="nombre@correo.com"
                value={email}
                onChange={updateEmail}
                autoComplete="email"
                inputMode="email"
                spellCheck="false"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                disabled={loading}
                required
                autoFocus
              />
            </div>
            {fieldErrors.email && (
              <span id="login-email-error" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="login-password">Contraseña</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={mostrarPass ? "text" : "password"}
                className="form-input form-input--password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={updatePassword}
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="btn-eye"
                onClick={() => setMostrarPass((visible) => !visible)}
                aria-label={mostrarPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={mostrarPass}
                disabled={loading}
              >
                {mostrarPass ? <BsEyeSlash aria-hidden="true" /> : <BsEye aria-hidden="true" />}
              </button>
            </div>
            {fieldErrors.password && (
              <span id="login-password-error" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? "Ingresando…" : "Ingresar a mi cuenta"}
          </button>
        </form>

        <p className="link-text auth-switch">
          ¿Aún no tienes cuenta? <Link to="/registro">Créala gratis</Link>
        </p>
      </section>
    </main>
  );
}
