import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight,
  FaCarSide,
  FaCheckCircle,
  FaClipboardCheck,
  FaHeadset,
  FaKey,
  FaSearch,
  FaShieldAlt,
  FaStar,
} from 'react-icons/fa';
import ProductCard from '../components/ProductCard';

const FALLBACK_IMAGE = '/assets/suv_familiar.svg';

const Home = () => {
  const [destacados, setDestacados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDestacados = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/autos', { signal: controller.signal });

        if (!response.ok) {
          throw new Error('No fue posible consultar el catálogo.');
        }

        const data = await response.json();
        const autos = Array.isArray(data) ? data : [];
        const ultimosTres = autos
          .slice(-3)
          .reverse()
          .map((auto) => ({
            id: auto.id,
            name: `${auto.marca} ${auto.modelo}`,
            price: Number(auto.precio) || 0,
            image: auto.imagen || FALLBACK_IMAGE,
            brand: auto.marca,
            model: auto.modelo,
            year: Number(auto.annio) || undefined,
            stock: Number(auto.stock) || 0,
            description: auto.descripcion || '',
          }));

        setDestacados(ultimosTres);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError('No pudimos cargar los vehículos destacados en este momento.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDestacados();

    return () => controller.abort();
  }, [retryKey]);

  return (
    <main className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="contenedor home-hero__grid">
          <div className="home-hero__content">
            <p className="eyebrow">Tu próximo auto empieza aquí</p>
            <h1 id="home-title" className="home-hero__title">
              Encuentra un vehículo que sí encaje con tu vida
            </h1>
            <p className="home-hero__description">
              Explora opciones, compara con calma y solicita una cotización con
              acompañamiento en cada paso.
            </p>

            <div className="home-hero__actions">
              <Link className="btn btn--primary" to="/catalogo">
                Ver catálogo <FaArrowRight aria-hidden="true" />
              </Link>
              <Link className="btn btn--secondary" to="/cotizar">
                Solicitar cotización
              </Link>
            </div>

            <ul className="home-trust-list" aria-label="Ventajas de AutoMarket">
              <li><FaCheckCircle aria-hidden="true" /> Información clara</li>
              <li><FaCheckCircle aria-hidden="true" /> Atención personalizada</li>
              <li><FaCheckCircle aria-hidden="true" /> Compra a tu ritmo</li>
            </ul>
          </div>

          <div className="home-hero__visual" aria-label="Vehículo destacado de AutoMarket">
            <img
              className="home-hero__image"
              src="/suv_familiar.jpg"
              alt="SUV familiar disponible en AutoMarket"
            />
            <div className="home-hero__badge">
              <FaStar aria-hidden="true" />
              <span><strong>Selección destacada</strong> para distintos estilos de vida</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-benefits" aria-labelledby="benefits-title">
        <div className="contenedor">
          <div className="section-heading section-heading--centered">
            <p className="eyebrow">Una decisión más simple</p>
            <h2 id="benefits-title">Todo lo que necesitas, en un solo lugar</h2>
            <p>
              Diseñamos una experiencia directa para que pases de buscar a decidir
              con mayor seguridad.
            </p>
          </div>

          <div className="benefit-grid">
            <article className="benefit-card">
              <span className="benefit-card__icon"><FaSearch aria-hidden="true" /></span>
              <h3>Explora sin presión</h3>
              <p>Revisa modelos y precios visibles antes de tomar una decisión.</p>
            </article>
            <article className="benefit-card">
              <span className="benefit-card__icon"><FaShieldAlt aria-hidden="true" /></span>
              <h3>Información transparente</h3>
              <p>Encuentra los datos esenciales del vehículo de forma ordenada.</p>
            </article>
            <article className="benefit-card">
              <span className="benefit-card__icon"><FaHeadset aria-hidden="true" /></span>
              <h3>Asesoría cercana</h3>
              <p>Cuéntanos qué buscas y recibe orientación para tu cotización.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="home-featured" aria-labelledby="productos-titulo">
        <div className="contenedor">
          <div className="section-heading section-heading--split">
            <div>
              <p className="eyebrow">Recién llegados</p>
              <h2 id="productos-titulo">Vehículos destacados</h2>
              <p>Una selección rápida para comenzar tu búsqueda.</p>
            </div>
            <Link className="section-link" to="/catalogo">
              Ver todos <FaArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="featured-grid" aria-live="polite" aria-busy={loading}>
            {loading && (
              <div className="catalog-status catalog-status--loading" role="status">
                <span className="loading-spinner" aria-hidden="true" />
                <p>Cargando vehículos destacados…</p>
              </div>
            )}

            {!loading && error && (
              <div className="catalog-status catalog-status--error" role="alert">
                <FaCarSide aria-hidden="true" />
                <h3>No pudimos mostrar los destacados</h3>
                <p>{error}</p>
                <button className="btn btn--secondary" type="button" onClick={() => setRetryKey((key) => key + 1)}>
                  Intentar nuevamente
                </button>
              </div>
            )}

            {!loading && !error && destacados.length > 0 && destacados.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                image={product.image}
                brand={product.brand}
                model={product.model}
                year={product.year}
                stock={product.stock}
                description={product.description}
              />
            ))}

            {!loading && !error && destacados.length === 0 && (
              <div className="catalog-status catalog-status--empty">
                <FaCarSide aria-hidden="true" />
                <h3>Estamos preparando nuevas opciones</h3>
                <p>Vuelve pronto o solicita una cotización y cuéntanos qué necesitas.</p>
                <Link className="btn btn--secondary" to="/cotizar">Quiero cotizar</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="home-process" aria-labelledby="process-title">
        <div className="contenedor home-process__grid">
          <div className="section-heading home-process__intro">
            <p className="eyebrow">Así de fácil</p>
            <h2 id="process-title">De la búsqueda a las llaves</h2>
            <p>Tres pasos claros para avanzar sin perder tiempo.</p>
            <Link className="section-link" to="/cotizar">
              Comenzar ahora <FaArrowRight aria-hidden="true" />
            </Link>
          </div>

          <ol className="process-list">
            <li className="process-card">
              <span className="process-card__number">01</span>
              <FaSearch aria-hidden="true" />
              <div><h3>Encuentra</h3><p>Explora el catálogo y elige tus favoritos.</p></div>
            </li>
            <li className="process-card">
              <span className="process-card__number">02</span>
              <FaClipboardCheck aria-hidden="true" />
              <div><h3>Cotiza</h3><p>Comparte tus preferencias y datos de contacto.</p></div>
            </li>
            <li className="process-card">
              <span className="process-card__number">03</span>
              <FaKey aria-hidden="true" />
              <div><h3>Avanza</h3><p>Un asesor te ayudará a revisar los próximos pasos.</p></div>
            </li>
          </ol>
        </div>
      </section>

      <section className="home-cta" aria-labelledby="home-cta-title">
        <div className="contenedor home-cta__inner">
          <div>
            <p className="eyebrow">¿Aún no sabes cuál elegir?</p>
            <h2 id="home-cta-title">Cuéntanos qué necesitas y te orientamos</h2>
            <p>Completa una solicitud breve; puedes volver al catálogo cuando quieras.</p>
          </div>
          <Link className="btn btn--light" to="/cotizar">
            Cotizar mi próximo auto <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
