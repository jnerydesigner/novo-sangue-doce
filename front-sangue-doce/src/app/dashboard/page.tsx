import { requireDashboardUser } from "./_lib/require-dashboard-user";
import { todayMeals, todayReadings } from "./dashboard.queries";
import { DashboardCta } from "./components/dashboard-cta";
import { DashboardHeader } from "./components/dashboard-header";
import { DashboardSidebar } from "./components/dashboard-sidebar";
import { GlucosePanel } from "./components/glucose-panel";
import { RecentReadings } from "./components/recent-readings";
import { SummaryTiles } from "./components/summary-tiles";
import { TimelineCard } from "./components/timeline-card";
import { mapDashboardData } from "./dashboard.mapper";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { credentials, profile: userData } = await requireDashboardUser();
  const [recentReadings, meals] = await Promise.all([
    todayReadings(credentials),
    todayMeals(credentials),
  ]);
  const { tiles, events } = mapDashboardData(recentReadings, meals);

  return (
    <main className="dashboard-shell bg-paper text-ink">
      <div className="dashboard-grid lg:grid-cols-[248px_1fr]">
        <DashboardSidebar showAdminItems={userData.role === "ADMIN"} />

        <section className="dashboard-shell-content min-w-0 overflow-x-hidden overflow-y-auto px-[clamp(18px,4vw,42px)] pb-6 lg:py-6">
          <DashboardHeader
            subtitle="Registros de hoje no horário de Manaus"
            userName={userData.name}
          />
          {!meals && (
            <p role="alert" className="mt-4 text-inkSoft">
              Não foi possível consultar as refeições. Recarregue a página para tentar novamente.
            </p>
          )}
          <SummaryTiles tiles={tiles} />

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
            {recentReadings ? (
              <>
                <GlucosePanel measurements={recentReadings} />
                <RecentReadings measurements={recentReadings} />
              </>
            ) : (
              <p role="alert" className="rounded-lg border border-line bg-card p-5 xl:col-span-2">
                Não foi possível consultar a glicemia. Recarregue a página para tentar novamente.
              </p>
            )}
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
            <TimelineCard events={events} partial={!recentReadings || !meals} />
            <DashboardCta />
          </div>
        </section>
      </div>
    </main>
  );
}
