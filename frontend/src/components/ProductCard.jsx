import { useState } from 'react';
import { FaCalendarAlt, FaCarSide, FaCartPlus, FaCheck } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const currencyFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export default function ProductCard({
  id,
  name,
  price,
  image,
  brand = '',
  model = '',
  year,
  stock,
  description = '',
}) {
  const { add, items = [] } = useCart();
  const [failedImage, setFailedImage] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const numericPrice = Number.isFinite(Number(price)) ? Number(price) : 0;
  const stockIsKnown = stock !== undefined
    && stock !== null
    && stock !== ''
    && Number.isFinite(Number(stock));
  const numericStock = stockIsKnown ? Math.max(0, Number(stock)) : null;
  const quantityInCart = items.find((item) => String(item.id) === String(id))?.qty || 0;
  const isOutOfStock = stockIsKnown && numericStock === 0;
  const reachedStockLimit = stockIsKnown && numericStock > 0 && quantityInCart >= numericStock;
  const canAdd = !isOutOfStock && !reachedStockLimit;
  const hasImage = Boolean(image) && failedImage !== image;
  const titleId = `vehicle-${id}-title`;

  const stockLabel = !stockIsKnown
    ? 'Disponible'
    : numericStock === 0
      ? 'Agotado'
      : numericStock === 1
        ? 'Última unidad'
        : `${numericStock} unidades`;

  const handleAdd = () => {
    if (!canAdd) return;

    add(id, name, numericPrice, image, {
      brand,
      model,
      year,
      stock: numericStock,
      description,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const buttonLabel = isOutOfStock
    ? 'Sin stock'
    : reachedStockLimit
      ? 'Stock máximo en tu selección'
      : justAdded
        ? 'Agregado a tu selección'
        : quantityInCart > 0
          ? 'Agregar otra unidad'
          : 'Agregar a mi selección';

  return (
    <article
      className={`product-card${isOutOfStock ? ' product-card--sold-out' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="product-card__media">
        {hasImage ? (
          <img
            src={image}
            alt={`${name}${year ? `, año ${year}` : ''}`}
            loading="lazy"
            decoding="async"
            onError={() => setFailedImage(image)}
          />
        ) : (
          <div className="product-card__image-placeholder" role="img" aria-label={`${name} sin imagen disponible`}>
            <FaCarSide aria-hidden="true" />
            <span>Imagen no disponible</span>
          </div>
        )}

        <span className={`product-card__stock product-card__stock--${isOutOfStock ? 'out' : 'available'}`}>
          <span className="product-card__stock-dot" aria-hidden="true" />
          {stockLabel}
        </span>
      </div>

      <div className="product-card__body card-info">
        <div className="product-card__meta" aria-label="Características principales">
          <span><FaCarSide aria-hidden="true" /> {brand || 'Vehículo'}</span>
          {year && (
            <span><FaCalendarAlt aria-hidden="true" /> {year}</span>
          )}
        </div>

        <h3 id={titleId}>{name}</h3>

        {description && (
          <p className="product-card__description" title={description}>{description}</p>
        )}

        <div className="product-card__price-block">
          <span>Precio desde</span>
          <p className="price">{currencyFormatter.format(numericPrice)}</p>
        </div>

        {quantityInCart > 0 && (
          <p className="product-card__cart-count" aria-live="polite">
            <FaCheck aria-hidden="true" /> {quantityInCart} {quantityInCart === 1 ? 'unidad' : 'unidades'} en tu selección
          </p>
        )}
      </div>

      <button
        className={`btn-add-cart${justAdded ? ' btn-add-cart--success' : ''}`}
        type="button"
        onClick={handleAdd}
        disabled={!canAdd}
        aria-label={`${buttonLabel}: ${name}`}
      >
        {justAdded ? <FaCheck aria-hidden="true" /> : <FaCartPlus aria-hidden="true" />}
        <span>{buttonLabel}</span>
      </button>
    </article>
  );
}
