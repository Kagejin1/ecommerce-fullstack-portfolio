import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const menuItems = [
  { label: "Inicio", to: "/" },
  { label: "Productos", to: "/products" },
  { label: "Pedidos", to: "/orders" },
  { label: "Cuenta", to: "/account" }
];

function AppLayout() {
  const { isLoggedIn, session, logout } = useAuth();
  const location = useLocation();
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setIsRouteLoading(true);
    const timeoutId = window.setTimeout(() => {
      setIsRouteLoading(false);
    }, 220);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [location.pathname, location.search]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="content-wrap header-wrap">
          <div className="brand-block">
            <span className="brand-title">Ecommerce</span>
          </div>

          <nav className="top-nav" aria-label="Main menu">
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? "nav-link nav-link-active" : "nav-link"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            {isLoggedIn ? (
              <>
                <span className="user-tag">{session.email}</span>
                <button className="btn btn-outline" onClick={logout} type="button">
                  Cerrar Sesion
                </button>
              </>
            ) : (
              <NavLink className="btn btn-primary" to="/login">
                Iniciar Sesion
              </NavLink>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="content-wrap">
          {isRouteLoading ? <RouteLoadingSkeleton /> : <Outlet />}
        </div>
      </main>

      <footer className="app-footer">
        <div className="content-wrap footer-wrap">
          <span>Ecommerce Platform</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function RouteLoadingSkeleton() {
  return (
    <section className="page-grid page-skeleton">
      <article className="surface skeleton-card skeleton-lg" />
      <article className="surface skeleton-card skeleton-md" />
      <article className="surface skeleton-card skeleton-md" />
    </section>
  );
}

export default AppLayout;
