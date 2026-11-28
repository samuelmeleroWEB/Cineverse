import { useEffect, useState } from "react";
import { HiOutlineTicket } from "react-icons/hi";
import { getMyBookings, type Booking } from "../../../services/booking.services";
import presentation from "../../../components/MoviePresentation/MoviePresentation.module.css";
import styles from "./MyBookings.module.css";

const sessionFormat = new Intl.DateTimeFormat("es-ES", {
  day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
});
const bookingFormat = new Intl.DateTimeFormat("es-ES", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
});

function BookingDate({ date }: { date: string }) {
  const value = new Date(date);
  return Number.isNaN(value.getTime())
    ? "Fecha no disponible"
    : <time dateTime={date}>{bookingFormat.format(value)}</time>;
}

function BookingTicket({ booking }: { booking?: Booking }) {
  const placeholder = <span className={`${presentation.skeleton} ${styles.placeholder}`} />;
  const session = booking?.sessionDateTime;
  const menus = booking?.menus;

  return (
    <article className={styles.ticket} aria-hidden={booking ? undefined : true}>
      <div className={styles.ticketBody}>
        <p className={styles.status}>{booking ? "Próxima sesión" : placeholder}</p>
        <h2>{booking ? booking.movieTitle : placeholder}</h2>
        <dl className={styles.details}>
          <div>
            <dt>Sesión</dt>
            <dd>{booking && session ? <time dateTime={session}>{sessionFormat.format(new Date(session))}</time> : placeholder}</dd>
          </div>
          <div>
            <dt>Sala</dt>
            <dd>{booking ? booking.roomName : placeholder}</dd>
          </div>
          <div>
            <dt>Butacas</dt>
            <dd>{booking ? booking.seats?.join(", ") || "No especificadas" : placeholder}</dd>
          </div>
          {menus && menus.length > 0 && (
            <div className={styles.menus}>
              <dt>Menús</dt>
              <dd>{menus.map((menu) => `${menu.name} × ${menu.quantity ?? 1}`).join(" · ")}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className={styles.stub}>
        <HiOutlineTicket aria-hidden="true" />
        <dl>
          <dt>Fecha de reserva</dt>
          <dd>{booking ? <BookingDate date={booking.createdAt} /> : placeholder}</dd>
        </dl>
      </div>
    </article>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await getMyBookings();
        const now = Date.now();
        const upcoming = (data ?? [])
          .filter((booking) => booking.sessionDateTime && new Date(booking.sessionDateTime).getTime() >= now)
          .sort((a, b) =>
            new Date(a.sessionDateTime ?? 0).getTime() - new Date(b.sessionDateTime ?? 0).getTime());
        if (active) setBookings(upcoming);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Mis reservas</h1>
        <p>Consulta tus entradas para las próximas sesiones.</p>
      </header>

      <p className={presentation.visuallyHidden} role="status">{loading ? "Cargando tus reservas…" : ""}</p>
      <section className={styles.list} aria-label="Próximas reservas" aria-busy={loading}>
        {loading ? <BookingTicket /> : error ? (
          <div className={styles.message} role="alert">
            <HiOutlineTicket aria-hidden="true" />
            <h2>No se han podido cargar tus reservas</h2>
            <p>Si tu sesión ha caducado, vuelve a iniciar sesión y recarga esta página.</p>
          </div>
        ) : bookings.length ? (
          bookings.map((booking, index) => <BookingTicket key={booking.id ?? index} booking={booking} />)
        ) : (
          <div className={styles.message}>
            <HiOutlineTicket aria-hidden="true" />
            <h2>No tienes próximas reservas</h2>
            <p>Aquí aparecerán tus entradas para las sesiones pendientes.</p>
          </div>
        )}
      </section>
    </div>
  );
}
