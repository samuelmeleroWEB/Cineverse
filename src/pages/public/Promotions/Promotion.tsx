import { useLayoutEffect, useRef, useState } from "react";
import Artwork from "../../../components/Artwork/Artwork";
import styles from "./promotion.module.css";
import midweekImage from "./assets/2x1entradas.webp";
import advanceImage from "./assets/entradasdescuento.webp";
import familyImage from "./assets/diafamilia.webp";
import clubImage from "./assets/tarjetaclub.webp";

const campaigns = [
  {
    image: midweekImage,
    title: "2×1 en entradas los miércoles",
    summary: "Compra una entrada y llévate otra gratis los miércoles en sesiones estándar.",
    action: "Más información",
    details: "Disponible en compras por internet y en taquilla. Esta promoción no es acumulable a otras ofertas.",
    conditions: [
      "Válida únicamente los miércoles.",
      "Aplicable a entradas de precio general.",
      "No incluye salas especiales, como 4DX o ScreenX.",
    ],
  },
  {
    image: advanceImage,
    title: "Entradas anticipadas con descuento",
    summary: "Ahorra hasta un 20 % al comprar con antelación tus entradas para estrenos seleccionados.",
    action: "Ver condiciones",
    details: "Consigue hasta un 20 % de descuento al comprar con antelación tus entradas para los estrenos del mes.",
    conditions: [
      "Válida para estrenos seleccionados.",
      "El descuento se aplica directamente al precio.",
      "Plazas limitadas por sesión.",
    ],
  },
  {
    image: familyImage,
    title: "Domingos de cine en familia",
    summary: "Entradas infantiles a precio reducido y packs familiares en sesiones seleccionadas.",
    action: "Ver detalles",
    details: "Los domingos, disfruta de programación familiar, precios reducidos en entradas infantiles y packs de palomitas y bebidas.",
    conditions: [
      "Válida solo en sesiones familiares.",
      "Consulta los horarios y las películas disponibles.",
      "Descuento en combos familiares en barra.",
    ],
  },
];

export function Promotion() {
  const [active, setActive] = useState<(typeof campaigns)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    if (active && !dialog.current?.open) dialog.current?.showModal();
  }, [active]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Promociones</h1>
        <p>Descubre las ofertas de entradas y las ventajas del Club Cineverse.</p>
      </header>

      <section aria-label="Promociones destacadas" className={styles.grid}>
        {campaigns.map((campaign, index) => (
          <article className={styles.card} key={campaign.image}>
            <Artwork src={campaign.image} className={styles.media} loading={index === 0 ? "eager" : "lazy"} />
            <div className={styles.cardBody}>
              <h2>{campaign.title}</h2>
              <p>{campaign.summary}</p>
              <button type="button" className={styles.action} aria-haspopup="dialog"
                onClick={() => setActive(campaign)}>
                {campaign.action}
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.club} aria-labelledby="club-heading">
        <Artwork src={clubImage} className={styles.clubMedia} />
        <div className={styles.clubBody}>
          <h2 id="club-heading">Club Cineverse</h2>
          <p>Regístrate gratis, acumula puntos al comprar entradas y canjéalos por descuentos, invitaciones y otras ventajas.</p>
          <ul>
            <li>1 punto por cada euro gastado en entradas.</li>
            <li>Canjea tus puntos por entradas gratis o mejoras de categoría en sala.</li>
            <li>Acceso anticipado a estrenos y eventos especiales.</li>
          </ul>
          <button className={styles.primary} type="button">Unirme al Club Cineverse</button>
          <p className={styles.note}>Solo necesitas un correo electrónico.</p>
          <dl className={styles.stats}>
            <div><dt>Miembros activos</dt><dd>+5.000</dd></div>
            <div><dt>Entradas con descuento</dt><dd>120.000</dd></div>
            <div><dt>Valoración media</dt><dd>4,8 ★</dd></div>
          </dl>
        </div>
      </section>

      <section className={styles.subscribe} aria-labelledby="subscribe-heading">
        <div>
          <h2 id="subscribe-heading">Ofertas en tu correo</h2>
          <p>Recibe promociones, preestrenos y novedades de Cineverse.</p>
        </div>
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="promotion-email">Correo electrónico</label>
          <div className={styles.formControls}>
            <input id="promotion-email" name="email" type="email" autoComplete="email" required />
            <button className={styles.primary} type="submit">Suscribirme</button>
          </div>
        </form>
      </section>

      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="campaign-title"
        aria-describedby="campaign-description"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => { if (!dialog.current?.open) setActive(null); }}
      >
        {active && (
          <div className={styles.dialogBody}>
            <div className={styles.dialogHeader}>
              <h2 id="campaign-title">{active.title}</h2>
              <button type="button" className={styles.close} aria-label="Cerrar detalles"
                onKeyDown={(event) => { if (event.key === "Tab") event.preventDefault(); }}
                onClick={() => dialog.current?.close()}>×</button>
            </div>
            <p id="campaign-description">{active.details}</p>
            <h3>Condiciones</h3>
            <ul>{active.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
          </div>
        )}
      </dialog>
    </div>
  );
}
