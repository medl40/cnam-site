import { useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { ArrowDown, Phone, ShieldCheck, MonitorSmartphone } from "lucide-react";
import { useLang } from "@/i18n";
import { Star } from "@/components/Primitives";
import { scrollToId } from "@/components/SmoothScroll";

const EASE = [0.16, 1, 0.3, 1];

const Brush = () => (
  <svg viewBox="0 0 800 400" className="h-full w-full" aria-hidden="true">
    <defs>
      <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" /><feDisplacementMap in="SourceGraphic" scale="14" /></filter>
    </defs>
    <path d="M60 340 C 140 150, 360 40, 740 70" stroke="var(--magenta)" strokeWidth="92" strokeLinecap="round" fill="none" filter="url(#rough)" opacity="0.92" />
  </svg>
);

const HeadLines = () => {
  const { t, lang } = useLang();
  return (
    <h1 key={lang} className="font-display text-4xl font-bold leading-[1.15] text-white sm:text-5xl lg:text-6xl" data-testid="hero-heading">
      {t.hero.lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-2">
          <motion.span className={`block ${i === 1 ? "text-[var(--cyan)]" : ""}`}
            initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.25 + i * 0.13 }}>
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  );
};

const PhotoFrame = () => {
  const { t } = useLang();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 120, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease: EASE, delay: 0.5 }}
      className="relative mx-auto w-full max-w-[460px]" style={{ perspective: 1200 }}
      onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }} data-testid="hero-photo">
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[28px] border border-white/15">
          <img src={`${process.env.PUBLIC_URL}/img/news-dec.jpeg`} alt="CNAM" className="h-full w-full scale-110 object-cover" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,transparent_20%,rgba(13,16,48,0.75)_85%)]" />
        </div>
        <div style={{ transform: "translateZ(60px)" }} className="absolute -start-4 bottom-16 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-2xl sm:-start-10">
          <ShieldCheck className="h-6 w-6 text-[var(--magenta)]" />
          <span className="font-display text-sm font-semibold text-[var(--ink)]">{t.hero.chip1}</span>
        </div>
        <div style={{ transform: "translateZ(90px)" }} className="absolute -end-3 top-24 flex items-center gap-3 rounded-2xl bg-[var(--cyan)] px-4 py-3 shadow-2xl sm:-end-8">
          <MonitorSmartphone className="h-6 w-6 text-[var(--ink)]" />
          <span className="font-display text-sm font-semibold text-[var(--ink)]">{t.hero.chip2}</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const Hero = () => {
  const { t } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const brushY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const starsY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  return (
    <section ref={ref} className="grain relative overflow-hidden bg-[var(--ink)] pb-20 pt-32 md:pt-44 lg:pb-28" data-testid="hero-section">
      <motion.div style={{ y: brushY }} className="pointer-events-none absolute -top-10 start-[-10%] h-[320px] w-[120%] opacity-40 md:h-[520px] md:w-[90%]"><Brush /></motion.div>
      <motion.div style={{ y: starsY }} className="pointer-events-none absolute bottom-10 end-[4%] hidden gap-2 opacity-30 lg:flex">
        <Star color="var(--indigo)" className="h-20 w-20" />
        <Star color="var(--cyan)" className="h-14 w-14 translate-y-10" />
      </motion.div>
      <div className="relative mx-auto grid max-w-[1400px] gap-14 px-5 lg:grid-cols-12 lg:items-center lg:px-10">
        <div className="lg:col-span-7">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
            className="eyebrow mb-8 flex items-center gap-3 text-[var(--cyan)]">
            <span className="h-2 w-2 rounded-full bg-[var(--magenta)]" />{t.hero.kicker}
          </motion.div>
          <HeadLines />
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8, ease: EASE }}
            className="mt-8 max-w-xl text-base leading-relaxed text-white/80 md:text-lg" data-testid="hero-subtitle">{t.hero.sub}</motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
            className="mt-10 flex flex-wrap items-center gap-3">
            <button onClick={() => scrollToId("audiences")} data-testid="hero-cta-services"
              className="group flex items-center gap-3 rounded-full bg-[var(--magenta)] px-7 py-4 font-display text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--magenta-deep)]">
              {t.hero.cta1}<ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
            </button>
            <a href="tel:1919" data-testid="hero-cta-call"
              className="flex items-center gap-3 rounded-full border border-white/25 px-7 py-4 font-display text-sm font-semibold text-white transition-colors duration-300 hover:border-[var(--cyan)] hover:text-[var(--cyan)]">
              <Phone className="h-4 w-4" />{t.hero.cta2}
            </a>
          </motion.div>
        </div>
        <div className="lg:col-span-5"><PhotoFrame /></div>
      </div>
    </section>
  );
};
