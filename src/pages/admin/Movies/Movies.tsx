import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminTable, PageHeading, FilmImage, Notice } from "../AdminUI";
import styles from "../AdminUI.module.css";
import { getMovies, deleteMovie } from "../../../services/movies.services";

interface Movie {
  _id: string;
  title: string;
  description: string;
  duration: number;
  genre: string;
  ageRating: string;
  posterUrl: string;
  releaseDate: string;
}

export const Movies = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pendingMovie, setPendingMovie] = useState<Movie | null>(null);
  const [deleteError, setDeleteError] = useState(false);

  async function loadMovies() {
    try {
      setLoading(true);
      const data = await getMovies();
      setMovies(data);
    } catch (err) {
      setError(true);
      console.error("Error cargando películas:", err);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadMovies();
  }, []);

  function handleAdd() {
    // formulario vacío
    navigate("/admin/movies/new");
  }

  function handleEdit(movie: Movie) {
    //  le pasamos la peli en el state
    navigate("/admin/movies/edit", { state: { movie } });
  }

  async function handleDelete(movie: Movie) {
    setDeleteError(false);

    try {
      await deleteMovie(movie._id);
      setMovies((prev) => prev.filter((m) => m._id !== movie._id));
    } catch (err) {
      console.error("Error eliminando película:", err);
      setDeleteError(true);
    }
  }
  function handleSessions(movie: Movie) {
    navigate(`/admin/movies/${movie._id}/sessions`);
  }
  return (
    <>
      <PageHeading title="Películas" description="Gestiona el catálogo y la programación de cada título."
        action={<button className={styles.primary} onClick={handleAdd}>+ Añadir película</button>} />
      {deleteError && <Notice error>No se pudo eliminar la película.</Notice>}
      <AdminTable label="Películas" minWidth={740} loading={loading} error={error ? "No se pudieron cargar las películas." : undefined}
        empty={!movies.length ? "Todavía no hay películas en el catálogo." : undefined}
        columns={[
          { label: "Película", width: "34%", kind: "poster" }, { label: "Duración" },
          { label: "Género" }, { label: "Edad" }, { label: "Acciones", width: "258px", kind: "actions" },
        ]}
      >
        {movies.map((movie) => (
          <tr key={movie._id}>
            <td><div className={styles.identity}><FilmImage src={movie.posterUrl} /><strong>{movie.title}</strong></div></td>
            <td>{movie.duration} min</td>
            <td>{movie.genre}</td>
            <td>{movie.ageRating && <span className={styles.badge}>{movie.ageRating}</span>}</td>
            <td><div className={styles.actions}>
              <button className={styles.button} onClick={() => handleEdit(movie)}>Editar</button>
              <button className={styles.button} onClick={() => handleSessions(movie)}>Sesiones</button>
              <button className={styles.danger} onClick={() => { setPendingMovie(movie); dialog.current?.showModal(); }}>Eliminar</button>
            </div></td>
          </tr>
        ))}
      </AdminTable>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="delete-movie-title"
        aria-describedby="delete-movie-description" onClose={() => setPendingMovie(null)}>
        <h2 id="delete-movie-title">Eliminar película</h2>
        <p id="delete-movie-description">¿Quieres eliminar «{pendingMovie?.title}» del catálogo?</p>
        <form method="dialog" className={styles.dialogActions}>
          <button className={styles.button} autoFocus>Cancelar</button>
          <button className={styles.danger} onClick={() => { if (pendingMovie) void handleDelete(pendingMovie); }}>
            Eliminar
          </button>
        </form>
      </dialog>
    </>
  );
};
