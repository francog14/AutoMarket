import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { FaEnvelope, FaLock, FaUser } from "react-icons/fa";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INITIAL_FORM = {
  nombre: "",
  email: "",
  password: "",
  confirmar: "",
};

async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

export default function Registro() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [mostrarPass, setMostrarPass] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "password" ? { confirmar: "" } : {}),
    }));
    setError("");
  };

  const validateForm = () => {
    const errors = {};
    const normalizedName = formData.nombre.trim();
    const normalizedEmail = formData.email.trim();

    if (normalizedName.length < 2) {
      errors.nombre = "Escribe tu nombre completo.";
    }

    if (!normalizedEmail) {
      errors.email = "Ingresa tu correo electrónico.";
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      errors.email = "Ingresa un correo electrónico válido.";
    }

    if (formData.password.length < 6) {
      errors.password = "Usa al menos 6 caracteres.";
    }

    if (!formData.confirmar) {
      errors.confirmar = "Repite tu contraseña.";
    } else if (formData.password !== formData.confirmar) {
      errors.confirmar = "Las contraseñas no coinciden.";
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
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });
      const data = await readResponse(response);

      if (!response.ok) {
        const isDuplicateEmail = response.status === 409 || data.code === "ER_DUP_ENTRY";
        const message = isDuplicateEmail
          ? "Ya existe una cuenta con ese correo."
          : response.status >= 500
            ? "El servidor no pudo crear la cuenta. Inténtalo nuevamente."
            : data.message || "No pudimos crear tu cuenta. Inténtalo nuevamente.";
        throw new Error(message);
      }

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: "Tu cuenta fue creada correctamente. Ya puedes iniciar sesión.",
        },
      });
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
    <main className="auth-container auth-page" aria-labelledby="register-title">
      <section className="auth-card auth-card--register">
        <header className="auth-header">
          <span className="auth-eyebrow">Únete a AutoMarket</span>
          <h1 id="register-title">Crea tu cuenta</h1>
          <p className="auth-subtitle">
            Regístrate para cotizar vehículos y llevar tus favoritos contigo.
          </p>
        </header>

        {error && (
          <div className="error-msg auth-feedback" role="alert" aria-live="assertive">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="register-name">Nombre completo</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" aria-hidden="true" />
              <input
                id="register-name"
                name="nombre"
                type="text"
                className="form-input"
                placeholder="Ej. Juan Pérez"
                value={formData.nombre}
                onChange={handleChange}
                autoComplete="name"
                maxLength="100"
                aria-invalid={Boolean(fieldErrors.nombre)}
                aria-describedby={fieldErrors.nombre ? "register-name-error" : undefined}
                disabled={loading}
                required
                autoFocus
              />
            </div>
            {fieldErrors.nombre && (
              <span id="register-name-error" className="field-error" role="alert">
                {fieldErrors.nombre}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="register-email">Correo electrónico</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" aria-hidden="true" />
              <input
                id="register-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="nombre@correo.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                inputMode="email"
                spellCheck="false"
                maxLength="150"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
                disabled={loading}
                required
              />
            </div>
            {fieldErrors.email && (
              <span id="register-email-error" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="register-password">Contraseña</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" aria-hidden="true" />
              <input
                id="register-password"
                name="password"
                type={mostrarPass ? "text" : "password"}
                className="form-input form-input--password"
                placeholder="Crea una contraseña"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="6"
                maxLength="72"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "register-password-help register-password-error"
                    : "register-password-help"
                }
                disabled={loading}
                required
              />
              <button
                type="button"
                className="btn-eye"
                onClick={() => setMostrarPass((visible) => !visible)}
                aria-label={mostrarPass ? "Ocultar contraseñas" : "Mostrar contraseñas"}
                aria-pressed={mostrarPass}
                disabled={loading}
              >
                {mostrarPass ? <BsEyeSlash aria-hidden="true" /> : <BsEye aria-hidden="true" />}
              </button>
            </div>
            <span id="register-password-help" className="field-help">
              Usa al menos 6 caracteres.
            </span>
            {fieldErrors.password && (
              <span id="register-password-error" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="register-confirm-password">Confirmar contraseña</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" aria-hidden="true" />
              <input
                id="register-confirm-password"
                name="confirmar"
                type={mostrarPass ? "text" : "password"}
                className="form-input form-input--password"
                placeholder="Repite tu contraseña"
                value={formData.confirmar}
                onChange={handleChange}
                autoComplete="new-password"
                maxLength="72"
                aria-invalid={Boolean(fieldErrors.confirmar)}
                aria-describedby={
                  fieldErrors.confirmar ? "register-confirm-password-error" : undefined
                }
                disabled={loading}
                required
              />
              <button
                type="button"
                className="btn-eye"
                onClick={() => setMostrarPass((visible) => !visible)}
                aria-label={mostrarPass ? "Ocultar contraseñas" : "Mostrar contraseñas"}
                aria-pressed={mostrarPass}
                disabled={loading}
              >
                {mostrarPass ? <BsEyeSlash aria-hidden="true" /> : <BsEye aria-hidden="true" />}
              </button>
            </div>
            {fieldErrors.confirmar && (
              <span id="register-confirm-password-error" className="field-error" role="alert">
                {fieldErrors.confirmar}
              </span>
            )}
          </div>

          <button type="submit" className="btn-submit" disabled={loading} aria-busy={loading}>
            {loading ? "Creando cuenta…" : "Crear mi cuenta"}
          </button>
        </form>

        <p className="link-text auth-switch">
          ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </section>
    </main>
  );
}
