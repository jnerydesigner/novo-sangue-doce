import Link from "next/link";

export function DashboardCta() {
  return (
    <section className="rounded-lg bg-greenDeep p-6 text-paper">
      <h2 className="font-serif text-2xl">Seu diário</h2>
      <p className="mt-2 text-sm">
        Acompanhe as medições antes e depois do café da manhã, do almoço e do jantar.
      </p>
      <nav aria-label="Atalhos do diário" className="mt-5 flex flex-wrap gap-3">
        <Link
          className="rounded-lg bg-paper px-4 py-2 font-semibold text-ink"
          href="/dashboard/glucose"
        >
          Registrar glicemia
        </Link>
        <Link
          className="rounded-lg bg-paper px-4 py-2 font-semibold text-ink"
          href="/dashboard/meals"
        >
          Registrar refeição
        </Link>
        <Link className="self-center underline" href="/dashboard/reports">
          Ver relatórios
        </Link>
      </nav>
    </section>
  );
}
