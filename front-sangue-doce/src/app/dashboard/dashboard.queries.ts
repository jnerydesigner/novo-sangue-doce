import { api, apiFetch, type Measurement } from "@/lib/api";
import type { BackendAuth } from "@/lib/backend-auth";
import type { FoodConsumption } from "@/types/food-consumption.type";
import { dashboardZone } from "./dashboard.mapper";

export async function todayReadings(credentials: BackendAuth): Promise<Measurement[] | null> {
  try {
    const readings = await api.measurements.today({ credentials, timeZone: dashboardZone });
    if (
      !Array.isArray(readings) ||
      !readings.every(
        (r) =>
          r.noteType &&
          Number.isFinite(r.glucoseValueMgDl) &&
          Number.isFinite(Date.parse(r.measuredAt)),
      )
    )
      return null;
    return readings;
  } catch {
    return null;
  }
}

export async function todayMeals(credentials: BackendAuth): Promise<FoodConsumption[] | null> {
  try {
    const meals = await apiFetch<FoodConsumption[]>("/food-consumptions/today", {
      headers: { ...credentials },
    });
    if (
      !Array.isArray(meals) ||
      !meals.every(
        (m) =>
          m.totalCarbohydratesG != null &&
          String(m.totalCarbohydratesG).trim() &&
          Number.isFinite(Number(m.totalCarbohydratesG)) &&
          Number.isFinite(Date.parse(m.consumedAt)),
      )
    )
      return null;
    return meals;
  } catch {
    return null;
  }
}
