import { useAuth } from "../auth/AuthContext";

function AccountPage() {
  const { session } = useAuth();

  return (
    <section className="page-grid">
      <article className="surface">
        <h1>Cuenta</h1>
        <div className="account-list">
          <div>
            <span className="label">Correo</span>
            <strong>{session.email}</strong>
          </div>
          <div>
            <span className="label">Sesion iniciada</span>
            <strong>{new Date(session.loggedAt).toLocaleString()}</strong>
          </div>
          <div>
            <span className="label">Rol</span>
            <strong>Administrador</strong>
          </div>
        </div>
      </article>
    </section>
  );
}

export default AccountPage;
