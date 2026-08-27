import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCar,
  FaCheckCircle,
  FaClipboardCheck,
  FaComments,
  FaEnvelope,
  FaHeadset,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaPaperPlane,
  FaPhone,
  FaShieldAlt,
  FaUser,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const formatCurrency = (amount) => new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
}).format(Number(amount) || 0);

const createInitialForm = (autoDeseado = '') => ({
  autoDeseado,
  presupuesto: '',
  sucursal: '',
  nombre: '',
  email: '',
  celular: '',
  contacto: 'whatsapp',
  comentario: '',
  aceptaContacto: false,
});

const Cotizar = () => {
  const [searchParams] = useSearchParams();
  const { items, subtotal } = useCart();
  const vieneDelCarrito = searchParams.get('origen') === 'carrito';
  const tieneSeleccion = vieneDelCarrito && items.length > 0;
  const seleccionCarrito = tieneSeleccion
    ? items.map((item) => `${item.name}${item.qty > 1 ? ` (${item.qty})` : ''}`).join(', ')
    : '';

  const [formData, setFormData] = useState(() => createInitialForm(seleccionCarrito));
  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState('');
  const [reference, setReference] = useState('');
  const confirmationRef = useRef(null);

  useEffect(() => {
    if (step === 3) {
      confirmationRef.current?.focus();
    }
  }, [step]);

  const handleChange = ({ target }) => {
    const { name, type, checked, value } = target;
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setStepError('');
  };

  const continueToContact = () => {
    if (!formData.autoDeseado.trim() || !formData.sucursal) {
      setStepError('Cuéntanos qué auto buscas y selecciona una sucursal para continuar.');
      return;
    }

    setStepError('');
    setStep(2);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setReference(`AM-${Date.now().toString().slice(-6)}`);
    setStep(3);
  };

  const resetQuote = () => {
    setFormData(createInitialForm(seleccionCarrito));
    setReference('');
    setStepError('');
    setStep(1);
  };

  return (
    <main className="quote-page">
      <section className="quote-hero" aria-labelledby="quote-title">
        <div className="contenedor quote-hero__inner">
          <div>
            <p className="eyebrow">Cotización personalizada</p>
            <h1 id="quote-title">Demos el siguiente paso juntos</h1>
            <p>
              Cuéntanos qué vehículo buscas y cómo prefieres que te contactemos.
              Completar la solicitud toma solo un par de minutos.
            </p>
          </div>
          <ul className="quote-hero__highlights" aria-label="Características de la cotización">
            <li><FaCheckCircle aria-hidden="true" /> Sin compromiso</li>
            <li><FaShieldAlt aria-hidden="true" /> Datos protegidos</li>
            <li><FaHeadset aria-hidden="true" /> Atención personalizada</li>
          </ul>
        </div>
      </section>

      <section className="contenedor quote-layout" aria-label="Solicitud de cotización">
        <aside className="quote-aside">
          <div className="quote-aside__image-wrap">
            <img
              className="quote-aside__image"
              src="/camioneta_4_4.jpg"
              alt="Camioneta disponible para cotizar en AutoMarket"
            />
          </div>

          {tieneSeleccion ? (
            <div className="cart-quote-summary" aria-labelledby="cart-summary-title">
              <p className="eyebrow">Desde tu selección</p>
              <h2 id="cart-summary-title">Vehículos a cotizar</h2>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <span>{item.name} {item.qty > 1 && `× ${item.qty}`}</span>
                    <strong>{formatCurrency(item.price * item.qty)}</strong>
                  </li>
                ))}
              </ul>
              <div className="cart-quote-summary__total">
                <span>Valor referencial</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <p className="form-hint">El valor final será confirmado durante la asesoría.</p>
            </div>
          ) : (
            <div className="quote-aside__content">
              <p className="eyebrow">Qué ocurrirá después</p>
              <h2>Te acompañamos de principio a fin</h2>
              <ol className="quote-next-steps">
                <li><span>1</span><p><strong>Revisamos tu solicitud</strong> y tus preferencias.</p></li>
                <li><span>2</span><p><strong>Te contactamos</strong> por el canal que elijas.</p></li>
                <li><span>3</span><p><strong>Evalúas la propuesta</strong> con toda la información.</p></li>
              </ol>
            </div>
          )}

          {vieneDelCarrito && !tieneSeleccion && (
            <div className="quote-aside__notice" role="status">
              <FaCar aria-hidden="true" />
              <p>Tu selección está vacía. Puedes describir el vehículo que buscas o volver al catálogo.</p>
            </div>
          )}

          <Link className="quote-aside__back" to="/catalogo">
            <FaArrowLeft aria-hidden="true" /> Volver al catálogo
          </Link>
        </aside>

        <div className="quote-card">
          {step < 3 && (
            <>
              <div className="quote-card__header">
                <div>
                  <p className="eyebrow">Paso {step} de 2</p>
                  <h2>{step === 1 ? 'El vehículo que buscas' : 'Tus datos de contacto'}</h2>
                </div>
                <span className="quote-progress__label">{step === 1 ? '50%' : '100%'}</span>
              </div>

              <ol className="quote-progress" aria-label="Progreso de la solicitud">
                <li className={step >= 1 ? 'is-active' : ''} aria-current={step === 1 ? 'step' : undefined}>
                  <span>1</span> Vehículo
                </li>
                <li className={step >= 2 ? 'is-active' : ''} aria-current={step === 2 ? 'step' : undefined}>
                  <span>2</span> Contacto
                </li>
              </ol>
            </>
          )}

          {step === 1 && (
            <form className="quote-form" onSubmit={(event) => event.preventDefault()} noValidate>
              {stepError && <p className="error-msg" role="alert">{stepError}</p>}

              <div className="input-group">
                <label htmlFor="autoDeseado">¿Qué vehículo tienes en mente?</label>
                <div className="input-wrapper">
                  <FaCar className="input-icon" aria-hidden="true" />
                  <textarea
                    id="autoDeseado"
                    name="autoDeseado"
                    className="form-input quote-textarea"
                    placeholder="Ej.: SUV familiar automático o un modelo específico"
                    value={formData.autoDeseado}
                    onChange={handleChange}
                    aria-describedby="auto-hint"
                    required
                  />
                </div>
                <p id="auto-hint" className="form-hint">Puedes incluir uno o varios modelos.</p>
              </div>

              <div className="quote-form__grid">
                <div className="input-group">
                  <label htmlFor="presupuesto">Presupuesto aproximado <span>(opcional)</span></label>
                  <div className="input-wrapper">
                    <FaMoneyBillWave className="input-icon" aria-hidden="true" />
                    <select id="presupuesto" name="presupuesto" className="form-input" value={formData.presupuesto} onChange={handleChange}>
                      <option value="">Prefiero conversarlo</option>
                      <option value="hasta-10">Hasta $10.000.000</option>
                      <option value="10-20">$10.000.000 – $20.000.000</option>
                      <option value="20-30">$20.000.000 – $30.000.000</option>
                      <option value="mas-30">Más de $30.000.000</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="sucursal">Sucursal preferida</label>
                  <div className="input-wrapper">
                    <FaMapMarkerAlt className="input-icon" aria-hidden="true" />
                    <select id="sucursal" name="sucursal" className="form-input" value={formData.sucursal} onChange={handleChange} required>
                      <option value="">Selecciona una sucursal</option>
                      <option value="Santiago Centro">Santiago Centro</option>
                      <option value="Las Condes">Las Condes</option>
                      <option value="San Joaquín">San Joaquín</option>
                      <option value="Providencia">Providencia</option>
                      <option value="Maipú">Maipú</option>
                    </select>
                  </div>
                </div>
              </div>

              <button className="btn btn--primary quote-form__next" type="button" onClick={continueToContact}>
                Continuar con mis datos <FaArrowRight aria-hidden="true" />
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="quote-form" onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="nombre">Nombre completo</label>
                <div className="input-wrapper">
                  <FaUser className="input-icon" aria-hidden="true" />
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    className="form-input"
                    autoComplete="name"
                    placeholder="Ej.: Ana Pérez"
                    value={formData.nombre}
                    onChange={handleChange}
                    minLength="3"
                    required
                  />
                </div>
              </div>

              <div className="quote-form__grid">
                <div className="input-group">
                  <label htmlFor="email">Correo electrónico</label>
                  <div className="input-wrapper">
                    <FaEnvelope className="input-icon" aria-hidden="true" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="form-input"
                      autoComplete="email"
                      placeholder="ana@correo.cl"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="celular">Celular</label>
                  <div className="input-wrapper">
                    <FaPhone className="input-icon" aria-hidden="true" />
                    <input
                      id="celular"
                      name="celular"
                      type="tel"
                      inputMode="tel"
                      className="form-input"
                      autoComplete="tel"
                      placeholder="Ej.: +56 9 1234 5678"
                      value={formData.celular}
                      onChange={handleChange}
                      pattern="[+0-9 ()-]{8,20}"
                      required
                    />
                  </div>
                </div>
              </div>

              <fieldset className="contact-preference">
                <legend><FaComments aria-hidden="true" /> ¿Cómo prefieres que te contactemos?</legend>
                <label>
                  <input type="radio" name="contacto" value="whatsapp" checked={formData.contacto === 'whatsapp'} onChange={handleChange} />
                  WhatsApp
                </label>
                <label>
                  <input type="radio" name="contacto" value="telefono" checked={formData.contacto === 'telefono'} onChange={handleChange} />
                  Llamada
                </label>
                <label>
                  <input type="radio" name="contacto" value="email" checked={formData.contacto === 'email'} onChange={handleChange} />
                  Correo
                </label>
              </fieldset>

              <div className="input-group">
                <label htmlFor="comentario">¿Hay algo más que debamos saber? <span>(opcional)</span></label>
                <textarea
                  id="comentario"
                  name="comentario"
                  className="form-input quote-textarea quote-textarea--plain"
                  placeholder="Ej.: horario preferido, vehículo en parte de pago…"
                  value={formData.comentario}
                  onChange={handleChange}
                />
              </div>

              <label className="consent-check">
                <input
                  type="checkbox"
                  name="aceptaContacto"
                  checked={formData.aceptaContacto}
                  onChange={handleChange}
                  required
                />
                <span>Acepto que AutoMarket use estos datos para responder mi solicitud.</span>
              </label>

              <div className="quote-form__actions">
                <button className="btn btn--ghost" type="button" onClick={() => setStep(1)}>
                  <FaArrowLeft aria-hidden="true" /> Volver
                </button>
                <button className="btn btn--primary" type="submit">
                  Enviar solicitud <FaPaperPlane aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="quote-success" role="status">
              <span className="quote-success__icon"><FaCheckCircle aria-hidden="true" /></span>
              <p className="eyebrow">Solicitud completada</p>
              <h2 ref={confirmationRef} tabIndex="-1">Gracias, {formData.nombre}</h2>
              <p>
                Guardamos la información de tu solicitud con la referencia <strong>{reference}</strong>.
                El canal de contacto elegido fue <strong>{formData.contacto}</strong>.
              </p>
              <div className="quote-success__summary">
                <FaClipboardCheck aria-hidden="true" />
                <div><span>Vehículo solicitado</span><strong>{formData.autoDeseado}</strong></div>
              </div>
              <p className="quote-success__notice">
                Esta confirmación es local: la versión actual aún no envía cotizaciones al servidor.
              </p>
              <div className="quote-success__actions">
                <Link className="btn btn--primary" to="/catalogo">Seguir explorando</Link>
                <button className="btn btn--secondary" type="button" onClick={resetQuote}>Crear otra solicitud</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Cotizar;
