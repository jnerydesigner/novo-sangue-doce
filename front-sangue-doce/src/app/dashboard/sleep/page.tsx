import { requireDashboardUser } from "../_lib/require-dashboard-user";
import { DashboardHeader } from "../components/dashboard-header";
import { DashboardSidebar } from "../components/dashboard-sidebar";

export const dynamic = "force-dynamic";

export default async function SleepPage() {
  const { profile } = await requireDashboardUser();

  return (
    <main className="dashboard-shell bg-paper text-ink">
      <div className="dashboard-grid lg:grid-cols-[248px_1fr]">
        <DashboardSidebar showAdminItems={profile.role === "ADMIN"} />

        <section className="dashboard-shell-content min-w-0 overflow-x-hidden overflow-y-auto px-[clamp(18px,4vw,42px)] pb-6 lg:py-6">
          <DashboardHeader
            subtitle="Descanso e rotina"
            title="Sono"
            userName={profile.name}
          />

          <p className="mt-5 rounded-lg border border-line bg-card p-5 text-inkSoft">
            O registro de sono ainda não está disponível.
          </p>
        </section>
      </div>
    </main>
  );
}
