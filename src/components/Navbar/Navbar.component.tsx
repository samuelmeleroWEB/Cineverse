import { Link, NavLink, useLocation } from "react-router-dom";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import estilos from "./Navbar.module.css";
import { useAuthStore } from "../../store/auth.store";
import { useCartStore } from "../../store/cart.store";
import { CgShoppingCart } from "react-icons/cg";
import { FaUserCircle } from "react-icons/fa";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";

function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return ref;
}

type AuthMode = "login" | "register";
type PanelMode = "nav" | "user" | null;
const NAV_LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/billboard", label: "Cartelera" },
  { to: "/promotions", label: "Promociones" },
  { to: "/menus", label: "Menús" },
];

export default function Navbar() {
  const location = useLocation();

  const totalItems = useCartStore((s) => s.totalItems());
  const { user, token, login, register, logout, status } = useAuthStore();

  // Modal Auth unificado
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<{ message: string; field?: "email" | "password" } | null>(null);

  // Panel lateral (nav o user)
  const [panelMode, setPanelMode] = useState<PanelMode>(null);
  const [panelPath, setPanelPath] = useState(location.pathname);
  if (panelPath !== location.pathname) {
    setPanelPath(location.pathname);
    setPanelMode(null);
  }
  const panelRef = useModalDialog(panelMode !== null);
  const authRef = useModalDialog(authMode !== null);

  const authenticated = !!token;

  // Usamos usememo para memorizar el nombre del usuario que es su correo antes del @. se vuelve a ejecutar cuando cambies el usuario
  const displayName = useMemo(() => {
    return user?.name?.split(" ")[0] || (user?.email ? user.email.split("@")[0] : "");
  }, [user]);

  const isAdmin = user?.role === "admin";

// usamos callback para evitar renders inncesarios
  const resetAuthFields = useCallback(() => { //limpia los campos del formulario
    setEmail("");
    setPassword("");
    setAuthError(null);
  }, []);

  const closeAuthModal = useCallback(() => { // cerramos el modal login/registro
    authRef.current?.close();
    setAuthMode(null);
    resetAuthFields();
  }, [authRef, resetAuthFields]);

  const openAuthModal = useCallback((mode: AuthMode) => { // decide si es login o register
    setAuthError(null);
    setAuthMode(mode);
  }, []);

  const validateAuth = useCallback(() => { //validamos el formulario antes de enviar
    if (!email.trim()) {
      setAuthError({ field: "email", message: "Introduce tu correo electrónico." });
      return false;
    }
    if (!password.trim()) {
      setAuthError({ field: "password", message: "Introduce tu contraseña." });
      return false;
    }
    return true;
  }, [email, password]);

  const handleAuthSubmit = useCallback(async () => { //submit principal
    if (!authMode) return;
    if (!validateAuth()) return;
    setAuthError(null);

    try {
      if (authMode === "login") await login(email, password);
      if (authMode === "register") await register(email, password);
      closeAuthModal();
    } catch {
      setAuthError({ message: authMode === "login"
        ? "No se ha podido iniciar sesión. Revisa el correo y la contraseña e inténtalo de nuevo."
        : "No se ha podido completar el registro. Revisa los datos e inténtalo de nuevo." });
    }
  }, [authMode, closeAuthModal, email, login, password, register, validateAuth]);

  const togglePanel = useCallback((mode: Exclude<PanelMode, null>) => {
    setPanelMode((prev) => (prev === mode ? null : mode));
  }, []);

  const closePanel = useCallback(() => {
    panelRef.current?.close();
    setPanelMode(null);
  }, [panelRef]);

  const handleLogout = useCallback(() => {
    logout();
    closePanel();
  }, [logout, closePanel]);

  const panelTitle = panelMode === "nav" ? "Menú" : "Tu cuenta";

  return (
    <>
      {/* NAVBAR */}
      <nav className={estilos.navbar} aria-label="Navegación principal">
        <div className={estilos.bar}>
          <Link to="/" className={estilos.brand}>
            CINEVERSE
          </Link>

          {/* LINKS DESKTOP */}
          <div className={estilos.navLinks}>
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} className={estilos.enlaces} to={l.to} end={l.to === "/"}>
                {l.label}
              </NavLink>
            ))}
          </div>

          {/* ZONA DERECHA */}
          <div className={estilos.right}>
            {/* CARRITO */}
            <Link to="/cart" className={estilos.cartLink} aria-label="Ir al carrito">
              <CgShoppingCart size={25} />
              {totalItems > 0 && <span className={estilos.cartBadge}>{totalItems}</span>}
            </Link>

            {/* AUTH / USER DESKTOP */}
            <div className={estilos.actions}>
              {authenticated ? (
                <button
                  className={estilos.userButton}
                  onClick={() => togglePanel("user")}
                  type="button"
                  aria-label="Abrir panel de usuario"
                >
                  <FaUserCircle size={22} className={estilos.userIcon} />
                  <span className={estilos.userName}>{displayName}</span>
                </button>
              ) : (
                <div className={estilos.authButtons}>
                  <button className={estilos.login} onClick={() => openAuthModal("login")} type="button">
                    Iniciar sesión
                  </button>
                  <button className={`${estilos.login} ${estilos.register}`} onClick={() => openAuthModal("register")} type="button">
                    Registrarse
                  </button>
                </div>
              )}
            </div>

            {/* MOBILE ICONS */}
            <div className={estilos.mobileActions}>
              {/* Usuario: icono */}
              {authenticated ? (
                <button
                  className={estilos.iconBtn}
                  onClick={() => togglePanel("user")}
                  type="button"
                  aria-label="Abrir panel de usuario"
                >
                  <FaUserCircle size={24} />
                </button>
              ) : (
                <button
                  className={estilos.iconBtn}
                  onClick={() => openAuthModal("login")}
                  type="button"
                  aria-label="Iniciar sesión"
                >
                  <FaUserCircle size={24} />
                </button>
              )}

              {/* Hamburguesa */}
              <button
                className={estilos.iconBtn}
                onClick={() => togglePanel("nav")}
                type="button"
                aria-label={panelMode === "nav" ? "Cerrar menú" : "Abrir menú"}
              >
                {panelMode === "nav" ? <HiOutlineX size={26} /> : <HiOutlineMenuAlt3 size={26} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* PANEL LATERAL (nav o user) */}
      {panelMode && (
        <dialog
          ref={panelRef}
          className={estilos.panelOverlay}
          aria-labelledby="navigation-panel-title"
          onClick={(e) => { if (e.target === e.currentTarget) closePanel(); }}
          onCancel={(e) => { e.preventDefault(); closePanel(); }}
        >
          <div className={estilos.panel}>
            <div className={estilos.panelTop}>
              <p id="navigation-panel-title" className={estilos.panelTitle}>{panelTitle}</p>
              <button className={estilos.panelClose} onClick={closePanel} type="button" aria-label="Cerrar panel">
                <HiOutlineX size={22} />
              </button>
            </div>

            {panelMode === "nav" && (
              <nav className={estilos.panelNav}>
                {NAV_LINKS.map((l) => (
                  <NavLink key={l.to} to={l.to} className={estilos.panelLink} end={l.to === "/"} onClick={closePanel}>
                    {l.label}
                  </NavLink>
                ))}
                {!authenticated && (
                  <button className={`${estilos.login} ${estilos.register}`} type="button" onClick={() => {
                    closePanel();
                    openAuthModal("register");
                  }}>
                    Registrarse
                  </button>
                )}
              </nav>
            )}

            {panelMode === "user" && authenticated && (
              <>
                <header className={estilos.userMenuHeader}>
                  <FaUserCircle size={34} />
                  <div>
                    <p className={estilos.userMenuHello}>Hola,</p>
                    <p className={estilos.userMenuName}>{displayName}</p>
                  </div>
                </header>

                <nav className={estilos.panelNav}>
                  <Link to="/my-bookings" className={estilos.panelLink}>
                    Mis reservas
                  </Link>
                  <Link to="/my-data" className={estilos.panelLink}>
                    Mis datos
                  </Link>

                  {isAdmin && (
                    <Link to="/admin" className={estilos.panelLink}>
                      Panel de administración
                    </Link>
                  )}

                  <button className={estilos.logoutBtn} onClick={handleLogout} type="button">
                    Cerrar sesión
                  </button>
                </nav>
              </>
            )}
          </div>
        </dialog>
      )}

      {/* MODAL AUTH (login/register) */}
      {authMode && (
        <dialog
          ref={authRef}
          className={estilos.overlay}
          aria-labelledby="auth-modal-title"
          onClick={(e) => { if (e.target === e.currentTarget) closeAuthModal(); }}
          onCancel={(e) => { e.preventDefault(); closeAuthModal(); }}
        >
          <div className={estilos.modal}>
            <div className={estilos.authArt} aria-hidden="true">
              <span>Cineverse</span>
            </div>
            <div className={estilos.authContent}>
              <button className={estilos.closeBtn} onClick={closeAuthModal} type="button" aria-label="Cerrar diálogo">
                ×
              </button>

              <h2 id="auth-modal-title" className={estilos.modalTitle}>
                {authMode === "login" ? "Iniciar sesión" : "Crear cuenta"}
              </h2>

              <form
                className={estilos.form}
                aria-busy={status === "loading"}
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAuthSubmit();
                }}
              >
                <label htmlFor="auth-email">Correo electrónico</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  aria-invalid={authError?.field === "email" || undefined}
                  aria-describedby={authError?.field === "email" ? "auth-error" : undefined}
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setAuthError(null); }}
                  required
                />
                <label htmlFor="auth-password">Contraseña</label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={authMode === "login" ? "current-password" : "new-password"}
                  aria-invalid={authError?.field === "password" || undefined}
                  aria-describedby={authError?.field === "password" ? "auth-error" : undefined}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setAuthError(null); }}
                  required
                />

                {authError && <p id="auth-error" className={estilos.error} role="alert">{authError.message}</p>}
                <button className={estilos.submitBtn} disabled={status === "loading"} type="submit">
                  {status === "loading"
                    ? (authMode === "login" ? "Iniciando sesión…" : "Creando cuenta…")
                    : authMode === "login"
                    ? "Iniciar sesión"
                    : "Crear cuenta"}
                </button>
              </form>

              <div className={estilos.modalLinks}>
                {authMode === "login" ? (
                  <p className={estilos.switchText}>
                    ¿No tienes cuenta?{" "}
                    <button className={estilos.switchBtn} onClick={() => openAuthModal("register")} type="button">
                      Regístrate
                    </button>
                  </p>
                ) : (
                  <p className={estilos.switchText}>
                    ¿Ya tienes cuenta?{" "}
                    <button className={estilos.switchBtn} onClick={() => openAuthModal("login")} type="button">
                      Inicia sesión
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
