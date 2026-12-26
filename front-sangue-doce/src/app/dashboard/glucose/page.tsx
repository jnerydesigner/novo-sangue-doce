import { QuickGlucoseForm } from "@/app/admin/_lib/quick-glucose-form";
import { todayReadings } from "../dashboard.queries";
import { requireDashboardUser } from "../_lib/require-dashboard-user";
import { DashboardHeader } from "../components/dashboard-header";
import { DashboardSidebar } from "../components/dashboard-sidebar";
import { GlucosePanel } from "../components/glucose-panel";
import { RecentReadings } from "../components/recent-readings";

export const dynamic = "force-dynamic";

export default async function GlucosePage() {
  const { credentials, profile } = await requireDashboardUser();
  const recentReadings = await todayReadings(credentials);

  return (
    <main className="dashboard-shell bg-paper text-ink">
      <div className="dashboard-grid lg:grid-cols-[248px_1fr]">
        <DashboardSidebar showAdminItems={profile.role === "ADMIN"} />

        <section className="dashboard-shell-content min-w-0 overflow-x-hidden overflow-y-auto px-[clamp(18px,4vw,42px)] pb-6 lg:py-6">
          <DashboardHeader
            subtitle="Area para atualizar e acompanhar suas leituras."
            title="Glicemia"
            userName={profile.name}
          />

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
            <div className="flex justify-end xl:col-span-2">
              <QuickGlucoseForm
                triggerClassName="rounded-lg bg-green px-4 py-3 text-sm font-bold text-white transition hover:-translate-y-px hover:bg-greenDeep"
                triggerLabel="+ Nova leitura"
              />
            </div>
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
        </section>
      </div>
    </main>
  );
}
