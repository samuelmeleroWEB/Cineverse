import { useEffect, useState } from "react";
import { getUsers } from "../../../services/users.services";
import { AdminTable, PageHeading } from "../AdminUI";
import styles from "../AdminUI.module.css";

interface User {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

export function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadUsers() {
      try {
        setUsers(await getUsers());
      } catch (err) {
        console.error("Error cargando usuarios:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);

  return (
    <>
      <PageHeading title="Usuarios" description="Consulta las cuentas registradas y sus roles." />
      <AdminTable label="Usuarios" minWidth={360} loading={loading} error={error ? "No se pudieron cargar los usuarios." : undefined}
        empty={!users.length ? "Todavía no hay usuarios." : undefined}
        columns={[{ label: "Correo electrónico", width: "45%" }, { label: "Rol" }, { label: "Alta", width: "109px" }]}>
        {users.map((user) => {
          const date = new Date(user.createdAt);
          return (
            <tr key={user.id}>
              <td>{user.email}</td>
              <td><span className={user.role === "admin" ? styles.adminBadge : styles.badge}>{user.role}</span></td>
              <td>{Number.isNaN(date.getTime()) ? user.createdAt : (
                <time dateTime={date.toISOString()}>{date.toLocaleDateString("es-ES")}</time>
              )}</td>
            </tr>
          );
        })}
      </AdminTable>
    </>
  );
}
