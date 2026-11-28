import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiCheck, FiImage, FiMinus, FiPlus } from "react-icons/fi";
import { getMvpMovies, updateMvpMovies, getMovies } from "../../../services/movies.services";
import { Bone, FilmImage, Notice, PageHeading } from "../AdminUI";
import ui from "../AdminUI.module.css";
import styles from "./MvpMovies.module.css";

type Movie = {
  _id: string;
  title: string;
  posterUrl?: string;
  mvpImageUrl?: string;
};

export function MvpMovies() {
  const navigate = useNavigate();
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "error" | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const movies = await getMovies();
        const mvp: Movie[] = await getMvpMovies();
        setAllMovies(movies);
        setSelectedIds(mvp.map((movie) => movie._id));
      } catch (err) {
        console.error("Error cargando las películas destacadas:", err);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function toggleMovie(id: string) {
    setSaveStatus(null);
    setSelectedIds((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id]);
  }

  async function handleSave() {
    setSaving(true);
    setSaveStatus(null);
    try {
      await updateMvpMovies(selectedIds);
      setSaveStatus("saved");
    } catch (err) {
      console.error("Error guardando MVP", err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  }

  const sections = [
    { title: "Selección actual", active: true, empty: "Aún no hay películas destacadas." },
    { title: "Resto del catálogo", active: false, empty: "No hay más películas disponibles." },
  ];

  return (
    <>
      <PageHeading title="Películas destacadas"
        description="Elige qué películas aparecen en el carrusel de inicio. Se requiere un banner horizontal."
        action={<button type="button" className={ui.primary} disabled={saving || loading || loadError} onClick={handleSave}>
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>} />
      <div className={styles.sections}>
        {saveStatus && <div className={ui.panel}>
          {saveStatus === "error" ? <Notice error>No se pudieron guardar los cambios.</Notice>
            : <p className={styles.saved} role="status"><FiCheck aria-hidden="true" /> Cambios guardados.</p>}
        </div>}
        {loadError ? <div className={ui.panel}><Notice error>No se pudieron cargar las películas destacadas.</Notice></div>
          : sections.map(({ title, active, empty }) => {
            const movies = allMovies.filter((movie) => selectedIds.includes(movie._id) === active);
            return (
              <section key={title} aria-busy={loading}>
                <h2 className={styles.sectionTitle}>{title}{!loading && <span className={ui.badge}>{movies.length}</span>}</h2>
                {loading ? (
                  <div className={styles.grid} aria-hidden="true">
                    {Array.from({ length: active ? 2 : 4 }, (_, index) => (
                      <div className={styles.card} key={index}>
                        <div className={styles.mediaPlaceholder}><Bone height="100%" /></div>
                        <div className={styles.cardBody}><Bone width="76%" height="22.5px" /><Bone width="92px" height="24px" /><Bone width="100px" height="44px" /></div>
                      </div>
                    ))}
                  </div>
                ) : movies.length ? (
                  <div className={styles.grid}>
                    {movies.map((movie) => (
                      <article className={styles.card} key={movie._id} data-selected={active}>
                        <FilmImage src={movie.mvpImageUrl || movie.posterUrl} wide />
                        <div className={styles.cardBody}>
                          <h3>{movie.title}</h3>
                          <span className={active ? ui.adminBadge : movie.mvpImageUrl ? ui.badge : ui.warningBadge}>
                            {active ? "Destacada" : movie.mvpImageUrl ? "Disponible" : "Falta banner"}
                          </span>
                          {active && !movie.mvpImageUrl && <span className={ui.warningBadge}>Falta banner</span>}
                          <div className={styles.actions}>
                            {(active || movie.mvpImageUrl) && <button type="button" className={ui.button}
                              aria-label={`${active ? "Quitar" : "Destacar"} ${movie.title}`}
                              onClick={() => toggleMovie(movie._id)}>
                              {active ? <><FiMinus aria-hidden="true" /> Quitar</> : <><FiPlus aria-hidden="true" /> Destacar</>}
                            </button>}
                            {!movie.mvpImageUrl && <button type="button" className={ui.button}
                              onClick={() => navigate("/admin/movies/edit", { state: { movie } })}>
                              <FiImage aria-hidden="true" /> Añadir banner
                            </button>}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : <div className={ui.panel}><Notice>{empty}</Notice></div>}
              </section>
            );
          })}
        {loading && <span className={ui.srOnly} role="status">Cargando películas destacadas…</span>}
      </div>
    </>
  );
}
