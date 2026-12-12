import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const classDist = [
  { code: "BRCA", n: 1092, color: "oklch(0.28 0.05 155)" },
  { code: "KIRC", n: 530, color: "oklch(0.45 0.08 150)" },
  { code: "LUAD", n: 513, color: "oklch(0.58 0.14 40)" },
  { code: "PRAD", n: 495, color: "oklch(0.72 0.12 75)" },
  { code: "COAD", n: 288, color: "oklch(0.55 0.1 200)" },
];

const sources = [
  { id: "TCGA-BRCA", desc: "Breast Invasive Carcinoma", n: 1092, ref: "Koboldt et al. 2012" },
  { id: "TCGA-KIRC", desc: "Kidney Renal Clear Cell", n: 530, ref: "Creighton et al. 2013" },
  { id: "TCGA-LUAD", desc: "Lung Adenocarcinoma", n: 513, ref: "Collisson et al. 2014" },
  { id: "TCGA-PRAD", desc: "Prostate Adenocarcinoma", n: 495, ref: "Abeshouse et al. 2015" },
  { id: "TCGA-COAD", desc: "Colon Adenocarcinoma", n: 288, ref: "Muzny et al. 2012" },
];

export function Dataset() {
  return (
    <section id="dataset" className="border-b border-border">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <SectionHead num="01" kicker="Dataset" title="2,918 primary tumours, 5,000 input genes." />
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Gene expression profiles from The Cancer Genome Atlas (TCGA), taken from the UCSC
          Xena Toil recompute as log₂(TPM+0.001). The 5,000 most variable genes are the model
          input. Only primary tumours are included.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6">
          <ChartCard title="Class distribution" subtitle="samples per subtype">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={classDist} margin={{ top: 10, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid stroke="oklch(0.86 0.02 90)" vertical={false} />
                <XAxis dataKey="code" stroke="oklch(0.42 0.025 150)" fontSize={11} />
                <YAxis stroke="oklch(0.42 0.025 150)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "var(--cream)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="n" radius={[3, 3, 0, 0]}>
                  {classDist.map((c) => (
                    <Cell key={c.code} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="mt-10 overflow-hidden rounded-md border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Source cohort</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">n</th>
                <th className="px-4 py-3">Reference</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id} className="border-t border-border/60">
                  <td className="px-4 py-3 font-mono text-xs text-[color:var(--rust)]">{s.id}</td>
                  <td className="px-4 py-3">{s.desc}</td>
                  <td className="px-4 py-3 text-right font-mono">{s.n}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function SectionHead({ num, kicker, title }: { num: string; kicker: string; title: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <span className="font-mono text-[color:var(--rust)]">{num}</span>
        <span className="h-px w-8 bg-foreground/30" />
        {kicker}
      </div>
      <h2 className="max-w-3xl font-display text-4xl text-primary md:text-5xl">{title}</h2>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-md border border-border bg-card p-5 ${className}`}>
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-xl text-primary">{title}</h3>
        {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}
