import styles from "./Menus.module.css";
import { useCartStore } from "../../../store/cart.store";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import Artwork from "../../../components/Artwork/Artwork";
import familyImage from "./assets/combofamiliar.webp";
import classicImage from "./assets/comboclasico.webp";
import sweetImage from "./assets/combodulce.webp";
import premiumImage from "./assets/combopremium.webp";

const MENUS = [
  {
    id: "combo-familiar",
    name: "Combo Familiar",
    description: "Cuatro bebidas y palomitas XL para compartir.",
    price: 12.9,
    image: familyImage,
  },
  {
    id: "combo-clasico",
    name: "Combo Clásico",
    description: "Palomitas medianas y un refresco grande.",
    price: 5.9,
    image: classicImage,
  },
  {
    id: "combo-dulce",
    name: "Combo Dulce",
    description: "Una bebida grande, palomitas pequeñas y una chocolatina.",
    price: 7.9,
    image: sweetImage,
  },
  {
    id: "combo-premium",
    name: "Combo Premium",
    description: "Una bebida grande, palomitas grandes y un perrito caliente.",
    price: 9.9,
    image: premiumImage,
  },
];

const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export default function Menus() {
  const addItem = useCartStore((s) => s.addItem);

  const handleAddMenu = (menu: (typeof MENUS)[number]) => {
    addItem({
      type: "menu",
      menuId: menu.id,
      name: menu.name,
      price: menu.price,
      quantity: 1,
    });

    toast.success(`${menu.name} añadido al carrito`);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Menús de cine</h1>
        <p>Palomitas, bebidas y algo más para acompañar tu película.</p>
      </header>

      <section className={styles.grid} aria-label="Combos de Cineverse">
        {MENUS.map((menu, index) => (
          <article key={menu.id} className={styles.card}>
            <Artwork src={menu.image} className={styles.product} loading={index === 0 ? "eager" : "lazy"}
              imageClassName={menu.id === "combo-premium" ? styles.premium : undefined} />
            <div className={styles.body}>
              <div className={styles.titleRow}>
                <h2>{menu.name}</h2>
                <span className={styles.price}>{euros.format(menu.price)}</span>
              </div>
              <p>{menu.description}</p>
              <button type="button" className={styles.button}
                aria-label={`Añadir ${menu.name} al carrito`}
                onClick={() => handleAddMenu(menu)}>
                Añadir al carrito
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.info} aria-label="Compra y ventajas">
        <div>
          <h2>Recoge tu combo en barra</h2>
          <p>Compra tu combo junto con la entrada. Puedes ahorrar hasta un 20 % respecto al precio de los productos por separado.</p>
        </div>
        <div>
          <h2>Ventajas del Club Cineverse</h2>
          <p>Gana un punto por cada euro que gastes en combos y snacks. Canjea tus puntos por entradas y descuentos.</p>
          <Link to="/promotions" className={styles.link}>Ver promociones disponibles</Link>
        </div>
      </section>

      <p className={styles.note}>Los productos y precios pueden variar según el cine. Consulta la disponibilidad en tu Cineverse más cercano.</p>
    </div>
  );
}
