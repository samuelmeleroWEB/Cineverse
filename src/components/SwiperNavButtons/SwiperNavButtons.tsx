import { useSwiper } from "swiper/react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import styles from "./SwiperNavButtons.module.css";

export const SwiperNavButtons = ({ placeholder = false }: { placeholder?: boolean }) => {
  const swiper = useSwiper();

  return (
    <div className={styles.controls} aria-hidden={placeholder || undefined}>
      <button type="button" onClick={() => swiper.slidePrev()} disabled={placeholder} aria-label="Película destacada anterior">
        <FiChevronLeft aria-hidden="true" />
      </button>
      <button type="button" onClick={() => swiper.slideNext()} disabled={placeholder} aria-label="Película destacada siguiente">
        <FiChevronRight aria-hidden="true" />
      </button>
    </div>
  );
};
