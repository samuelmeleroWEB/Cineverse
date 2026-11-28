import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminTable, PageHeading } from "../AdminUI";
import styles from "../AdminUI.module.css";
import { getRooms } from "../../../services/rooms.services";


interface Room {
  _id: string;
  name: string;
  capacity: number;
  rows: number;
  cols: number;
}

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  async function loadRooms() {
    try {
      setLoading(true);
      const data = await getRooms();
      setRooms(data);
    } catch (err) {
      setError(true);
      console.error("Error cargando salas:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  // Añadir
  function handleAdd() {
    // formulario vacío (crear)
    navigate("/admin/rooms/new");
  }

  return (
    <>
      <PageHeading title="Salas" description="Consulta el aforo y la distribución de cada sala."
        action={<button className={styles.primary} onClick={handleAdd}>+ Añadir sala</button>} />
      <AdminTable label="Salas" minWidth={385} loading={loading} error={error ? "No se pudieron cargar las salas." : undefined}
        empty={!rooms.length ? "Todavía no hay salas." : undefined}
        columns={[{ label: "Sala", width: "42%" }, { label: "Capacidad" }, { label: "Filas" }, { label: "Columnas" }]}>
        {rooms.map((room) => (
          <tr key={room._id}>
            <td>{room.name}</td>
            <td>{room.capacity} personas</td>
            <td>{room.rows}</td>
            <td>{room.cols}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
