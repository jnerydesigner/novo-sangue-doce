import { afterEach, expect, it, vi } from "vitest";
import type { PrismaService } from "@infra/database/prisma.service";
import { FoodConsumptionsService } from "./food-consumptions.service";

afterEach(() => { vi.useRealTimers(); });

it.each([
  ["2027-01-01T03:59:59.999Z", "2026-12-31", "2027-01-01"],
  ["2027-01-01T04:00:00.000Z", "2027-01-01", "2027-01-02"],
])("consulta as refeições do dia de Manaus em %s", async (instant, day, next) => {
  vi.useFakeTimers().setSystemTime(new Date(instant));
  const foodConsumption = { findMany: vi.fn(), findFirst: vi.fn() };
  const service = new FoodConsumptionsService({ foodConsumption } as unknown as PrismaService);
  await service.findToday("user");
  await service.findTodayMeal("user", "LUNCH");
  for (const query of [foodConsumption.findFirst, foodConsumption.findMany]) {
    expect(query).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        userId: "user",
        consumedAt: { gte: new Date(day + "T04:00:00Z"), lt: new Date(next + "T04:00:00Z") },
      }),
    }));
  }
});
