import { useEffect, useState, type FormEvent,  } from "react";
import { AdminTable, PageHeading } from "../AdminUI";
import styles from "../AdminUI.module.css";
import { getSessions } from "../../../services/sessions.services";

interface Session {
  _id: string;
  movie?: { title?: string | null } | null;
  room?: { name?: string | null } | null;
  startTime: string | number;
  basePrice: number;
}

export default function Sessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  //  estados para el buscador
  const [inputTerm, setInputTerm] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  async function loadSessions() {
    try {
      setLoading(true);
      const data: Session[] = await getSessions();

      const now = Date.now();

      //  solo sesiones futuras, ordenadas
      const upcomingSessions = data
        .filter((session) => {
          const start = new Date(session.startTime).getTime();
          if (isNaN(start)) return false;
          return start >= now;
        })
        .sort((a, b) => {
          const aTime = new Date(a.startTime).getTime();
          const bTime = new Date(b.startTime).getTime();
          return aTime - bTime;
        });

      setSessions(upcomingSessions);
    } catch (err) {
      setError(true);
      console.error("Error cargando sesiones:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  //  aplicar filtro por texto (como un ctrl+f)
  const filteredSessions = sessions.filter((session) => {
    if (!searchTerm.trim()) return true;

    const term = searchTerm.toLowerCase();

    const movieTitle = session.movie?.title?.toLowerCase?.() ?? "";
    const roomName = session.room?.name?.toLowerCase?.() ?? "";
    const dateString = new Date(session.startTime).toLocaleDateString(
      "es-ES",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }
    );
    const timeString = new Date(session.startTime).toLocaleTimeString(
      "es-ES",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );

    return (
      movieTitle.includes(term) ||
      roomName.includes(term) ||
      dateString.includes(term) ||
      timeString.includes(term)
    );
  });

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchTerm(inputTerm);
  };

  const handleClearSearch = () => {
    setInputTerm("");
    setSearchTerm("");
  };

  return (
    <>
      <PageHeading title="Sesiones" description="Consulta la programación de las próximas proyecciones." />
      <div className={styles.stack}>
        <form onSubmit={handleSearchSubmit} className={styles.search} role="search" aria-label="Buscar sesiones">
          <input type="text" aria-label="Película, sala, fecha u hora" placeholder="Película, sala, fecha u hora"
            value={inputTerm} onChange={(e) => setInputTerm(e.target.value)} className={styles.control} />
          <button type="submit" className={styles.button}>Buscar</button>
          {searchTerm && <button type="button" onClick={handleClearSearch} className={styles.button}>Limpiar</button>}
        </form>
        <AdminTable label="Sesiones" minWidth={550} loading={loading} error={error ? "No se pudieron cargar las sesiones." : undefined}
          empty={!filteredSessions.length ? (sessions.length ? "No hay sesiones que coincidan con la búsqueda." : "No hay sesiones futuras.") : undefined}
          columns={[{ label: "Película", width: "38%" }, { label: "Sala" }, { label: "Fecha y hora", width: "158px" }, { label: "Precio" }]}>
          {filteredSessions.map((session) => {
            const start = new Date(session.startTime);
            return (
              <tr key={session._id}>
                <td>{session.movie?.title}</td>
                <td>{session.room?.name}</td>
                <td><time dateTime={start.toISOString()}>
                  {start.toLocaleDateString("es-ES", { year: "numeric", month: "2-digit", day: "2-digit" })}
                  {" · "}
                  <strong>{start.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</strong>
                </time></td>
                <td>{session.basePrice} €</td>
              </tr>
            );
          })}
        </AdminTable>
      </div>
    </>
  );
}
