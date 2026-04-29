import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AccountPage from "./pages/AccountPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import OrdersPage from "./pages/OrdersPage";
import ProductsPage from "./pages/ProductsPage";

const LOCAL_STORAGE_SESSION_KEY = "ecommerce.session.local";
const TAB_STORAGE_SESSION_KEY = "ecommerce.session.tab";
const LEGACY_STORAGE_KEY = "ecommerce.session";

function parseSession(rawValue) {
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (!parsed?.email) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readStoredSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const localSession = parseSession(
    window.localStorage.getItem(LOCAL_STORAGE_SESSION_KEY)
  );
  if (localSession) {
    return { ...localSession, rememberMe: true };
  }

  const tabSession = parseSession(
    window.sessionStorage.getItem(TAB_STORAGE_SESSION_KEY)
  );
  if (tabSession) {
    return { ...tabSession, rememberMe: false };
  }

  const legacySession = parseSession(window.localStorage.getItem(LEGACY_STORAGE_KEY));
  if (legacySession) {
    return { ...legacySession, rememberMe: true };
  }

  return null;
}

function App() {
  const [session, setSession] = useState(readStoredSession);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (session) {
      if (session.rememberMe) {
        window.localStorage.setItem(
          LOCAL_STORAGE_SESSION_KEY,
          JSON.stringify(session)
        );
        window.sessionStorage.removeItem(TAB_STORAGE_SESSION_KEY);
      } else {
        window.sessionStorage.setItem(
          TAB_STORAGE_SESSION_KEY,
          JSON.stringify(session)
        );
        window.localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
      }
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return;
    }

    window.localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
    window.sessionStorage.removeItem(TAB_STORAGE_SESSION_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  }, [session]);

  const authValue = useMemo(
    () => ({
      session,
      isLoggedIn: Boolean(session),
      login(email, rememberMe = true) {
        setSession({
          email,
          loggedAt: new Date().toISOString(),
          rememberMe
        });
      },
      logout() {
        setSession(null);
      }
    }),
    [session]
  );

  return (
    <AuthProvider value={authValue}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
