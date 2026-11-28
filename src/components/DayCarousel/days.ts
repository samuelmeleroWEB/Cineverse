export function generateDays(count: number) {
  const today = new Date();
  const weekday = new Intl.DateTimeFormat("es-ES", { weekday: "short" });
  const month = new Intl.DateTimeFormat("es-ES", { month: "short" });
  const fullDate = new Intl.DateTimeFormat("es-ES", { dateStyle: "full" });

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index);
    const dayNumber = String(date.getDate()).padStart(2, "0");
    const monthNumber = String(date.getMonth() + 1).padStart(2, "0");

    return {
      id: `d${index + 1}`,
      date: `${date.getFullYear()}-${monthNumber}-${dayNumber}`,
      label: index === 0 ? "Hoy" : weekday.format(date).replace(".", ""),
      caption: `${dayNumber} ${month.format(date).replace(".", "")}`,
      fullLabel: fullDate.format(date),
    };
  });
}
