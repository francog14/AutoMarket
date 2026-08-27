import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaBoxOpen,
  FaCar,
  FaEdit,
  FaEraser,
  FaExclamationTriangle,
  FaPlus,
  FaSave,
  FaSearch,
  FaSyncAlt,
  FaTrash,
} from "react-icons/fa";

const API_URL = "/api/autos";
const MAX_VEHICLE_YEAR = new Date().getFullYear() + 1;
const INITIAL_FORM = {
  marca: "",
  modelo: "",
  annio: "",
  precio: "",
  stock: "0",
  imagen: "",
  descripcion: "",
};

async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function getResponseError(response, data, fallback) {
  if (response.status >= 500) return fallback;
  return typeof data?.message === "string" && data.message.trim() ? data.message : fallback;
}

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toLocaleString("es-CL") : "—";
}

function vehicleToForm(auto) {
  return {
    marca: auto.marca ?? "",
    modelo: auto.modelo ?? "",
    annio: auto.annio ?? "",
    precio: auto.precio ?? "",
    stock: auto.stock ?? "0",
    imagen: auto.imagen ?? "",
    descripcion: auto.descripcion ?? "",
  };
}

const AdminPanel = () => {
  const [autos, setAutos] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idEditar, setIdEditar] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [listError, setListError] = useState("");
  const [loadingAutos, setLoadingAutos] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const formSectionRef = useRef(null);
  const marcaInputRef = useRef(null);

  const fetchAutos = useCallback(async (showLoading = true) => {
    if (showLoading) setLoadingAutos(true);
    setListError("");

    try {
      const response = await fetch(API_URL);
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(getResponseError(response, data, "No pudimos cargar el inventario."));
      }
      if (!Array.isArray(data)) {
        throw new Error("El servidor devolvió un inventario inválido.");
      }

      setAutos(data);
      return true;
    } catch (requestError) {
      setListError(
        requestError instanceof TypeError
          ? "No pudimos conectar con el servidor. Revisa que el backend esté activo."
          : requestError.message,
      );
      return false;
    } finally {
      if (showLoading) setLoadingAutos(false);
    }
  }, []);

  useEffect(() => {
    void fetchAutos();
  }, [fetchAutos]);

  const inventoryStats = useMemo(() => {
    return autos.reduce(
      (stats, auto) => {
        const stock = Number(auto.stock) || 0;
        stats.units += stock;
        if (stock === 0) stats.outOfStock += 1;
        if (stock > 0 && stock <= 2) stats.lowStock += 1;
        return stats;
      },
      { units: 0, outOfStock: 0, lowStock: 0 },
    );
  }, [autos]);

  const filteredAutos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");

    return autos.filter((auto) => {
      const stock = Number(auto.stock) || 0;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "available" && stock > 0) ||
        (stockFilter === "out" && stock === 0);
      const searchableText = [auto.marca, auto.modelo, auto.annio, auto.id]
        .filter((value) => value !== null && value !== undefined)
        .join(" ")
        .toLocaleLowerCase("es");

      return matchesStock && (!query || searchableText.includes(query));
    });
  }, [autos, search, stockFilter]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFormErrors((current) => ({ ...current, [name]: "" }));
  };

  const validateForm = () => {
    const errors = {};
    const year = Number(form.annio);
    const price = Number(form.precio);
    const stock = Number(form.stock);

    if (form.marca.trim().length < 2) {
      errors.marca = "Escribe una marca válida.";
    }
    if (form.modelo.trim().length < 1) {
      errors.modelo = "Escribe el modelo.";
    }
    if (!Number.isInteger(year) || year < 1900 || year > MAX_VEHICLE_YEAR) {
      errors.annio = "Ingresa un año entre 1900 y " + MAX_VEHICLE_YEAR + ".";
    }
    if (!Number.isFinite(price) || price <= 0) {
      errors.precio = "El precio debe ser mayor que 0.";
    }
    if (!Number.isInteger(stock) || stock < 0) {
      errors.stock = "El stock debe ser un número entero igual o mayor que 0.";
    }
    if (
      form.imagen.trim() &&
      !form.imagen.trim().startsWith("http://") &&
      !form.imagen.trim().startsWith("https://") &&
      !form.imagen.trim().startsWith("/")
    ) {
      errors.imagen = "Usa una URL que comience con http://, https:// o /.";
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFeedback({
        type: "error",
        message: "Revisa los campos marcados antes de guardar.",
      });
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setModoEdicion(false);
    setIdEditar(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const focusForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.requestAnimationFrame(() => marcaInputRef.current?.focus({ preventScroll: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || !validateForm()) return;

    const url = modoEdicion ? API_URL + "/" + idEditar : API_URL;
    const method = modoEdicion ? "PUT" : "POST";
    const payload = {
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      annio: Number(form.annio),
      precio: Number(form.precio),
      stock: Number(form.stock),
      imagen: form.imagen.trim(),
      descripcion: form.descripcion.trim(),
    };

    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getResponseError(
            response,
            data,
            modoEdicion ? "No pudimos actualizar el vehículo." : "No pudimos crear el vehículo.",
          ),
        );
      }

      const successMessage = modoEdicion
        ? "Vehículo actualizado correctamente."
        : "Vehículo agregado al inventario.";
      resetForm();
      await fetchAutos(false);
      setFeedback({ type: "success", message: successMessage });
    } catch (requestError) {
      setFeedback({
        type: "error",
        message:
          requestError instanceof TypeError
            ? "No pudimos conectar con el servidor. Revisa que el backend esté activo."
            : requestError.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async (auto) => {
    const vehicleName = [auto.marca, auto.modelo].filter(Boolean).join(" ");
    const confirmed = window.confirm(
      "¿Eliminar " +
        (vehicleName || "este vehículo") +
        "? Esta acción es permanente y no se puede deshacer.",
    );
    if (!confirmed || deletingId !== null) return;

    setDeletingId(auto.id);
    setFeedback(null);

    try {
      const response = await fetch(API_URL + "/" + auto.id, { method: "DELETE" });
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getResponseError(response, data, "No pudimos eliminar el vehículo."),
        );
      }

      setAutos((current) => current.filter((item) => item.id !== auto.id));
      if (idEditar === auto.id) resetForm();
      setFeedback({
        type: "success",
        message: (vehicleName || "El vehículo") + " fue eliminado del inventario.",
      });
    } catch (requestError) {
      setFeedback({
        type: "error",
        message:
          requestError instanceof TypeError
            ? "No pudimos conectar con el servidor. Revisa que el backend esté activo."
            : requestError.message,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleEditar = (auto) => {
    setModoEdicion(true);
    setIdEditar(auto.id);
    setForm(vehicleToForm(auto));
    setFormErrors({});
    setFeedback({
      type: "info",
      message: "Editando " + [auto.marca, auto.modelo].filter(Boolean).join(" ") + ".",
    });
    focusForm();
  };

  const handleNewVehicle = () => {
    resetForm();
    setFeedback(null);
    focusForm();
  };

  const handleReload = async () => {
    setFeedback(null);
    const loaded = await fetchAutos();
    if (loaded) {
      setFeedback({ type: "success", message: "Inventario actualizado." });
    }
  };

  return (
    <main className="contenedor admin-page" aria-labelledby="admin-title">
      <header className="admin-hero">
        <div className="admin-hero__copy">
          <span className="admin-eyebrow">Panel de administración</span>
          <h1 id="admin-title" className="admin-header">
            Gestión de inventario
          </h1>
          <p className="admin-subtitle">
            Agrega vehículos, actualiza su información y controla las unidades disponibles.
          </p>
        </div>
        <button type="button" className="action-btn btn-save admin-primary-action" onClick={handleNewVehicle}>
          <FaPlus aria-hidden="true" />
          Nuevo vehículo
        </button>
      </header>

      <section className="admin-stats" aria-label="Resumen del inventario">
        <article className="admin-stat-card">
          <FaCar className="admin-stat-card__icon" aria-hidden="true" />
          <div>
            <span className="admin-stat-card__label">Modelos publicados</span>
            <strong className="admin-stat-card__value">{autos.length}</strong>
          </div>
        </article>
        <article className="admin-stat-card">
          <FaBoxOpen className="admin-stat-card__icon" aria-hidden="true" />
          <div>
            <span className="admin-stat-card__label">Unidades disponibles</span>
            <strong className="admin-stat-card__value">{inventoryStats.units}</strong>
          </div>
        </article>
        <article className="admin-stat-card admin-stat-card--warning">
          <FaExclamationTriangle className="admin-stat-card__icon" aria-hidden="true" />
          <div>
            <span className="admin-stat-card__label">Sin stock</span>
            <strong className="admin-stat-card__value">{inventoryStats.outOfStock}</strong>
            {inventoryStats.lowStock > 0 && (
              <small className="admin-stat-card__detail">
                {inventoryStats.lowStock} con stock bajo
              </small>
            )}
          </div>
        </article>
      </section>

      <div className="admin-feedback-region" aria-live="polite">
        {feedback && (
          <div
            className={"admin-notice admin-notice--" + feedback.type}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="admin-notice__close"
              onClick={() => setFeedback(null)}
              aria-label="Cerrar mensaje"
            >
              ×
            </button>
          </div>
        )}
      </div>

      <section ref={formSectionRef} className="admin-form-card" aria-labelledby="vehicle-form-title">
        <div className="admin-section-heading">
          <div>
            <span className="admin-section-kicker">
              {modoEdicion ? "Actualización de datos" : "Nuevo registro"}
            </span>
            <h2 id="vehicle-form-title">
              {modoEdicion ? "Editar vehículo" : "Agregar vehículo"}
            </h2>
          </div>
          {modoEdicion && <span className="admin-edit-badge">ID #{idEditar}</span>}
        </div>

        <form className="admin-form" onSubmit={handleSubmit} noValidate aria-busy={saving}>
          <div className="admin-form-grid">
            <div className="form-group admin-field">
              <label htmlFor="vehicle-brand">Marca</label>
              <input
                ref={marcaInputRef}
                id="vehicle-brand"
                className="admin-input"
                name="marca"
                placeholder="Ej. Toyota"
                value={form.marca}
                onChange={handleChange}
                maxLength="50"
                aria-invalid={Boolean(formErrors.marca)}
                aria-describedby={formErrors.marca ? "vehicle-brand-error" : undefined}
                disabled={saving}
                required
              />
              {formErrors.marca && (
                <span id="vehicle-brand-error" className="field-error" role="alert">
                  {formErrors.marca}
                </span>
              )}
            </div>

            <div className="form-group admin-field">
              <label htmlFor="vehicle-model">Modelo</label>
              <input
                id="vehicle-model"
                className="admin-input"
                name="modelo"
                placeholder="Ej. Corolla"
                value={form.modelo}
                onChange={handleChange}
                maxLength="80"
                aria-invalid={Boolean(formErrors.modelo)}
                aria-describedby={formErrors.modelo ? "vehicle-model-error" : undefined}
                disabled={saving}
                required
              />
              {formErrors.modelo && (
                <span id="vehicle-model-error" className="field-error" role="alert">
                  {formErrors.modelo}
                </span>
              )}
            </div>

            <div className="form-group admin-field">
              <label htmlFor="vehicle-year">Año</label>
              <input
                id="vehicle-year"
                className="admin-input"
                name="annio"
                type="number"
                min="1900"
                max={MAX_VEHICLE_YEAR}
                step="1"
                placeholder={String(new Date().getFullYear())}
                value={form.annio}
                onChange={handleChange}
                aria-invalid={Boolean(formErrors.annio)}
                aria-describedby={formErrors.annio ? "vehicle-year-error" : undefined}
                disabled={saving}
                required
              />
              {formErrors.annio && (
                <span id="vehicle-year-error" className="field-error" role="alert">
                  {formErrors.annio}
                </span>
              )}
            </div>

            <div className="form-group admin-field">
              <label htmlFor="vehicle-price">Precio</label>
              <div className="admin-input-affix">
                <span className="admin-input-affix__symbol" aria-hidden="true">
                  $
                </span>
                <input
                  id="vehicle-price"
                  className="admin-input admin-input--currency"
                  name="precio"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="15000000"
                  value={form.precio}
                  onChange={handleChange}
                  aria-invalid={Boolean(formErrors.precio)}
                  aria-describedby={formErrors.precio ? "vehicle-price-error" : undefined}
                  disabled={saving}
                  required
                />
              </div>
              {formErrors.precio && (
                <span id="vehicle-price-error" className="field-error" role="alert">
                  {formErrors.precio}
                </span>
              )}
            </div>

            <div className="form-group admin-field">
              <label htmlFor="vehicle-stock">Stock disponible</label>
              <input
                id="vehicle-stock"
                className="admin-input"
                name="stock"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={form.stock}
                onChange={handleChange}
                aria-invalid={Boolean(formErrors.stock)}
                aria-describedby={formErrors.stock ? "vehicle-stock-error" : undefined}
                disabled={saving}
                required
              />
              {formErrors.stock && (
                <span id="vehicle-stock-error" className="field-error" role="alert">
                  {formErrors.stock}
                </span>
              )}
            </div>

            <div className="form-group admin-field">
              <label htmlFor="vehicle-image">URL de imagen</label>
              <input
                id="vehicle-image"
                className="admin-input"
                name="imagen"
                type="text"
                inputMode="url"
                placeholder="https://..."
                value={form.imagen}
                onChange={handleChange}
                aria-invalid={Boolean(formErrors.imagen)}
                aria-describedby={
                  formErrors.imagen
                    ? "vehicle-image-help vehicle-image-error"
                    : "vehicle-image-help"
                }
                disabled={saving}
              />
              <span id="vehicle-image-help" className="field-help">
                Usa una imagen horizontal y de buena calidad.
              </span>
              {formErrors.imagen && (
                <span id="vehicle-image-error" className="field-error" role="alert">
                  {formErrors.imagen}
                </span>
              )}
            </div>

            <div className="form-group admin-field admin-field--wide">
              <label htmlFor="vehicle-description">Descripción</label>
              <textarea
                id="vehicle-description"
                className="admin-input admin-textarea"
                name="descripcion"
                placeholder="Describe el equipamiento, estado y características principales…"
                value={form.descripcion}
                onChange={handleChange}
                rows="4"
                maxLength="1000"
                disabled={saving}
              />
              <span className="field-help admin-character-count">
                {form.descripcion.length}/1000 caracteres
              </span>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={resetForm}
              className="action-btn btn-clear"
              disabled={saving}
            >
              <FaEraser aria-hidden="true" />
              {modoEdicion ? "Cancelar edición" : "Limpiar campos"}
            </button>
            <button type="submit" className="action-btn btn-save" disabled={saving}>
              {modoEdicion ? <FaSave aria-hidden="true" /> : <FaPlus aria-hidden="true" />}
              {saving ? "Guardando…" : modoEdicion ? "Guardar cambios" : "Agregar vehículo"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-inventory" aria-labelledby="inventory-title">
        <div className="admin-section-heading admin-inventory__heading">
          <div>
            <span className="admin-section-kicker">Catálogo activo</span>
            <h2 id="inventory-title">Vehículos publicados</h2>
          </div>
          <span className="admin-result-count">
            {filteredAutos.length} de {autos.length}
          </span>
        </div>

        <div className="admin-toolbar">
          <div className="admin-search">
            <FaSearch className="admin-search__icon" aria-hidden="true" />
            <label htmlFor="inventory-search" className="sr-only">
              Buscar en el inventario
            </label>
            <input
              id="inventory-search"
              className="admin-search__input"
              type="search"
              placeholder="Buscar por marca, modelo, año o ID"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <label className="admin-filter">
            <span className="sr-only">Filtrar por disponibilidad</span>
            <select
              className="admin-filter__select"
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
            >
              <option value="all">Todo el inventario</option>
              <option value="available">Con stock</option>
              <option value="out">Sin stock</option>
            </select>
          </label>
          <button
            type="button"
            className="action-btn btn-clear admin-refresh"
            onClick={handleReload}
            disabled={loadingAutos}
          >
            <FaSyncAlt aria-hidden="true" />
            {loadingAutos ? "Actualizando…" : "Actualizar"}
          </button>
        </div>

        {listError && (
          <div className="admin-notice admin-notice--error admin-list-error" role="alert">
            <span>{listError}</span>
            <button type="button" className="admin-retry-button" onClick={handleReload}>
              Reintentar
            </button>
          </div>
        )}

        <div className="table-container" aria-busy={loadingAutos}>
          <table className="admin-table">
            <caption className="sr-only">Inventario de vehículos de AutoMarket</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Imagen</th>
                <th scope="col">Vehículo</th>
                <th scope="col">Año</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                <th scope="col" className="admin-table__actions-heading">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {loadingAutos ? (
                <tr>
                  <td colSpan="7" className="admin-table-state">
                    <span className="admin-loading-indicator" aria-hidden="true" />
                    Cargando inventario…
                  </td>
                </tr>
              ) : filteredAutos.length === 0 ? (
                <tr>
                  <td colSpan="7" className="admin-table-state">
                    <FaCar className="admin-empty-icon" aria-hidden="true" />
                    <strong>
                      {autos.length === 0
                        ? "Aún no hay vehículos publicados"
                        : "No encontramos coincidencias"}
                    </strong>
                    <span>
                      {autos.length === 0
                        ? "Agrega el primer vehículo usando el formulario."
                        : "Prueba otra búsqueda o cambia el filtro de stock."}
                    </span>
                  </td>
                </tr>
              ) : (
                filteredAutos.map((auto) => {
                  const stock = Number(auto.stock) || 0;
                  const vehicleName = [auto.marca, auto.modelo].filter(Boolean).join(" ");

                  return (
                    <tr key={auto.id} className={stock === 0 ? "admin-table__row--out" : undefined}>
                      <td data-label="ID">
                        <span className="admin-id">#{auto.id}</span>
                      </td>
                      <td data-label="Imagen">
                        {auto.imagen ? (
                          <img
                            src={auto.imagen}
                            alt={vehicleName || "Vehículo"}
                            className="product-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <span className="product-thumb-placeholder" aria-label="Sin imagen">
                            <FaCar aria-hidden="true" />
                          </span>
                        )}
                      </td>
                      <td data-label="Vehículo">
                        <div className="admin-vehicle">
                          <strong>{auto.marca}</strong>
                          <span>{auto.modelo}</span>
                          {auto.descripcion && (
                            <small className="admin-vehicle__description">{auto.descripcion}</small>
                          )}
                        </div>
                      </td>
                      <td data-label="Año">{auto.annio}</td>
                      <td data-label="Precio">
                        <strong className="admin-price">$ {formatPrice(auto.precio)}</strong>
                      </td>
                      <td data-label="Stock">
                        <span
                          className={
                            "admin-stock-badge " +
                            (stock > 0 ? "admin-stock-badge--available" : "admin-stock-badge--out")
                          }
                        >
                          {stock > 0 ? stock + " unidades" : "Sin stock"}
                        </span>
                      </td>
                      <td data-label="Acciones">
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => handleEditar(auto)}
                            className="action-btn btn-edit"
                            aria-label={"Editar " + (vehicleName || "vehículo")}
                            title="Editar vehículo"
                            disabled={deletingId !== null || saving}
                          >
                            <FaEdit aria-hidden="true" />
                            <span className="action-label">Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminar(auto)}
                            className="action-btn btn-delete"
                            aria-label={"Eliminar " + (vehicleName || "vehículo")}
                            title="Eliminar vehículo"
                            disabled={deletingId !== null || saving}
                          >
                            <FaTrash aria-hidden="true" />
                            <span className="action-label">
                              {deletingId === auto.id ? "Eliminando…" : "Eliminar"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};

export default AdminPanel;
