import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import presentation from "../../../components/MoviePresentation/MoviePresentation.module.css";
import styles from "./MyData.module.css";
import { useAuthStore } from "../../../store/auth.store";

export default function MyData() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Mis datos</h1>
        <p>Información personal y acceso a tu cuenta Cineverse.</p>
      </header>

      {user ? (
        <div className={styles.sections}>
          <section className={styles.card} aria-labelledby="account-heading">
            <h2 id="account-heading"><HiOutlineMail aria-hidden="true" /> Datos de la cuenta</h2>
            <dl className={styles.details}>
              <div>
                <dt>Nombre de usuario</dt>
                <dd>{user.email.split("@")[0]}</dd>
              </div>
              <div>
                <dt>Correo electrónico</dt>
                <dd>{user.email}</dd>
              </div>
            </dl>
          </section>
          <section className={styles.card} aria-labelledby="security-heading">
            <h2 id="security-heading"><HiOutlineLockClosed aria-hidden="true" /> Seguridad</h2>
            <dl className={styles.details}>
              <div>
                <dt>Contraseña</dt>
                <dd><span aria-hidden="true">••••••••</span><span className={presentation.visuallyHidden}>Oculta</span></dd>
              </div>
            </dl>
            <button type="button" className={styles.password} disabled>Cambiar contraseña</button>
            <p className={styles.note}>El cambio de contraseña no está disponible desde aquí.</p>
          </section>
        </div>
      ) : (
        <section className={styles.card}>
          <h2>Inicia sesión para ver tus datos</h2>
          <p className={styles.note}>Puedes acceder desde el menú superior.</p>
        </section>
      )}
    </div>
  );
}
