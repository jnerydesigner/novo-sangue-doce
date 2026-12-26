import type { TimelineEvent } from "../dashboard.mapper";

export function TimelineCard({ events, partial }: { events: TimelineEvent[]; partial: boolean }) {
  return (
    <section className="rounded-lg border border-line bg-card p-[clamp(20px,3vw,28px)] shadow-editorial">
      <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
        Linha do tempo de hoje
      </h2>
      {partial && (
        <p className="mt-3 text-sm text-inkSoft">Alguns registros não puderam ser carregados.</p>
      )}
      {!partial && !events.length && <p className="mt-4 text-inkSoft">Sem registros hoje.</p>}
      <ol className="mt-3 divide-y divide-line">
        {events.map((event) => (
          <li className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3" key={event.id}>
            <time className="tabular-nums text-muted">{event.time}</time>
            <strong className="text-ink">{event.label}</strong>
            <span className="text-sm text-inkSoft">{event.value}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
