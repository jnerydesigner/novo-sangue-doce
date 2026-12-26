import Image from "next/image";
import { redirect } from "next/navigation";
import { api, type Measurement, type MeasurementNoteType } from "@/lib/api";
import { getCurrentAuth } from "@/lib/current-auth";
import { formatDateUtil } from "@/lib/date/format-date.util";
import { mapDiabetesType } from "@/lib/enums/map-type-diabets.enumj";
import { resolvePublicImageUrl } from "@/lib/public-image-url";
import { DashboardHeader } from "../components/dashboard-header";
import { DashboardSidebar } from "../components/dashboard-sidebar";
import { GLUCOSE_STAGES, getGlucoseStage } from "../glucose-stage";
import { ExportReportButton } from "./export-report-button";
import { ImportReportButton } from "./import-report-button";

export const dynamic = "force-dynamic";

type ReportsPageProps = {
  searchParams?: Promise<{
    endDate?: string;
    month?: string;
    startDate?: string;
    year?: string;
  }>;
};

type ReportColumn = {
  key: string;
  label: string;
  noteTypes: MeasurementNoteType[];
};

const reportColumns: ReportColumn[] = [
  {
    key: "beforeBreakfast",
    label: "Antes do cafe",
    noteTypes: ["FASTING_WAKE_UP", "BEFORE_BREAKFAST"],
  },
  {
    key: "afterBreakfast",
    label: "Depois do cafe",
    noteTypes: ["AFTER_BREAKFAST"],
  },
  {
    key: "beforeLunch",
    label: "Antes do almoco",
    noteTypes: ["BEFORE_LUNCH"],
  },
  {
    key: "afterLunch",
    label: "Depois do almoco",
    noteTypes: ["AFTER_LUNCH"],
  },
  {
    key: "beforeDinner",
    label: "Antes da janta",
    noteTypes: ["BEFORE_DINNER"],
  },
  {
    key: "afterDinner",
    label: "Depois da janta",
    noteTypes: ["AFTER_DINNER", "BEFORE_SLEEP"],
  },
];

function formatDate(value: string | Date) {
  if (typeof value === "string") {
    const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? [];

    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Manaus",
  }).format(new Date(value));
}

function getMonthLabel(year: number, month: number) {
  const label = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  return label.charAt(0).toUpperCase() + label.slice(1);
}

function getQueryNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);

  return Number.isInteger(parsed) ? parsed : fallback;
}

function getMeasurementForColumn(measurements: Measurement[], column: ReportColumn) {
  return (
    measurements.find((measurement) =>
      column.noteTypes.includes(measurement.noteType as MeasurementNoteType),
    ) ?? null
  );
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const query = (await searchParams) ?? {};
  const { credentials, profile: userData } = await getCurrentAuth();

  if (!credentials || !userData) {
    redirect("/login");
  }

  if (userData.passwordSetupRequired) {
    redirect("/dashboard/account/password");
  }

  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Manaus" }).format(new Date());
  const queryStartDate = query.startDate;
  const queryEndDate = query.endDate;
  const selectedYear = getQueryNumber(query.year, Number(today.slice(0, 4)));
  const selectedMonth = getQueryNumber(query.month, Number(today.slice(5, 7)));
  const reportQuery =
    queryStartDate && queryEndDate
      ? {
          credentials,
          endDate: queryEndDate,
          startDate: queryStartDate,
        }
      : {
          credentials,
          month: selectedMonth,
          year: selectedYear,
        };
  const monthlyReport = await api.measurements.monthlyReport({
    ...reportQuery,
  });
  const reportStartDate = monthlyReport.days[0]?.date ?? monthlyReport.period.startDate;
  const reportEndDate = monthlyReport.days.at(-1)?.date ?? monthlyReport.period.endDate;
  const diabetesType = mapDiabetesType(userData.diabetesType);
  const showAdminItems = userData.role === "ADMIN";
  const reportUrlSearchParams = new URLSearchParams();

  if (queryStartDate && queryEndDate) {
    reportUrlSearchParams.set("startDate", queryStartDate);
    reportUrlSearchParams.set("endDate", queryEndDate);
  } else {
    reportUrlSearchParams.set("year", String(monthlyReport.year));
    reportUrlSearchParams.set("month", String(monthlyReport.month));
  }

  const reportUrl = `/dashboard/reports?${reportUrlSearchParams.toString()}`;
  const reportAvatarUrl = resolvePublicImageUrl(monthlyReport.userAvatarUrl ?? userData.avatarUrl);
  const periodLabel =
    queryStartDate && queryEndDate
      ? `${formatDate(queryStartDate)} a ${formatDate(queryEndDate)}`
      : getMonthLabel(monthlyReport.year, monthlyReport.month);

  return (
    <main className="dashboard-shell bg-paper text-ink">
      <div className="dashboard-grid lg:grid-cols-[248px_1fr] print:block">
        <div className="print:hidden">
          <DashboardSidebar showAdminItems={showAdminItems} />
        </div>

        <section className="dashboard-shell-content min-w-0 overflow-x-hidden overflow-y-auto px-[clamp(18px,4vw,42px)] pb-6 lg:py-6 print:p-0">
          <div className="print:hidden">
            <DashboardHeader
              subtitle="Essa e uma area de atualizacao de dados."
              title="Relatorios de glicemia"
              userName={userData.name}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
            <div>
              <span className="eyebrow">Relatorios</span>
              <h1 className="mt-3 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-tight">
                Relatorio mensal de glicemia
              </h1>
              <p className="mt-2 text-[15px] text-inkSoft">
                Visualizacao pronta para baixar em PDF pelo backend.
              </p>
              <form
                action="/dashboard/reports"
                className="mt-4 flex flex-wrap items-end gap-3"
                method="get"
              >
                <label className="grid gap-1 text-[13px] font-semibold text-muted">
                  Inicio
                  <input
                    className="rounded-lg border border-lineStrong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-green"
                    defaultValue={queryStartDate}
                    name="startDate"
                    type="date"
                  />
                </label>
                <label className="grid gap-1 text-[13px] font-semibold text-muted">
                  Fim
                  <input
                    className="rounded-lg border border-lineStrong bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-green"
                    defaultValue={queryEndDate}
                    name="endDate"
                    type="date"
                  />
                </label>
                <button
                  className="rounded-lg border border-lineStrong px-4 py-2 text-sm font-semibold text-inkSoft transition hover:bg-paper2"
                  type="submit"
                >
                  Aplicar range
                </button>
              </form>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <ImportReportButton />
              <ExportReportButton
                birthDate={userData.birthDate}
                diabetesType={userData.diabetesType}
                endDate={queryEndDate}
                month={monthlyReport.month}
                reportUrl={reportUrl}
                startDate={queryStartDate}
                year={monthlyReport.year}
              />
              <ExportReportButton
                format="png"
                birthDate={userData.birthDate}
                diabetesType={userData.diabetesType}
                endDate={queryEndDate}
                month={monthlyReport.month}
                reportUrl={reportUrl}
                startDate={queryStartDate}
                year={monthlyReport.year}
              />
            </div>
          </div>

          <article className="mt-6 overflow-hidden rounded-lg border border-line bg-card p-5 shadow-editorial print:m-0 print:min-h-screen print:rounded-none print:border-0 print:p-8 print:shadow-none">
            <div className="grid gap-6 md:grid-cols-[130px_1fr_auto] print:grid-cols-[96px_1fr_112px]">
              <div
                aria-label={`Foto de ${monthlyReport.userName}`}
                className="grid h-[120px] place-items-center overflow-hidden rounded-lg border border-line bg-paper2 bg-cover bg-center text-sm font-bold uppercase tracking-[0.12em] text-muted print:h-[90px] print:text-[11px]"
                role="img"
                style={reportAvatarUrl ? { backgroundImage: `url(${reportAvatarUrl})` } : undefined}
              >
                {reportAvatarUrl ? (
                  <span className="sr-only">{monthlyReport.userName}</span>
                ) : (
                  "Foto"
                )}
              </div>

              <div className="grid gap-2 text-[14px] print:text-[11px]">
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Nome:</span>
                  <strong className="uppercase text-ink">{userData.name}</strong>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Data nasc:</span>
                  <span>
                    {formatDateUtil(userData.birthDate?.toString() ?? "") || "Nao informado"}
                  </span>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Inicio amostragem:</span>
                  <span>{formatDate(reportStartDate)}</span>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Fim amostragem:</span>
                  <span>{formatDate(reportEndDate)}</span>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Tipo diabetes:</span>
                  <span>{diabetesType}</span>
                </div>
                <div className="grid grid-cols-[150px_1fr] gap-4 print:grid-cols-[120px_1fr]">
                  <span className="font-bold uppercase text-muted">Periodo:</span>
                  <span>{periodLabel}</span>
                </div>
              </div>

              <div className="flex items-start justify-start md:justify-end print:justify-end">
                <div className="flex items-center gap-3 rounded-lg border border-line bg-paper px-4 py-3 print:border-0 print:bg-transparent print:px-0 print:py-0">
                  <Image
                    alt="Sangue Doce"
                    className="size-12 rounded-lg object-cover print:size-10"
                    height={48}
                    src="/sangue-doce-logo-small.png"
                    width={48}
                  />
                  <div className="min-w-0">
                    <strong className="block font-serif text-xl font-medium leading-none text-greenDeep print:text-[14px]">
                      Sangue Doce
                    </strong>
                    <span className="mt-1 block text-[12px] font-bold uppercase tracking-[0.12em] text-muted print:text-[8px]">
                      Relatorio de glicemia
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 hidden overflow-x-auto print:overflow-visible lg:block">
              <table className="w-full min-w-[880px] border-collapse text-center text-[13px] print:min-w-0 print:text-[8.6px]">
                <thead>
                  <tr className="border-y border-line bg-paper2">
                    <th className="px-2 py-2 text-left font-bold uppercase">Dia</th>
                    {reportColumns.map((column) => (
                      <th className="px-2 py-2 font-bold uppercase" key={column.key}>
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.days.map((day) => (
                    <tr className="border-b border-line/70" key={day.date}>
                      <td className="px-2 py-2 text-left font-semibold">{formatDate(day.date)}</td>
                      {reportColumns.map((column) => {
                        const measurement = getMeasurementForColumn(day.measurements, column);
                        const stage = measurement
                          ? getGlucoseStage(measurement.glucoseValueMgDl)
                          : null;

                        return (
                          <td className="px-2 py-2" key={column.key}>
                            {measurement && stage ? (
                              <span
                                className="inline-flex min-w-[52px] items-center justify-center gap-1.5 font-bold text-ink"
                                title={`${stage.label} ${stage.range}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="size-2 rounded-[2px] print:size-1.5"
                                  style={{ backgroundColor: stage.color }}
                                />
                                {measurement.glucoseValueMgDl}
                              </span>
                            ) : (
                              ""
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid gap-3 lg:hidden">
              {monthlyReport.days.map((day) => {
                const entries = reportColumns.flatMap((column) => {
                  const measurement = getMeasurementForColumn(day.measurements, column);
                  if (!measurement) return [];

                  return [{ column, measurement }];
                });

                return (
                  <article
                    className="rounded-lg border border-line bg-card p-4"
                    key={`mobile-${day.date}`}
                  >
                    <h3 className="border-b border-line pb-3 font-semibold text-ink">
                      {formatDate(day.date)}
                    </h3>

                    {entries.length > 0 ? (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        {entries.map(({ column, measurement }) => {
                          const stage = getGlucoseStage(measurement.glucoseValueMgDl);

                          return (
                            <div className="min-w-0 rounded-lg bg-paper2 p-3" key={column.key}>
                              <span className="block text-[11px] font-bold uppercase leading-tight text-muted">
                                {column.label}
                              </span>
                              <span className="mt-2 inline-flex items-center gap-1.5 font-bold text-ink">
                                <span
                                  aria-hidden="true"
                                  className="size-2 rounded-[2px]"
                                  style={{ backgroundColor: stage.color }}
                                />
                                {measurement.glucoseValueMgDl} mg/dL
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-muted">
                        Nenhuma leitura registrada neste dia.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 sm:grid-cols-3 lg:grid-cols-6 print:grid-cols-6 print:gap-x-2 print:pt-3">
              {GLUCOSE_STAGES.map((stage) => (
                <div className="flex min-w-0 items-start gap-2" key={stage.label}>
                  <span
                    aria-hidden="true"
                    className="mt-1 size-2.5 shrink-0 rounded-[2px] print:size-1.5"
                    style={{ backgroundColor: stage.color }}
                  />
                  <div className="min-w-0 leading-tight text-ink">
                    <strong className="block text-[11px] font-bold print:text-[6.6px]">
                      {stage.label}
                    </strong>
                    <span className="mt-1 block text-[10px] print:mt-0.5 print:text-[6.2px]">
                      {stage.description}
                    </span>
                    <span className="mt-1 block text-[10px] print:mt-0.5 print:text-[6.1px]">
                      {stage.range}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-[11px] font-bold text-muted print:mt-2 print:text-[6.8px]">
              De acordo com a American Diabetes Association (ADA)
            </p>

            <footer className="mt-5 text-center text-muted print:mt-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] print:text-[9px]">
                Este relatorio foi gerado pelo site Sangue Doce
              </p>
              <p className="mt-1 break-all text-[11px] print:text-[7.5px]">{reportUrl}</p>
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
