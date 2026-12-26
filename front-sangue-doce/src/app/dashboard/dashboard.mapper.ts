import type { Measurement } from "@/lib/api";
import type { FoodConsumption } from "@/types/food-consumption.type";
import type { SummaryTile } from "./dashboard.data";

export const dashboardZone = "America/Manaus";
const mealClock = new Intl.DateTimeFormat("pt-BR", {
  timeZone: dashboardZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const grams = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export type TimelineEvent = { id: string; time: string; label: string; value: string };

// The API stores scheduled readings as local wall times. Do not convert them a second time.
export function mapDashboardData(readings: Measurement[] | null, meals: FoodConsumption[] | null) {
  const events: TimelineEvent[] = [];
  const ordered = [...(readings ?? [])].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt));
  const latest = ordered[0];
  for (const reading of ordered) {
    events.push({
      id: "reading-" + reading.id,
      time: reading.measuredAt.slice(11, 16),
      label: reading.noteLabel || "Glicemia",
      value: reading.glucoseValueMgDl + " mg/dL",
    });
  }
  let total = 0;
  for (const meal of meals ?? []) {
    const amount = Number(meal.totalCarbohydratesG);
    total += amount;
    events.push({
      id: "meal-" + meal.id,
      time: mealClock.format(new Date(meal.consumedAt)),
      label: "Refeição",
      value: grams.format(amount) + " g de carboidratos",
    });
  }
  const tiles: SummaryTile[] = [
    {
      label: "Última glicemia",
      value: latest ? String(latest.glucoseValueMgDl) : "—",
      unit: latest ? "mg/dL" : "",
      tone: "blue",
      detail: !readings
        ? "Consulta indisponível"
        : latest
          ? "Hoje às " + latest.measuredAt.slice(11, 16)
          : "Sem leituras hoje",
    },
    {
      label: "Medições",
      value: readings ? String(new Set(readings.map((r) => r.noteType)).size) : "—",
      unit: readings ? "de 6" : "",
      tone: "blue",
      detail: readings ? "Antes e depois das refeições" : "Consulta indisponível",
    },
    {
      label: "Refeições",
      value: meals ? String(meals.length) : "—",
      unit: "",
      tone: "green",
      detail: meals ? "Registradas hoje" : "Consulta indisponível",
    },
    {
      label: "Carboidratos",
      value: meals?.length ? grams.format(total) : "—",
      unit: meals?.length ? "g" : "",
      tone: "green",
      detail: !meals
        ? "Consulta indisponível"
        : meals.length
          ? "Total das refeições de hoje"
          : "Sem refeições hoje",
    },
  ];
  return { tiles, events: events.sort((a, b) => b.time.localeCompare(a.time)) };
}
