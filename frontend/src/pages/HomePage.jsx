import { Activity, Package, ShoppingCart, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

const shortcutItems = [
  {
    label: "Productos",
    description: "Gestionar catalogo",
    to: "/products",
    icon: Package,
    tone: "tile-blue"
  },
  {
    label: "Pedidos",
    description: "Crear y revisar",
    to: "/orders",
    icon: ShoppingCart,
    tone: "tile-emerald"
  },
  {
    label: "Cuenta",
    description: "Perfil de acceso",
    to: "/account",
    icon: UserRound,
    tone: "tile-violet"
  },
  {
    label: "Inicio",
    description: "Estado general",
    to: "/",
    icon: Activity,
    tone: "tile-orange"
  }
];

function HomePage() {
  const [backendStatus, setBackendStatus] = useState("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadHealth() {
      try {
        const response = await fetch("/api/health");
        if (!response.ok) {
          throw new Error("backend unavailable");
        }
        const body = await response.json();
        if (!cancelled) {
          setBackendStatus(body.status || "unknown");
          setError("");
        }
      } catch (requestError) {
        if (!cancelled) {
          setBackendStatus("error");
          setError(requestError.message);
        }
      }
    }

    loadHealth();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="page-grid">
      <article className="surface">
        <h1>Panel Principal</h1>
        <p className="muted">Estado del backend: {backendStatus}</p>
        {error && <p className="error-text">{error}</p>}
      </article>

      <article className="surface">
        <h2>Accesos</h2>
        <div className="shortcut-grid">
          {shortcutItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to + item.label} className={`shortcut-tile ${item.tone}`} to={item.to}>
                <span className="shortcut-icon">
                  <Icon size={20} />
                </span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </NavLink>
            );
          })}
        </div>
      </article>
    </section>
  );
}

export default HomePage;
