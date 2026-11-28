import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DayCarousel from "../../../components/DayCarousel/DayCarousel";
import { generateDays } from "../../../components/DayCarousel/days";
import ui from "../../../components/MoviePresentation/MoviePresentation.module.css";
import type { Movie, Session } from "../../../components/MoviePresentation/types";
import { getBackdropUrl } from "../../../components/MoviePresentation/artwork";
import { getMovieById } from "../../../services/movies.services";
import { getSessionsByMovie } from "../../../services/sessions.services";
import styles from "./MovieDetail.module.css";

const releaseFormat = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });
const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" });

interface MovieResult {
  id: string;
  movie: Movie | null;
  movieError: boolean;
  sessions: Session[];
  sessionsError: boolean;
}

export default function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<MovieResult>();
  const [days] = useState(() => generateDays(10));
  const [selectedDayId, setSelectedDayId] = useState(days[0].id);
  const [expandedId, setExpandedId] = useState<string>();
  const [synopsisOverflows, setSynopsisOverflows] = useState(false);
  const synopsisRef = useRef<HTMLParagraphElement>(null);
  const selectedDay = days.find((day) => day.id === selectedDayId) ?? days[0];
  const loading = !!id && result?.id !== id;
  const movie = result?.movie;
  const releaseDate = movie?.releaseDate ? Date.parse(movie.releaseDate) : NaN;
  const expanded = expandedId === id && !!id;

  useLayoutEffect(() => {
    const synopsis = synopsisRef.current;
    if (!synopsis || expanded) return;
    const measure = () => setSynopsisOverflows(synopsis.scrollHeight > synopsis.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(synopsis);
    return () => observer.disconnect();
  }, [loading, movie?.description, expanded]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load(movieId: string) {
      const [movieResult, sessionsResult] = await Promise.allSettled([
        getMovieById(movieId) as Promise<Movie | null>,
        getSessionsByMovie(movieId) as Promise<Session[]>,
      ]);
      if (!active) return;

      const now = Date.now();
      const sessions = sessionsResult.status === "fulfilled"
        ? sessionsResult.value
          .filter((session) => new Date(session.startTime).getTime() >= now)
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
        : [];

      setResult({
        id: movieId,
        movie: movieResult.status === "fulfilled" ? movieResult.value : null,
        movieError: movieResult.status === "rejected",
        sessions,
        sessionsError: sessionsResult.status === "rejected",
      });
    }

    void load(id);
    return () => { active = false; };
  }, [id]);

  const sessionsForDay = result?.sessions.filter((session) => {
    const date = new Date(session.startTime);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}` === selectedDay.date;
  });

  if (!loading && !movie) {
    return (
      <div className={`${ui.shell} ${styles.unavailable}`}>
        <div className={ui.status} role={result?.movieError ? "alert" : "status"}>
          <h1 className={ui.sectionTitle}>{result?.movieError ? "No se pudo cargar la película" : "Película no encontrada"}</h1>
          <Link to="/billboard" className={ui.secondaryAction}>Volver a cartelera</Link>
        </div>
      </div>
    );
  }

  const backdrop = getBackdropUrl(movie?.mvpImageUrl);

  return (
    <div className={`${ui.shell} ${styles.page}`}>
      <Link to="/billboard" className={styles.backLink}>Volver a cartelera</Link>
      {loading && <span role="status" className={ui.visuallyHidden}>Cargando película y sesiones…</span>}
      <div aria-busy={loading}>
        <div className={styles.overview} aria-hidden={loading || undefined}>
          {!loading && backdrop && (
            <div className={styles.backdrop} aria-hidden="true">
              <img
                src={backdrop}
                alt=""
                loading="lazy"
                onError={(event) => { event.currentTarget.parentElement?.setAttribute("hidden", ""); }}
              />
            </div>
          )}
          <div className={`${styles.poster} ${ui.poster} ${loading ? ui.skeleton : ""}`}>
            {!loading && movie?.posterUrl && <img src={movie.posterUrl} alt="" fetchPriority="high" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />}
          </div>
          <header className={styles.filmHeader}>
            {loading ? (
              <div className={styles.titleSkeleton}>
                <div className={ui.skeleton} />
                <div className={ui.skeleton} />
              </div>
            ) : (
              <h1 className={ui.title}>{movie?.title}</h1>
            )}
          </header>
          <dl className={styles.metadata}>
            {[
              ["Duración", movie && movie.duration > 0 ? `${movie.duration} min` : undefined],
              ["Edad recomendada", movie?.ageRating],
              ["Género", movie?.genre],
              ["Estreno", Number.isFinite(releaseDate) ? releaseFormat.format(releaseDate) : undefined],
            ].map(([label, value]) => (loading || value) && (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{loading ? <div className={`${ui.skeleton} ${styles.metaSkeleton}`} /> : value}</dd>
              </div>
            ))}
          </dl>

          <section className={styles.synopsis} aria-labelledby="synopsis-title" hidden={!loading && !movie?.description}>
            <h2 id="synopsis-title" className={ui.sectionTitle}>Sinopsis</h2>
            <div className={styles.synopsisBody}>
              {loading ? (
                <>
                  <div className={styles.synopsisSkeleton}>
                    {Array.from({ length: 4 }, (_, index) => <div key={index} className={ui.skeleton} />)}
                  </div>
                  <div className={`${ui.skeleton} ${styles.synopsisActionSkeleton}`} />
                </>
              ) : (
                <>
                  <p ref={synopsisRef} id="movie-description" className={expanded ? undefined : styles.synopsisPreview}>{movie?.description}</p>
                  {(synopsisOverflows || expanded) && (
                    <button type="button" onClick={() => setExpandedId(expanded ? undefined : id)} aria-expanded={expanded} aria-controls="movie-description">
                      {expanded ? "Mostrar menos" : "Leer sinopsis completa"}
                    </button>
                  )}
                </>
              )}
            </div>
          </section>
        </div>

        <section className={styles.sessions} aria-labelledby="movie-sessions">
          <h2 id="movie-sessions" className={ui.sectionTitle}>Sesiones</h2>
          <DayCarousel days={days} selectedDayId={selectedDayId} onChange={setSelectedDayId} placeholder={loading} />
          {loading ? (
            <div className={styles.sessionList} aria-hidden="true">
              <div className={`${ui.session} ${ui.skeleton} ${ui.sessionPlaceholder}`} />
              <div className={`${ui.session} ${ui.skeleton} ${ui.sessionPlaceholder}`} />
            </div>
          ) : result?.sessionsError ? (
            <p className={styles.sessionStatus} role="alert">No se pudieron cargar las sesiones.</p>
          ) : !sessionsForDay?.length ? (
            <p className={styles.sessionStatus} role="status">
              {result?.sessions.length ? "No hay sesiones para este día." : "No hay sesiones programadas."}
            </p>
          ) : (
            <div className={styles.sessionList}>
              {sessionsForDay.map((session) => {
                const time = timeFormat.format(new Date(session.startTime));
                const room = session.room?.name;
                return (
                  <Link
                    key={session._id}
                    to={`/sessions/${session._id}`}
                    className={ui.session}
                    aria-label={`Reservar a las ${time}${room ? `, ${room}` : ""}`}
                  >
                    <time dateTime={session.startTime}>{time}</time>
                    {room && <span>{room}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
