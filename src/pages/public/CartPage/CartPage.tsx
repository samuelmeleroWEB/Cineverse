import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiCoffee, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { PiTicket } from "react-icons/pi";
import toast from "react-hot-toast";
import ui from "../../../components/MoviePresentation/MoviePresentation.module.css";
import { createBooking } from "../../../services/booking.services";
import { useAuthStore } from "../../../store/auth.store";
import { useCartStore } from "../../../store/cart.store";
import styles from "./CartPage.module.css";

const sessionFormat = new Intl.DateTimeFormat("es-ES", {
  weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
});
const formatPrice = (value: number) => `${value.toFixed(2).replace(".", ",")} €`;

export default function CartPage() {
  const { items, removeItem, clearCart, totalAmount } = useCartStore();
  const { token } = useAuthStore();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(false);

  async function handleCheckout() {
    if (isCheckingOut) return;

    if (!token) {
      toast.error("Debes iniciar sesión para completar la compra.");
      navigate("/");
      return;
    }

    try {
      setCheckoutError(false);
      setIsCheckingOut(true);
      await createBooking(items);
      toast.success("Compra realizada correctamente 🎟️");
      clearCart();
      navigate("/my-bookings");
    } catch (err) {
      console.error(err);
      setCheckoutError(true);
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={ui.title}>Tu carrito</h1>
      </header>

      {items.length === 0 ? (
        <section className={styles.empty} aria-labelledby="cart-empty">
          <FiShoppingBag aria-hidden="true" />
          <h2 id="cart-empty" className={ui.sectionTitle}>Tu carrito está vacío</h2>
          <Link className={ui.action} to="/billboard">Ver cartelera <FiArrowRight aria-hidden="true" /></Link>
        </section>
      ) : (
        <>
          {isCheckingOut && <p role="status" className={ui.visuallyHidden}>Procesando la compra…</p>}
          <div className={styles.layout} aria-busy={isCheckingOut}>
            <ul className={styles.list} aria-label="Artículos del carrito">
              {items.map((item) => {
                const title = item.type === "ticket" ? item.movieTitle : item.name;
                return (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemIcon} aria-hidden="true">
                      {item.type === "ticket" ? <PiTicket /> : <FiCoffee />}
                    </div>
                    <div className={styles.itemInfo}>
                      <h2>{title}</h2>
                      {item.type === "ticket" ? (
                        <>
                          <p className={`${styles.session} ${isCheckingOut ? styles.pendingDetails : ""}`}>
                            <time dateTime={item.sessionDateTime}>
                              {sessionFormat.format(new Date(item.sessionDateTime))}
                            </time>
                            <strong>{item.roomName}</strong>
                          </p>
                          <p className={`${styles.count} ${isCheckingOut ? styles.pendingDetails : ""}`}>
                            {item.seats.length === 1 ? "1 entrada" : `${item.seats.length} entradas`} · {formatPrice(item.pricePerSeat)} por entrada
                          </p>
                          <ul className={styles.seats} aria-label="Butacas">
                            {item.seats.map((seat) => <li key={seat}>{seat}</li>)}
                          </ul>
                        </>
                      ) : (
                        <p className={styles.count}>Cantidad {item.quantity} · {formatPrice(item.pricePerUnit)} por unidad</p>
                      )}
                    </div>
                    <div className={styles.itemActions}>
                      <strong className={styles.price}>{formatPrice(item.total)}</strong>
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => removeItem(item.id)}
                        disabled={isCheckingOut}
                        aria-label={`Quitar ${title} del carrito`}
                      >
                        <FiTrash2 aria-hidden="true" /> Quitar
                      </button>
                    </div>
                    {isCheckingOut && <div className={`${ui.skeleton} ${styles.itemProgress}`} aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
            <section className={styles.summary} aria-labelledby="cart-summary">
              <h2 id="cart-summary">Resumen de compra</h2>
              <div className={styles.total}>
                <span>Total</span>
                <strong className={isCheckingOut ? styles.pendingDetails : undefined}>{formatPrice(totalAmount())}</strong>
              </div>
              {checkoutError && <p className={styles.error} role="alert">No se pudo completar la compra. Puedes volver a intentarlo.</p>}
              <button
                type="button"
                className={`${ui.action} ${styles.checkout}`}
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? (
                  <>
                    <span className={styles.spinner} aria-hidden="true" /> Procesando…
                    <span className={`${ui.skeleton} ${styles.checkoutProgress}`} aria-hidden="true" />
                  </>
                ) : (
                  <>Finalizar compra <FiArrowRight aria-hidden="true" /></>
                )}
              </button>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
