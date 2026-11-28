import { useEffect, useState } from "react";
import {
  getDashboardData,
  type DashboardData,
} from "../../../services/dashboard.services";
import { FiActivity, FiCalendar, FiFilm, FiTag } from "react-icons/fi";
import { AdminTable, Bone, Notice, PageHeading } from "../AdminUI";
import ui from "../AdminUI.module.css";
import styles from "./Dashboard.module.css";

const columns = [
  { label: "Hora", width: "64px" }, { label: "Película", width: "30%" },
  { label: "Sala" }, { label: "Ocupación", width: "26%", kind: "progress" as const },
];

function OccupancyBar({ value }: { value: number }) {
  return <div className={styles.track} aria-hidden="true"><div style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true); // evitamos pantallazos en blanco

  useEffect(() => {
    async function load() {
      try {
        const respuesta = await getDashboardData(); // llamada al backend
        setData(respuesta); // guardamos la respuesta en el estado, para renderizar el contenido real
      } catch (err) {
        console.error("Error cargando dashboard", err);
      } finally {
        // para evitar loaders infinitos
        setLoading(false);
      }
    }

    load();
  }, []);

  const stats = data?.stats;
  const nextSessions = data?.nextSessions ?? [];
  const rooms = data?.occupancyByRoom ?? [];
  const metrics = [
    { label: "Películas activas", value: stats?.moviesActive, icon: FiFilm },
    { label: "Sesiones hoy", value: stats?.sessionsToday, icon: FiCalendar },
    { label: "Entradas vendidas hoy", value: stats?.ticketsSoldToday, icon: FiTag },
    { label: "Ocupación media", value: stats ? `${stats.avgOccupancy}%` : undefined, icon: FiActivity },
  ];

  return (
    <>
      <PageHeading title="Resumen" description="Actividad y ocupación del cine hoy." />
      {!loading && !data ? <div className={ui.panel}><Notice error>No se pudieron cargar los datos del cine.</Notice></div> : (
        <div className={ui.stack}>
          <section className={styles.metrics} aria-label="Indicadores de hoy" aria-busy={loading}>
            {metrics.map(({ label, value, icon: Icon }) => (
              <article key={label} className={styles.metric}>
                <p><Icon aria-hidden="true" /> {label}</p>
                <div className={styles.value}>{loading ? <Bone width="68px" height="28px" /> : value}</div>
              </article>
            ))}
          </section>
          <div className={styles.overview}>
            <section className={styles.sessions}>
              <header className={ui.panelHeader}><h2>Próximas sesiones</h2></header>
              <AdminTable label="Próximas sesiones" minWidth={425} columns={columns} loading={loading} compact
                empty={!nextSessions.length ? "No quedan sesiones programadas para hoy." : undefined}>
                {nextSessions.map((session) => (
                  <tr key={`${session.time}-${session.room}-${session.movie}`}>
                    <td>{session.time}</td><td>{session.movie}</td><td>{session.room}</td>
                    <td><div className={styles.sessionOccupancy}><OccupancyBar value={session.occupancy} /><span>{session.occupancy}%</span></div></td>
                  </tr>
                ))}
              </AdminTable>
            </section>
            <section className={ui.panel} aria-busy={loading}>
              <header className={ui.panelHeader}><h2>Ocupación por sala</h2></header>
              {loading || rooms.length ? (
                <ul className={styles.roomList}>
                  {loading ? Array.from({ length: 4 }, (_, index) => (
                    <li key={index} aria-hidden="true">
                      <div><Bone width="70px" /><Bone width="30px" /></div><Bone height="8px" />
                    </li>
                  )) : rooms.map((room) => (
                    <li key={room.room}>
                      <div><strong>{room.room}</strong><span>{room.percent}%</span></div>
                      <OccupancyBar value={room.percent} />
                    </li>
                  ))}
                </ul>
              ) : <Notice>No hay salas para mostrar.</Notice>}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
