import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FaBars,
  FaCarSide,
  FaSignOutAlt,
  FaShoppingBag,
  FaTachometerAlt,
  FaTimes,
  FaUserCircle,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

export default function Navbar() {
  const { items } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const count = useMemo(
    () => items.reduce((total, item) => total + item.qty, 0),
    [items]
  );

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="site-header__inner contenedor">
        <NavLink to="/" className="brand" aria-label="AutoMarket, ir al inicio">
          <span className="brand__mark" aria-hidden="true"><FaCarSide /></span>
          <span>Auto<span>Market</span></span>
        </NavLink>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <nav id="main-navigation" className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Navegación principal">
          <div className="main-nav__links">
            <NavLink to="/" end className={navClass}>Inicio</NavLink>
            <NavLink to="/catalogo" className={navClass}>Vehículos</NavLink>
            <NavLink to="/cotizar" className={navClass}>Cotizar</NavLink>
          </div>

          <div className="main-nav__actions">
            <NavLink to="/carrito" className={({ isActive }) => `cart-button${isActive ? ' active' : ''}`}>
              <FaShoppingBag aria-hidden="true" />
              <span>Selección</span>
              {count > 0 && <span className="cart-count" aria-label={`${count} vehículos`}>{count}</span>}
            </NavLink>

            {user ? (
              <div className="user-actions">
                {isAdmin && (
                  <NavLink to="/admin" className="admin-link">
                    <FaTachometerAlt aria-hidden="true" /> Panel
                  </NavLink>
                )}
                <span className="user-chip" title={user.email}>
                  <FaUserCircle aria-hidden="true" />
                  <span>{user.nombre?.split(' ')[0] || 'Usuario'}</span>
                </span>
                <button type="button" className="icon-button" onClick={handleLogout} title="Cerrar sesión" aria-label="Cerrar sesión">
                  <FaSignOutAlt />
                </button>
              </div>
            ) : (
              <div className="guest-actions">
                <NavLink to="/login" className="login-link">Ingresar</NavLink>
                <NavLink to="/registro" className="button button--small">Crear cuenta</NavLink>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
