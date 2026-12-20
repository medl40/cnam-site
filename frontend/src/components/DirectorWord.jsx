import { motion } from "framer-motion";
import { useLang } from "@/i18n";
import { Eyebrow, Reveal, Star } from "@/components/Primitives";

const RotatingBadge = ({ text }) => (
  <motion.svg viewBox="0 0 200 200" className="h-32 w-32" animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }} aria-hidden="true">
    <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
    <text fill="var(--ink)" fontSize="15" fontFamily="Alexandria" letterSpacing="3"><textPath href="#circ">{text}</textPath></text>
  </motion.svg>
);

export const DirectorWord = () => {
  const { t } = useLang();
  return (
    <section id="about" className="relative overflow-hidden bg-[var(--sand)] py-24 md:py-32" data-testid="dg-section">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-12 lg:px-10">
        <Reveal className="lg:col-span-4">
          <Eyebrow tone="indigo">{t.dg.eyebrow}</Eyebrow>
          <div className="relative mt-10 w-fit">
            <div className="h-64 w-56 overflow-hidden rounded-t-[999px] rounded-b-3xl border-4 border-white shadow-xl">
              <img src={`${process.env.PUBLIC_URL}/img/dg.jpeg`} alt={t.dg.name} className="h-full w-full object-cover" data-testid="dg-photo" />
            </div>
            <div className="absolute -bottom-10 -end-16 flex items-center justify-center">
              <RotatingBadge text="CNAM · MAURITANIE · الصندوق الوطني للتأمين الصحي · " />
              <Star color="var(--magenta)" className="absolute h-9 w-9" />
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="lg:col-span-8">
          <span className="block font-display text-[120px] leading-none text-[var(--magenta)] md:text-[160px]" aria-hidden="true">“</span>
          <blockquote className="-mt-12 font-display text-xl font-medium leading-relaxed text-[var(--ink)] md:text-2xl lg:text-[1.75rem] lg:leading-[1.6]" data-testid="dg-quote">
            {t.dg.quote}
          </blockquote>
          <div className="mt-10 flex items-center gap-4 border-t border-[var(--ink)]/15 pt-6">
            <span className="h-10 w-1 rounded-full bg-[var(--cyan)]" />
            <div>
              <div className="font-display text-lg font-bold text-[var(--ink)]" data-testid="dg-name">{t.dg.name}</div>
              <div className="text-sm text-[var(--muted-ink)]">{t.dg.role}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
