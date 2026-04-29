import { NavLink } from "react-router-dom";

function NotFoundPage() {
  return (
    <section className="page-grid">
      <article className="surface">
        <h1>Pagina no encontrada</h1>
        <p className="muted">La ruta solicitada no existe.</p>
        <NavLink className="btn btn-primary" to="/">
          Volver al inicio
        </NavLink>
      </article>
    </section>
  );
}

export default NotFoundPage;
