import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/i18n";
import { http, asList, STATIC_PREVIEW } from "@/lib/api";
import { Eyebrow, Reveal } from "@/components/Primitives";

const KIND_COLOR = { tender: "var(--cyan)", notice: "var(--magenta)", recruitment: "#f5c84b" };

const Row = ({ a, i }) => {
  const { t, pick, fmtDate } = useLang();
  const d = new Date(a.date);
  const Tag = a.link ? "a" : "div";
  return (
    <Reveal delay={0.05 * i}>
      <Tag {...(a.link ? { href: a.link, target: "_blank", rel: "noreferrer" } : {})} data-testid={`announcement-row-${a.id}`}
        className="group grid grid-cols-[72px_1fr_auto] items-center gap-5 border-b border-white/10 py-6 transition-colors duration-300 hover:bg-white/[0.04] md:grid-cols-[110px_1fr_auto] md:gap-8 md:px-4">
        <div className="text-center">
          <div className="font-display text-3xl font-bold text-white md:text-4xl">{isNaN(d) ? "--" : String(d.getDate()).padStart(2, "0")}</div>
          <div className="text-xs text-white/70">{fmtDate(a.date, { month: "short", year: "numeric" })}</div>
        </div>
        <div>
          <span className="eyebrow" style={{ color: KIND_COLOR[a.kind] }}>{t.ann[a.kind] || t.ann.tender}</span>
          <h3 className="mt-2 font-display text-base font-medium leading-snug text-white md:text-lg">{pick(a, "title")}</h3>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 group-hover:border-[var(--cyan)] group-hover:bg-[var(--cyan)] group-hover:text-[var(--ink)]">
          <ArrowUpRight className="flip-rtl h-4 w-4" />
        </span>
      </Tag>
    </Reveal>
  );
};

export const Announcements = ({ limit = 6 }) => {
  const { t } = useLang();
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (STATIC_PREVIEW) return;
    http.get("/announcements").then((r) => setItems(asList(r))).catch(() => setItems([]));
  }, []);
  return (
    <section id="tenders" className="grain relative overflow-hidden bg-[var(--ink)] py-24 md:py-32" data-testid="announcements-section">
      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-12 lg:px-10">
        <Reveal className="lg:col-span-4">
          <Eyebrow tone="cyan">{t.ann.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-white md:text-5xl">{t.ann.title}</h2>
          <div className="mt-10 hidden font-display text-[140px] font-extrabold leading-none outline-word lg:block">PAA</div>
        </Reveal>
        <div className="lg:col-span-8">
          {items.length === 0 ? <p className="text-white/75">{t.ann.empty}</p> : items.slice(0, limit).map((a, i) => <Row key={a.id} a={a} i={i} />)}
        </div>
      </div>
    </section>
  );
};
