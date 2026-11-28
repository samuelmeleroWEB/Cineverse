import {  useState } from "react";
import { Notice, PageHeading } from "../AdminUI";
import styles from "../AdminUI.module.css";
import { addRoom } from "../../../services/rooms.services";

export function FormRooms() {
  const [form, setForm] = useState({
 
    name: "",
    capacity: 100, // por defecto 
  });

  const [loading, setLoading] = useState(false); // desactiva el boton y mostramos loading
  const [message, setMessage] = useState<string | null>(null); // mensaje de exito u error

  // se ejecuta cuando escribamos, name es el campo que cambiamos, value el valor escrito
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value })); // mantenemos lo anterior
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null); // limpiamos mensajes

    try {
     
      await addRoom({
        name: form.name,
        capacity: form.capacity,
      });
      setMessage("✅ Sala añadida correctamente");

      setForm({ // limpiamos el form
        
        name: "",
        capacity: 100, 
      });
    } catch (err) {
      console.error(err);
      setMessage((err instanceof Error && err.message) || "❌ Error al guardar la sala");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeading title="Añadir sala" />
      <section className={styles.panel}>
        <header className={styles.panelHeader}><h2>Datos de la sala</h2></header>
        <form className={styles.formGrid} onSubmit={handleSubmit} aria-busy={loading}>
          <label className={styles.field}>Nombre
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label className={styles.field}>Capacidad
            <input type="number" name="capacity" value={form.capacity} onChange={handleChange} required />
          </label>
          <div className={styles.formFooter}>
            <button className={styles.primary} type="submit" disabled={loading}>{loading ? "Guardando…" : "Añadir sala"}</button>
            {message && <Notice error={!message.startsWith("✅")} success={message.startsWith("✅")}>{message.replace(/^[✅❌]\s*/, "")}</Notice>}
          </div>
        </form>
      </section>
    </>
  );
}
