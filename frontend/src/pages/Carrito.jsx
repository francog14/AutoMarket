import { Link } from 'react-router-dom';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaMinus,
  FaPlus,
  FaRegTrashAlt,
  FaShieldAlt,
  FaShoppingBag,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const formatPrice = amount => Number(amount).toLocaleString('es-CL');

export default function Carrito() {
  const { items, inc, dec, remove, clear, subtotal, count } = useCart();

  if (items.length === 0) {
    return (
      <main className="page-section contenedor">
        <section className="empty-state" aria-labelledby="empty-cart-title">
          <span className="empty-state__icon" aria-hidden="true"><FaShoppingBag /></span>
          <span className="eyebrow">Tu selección</span>
          <h1 id="empty-cart-title">El próximo auto puede estar a un clic</h1>
          <p>Guarda los vehículos que te interesan para compararlos y solicitar una cotización personalizada.</p>
          <Link to="/catalogo" className="button">
            Explorar vehículos <FaArrowRight aria-hidden="true" />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-section contenedor">
      <header className="page-heading page-heading--split">
        <div>
          <span className="eyebrow">Tu selección</span>
          <h1>Vehículos guardados</h1>
          <p>{count} {count === 1 ? 'vehículo seleccionado' : 'vehículos seleccionados'} para cotizar.</p>
        </div>
        <button type="button" className="text-button text-button--danger" onClick={clear}>
          <FaRegTrashAlt aria-hidden="true" /> Limpiar selección
        </button>
      </header>

      <div className="cart-layout">
        <section className="cart-list" aria-label="Vehículos seleccionados">
          {items.map(item => (
            <article className="cart-item" key={item.id}>
              <div className="cart-item__media">
                {item.image ? <img src={item.image} alt="" /> : <FaShoppingBag aria-hidden="true" />}
              </div>
              <div className="cart-item__content">
                <div className="cart-item__heading">
                  <div>
                    <span className="cart-item__label">Vehículo seleccionado</span>
                    <h2>{item.name}</h2>
                    {item.details?.year && <p>Año {item.details.year}</p>}
                  </div>
                  <strong>${formatPrice(item.price)}</strong>
                </div>
                <div className="cart-item__footer">
                  <div className="quantity-control" aria-label={`Cantidad de ${item.name}`}>
                    <button type="button" onClick={() => dec(item.id)} aria-label={`Disminuir ${item.name}`}><FaMinus /></button>
                    <span aria-live="polite">{item.qty}</span>
                    <button type="button" onClick={() => inc(item.id)} aria-label={`Aumentar ${item.name}`}><FaPlus /></button>
                  </div>
                  <button type="button" className="text-button text-button--danger" onClick={() => remove(item.id)}>
                    <FaRegTrashAlt aria-hidden="true" /> Quitar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="cart-summary" aria-labelledby="summary-title">
          <span className="eyebrow">Resumen</span>
          <h2 id="summary-title">Tu cotización</h2>
          <div className="summary-row"><span>Vehículos ({count})</span><strong>${formatPrice(subtotal)}</strong></div>
          <div className="summary-total"><span>Valor referencial</span><strong>${formatPrice(subtotal)}</strong></div>
          <p className="summary-note">El valor final y las opciones de financiamiento serán confirmadas por un ejecutivo.</p>
          <Link to="/cotizar?origen=carrito" className="button button--block">
            Solicitar cotización <FaArrowRight aria-hidden="true" />
          </Link>
          <div className="trust-line"><FaShieldAlt aria-hidden="true" /> Tus datos están protegidos.</div>
          <div className="trust-line"><FaCheckCircle aria-hidden="true" /> Sin compromiso de compra.</div>
        </aside>
      </div>

      <Link to="/catalogo" className="back-link"><FaArrowLeft aria-hidden="true" /> Seguir explorando</Link>
    </main>
  );
}
