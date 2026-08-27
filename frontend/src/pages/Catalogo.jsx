import { useEffect, useMemo, useState } from 'react';
import {
  FaCarSide,
  FaFilter,
  FaRedoAlt,
  FaSearch,
  FaSlidersH,
  FaSortAmountDown,
  FaTimes,
} from 'react-icons/fa';
import ProductCard from '../components/ProductCard';

const INITIAL_FILTERS = {
  search: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  inStockOnly: false,
};

const normalizeText = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es-CL');

const toFiniteNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const formatVehicle = (auto) => {
  const brand = String(auto.marca ?? '').trim();
  const model = String(auto.modelo ?? '').trim();

  return {
    id: auto.id,
    name: [brand, model].filter(Boolean).join(' ') || 'Vehículo sin nombre',
    brand,
    model,
    year: toFiniteNumber(auto.annio, null),
    price: toFiniteNumber(auto.precio),
    stock: Math.max(0, toFiniteNumber(auto.stock)),
    image: auto.imagen || '',
    description: String(auto.descripcion ?? '').trim(),
    createdAt: auto.creado_en || '',
  };
};

export default function Catalogo() {
  const [vehicles, setVehicles] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('recent');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchVehicles = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch('/api/autos', { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`El servidor respondió con estado ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error('La respuesta del catálogo no tiene el formato esperado');
        }

        const availableVehicles = data
          .filter((auto) => Number(auto.activo ?? 1) !== 0)
          .map(formatVehicle);

        setVehicles(availableVehicles);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          console.error('Error conectando al catálogo:', fetchError);
          setError('No pudimos cargar los vehículos en este momento. Revisa tu conexión e inténtalo nuevamente.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchVehicles();
    return () => controller.abort();
  }, [requestKey]);

  const brands = useMemo(() => (
    [...new Set(vehicles.map((vehicle) => vehicle.brand).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es'))
  ), [vehicles]);

  const minPrice = filters.minPrice === '' ? null : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === '' ? null : Number(filters.maxPrice);
  const hasInvalidPriceRange = minPrice !== null
    && maxPrice !== null
    && minPrice > maxPrice;

  const filteredVehicles = useMemo(() => {
    if (hasInvalidPriceRange) return [];

    const normalizedSearch = normalizeText(filters.search.trim());
    const results = vehicles.filter((vehicle) => {
      const searchableData = normalizeText([
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        vehicle.description,
      ].join(' '));

      const matchesSearch = !normalizedSearch || searchableData.includes(normalizedSearch);
      const matchesBrand = !filters.brand || vehicle.brand === filters.brand;
      const matchesMinPrice = minPrice === null || vehicle.price >= minPrice;
      const matchesMaxPrice = maxPrice === null || vehicle.price <= maxPrice;
      const matchesStock = !filters.inStockOnly || vehicle.stock > 0;

      return matchesSearch
        && matchesBrand
        && matchesMinPrice
        && matchesMaxPrice
        && matchesStock;
    });

    return results.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'year-desc':
          return (b.year || 0) - (a.year || 0);
        case 'name':
          return a.name.localeCompare(b.name, 'es');
        default: {
          const dateDifference = Date.parse(b.createdAt) - Date.parse(a.createdAt);
          return Number.isFinite(dateDifference) && dateDifference !== 0
            ? dateDifference
            : toFiniteNumber(b.id) - toFiniteNumber(a.id);
        }
      }
    });
  }, [filters, hasInvalidPriceRange, maxPrice, minPrice, sortBy, vehicles]);

  const activeFilterCount = [
    filters.search.trim(),
    filters.brand,
    filters.minPrice,
    filters.maxPrice,
    filters.inStockOnly,
  ].filter(Boolean).length;

  const updateFilter = ({ target }) => {
    const { name, type, checked, value } = target;
    setFilters((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSortBy('recent');
  };

  const resultLabel = `${filteredVehicles.length} ${filteredVehicles.length === 1 ? 'vehículo' : 'vehículos'}`;

  return (
    <div className="catalog-page">
      <main className="contenedor catalog-main">
        <header className="catalog-hero">
          <div className="catalog-hero__content">
            <span className="catalog-eyebrow">Inventario AutoMarket</span>
            <h1 id="catalogo-titulo">Encuentra el auto que sigue contigo</h1>
            <p>
              Explora nuestro inventario, compara precios y guarda tus favoritos en
              tu selección para cotizarlos cuando estés listo.
            </p>
          </div>
          <div className="catalog-hero__summary" aria-label="Resumen del inventario">
            <FaCarSide aria-hidden="true" />
            <strong>{vehicles.length}</strong>
            <span>{vehicles.length === 1 ? 'vehículo publicado' : 'vehículos publicados'}</span>
          </div>
        </header>

        <section className="catalog-filters" aria-labelledby="filter-title">
          <div className="catalog-filters__header">
            <div>
              <span className="catalog-filters__eyebrow">
                <FaSlidersH aria-hidden="true" /> Ajusta tu búsqueda
              </span>
              <h2 id="filter-title">Filtros del catálogo</h2>
            </div>
            {activeFilterCount > 0 && (
              <button className="catalog-filters__clear" type="button" onClick={clearFilters}>
                <FaTimes aria-hidden="true" />
                Limpiar filtros ({activeFilterCount})
              </button>
            )}
          </div>

          <form className="catalog-filter-form" onSubmit={(event) => event.preventDefault()}>
            <div className="catalog-field catalog-field--search">
              <label htmlFor="catalog-search">Marca, modelo o año</label>
              <div className="catalog-field__control">
                <FaSearch className="catalog-field__icon" aria-hidden="true" />
                <input
                  id="catalog-search"
                  name="search"
                  type="search"
                  placeholder="Ej. Toyota Corolla"
                  value={filters.search}
                  onChange={updateFilter}
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="catalog-field">
              <label htmlFor="catalog-brand">Marca</label>
              <div className="catalog-field__control">
                <FaFilter className="catalog-field__icon" aria-hidden="true" />
                <select
                  id="catalog-brand"
                  name="brand"
                  value={filters.brand}
                  onChange={updateFilter}
                >
                  <option value="">Todas las marcas</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="catalog-field catalog-field--price">
              <label htmlFor="catalog-min-price">Precio mínimo</label>
              <div className="catalog-field__control catalog-field__control--price">
                <span className="catalog-field__prefix" aria-hidden="true">$</span>
                <input
                  id="catalog-min-price"
                  name="minPrice"
                  type="number"
                  min="0"
                  step="100000"
                  inputMode="numeric"
                  placeholder="Sin mínimo"
                  value={filters.minPrice}
                  onChange={updateFilter}
                  aria-invalid={hasInvalidPriceRange}
                  aria-describedby={hasInvalidPriceRange ? 'catalog-price-error' : undefined}
                />
              </div>
            </div>

            <div className="catalog-field catalog-field--price">
              <label htmlFor="catalog-max-price">Precio máximo</label>
              <div className="catalog-field__control catalog-field__control--price">
                <span className="catalog-field__prefix" aria-hidden="true">$</span>
                <input
                  id="catalog-max-price"
                  name="maxPrice"
                  type="number"
                  min="0"
                  step="100000"
                  inputMode="numeric"
                  placeholder="Sin máximo"
                  value={filters.maxPrice}
                  onChange={updateFilter}
                  aria-invalid={hasInvalidPriceRange}
                  aria-describedby={hasInvalidPriceRange ? 'catalog-price-error' : undefined}
                />
              </div>
            </div>

            <div className="catalog-field">
              <label htmlFor="catalog-sort">Ordenar por</label>
              <div className="catalog-field__control">
                <FaSortAmountDown className="catalog-field__icon" aria-hidden="true" />
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="recent">Más recientes</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="year-desc">Año más nuevo</option>
                  <option value="name">Nombre A–Z</option>
                </select>
              </div>
            </div>

            <label className="catalog-stock-filter" htmlFor="catalog-in-stock">
              <input
                id="catalog-in-stock"
                name="inStockOnly"
                type="checkbox"
                checked={filters.inStockOnly}
                onChange={updateFilter}
              />
              <span className="catalog-stock-filter__box" aria-hidden="true" />
              <span>
                <strong>Entrega disponible</strong>
                <small>Mostrar solo vehículos con stock</small>
              </span>
            </label>
          </form>

          {hasInvalidPriceRange && (
            <p id="catalog-price-error" className="catalog-filter-error" role="alert">
              El precio mínimo no puede ser mayor que el precio máximo.
            </p>
          )}
        </section>

        <section className="catalog-results" aria-labelledby="catalog-results-title" aria-busy={loading}>
          <header className="catalog-results__header">
            <div>
              <span className="catalog-results__eyebrow">Selección disponible</span>
              <h2 id="catalog-results-title">{loading ? 'Cargando inventario' : resultLabel}</h2>
            </div>
            {!loading && !error && (
              <p className="catalog-results__count" role="status" aria-live="polite">
                Mostrando {filteredVehicles.length} de {vehicles.length}
              </p>
            )}
          </header>

          {loading && (
            <div className="catalog-loading" role="status" aria-label="Cargando vehículos">
              <span className="catalog-sr-only">Cargando vehículos...</span>
              <div className="catalog-grid" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <article className="product-card product-card--skeleton" key={index}>
                    <div className="product-card__skeleton-image" />
                    <div className="product-card__skeleton-line product-card__skeleton-line--short" />
                    <div className="product-card__skeleton-line" />
                    <div className="product-card__skeleton-line product-card__skeleton-line--button" />
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="catalog-state catalog-state--error" role="alert">
              <span className="catalog-state__icon"><FaRedoAlt aria-hidden="true" /></span>
              <h3>No pudimos abrir el catálogo</h3>
              <p>{error}</p>
              <button type="button" className="catalog-state__action" onClick={() => setRequestKey((key) => key + 1)}>
                <FaRedoAlt aria-hidden="true" /> Volver a intentar
              </button>
            </div>
          )}

          {!loading && !error && filteredVehicles.length > 0 && (
            <div className="catalog-grid">
              {filteredVehicles.map((vehicle) => (
                <ProductCard
                  key={vehicle.id}
                  id={vehicle.id}
                  name={vehicle.name}
                  brand={vehicle.brand}
                  model={vehicle.model}
                  year={vehicle.year}
                  price={vehicle.price}
                  stock={vehicle.stock}
                  image={vehicle.image}
                  description={vehicle.description}
                />
              ))}
            </div>
          )}

          {!loading && !error && filteredVehicles.length === 0 && (
            <div className="catalog-state catalog-state--empty">
              <span className="catalog-state__icon"><FaCarSide aria-hidden="true" /></span>
              <h3>{vehicles.length === 0 ? 'Pronto llegarán nuevos vehículos' : 'No encontramos coincidencias'}</h3>
              <p>
                {vehicles.length === 0
                  ? 'Todavía no hay vehículos publicados. Vuelve a revisar el catálogo más adelante.'
                  : 'Prueba con otra marca, amplía el rango de precio o limpia los filtros activos.'}
              </p>
              {vehicles.length > 0 && activeFilterCount > 0 && (
                <button type="button" className="catalog-state__action" onClick={clearFilters}>
                  <FaTimes aria-hidden="true" /> Ver todo el inventario
                </button>
              )}
            </div>
          )}
        </section>
      </main>

    </div>
  );
}
