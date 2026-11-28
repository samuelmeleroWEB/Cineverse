import { useEffect, useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { generateDays } from "./days";
import styles from "./DayCarousel.module.css";

interface DayCarouselProps {
  days: ReturnType<typeof generateDays>;
  selectedDayId: string;
  onChange: (dayId: string) => void;
  loading?: boolean;
  placeholder?: boolean;
}

export default function DayCarousel({
  days,
  selectedDayId,
  onChange,
  loading = false,
  placeholder = false,
}: DayCarouselProps) {
  const rail = useRef<HTMLDivElement>(null);
  const selectedButton = useRef<HTMLButtonElement>(null);
  const currentIndex = days.findIndex((day) => day.id === selectedDayId);

  useEffect(() => {
    const container = rail.current;
    const button = selectedButton.current;
    if (!container || !button) return;

    const left = button.offsetLeft - 5;
    const right = left + button.offsetWidth + 10;
    if (left < container.scrollLeft) container.scrollTo({ left });
    if (right > container.scrollLeft + container.clientWidth) {
      container.scrollTo({ left: right - container.clientWidth });
    }
  }, [selectedDayId, placeholder]);

  function move(direction: number) {
    const day = days[currentIndex + direction];
    if (currentIndex >= 0 && !loading && !placeholder && day) onChange(day.id);
  }

  return (
    <div className={styles.wrapper} role="group" aria-label="Fecha de la sesión" aria-hidden={placeholder || undefined}>
      <button
        type="button"
        className={styles.arrow}
        onClick={() => move(-1)}
        aria-label="Día anterior"
        aria-disabled={loading || currentIndex <= 0}
        disabled={placeholder}
      >
        <FiChevronLeft aria-hidden="true" />
      </button>

      <div className={styles.container} ref={rail}>
        {days.map((day) => {
          const active = day.id === selectedDayId;
          return (
            <button
              key={day.id}
              ref={active ? selectedButton : undefined}
              type="button"
              onClick={() => { if (!loading) onChange(day.id); }}
              className={styles.dayButton}
              aria-pressed={active}
              aria-disabled={loading}
              aria-label={day.fullLabel}
              disabled={placeholder}
            >
              <span>{day.label}</span>
              <time dateTime={day.date}>{day.caption}</time>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={styles.arrow}
        onClick={() => move(1)}
        aria-label="Día siguiente"
        aria-disabled={loading || currentIndex < 0 || currentIndex >= days.length - 1}
        disabled={placeholder}
      >
        <FiChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}
