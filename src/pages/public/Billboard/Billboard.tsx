import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";
import DayCarousel from "../../../components/DayCarousel/DayCarousel";
import { generateDays } from "../../../components/DayCarousel/days";
import ui from "../../../components/MoviePresentation/MoviePresentation.module.css";
import type { LoadState, Movie } from "../../../components/MoviePresentation/types";
import { getMovies } from "../../../services/movies.services";
import styles from "./Billboard.module.css";

export default function Billboard() {
  const [catalogue, setCatalogue] = useState<{ state: LoadState; movies: Movie[] }>({
    state: "loading",
    movies: [],
  });
  const [inputTerm, setInputTerm] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [days] = useState(() => generateDays(20));
  const [activeDayId, setActiveDayId] = useState(days[0].id);
  const activeDay = days.find((day) => day.id === activeDayId) ?? days[0];
  const loading = catalogue.state === "loading";

  useEffect(() => {
    let active = true;
    getMovies().then(
      (movies: Movie[]) => { if (active) setCatalogue({ state: "ready", movies }); },
      () => { if (active) setCatalogue({ state: "error", movies: [] }); },
    );
    return () => { active = false; };
  }, []);

  const term = searchTerm.toLowerCase();
  const filteredMovies = catalogue.movies.filter((movie) => {
    if (!term.trim()) return true;
    return [movie.title, movie.genre, movie.ageRating].some((field) => field?.toLowerCase?.().includes(term));
  });

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchTerm(inputTerm);
  }

  return (
    <div className={`${ui.shell} ${styles.page}`}>
      <header className={styles.header}>
        <h1 className={ui.title}>Cartelera</h1>
        <form className={styles.searchForm} onSubmit={handleSearch} role="search" aria-label="Películas">
          <div className={styles.searchField}>
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar por título, género o edad"
              placeholder="Título, género o edad"
              value={inputTerm}
              onChange={(event) => setInputTerm(event.target.value)}
            />
          </div>
          <button className={ui.action} type="submit">Buscar</button>
          {searchTerm && (
            <button
              type="button"
              className={`${ui.secondaryAction} ${styles.clearButton}`}
              aria-label="Limpiar búsqueda"
              onClick={() => { setInputTerm(""); setSearchTerm(""); }}
            >
              <FiX aria-hidden="true" />
            </button>
          )}
        </form>
      </header>

      <section className={styles.dateSection} aria-labelledby="billboard-dates">
        <h2 id="billboard-dates">Sesiones por fecha</h2>
        <DayCarousel days={days} selectedDayId={activeDayId} onChange={setActiveDayId} placeholder={loading} />
        {loading ? (
          <div className={`${ui.skeleton} ${styles.dateActionSkeleton}`} aria-hidden="true" />
        ) : (
          <Link className={`${ui.secondaryAction} ${styles.dateAction}`} to={`/?fecha=${activeDay.date}#agenda`}>Ver sesiones del día</Link>
        )}
      </section>

      {loading && <span className={ui.visuallyHidden} role="status">Cargando películas…</span>}
      <section className={styles.results} aria-label="Películas en cartelera" aria-busy={loading}>
        {loading ? (
          <div className={`${styles.grid} ${styles.skeletonGrid}`} aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => (
              <div key={index} className={styles.card}>
                <div className={`${ui.poster} ${ui.skeleton}`} />
                <div className={styles.cardBody}>
                  <div className={`${ui.skeleton} ${styles.skeletonTitle}`} />
                  <div className={`${ui.skeleton} ${styles.skeletonMeta}`} />
                  <div className={`${ui.skeleton} ${styles.skeletonAction}`} />
                </div>
              </div>
            ))}
          </div>
        ) : catalogue.state === "error" ? (
          <p className={ui.status} role="alert">No se pudo cargar la cartelera.</p>
        ) : !filteredMovies.length ? (
          <p className={ui.status} role="status">
            {catalogue.movies.length ? "No hay películas que coincidan con la búsqueda." : "No hay películas en cartelera en este momento."}
          </p>
        ) : (
          <div className={styles.grid}>
            {filteredMovies.map((movie) => {
              const meta = [movie.duration > 0 && `${movie.duration} min`, movie.ageRating].filter(Boolean);
              return (
                <article key={movie._id}>
                  <Link to={`/billboard/${movie._id}`} className={styles.card}>
                    <div className={ui.poster}>
                      {movie.posterUrl && <img src={movie.posterUrl} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />}
                    </div>
                    <div className={styles.cardBody}>
                      <h2 className={styles.movieTitle}>{movie.title}</h2>
                      {!!meta.length && <p className={ui.meta}>{meta.join(" · ")}</p>}
                      <span className={styles.cardAction} aria-hidden="true">Ver detalles</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
