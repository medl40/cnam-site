import { motion } from "framer-motion";
import { ArrowUpRight, HeartPulse, Stethoscope, Building2 } from "lucide-react";
import { useLang } from "@/i18n";
import { Eyebrow, Reveal } from "@/components/Primitives";

const Card = ({ k, n, icon: Icon, className, tone, dark, image, delay }) => {
  const { t } = useLang();
  const c = t.aud[k];
  return (
    <Reveal delay={delay} className={className}>
      <motion.a href="https://ecnam.mr" target="_blank" rel="noreferrer" whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}
        data-testid={`audience-card-${k}`}
        className={`group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[28px] p-7 md:p-9 ${dark ? "text-white" : "text-[var(--ink)]"}`}
        style={{ background: tone }}>
        {image && (
          <>
            <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-[rgba(13,16,48,0.7)] to-[rgba(59,79,166,0.35)]" />
          </>
        )}
        <div className="relative flex items-start justify-between">
          <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${dark ? "bg-white/15" : "bg-white/70"}`}><Icon className="h-6 w-6" /></span>
          <span className="font-display text-sm font-semibold opacity-70">{n}</span>
        </div>
        <div className="relative mt-auto pt-16">
          <h3 className="font-display text-2xl font-bold md:text-3xl">{c.t}</h3>
          <p className={`mt-3 max-w-md text-sm leading-relaxed md:text-base ${dark ? "text-white/85" : "text-[var(--muted-ink)]"}`}>{c.d}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {c.items.map((it) => (
              <li key={it} className={`rounded-full px-3 py-1.5 text-xs font-medium ${dark ? "bg-white/12 border border-white/20" : "bg-white/70"}`}>{it}</li>
            ))}
          </ul>
          <span className="mt-7 inline-flex items-center gap-2 font-display text-sm font-semibold">
            {t.aud.more}<ArrowUpRight className="flip-rtl h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
          </span>
        </div>
      </motion.a>
    </Reveal>
  );
};

export const Audiences = () => {
  const { t } = useLang();
  return (
    <section id="audiences" className="mx-auto max-w-[1400px] px-5 py-24 md:py-32 lg:px-10" data-testid="audiences-section">
      <Reveal className="mb-14 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <Eyebrow>{t.aud.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-[var(--ink)] md:text-5xl">{t.aud.title}</h2>
        </div>
      </Reveal>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:grid-rows-2">
        <Card k="insured" n="01" icon={HeartPulse} dark image={`${process.env.PUBLIC_URL}/img/forum1.jpeg`} tone="var(--indigo)" className="lg:col-span-7 lg:row-span-2" delay={0} />
        <Card k="providers" n="02" icon={Stethoscope} tone="#cdeff4" className="lg:col-span-5" delay={0.1} />
        <Card k="employers" n="03" icon={Building2} tone="#f6d3e4" className="lg:col-span-5" delay={0.2} />
      </div>
    </section>
  );
};
