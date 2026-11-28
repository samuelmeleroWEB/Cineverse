import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import DayCarousel from "../../../components/DayCarousel/DayCarousel";
import { generateDays } from "../../../components/DayCarousel/days";
import { SwiperNavButtons } from "../../../components/SwiperNavButtons/SwiperNavButtons";
import ui from "../../../components/MoviePresentation/MoviePresentation.module.css";
import type { LoadState, Movie, Session } from "../../../components/MoviePresentation/types";
import { getBackdropUrl } from "../../../components/MoviePresentation/artwork";
import { getSessionsByDate, getMvpMovies } from "../../../services/movies.services";
import styles from "./Home.module.css";

type DailySession = Session & { movie: Movie };

function groupSessionsByMovie(sessions: DailySession[]) {
  const groups = new Map<string, { movie: Movie; sessions: DailySession[] }>();

  for (const session of sessions) {
    const { movie } = session;
    const group = groups.get(movie._id);
    if (group) group.sessions.push(session);
    else groups.set(movie._id, { movie, sessions: [session] });
  }

  return Array.from(groups.values());
}

const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" });

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export function Home() {
  const location = useLocation();
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, getReducedMotion);
  const [days] = useState(() => generateDays(20));
  const [selectedDayId, setSelectedDayId] = useState(() => {
    const date = new URLSearchParams(location.search).get("fecha");
    return days.find((day) => day.date === date)?.id ?? days[0].id;
  });
  const scheduleHeading = useRef<HTMLHeadingElement>(null);
  const selectedDay = days.find((day) => day.id === selectedDayId) ?? days[0];
  const [daily, setDaily] = useState<{ date: string; state: LoadState; sessions: DailySession[] }>({
    date: "",
    state: "loading",
    sessions: [],
  });
  const [featured, setFeatured] = useState<{ state: LoadState; movies: Movie[] }>({
    state: "loading",
    movies: [],
  });

  useEffect(() => {
    if (location.hash !== "#agenda") return;
    const frame = requestAnimationFrame(() => scheduleHeading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key]);

  useEffect(() => {
    let active = true;
    getMvpMovies().then(
      (movies: Movie[]) => { if (active) setFeatured({ state: "ready", movies }); },
      () => { if (active) setFeatured({ state: "error", movies: [] }); },
    );
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const date = selectedDay.date;
    let active = true;
    getSessionsByDate(date).then(
      (sessions: DailySession[]) => { if (active) setDaily({ date, state: "ready", sessions }); },
      () => { if (active) setDaily({ date, state: "error", sessions: [] }); },
    );
    return () => { active = false; };
  }, [selectedDay.date]);

  const loadingFeatured = featured.state === "loading";
  const loadingDaily = daily.date !== selectedDay.date || daily.state === "loading";
  const grouped = groupSessionsByMovie(daily.sessions);
  const multipleFeatured = featured.movies.length > 1;

  return (
    <div className={styles.home}>
      <h1 className={ui.visuallyHidden}>Cineverse</h1>

      <section className={`${ui.shell} ${styles.featured}`} aria-label="Películas destacadas">
        {loadingFeatured && <span role="status" className={ui.visuallyHidden}>Cargando películas destacadas…</span>}
        <div className={styles.hero} aria-busy={loadingFeatured}>
          {loadingFeatured ? (
            <div className={styles.heroSkeleton} aria-hidden="true">
              <div className={styles.heroContent}>
                <p className={ui.eyebrow}>En portada</p>
                <div className={`${ui.skeleton} ${styles.skeletonTitle}`} />
                <div className={`${ui.skeleton} ${styles.skeletonMeta}`} />
                <div className={`${ui.skeleton} ${styles.skeletonAction}`} />
              </div>
              <div className={styles.paginationSkeleton}>
                {Array.from({ length: 3 }, (_, index) => <div key={index} className={ui.skeleton} />)}
              </div>
              <div className={styles.controls}><SwiperNavButtons placeholder /></div>
            </div>
          ) : featured.movies.length ? (
            <Swiper
              slidesPerView={1}
              speed={reducedMotion ? 0 : 300}
              loop={multipleFeatured}
              keyboard={multipleFeatured ? { pageUpDown: false } : false}
              pagination={multipleFeatured ? { clickable: true } : false}
              a11y={{
                slideLabelMessage: "{{index}} de {{slidesLength}}",
                paginationBulletMessage: "Ir a la película destacada {{index}}",
              }}
              modules={[A11y, Keyboard, Pagination]}
              className={styles.swiper}
            >
              {featured.movies.map((movie, index) => {
                const backdrop = getBackdropUrl(movie.mvpImageUrl);
                const image = backdrop || movie.posterUrl;
                const meta = [movie.genre?.split(/[.|,]/)[0]?.trim(), movie.duration > 0 && `${movie.duration} min`, movie.ageRating].filter(Boolean);

                return (
                  <SwiperSlide key={movie._id} className={styles.slide}>
                    {({ isActive }) => (
                      <article className={styles.heroFilm} aria-hidden={!isActive}>
                        {image && (
                          <picture className={backdrop ? styles.heroMedia : `${styles.heroMedia} ${styles.posterBackdrop}`}>
                            <img src={image} alt="" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />
                          </picture>
                        )}
                        <div className={styles.heroContent}>
                          <p className={ui.eyebrow}>En portada</p>
                          <h2 className={ui.title}>{movie.title}</h2>
                          {meta.length > 0 && <p className={styles.heroMeta}>{meta.join(" · ")}</p>}
                          <Link className={ui.action} to={`/billboard/${movie._id}`} tabIndex={isActive ? undefined : -1}>Ver detalles</Link>
                        </div>
                      </article>
                    )}
                  </SwiperSlide>
                );
              })}
              {multipleFeatured && <div slot="container-end" className={styles.controls}><SwiperNavButtons /></div>}
            </Swiper>
          ) : (
            <div className={styles.heroStatus} role={featured.state === "error" ? "alert" : "status"}>
              <p className={ui.eyebrow}>En portada</p>
              <h2 className={ui.sectionTitle}>
                {featured.state === "error" ? "No se pudieron cargar las destacadas" : "Todavía no hay películas destacadas"}
              </h2>
              <Link className={ui.action} to="/billboard">Ver cartelera</Link>
            </div>
          )}
        </div>
      </section>

      <section className={`${ui.shell} ${styles.schedule}`} aria-labelledby="agenda">
        <header className={styles.scheduleHeader}>
          <h2 id="agenda" ref={scheduleHeading} tabIndex={-1} className={ui.sectionTitle}>Cartelera del día</h2>
          <Link to="/billboard" className={ui.secondaryAction}>Todas las películas</Link>
        </header>
        <DayCarousel days={days} selectedDayId={selectedDayId} onChange={setSelectedDayId} loading={loadingDaily} placeholder={daily.date === ""} />
        {loadingDaily && <span role="status" className={ui.visuallyHidden}>Cargando sesiones…</span>}
        <div className={styles.scheduleResults} aria-busy={loadingDaily}>
          {loadingDaily ? (
            <div className={styles.moviesGrid} aria-hidden="true">
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index} className={styles.movieCard}>
                  <div className={`${ui.poster} ${ui.skeleton}`} />
                  <div className={styles.movieInfo}>
                    <div className={`${ui.skeleton} ${styles.cardTitleSkeleton}`} />
                    <div className={`${ui.skeleton} ${styles.skeletonMeta}`} />
                    <p className={styles.sessionLabel}>Sesiones disponibles</p>
                    <div className={styles.sessionsGrid}>
                      <div className={`${ui.session} ${ui.skeleton} ${ui.sessionPlaceholder}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : daily.state === "error" ? (
            <p className={ui.status} role="alert">No se pudieron cargar las sesiones de este día.</p>
          ) : !grouped.length ? (
            <p className={ui.status} role="status">No hay sesiones programadas para este día.</p>
          ) : (
            <div className={styles.moviesGrid}>
              {grouped.map(({ movie, sessions }) => {
                const meta = [movie.duration > 0 && `${movie.duration} min`, movie.ageRating].filter(Boolean);
                return (
                  <article key={movie._id} className={styles.movieCard}>
                    <Link to={`/billboard/${movie._id}`} aria-label={`Ver ficha de ${movie.title}`} className={ui.poster}>
                      {movie.posterUrl && <img src={movie.posterUrl} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />}
                    </Link>
                    <div className={styles.movieInfo}>
                      <h3 className={styles.movieTitle}><Link to={`/billboard/${movie._id}`}>{movie.title}</Link></h3>
                      {meta.length > 0 && <p className={ui.meta}>{meta.join(" · ")}</p>}
                      <p className={styles.sessionLabel}>Sesiones disponibles</p>
                      <div className={styles.sessionsGrid}>
                        {sessions.map((session) => {
                          const isPast = new Date(session.startTime).getTime() < Date.now();
                          const time = timeFormat.format(new Date(session.startTime));
                          const room = session.room?.name ?? "Sala";
                          const label = isPast ? `${time}, ${room}, sesión pasada` : `Reservar a las ${time}, ${room}`;
                          const content = <><time dateTime={session.startTime}>{time}</time><span>{room}</span></>;
                          return isPast ? (
                            <button key={session._id} type="button" disabled className={ui.session} aria-label={label}>{content}</button>
                          ) : (
                            <Link key={session._id} to={`/sessions/${session._id}`} className={ui.session} aria-label={label}>{content}</Link>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
