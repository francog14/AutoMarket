import { Link } from 'react-router-dom';
import { FaArrowLeft, FaRoad } from 'react-icons/fa';

export default function NotFound() {
  return (
    <main className="page-section contenedor">
      <section className="empty-state" aria-labelledby="not-found-title">
        <span className="empty-state__icon" aria-hidden="true"><FaRoad /></span>
        <span className="eyebrow">Error 404</span>
        <h1 id="not-found-title">Tomaste una ruta que no existe</h1>
        <p>La página que buscas cambió de dirección o ya no está disponible.</p>
        <Link to="/" className="button"><FaArrowLeft /> Volver al inicio</Link>
      </section>
    </main>
  );
}
