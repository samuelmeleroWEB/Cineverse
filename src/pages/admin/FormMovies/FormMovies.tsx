import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import type { Movie } from "../../../components/MoviePresentation/types";
import { createMovie, updateMovie } from "../../../services/movies.services";
import { uploadImage } from "../../../services/uploadservices";
import { FilmImage, Notice, PageHeading } from "../AdminUI";
import ui from "../AdminUI.module.css";
import styles from "./FormMovies.module.css";

type ImageMode = "url" | "file"; // url externa o archivo

type EditableMovie = Pick<Movie, "_id"> & {
  [Field in Exclude<keyof Movie, "_id">]?: Movie[Field] | null;
};

function isEditableMovie(value: unknown): value is EditableMovie {
  return typeof value === "object" && value !== null
    && "_id" in value && typeof value._id === "string"
    && (!("title" in value) || value.title == null || typeof value.title === "string")
    && (!("description" in value) || value.description == null || typeof value.description === "string")
    && (!("duration" in value) || value.duration == null || typeof value.duration === "number")
    && (!("genre" in value) || value.genre == null || typeof value.genre === "string")
    && (!("ageRating" in value) || value.ageRating == null || typeof value.ageRating === "string")
    && (!("posterUrl" in value) || value.posterUrl == null || typeof value.posterUrl === "string")
    && (!("releaseDate" in value) || value.releaseDate == null || typeof value.releaseDate === "string")
    && (!("mvpImageUrl" in value) || value.mvpImageUrl == null || typeof value.mvpImageUrl === "string");
}

type ImageSelection = { file: File; preview: string };

function readImageSelection(input: HTMLInputElement): ImageSelection | null {
  const file = input.files?.[0];
  return file ? { file, preview: URL.createObjectURL(file) } : null;
}

function useImageSelection() {
  const [image, setImage] = useState<ImageSelection | null>(null);
  const preview = image?.preview;
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);
  return [image, setImage] as const;
}

export function FormMovies() {
  const location = useLocation();
  const routeState: unknown = location.state;
  const routeMovie = typeof routeState === "object" && routeState !== null && "movie" in routeState
    ? routeState.movie
    : undefined;
  const movieToEdit = isEditableMovie(routeMovie) ? routeMovie : null;
  const [previousMovie, setPreviousMovie] = useState<EditableMovie | null>(null);
// Un solo componente para crear y editar



  const [form, setForm] = useState({ // guardamos los campos de la pelicula
    _id: "",
    title: "",
    description: "",
    duration: "",
    genre: "",
    ageRating: "",
    posterUrl: "",
    releaseDate: "",
    mvpImageUrl: "",
  });

  // PÓSTER (vertical) // obligatorio
  const [posterMode, setPosterMode] = useState<ImageMode>("url");
  const [posterImage, setPosterImage] = useImageSelection();

  // IMAGEN MVP (horizontal) // opcional
  const [mvpMode, setMvpMode] = useState<ImageMode>("url");
  const [mvpImage, setMvpImage] = useImageSelection();
// loaders
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
// editar pelicula
  if (previousMovie !== movieToEdit) {
    setPreviousMovie(movieToEdit);
    if (movieToEdit) { // si existe
      setForm({
        _id: movieToEdit._id,
        title: movieToEdit.title || "",
        description: movieToEdit.description || "",
        duration: String(movieToEdit.duration || ""),
        genre: movieToEdit.genre || "",
        ageRating: movieToEdit.ageRating || "",
        posterUrl: movieToEdit.posterUrl || "",
        releaseDate: movieToEdit.releaseDate?.split("T")[0] || "",
        mvpImageUrl: movieToEdit.mvpImageUrl || "",
      });

      setPosterMode("url");
      setPosterImage(null);
      setMvpMode("url");
      setMvpImage(null);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    //prev es el estado anterior del form, ...prev hacemos una copia,  lo hacemos para no borrar el formulario y que solo modifiquemos el valor que queramos del form
  }
// Guardan el arvhivo seleccionado
  function handlePosterFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPosterImage(readImageSelection(e.target));
  }

  function handleMvpFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMvpImage(readImageSelection(e.target));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      // 1) URL final del póster (vertical) -> OBLIGATORIA
      let finalPosterUrl = form.posterUrl;

      if (posterMode === "file") {
        if (!posterImage) {
          setMessage("❌ Selecciona un archivo de póster.");
          setLoading(false);
          return;
        }
        const resp = await uploadImage(posterImage.file);
        finalPosterUrl = resp.url;
      } else {
        if (!form.posterUrl.trim()) {
          setMessage("❌ El póster (URL) es obligatorio.");
          setLoading(false);
          return;
        }
      }

      // 2) URL final de la imagen MVP (horizontal) -> OPCIONAL
      let finalMvpImageUrl = form.mvpImageUrl;

      if (mvpMode === "file") {
        if (!mvpImage) {
          setMessage("❌ Selecciona un archivo para el banner MVP o cambia a URL.");
          setLoading(false);
          return;
        }
        const respMvp = await uploadImage(mvpImage.file);
        finalMvpImageUrl = respMvp.url;
      }

      // 3) Crear o actualizar
      const payload = {
        title: form.title,
        description: form.description,
        duration: Number(form.duration),
        genre: form.genre,
        ageRating: form.ageRating,
        posterUrl: finalPosterUrl,
        releaseDate: form.releaseDate,
        mvpImageUrl: finalMvpImageUrl,
      };

      if (form._id) {
        await updateMovie(form._id, payload);
        setMessage("✅ Película actualizada correctamente");
      } else {
        await createMovie(payload);
        setMessage("✅ Película añadida correctamente");
      }

      // 4) Reset
      setForm({
        _id: "",
        title: "",
        description: "",
        duration: "",
        genre: "",
        ageRating: "",
        posterUrl: "",
        releaseDate: "",
        mvpImageUrl: "",
      });
      setPosterImage(null);
      setPosterMode("url");
      setMvpImage(null);
      setMvpMode("url");
    } catch (err) {
      console.error(err);
      setMessage((err instanceof Error && err.message) || "❌ Error al guardar la película");
    } finally {
      setLoading(false);
    }
  }

  const artwork = [
    {
      title: "Póster", name: "posterUrl", mode: posterMode, setMode: setPosterMode,
      url: form.posterUrl, onFileChange: handlePosterFileChange, preview: posterImage?.preview, wide: false,
    },
    {
      title: "Banner de destacadas", name: "mvpImageUrl", mode: mvpMode, setMode: setMvpMode,
      url: form.mvpImageUrl, onFileChange: handleMvpFileChange, preview: mvpImage?.preview, wide: true,
    },
  ];

  return (
    <>
      <PageHeading title={form._id ? "Editar película" : "Añadir película"} />
      <form className={ui.stack} onSubmit={handleSubmit} aria-busy={loading}>
        <section className={ui.panel}>
          <header className={ui.panelHeader}><h2>Ficha de la película</h2></header>
          <div className={ui.formGrid}>
            <label className={ui.field}>Título
              <input type="text" name="title" value={form.title} onChange={handleChange} required />
            </label>
            <label className={ui.field}>Género
              <input type="text" name="genre" value={form.genre} onChange={handleChange} required />
            </label>
            <label className={`${ui.field} ${ui.spanAll}`}>Descripción
              <textarea name="description" value={form.description} onChange={handleChange} required />
            </label>
            <label className={ui.field}>Duración (minutos)
              <input type="number" name="duration" value={form.duration} onChange={handleChange} required />
            </label>
            <label className={ui.field}>Clasificación por edad
              <input type="text" name="ageRating" placeholder="+13" value={form.ageRating} onChange={handleChange} required />
            </label>
            <label className={ui.field}>Fecha de estreno
              <input type="date" name="releaseDate" value={form.releaseDate} onChange={handleChange} required />
            </label>
          </div>
        </section>
        <section className={ui.panel}>
          <header className={ui.panelHeader}><h2>Imágenes</h2></header>
          <div className={ui.formGrid}>
            {artwork.map(({ title, name, mode, setMode, url, onFileChange, preview, wide }) => (
              <fieldset className={styles.artworkField} key={name}>
                <legend>{title}</legend>
                <p>{wide ? "Necesario para destacar la película en el carrusel de inicio." : "Imagen vertical obligatoria."}</p>
                <div className={styles.mode}>
                  <button type="button" className={ui.button} aria-pressed={mode === "url"} onClick={() => setMode("url")}>URL externa</button>
                  <button type="button" className={ui.button} aria-pressed={mode === "file"} onClick={() => setMode("file")}>Subir archivo</button>
                </div>
                <label className={ui.field}>
                  {mode === "url" ? "URL de la imagen" : "Archivo de imagen"}
                  {mode === "url"
                    ? <input type="text" name={name} value={url} onChange={handleChange} required={!wide} />
                    : <input type="file" accept="image/*" onChange={onFileChange} />}
                </label>
                <div className={wide ? styles.bannerPreview : styles.posterPreview}>
                  <FilmImage src={mode === "url" ? url : preview} wide={wide} />
                </div>
              </fieldset>
            ))}
          </div>
        </section>
        <div className={ui.formFooter}>
          <button type="submit" className={ui.primary} disabled={loading}>
            {loading ? "Guardando…" : form._id ? "Actualizar película" : "Añadir película"}
          </button>
          {message && <Notice error={!message.startsWith("✅")} success={message.startsWith("✅")}>{message.replace(/^[✅❌]\s*/, "")}</Notice>}
        </div>
      </form>
    </>
  );
}
