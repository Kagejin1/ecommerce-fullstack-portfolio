import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const DEMO_USER = "admin";
const DEMO_PASSWORD = "123456";

function LoginPage() {
  const { isLoggedIn, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fromPath =
    typeof location.state?.from === "string" && location.state.from !== "/login"
      ? location.state.from
      : "/products";

  if (isLoggedIn) {
    return <Navigate to={fromPath} replace />;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const normalizedUser = username.trim().toLowerCase();
      if (!normalizedUser) {
        throw new Error("Ingresa un usuario valido");
      }
      if (
        normalizedUser !== DEMO_USER ||
        password.trim() !== DEMO_PASSWORD
      ) {
        throw new Error("Usuario o clave incorrectos");
      }

      login(normalizedUser, true);
      navigate(fromPath, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-screen">
      <article className="auth-card-centered">
        <div className="auth-logo" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">
          Glad to see you again. Login to your account below.
        </p>

        <form className="form-stack auth-form" onSubmit={onSubmit}>
          <label className="field">
            <span>Usuario</span>
            <input
              autoComplete="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="enter username..."
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="enter password..."
              required
            />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary auth-submit" disabled={submitting} type="submit">
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-bottom-text">
          Dont have an account?{" "}
          <button className="text-button" type="button">
            Sign up for Free
          </button>
        </p>
      </article>
    </section>
  );
}

export default LoginPage;
