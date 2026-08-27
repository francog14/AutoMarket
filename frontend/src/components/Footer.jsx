import { Link } from 'react-router-dom';
import { FaArrowRight, FaCarSide, FaMapMarkerAlt, FaShieldAlt } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="contenedor site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link className="site-footer__logo" to="/" aria-label="AutoMarket, ir al inicio">
              <FaCarSide aria-hidden="true" />
              <span>Auto<strong>Market</strong></span>
            </Link>
            <p>
              Una forma clara y cercana de encontrar, comparar y cotizar tu próximo vehículo.
            </p>
            <div className="site-footer__trust">
              <FaShieldAlt aria-hidden="true" />
              <span>Decide informado, avanza a tu ritmo.</span>
            </div>
          </div>

          <nav className="site-footer__nav" aria-label="Explorar AutoMarket">
            <h2>Explora</h2>
            <Link to="/catalogo">Catálogo</Link>
            <Link to="/cotizar">Solicitar cotización</Link>
            <Link to="/carrito">Mi selección</Link>
          </nav>

          <nav className="site-footer__nav" aria-label="Cuenta de AutoMarket">
            <h2>Tu cuenta</h2>
            <Link to="/login">Ingresar</Link>
            <Link to="/registro">Crear cuenta</Link>
            <Link to="/">Volver al inicio</Link>
          </nav>

          <div className="site-footer__contact">
            <p className="eyebrow">¿Necesitas orientación?</p>
            <h2>Conversemos sobre tu próximo auto</h2>
            <p><FaMapMarkerAlt aria-hidden="true" /> Atención en sucursales de Santiago</p>
            <Link className="site-footer__cta" to="/cotizar">
              Comenzar cotización <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© {currentYear} AutoMarket SpA. Todos los derechos reservados.</p>
          <p>Hecho para ayudarte a elegir con confianza.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
