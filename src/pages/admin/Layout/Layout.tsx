import { useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiArrowUpRight, FiCalendar, FiFilm, FiGrid, FiLogOut, FiMenu,
  FiMonitor, FiStar, FiUsers, FiX,
} from "react-icons/fi";
import { useAuthStore } from "../../../store/auth.store";
import styles from "./Layout.module.css";

const groups = [
  { label: "General", links: [{ to: "/admin", label: "Resumen", icon: FiGrid }] },
  {
    label: "Programación",
    links: [
      { to: "/admin/movies", label: "Películas", icon: FiFilm },
      { to: "/admin/mvp-movies", label: "Destacadas", icon: FiStar },
      { to: "/admin/rooms", label: "Salas", icon: FiMonitor },
      { to: "/admin/sessions", label: "Sesiones", icon: FiCalendar },
    ],
  },
  { label: "Acceso", links: [{ to: "/admin/users", label: "Usuarios", icon: FiUsers }] },
];

export function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const name = user?.name || user?.email;
  const menuButton = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLElement>(null);

  return (
    <div className={styles.adminContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}><FiFilm aria-hidden="true" /></span>
          <span>Cineverse <small>Administración</small></span>
        </div>
        <button
          ref={menuButton}
          className={styles.menuButton}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="admin-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          <span>Menú</span>
        </button>
        <nav id="admin-navigation" aria-label="Administración" className={styles.nav}
          data-open={menuOpen}
          onKeyDown={(event) => {
            if (event.key === "Escape" && menuOpen) {
              setMenuOpen(false);
              menuButton.current?.focus();
            }
          }}
        >
          {groups.map(({ label, links }) => (
            <div key={label} className={styles.navGroup}>
              <p>{label}</p>
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === "/admin"} onClick={() => {
                  if (menuOpen) content.current?.focus();
                  setMenuOpen(false);
                }}>
                  <Icon aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <button className={styles.headerButton} type="button" onClick={() => navigate("/")}>
            <FiArrowUpRight aria-hidden="true" /> <span>Volver a la web</span>
          </button>
          <div className={styles.account}>
            <div className={styles.userBox}>
              <span title={name}>{name}</span>
              <small>Admin</small>
            </div>
            <button className={styles.headerButton} type="button" onClick={() => { logout(); navigate("/"); }}>
              <FiLogOut aria-hidden="true" /> <span>Cerrar sesión</span>
            </button>
          </div>
        </header>
        <main ref={content} className={styles.content} tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  );
}
