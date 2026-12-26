import type { Measurement } from "@/lib/api";

import { GlucoseChart } from "./glucose-chart";
import { ToneDot } from "./tone-dot";

export function GlucosePanel({ measurements }: { measurements: Measurement[] }) {
  return (
    <section className="rounded-lg border border-line bg-card p-[clamp(20px,3vw,28px)] shadow-editorial">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
            <ToneDot tone="green" />
            Glicemia de hoje
          </div>
          <p className="mt-2 text-sm text-inkSoft">
            {measurements.length
              ? "Média das leituras de hoje: " +
                Math.round(
                  measurements.reduce((sum, r) => sum + r.glucoseValueMgDl, 0) /
                    measurements.length,
                ) +
                " mg/dL"
              : "Nenhuma leitura registrada hoje."}
          </p>
        </div>
      </div>
      {measurements.length > 0 && <GlucoseChart measurements={measurements} />}
    </section>
  );
}
