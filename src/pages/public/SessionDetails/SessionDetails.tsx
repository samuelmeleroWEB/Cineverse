import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowRight, FiCheck, FiChevronsLeft, FiChevronsRight, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import ui from "../../../components/MoviePresentation/MoviePresentation.module.css";
import { getSessionById } from "../../../services/sessions.services";
import { useCartStore, type CartItemTicket } from "../../../store/cart.store";
import styles from "./SessionDetails.module.css";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const SEATS = Array.from({ length: 10 }, (_, index) => index + 1);
const dateFormat = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" });
const formatPrice = (value: number) => `${value.toFixed(2).replace(".", ",")} €`;

type SessionData = {
  _id: string;
  movie: { _id: string; title: string; posterUrl?: string; duration?: number; ageRating?: string };
  room: { _id: string; name: string };
  startTime: string;
  basePrice: number;
  occupiedSeats: string[];
};

type SessionResult = { id: string; session: SessionData | null; error?: boolean };

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<SessionResult>();
  const loading = !!id && result?.id !== id;
  const session = loading ? null : result?.session;
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [scrollable, setScrollable] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    let active = true;

    getSessionById(id).then(
      (data: SessionData | null) => {
        if (active) setResult({ id, session: data?.movie && data.room ? data : null });
      },
      (error: unknown) => {
        if (!active) return;
        console.error(error);
        setResult({ id, session: null, error: true });
      },
    );

    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    const container = viewport.current;
    const content = map.current;
    if (!container || !content) return;
    const update = () => setScrollable(container.scrollWidth > container.clientWidth);
    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(content);
    return () => observer.disconnect();
  }, [loading, session]);

  const isOccupied = (seatCode: string) => session?.occupiedSeats?.includes(seatCode) ?? false;

  const toggleSeat = (seatCode: string) => {
    if (isOccupied(seatCode)) return;
    setSelectedSeats((previous) =>
      previous.includes(seatCode) ? previous.filter((seat) => seat !== seatCode) : [...previous, seatCode],
    );
  };

  const handleAddToCart = () => {
    if (!session) return;
    if (selectedSeats.length === 0) {
      toast.error("Selecciona al menos una butaca");
      return;
    }

    const ticket: Omit<CartItemTicket, "id" | "total"> = {
      type: "ticket",
      movieId: session.movie._id,
      movieTitle: session.movie.title,
      sessionId: session._id,
      sessionDateTime: session.startTime,
      roomName: session.room.name,
      seats: selectedSeats,
      pricePerSeat: session.basePrice,
    };
    addItem(ticket);
    toast.success("Entradas añadidas al carrito");
    navigate("/cart");
  };

  if (!loading && !session) {
    return (
      <div className={styles.page}>
        <div className={ui.status} role={result?.error ? "alert" : "status"}>
          <h1 className={ui.sectionTitle}>{result?.error ? "No se pudo cargar la sesión" : "Sesión no encontrada"}</h1>
          <Link className={ui.secondaryAction} to="/billboard">Volver a cartelera</Link>
        </div>
      </div>
    );
  }

  const showing = session && new Date(session.startTime);
  const soldOut = !!session && ROWS.every((row) => SEATS.every((number) => isOccupied(`${row}${number}`)));

  return (
    <div className={styles.page}>
      <Link className={styles.back} to={session ? `/billboard/${session.movie._id}` : "/billboard"}>
        <span aria-hidden="true">←</span> Volver a sesiones
      </Link>
      {loading && <p className={ui.visuallyHidden} role="status">Cargando película, sesión y sala…</p>}

      <div aria-busy={loading}>
        <header className={styles.film} aria-hidden={loading || undefined}>
          <div className={`${ui.poster} ${styles.poster} ${loading ? ui.skeleton : ""}`}>
            {session?.movie.posterUrl && (
              <img src={session.movie.posterUrl} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
            )}
          </div>
          <div className={styles.filmInfo}>
            <h1 className={styles.title}>
              {session ? session.movie.title : <span className={`${ui.skeleton} ${styles.titlePlaceholder}`} />}
            </h1>
            <p className={styles.filmMeta}>
              {loading ? <span className={`${ui.skeleton} ${styles.line}`} /> : [
                session?.movie.duration ? `${session.movie.duration} min` : null,
                session?.movie.ageRating,
              ].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className={`${styles.showing} ${soldOut ? styles.soldOut : ""}`}>
            <span className={styles.showingLabel}>
              {soldOut ? <><FiX aria-hidden="true" /> Sesión agotada</> : <><FiCheck aria-hidden="true" /> Sesión seleccionada</>}
            </span>
            <div className={styles.showingDetails}>
              {session && showing ? (
                <>
                  <time dateTime={session.startTime}>
                    <strong>{timeFormat.format(showing)}</strong>
                    <span>{dateFormat.format(showing)}</span>
                  </time>
                  <span className={styles.roomName}>{session.room.name}</span>
                </>
              ) : (
                <>
                  <span className={`${ui.skeleton} ${styles.timePlaceholder}`} />
                  <span className={`${ui.skeleton} ${styles.line}`} />
                </>
              )}
            </div>
          </div>
        </header>

        <div className={styles.layout}>
          <section className={styles.auditorium} aria-labelledby="seat-heading">
            <div className={styles.roomHeader}>
              <h2 id="seat-heading" className={ui.sectionTitle}>Elige tus butacas</h2>
              <ul className={styles.legend} aria-label="Estados de las butacas">
                <li><span className={styles.legendSeat} aria-hidden="true" /> Libre</li>
                <li><span className={`${styles.legendSeat} ${styles.seatSelected}`} aria-hidden="true"><FiCheck /></span> Seleccionada</li>
                <li><span className={`${styles.legendSeat} ${styles.seatOccupied}`} aria-hidden="true"><FiX /></span> Ocupada</li>
              </ul>
            </div>

            <div className={styles.screen} aria-hidden={loading || undefined}>Pantalla</div>
            <p id="seat-scroll-hint" className={styles.scrollHint} aria-hidden={!scrollable || loading}>
              <FiChevronsLeft aria-hidden="true" /> Desplaza el plano para ver toda la sala <FiChevronsRight aria-hidden="true" />
            </p>

            <div
              className={styles.viewport}
              ref={viewport}
              tabIndex={scrollable && !loading ? 0 : undefined}
              role="region"
              aria-label="Plano de la sala"
              aria-describedby={scrollable ? "seat-scroll-hint" : undefined}
              aria-hidden={loading || undefined}
            >
              <div className={styles.map} ref={map}>
                <div className={styles.grid}>
                  {ROWS.map((row) => (
                    <div className={styles.row} role="group" aria-label={`Fila ${row}`} key={row}>
                      <span className={styles.rowLabel} aria-hidden="true">{row}</span>
                      {SEATS.map((number) => {
                        if (loading) return <span className={`${styles.seat} ${ui.skeleton} ${styles.seatPlaceholder}`} key={number} />;
                        const seat = `${row}${number}`;
                        const occupied = isOccupied(seat);
                        const selected = selectedSeats.includes(seat);
                        return (
                          <button
                            key={number}
                            type="button"
                            className={`${styles.seat} ${occupied ? styles.seatOccupied : selected ? styles.seatSelected : ""}`}
                            disabled={occupied}
                            aria-label={`Butaca ${seat}${occupied ? ", ocupada" : ""}`}
                            aria-pressed={occupied ? undefined : selected}
                            onClick={() => toggleSeat(seat)}
                          >
                            {number}
                            {occupied ? <FiX aria-hidden="true" /> : selected ? <FiCheck aria-hidden="true" /> : null}
                          </button>
                        );
                      })}
                      <span className={styles.rowLabel} aria-hidden="true">{row}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className={styles.summary} aria-labelledby="seat-summary-heading">
            <h2 id="seat-summary-heading">Tu selección</h2>
            <div className={styles.selection} aria-live={loading ? undefined : "polite"}>
              {loading ? <span className={`${ui.skeleton} ${styles.line}`} aria-hidden="true" /> : (
                <>
                  <p>{selectedSeats.length === 1 ? "1 entrada" : `${selectedSeats.length} entradas`}</p>
                  <p className={styles.selectionSeats}>
                    {selectedSeats.length ? selectedSeats.join(", ") : "Elige las butacas en el plano."}
                  </p>
                </>
              )}
            </div>
            <div className={styles.unitPrice}>
              <span>Precio por entrada</span>
              {session ? <strong>{formatPrice(session.basePrice)}</strong> : <span className={`${ui.skeleton} ${styles.pricePlaceholder}`} />}
            </div>
            <div className={styles.total}>
              <span>Total</span>
              {session ? <strong>{formatPrice(selectedSeats.length * session.basePrice)}</strong> : <span className={`${ui.skeleton} ${styles.totalPlaceholder}`} />}
            </div>
            {loading ? <div className={`${ui.skeleton} ${styles.actionPlaceholder}`} aria-hidden="true" /> : (
              <button type="button" className={ui.action} onClick={handleAddToCart}>
                Añadir al carrito <FiArrowRight aria-hidden="true" />
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
