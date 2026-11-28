import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { Movie, Session } from "../../../components/MoviePresentation/types";
import { AdminTable, Bone, FormSkeleton, Notice, PageHeading } from "../AdminUI";
import styles from "../AdminUI.module.css";
import { getMovieById } from "../../../services/movies.services";
import { getRooms } from "../../../services/rooms.services";
import { createSession, getSessionsByMovie } from "../../../services/sessions.services";

type Room = { _id: string; name: string };
type ListedSession = Session & { basePrice: number };
type CreatedSessionResponse = { message: string; session: unknown }
  & Partial<Record<keyof ListedSession, never>>;

export function MovieSessions() {
  const { id: movieId } = useParams<{ id: string }>(); // obtenemos id desde la ruta y asi sabe a que pelicula le estamos creando sesiones

  const [movie, setMovie] = useState<Pick<Movie, "title" | "genre" | "duration" | "ageRating"> | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sessions, setSessions] = useState<(ListedSession | CreatedSessionResponse)[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false); // creacion de sesiones en progreso
  const [message, setMessage] = useState<string | null>(null);


  // estado del form
  const [form, setForm] = useState({
    roomId: "",
    dateFrom: "",
    repeatDays: 1,
    time: "",
    basePrice: "",
  });

  useEffect(() => {
    async function loadData() {
      if (!movieId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [movieData, roomsData, sessionsData] = await Promise.all([ // llamamos a los 3 endpoints a la vez
          getMovieById(movieId),
          getRooms(),
          getSessionsByMovie(movieId),
        ]);
        setMovie(movieData);
        setRooms(roomsData);
        setSessions(sessionsData);
      } catch (err) {
        console.error(err);
        setMessage("Error al cargar datos de la película o sesiones");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [movieId]);

  // se ejecuta cuando cambamos un imput o select
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ // mantenemos el anterior
      ...prev,
      [name]:
        name === "repeatDays" ? Number(value) : name === "basePrice" ? value : value,
    }));
  }

  async function handleCreateSessions(e: React.FormEvent) {
    e.preventDefault();
    if (!movieId) return;

    const { roomId, dateFrom, repeatDays, time, basePrice } = form;
    if (!roomId || !dateFrom || !time || !basePrice) {
      setMessage("Rellena todos los campos del formulario");
      return;
    }

    try {
      setSaving(true);
      setMessage(null);

      const [hour, minute] = time.split(":");

      const baseDate = new Date(dateFrom);

      const created: CreatedSessionResponse[] = [];

      for (let i = 0; i < repeatDays; i++) { // crear varias sesiones por varios dias
        const date = new Date(baseDate);
        date.setDate(baseDate.getDate() + i); // suma días
        date.setHours(Number(hour), Number(minute), 0, 0); // hora exacta

        const startTime = date.toISOString();

        const session: CreatedSessionResponse = await createSession({
          movieId,
          roomId,
          startTime,
          basePrice: Number(basePrice),
        });

        created.push(session); // guardamos las sesiones creadas
      }

      setMessage(`✅ Se han creado ${created.length} sesiones`);
      setSessions((prev) => [...prev, ...created]); // añadimos las nuevas
    } catch (err) {
      console.error(err);
      setMessage((err instanceof Error && err.message) || "❌ Error al crear sesiones");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeading title={movie ? `Sesiones de ${movie.title}` : "Sesiones de la película"}
        description={loading ? <Bone width="118px" height="21px" /> : movie
          ? `${movie.genre} · ${movie.duration} min · ${movie.ageRating}` : undefined} />
      {!loading && !movie ? (
        <div className={styles.panel}><Notice error={Boolean(message)}>{message || "Película no encontrada."}</Notice></div>
      ) : (
        <div className={styles.stack}>
          <section className={styles.panel} aria-busy={loading}>
            <header className={styles.panelHeader}><h2>Crear sesiones</h2></header>
            {loading ? <FormSkeleton fields={["Sala", "Fecha inicial", "Repetir durante (días)", "Hora", "Precio base (€)"]} /> : (
              <form className={styles.formGrid} aria-busy={saving} onSubmit={handleCreateSessions}>
                <label className={styles.field}>
                  Sala
                  <select
                    name="roomId"
                    value={form.roomId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona una sala</option>
                    {rooms.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Fecha inicial
                  <input
                    type="date"
                    name="dateFrom"
                    value={form.dateFrom}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className={styles.field}>
                  Repetir durante (días)
                  <input
                    type="number"
                    name="repeatDays"
                    min={1}
                    value={form.repeatDays}
                    onChange={handleChange}
                  />
                </label>

                <label className={styles.field}>
                  Hora
                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className={styles.field}>
                  Precio base (€)
                  <input
                    type="number"
                    name="basePrice"
                    min={0}
                    step="0.1"
                    value={form.basePrice}
                    onChange={handleChange}
                    required
                  />
                </label>

                <div className={styles.formFooter}>
                  <button className={styles.primary} type="submit" disabled={saving}>{saving ? "Creando…" : "Crear sesiones"}</button>
                  {message && <Notice error={!message.startsWith("✅")} success={message.startsWith("✅")}>{message.replace(/^[✅❌]\s*/, "")}</Notice>}
                </div>
              </form>
            )}
          </section>
          <section>
            <header className={styles.panelHeader}><h2>Sesiones existentes</h2></header>
            <AdminTable label="Sesiones existentes" minWidth={350} loading={loading}
              empty={!sessions.length ? "Todavía no hay sesiones para esta película." : undefined}
              columns={[{ label: "Fecha", width: "110px" }, { label: "Hora", width: "69px" }, { label: "Sala" }, { label: "Precio", width: "72px" }]}>
              {sessions.map((s) => {
                // El POST devuelve un envoltorio sin fecha en el nivel que lee la tabla.
                const start = new Date(s.startTime ?? NaN);
                return (
                  <tr key={s._id}>
                    <td>
                      {start.toLocaleDateString("es-ES", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                      })}
                    </td>
                    <td>
                      {start.toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>{s.room?.name}</td>
                    <td>{s.basePrice} €</td>
                  </tr>
                );
              })}
            </AdminTable>
          </section>
        </div>
      )}
    </>
  );
}
