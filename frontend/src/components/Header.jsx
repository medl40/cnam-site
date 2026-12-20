import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Phone, Mail, Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "@/i18n";
import { scrollToId } from "@/components/SmoothScroll";

const ITEMS = [
  ["about", "about"], ["insured", "audiences"], ["providers", "audiences"], ["employers", "audiences"],
  ["news", "news"], ["tenders", "tenders"], ["contact", "contact"],
];

export const LangSwitch = ({ className = "", prefix = "lang-switch" }) => {
  const { lang, setLang } = useLang();
  return (
    <div className={`flex items-center rounded-full border border-white/15 p-0.5 ${className}`} data-testid={prefix}>
      {[["ar", "ع"], ["fr", "FR"], ["en", "EN"]].map(([k, l]) => (
        <button key={k} data-testid={`${prefix}-${k}`} onClick={() => setLang(k)}
          className={`font-display rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300 ${lang === k ? "bg-[var(--magenta)] text-white" : "text-white/80 hover:text-white"}`}>
          {l}
        </button>
      ))}
    </div>
  );
};

const useGo = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id) => {
    if (pathname === "/") scrollToId(id);
    else { navigate("/"); setTimeout(() => scrollToId(id), 350); }
  };
};

export const Header = () => {
  const { t } = useLang();
  const go = useGo();
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50" data-testid="site-header">
      <div className="hidden bg-[var(--ink)] text-white/85 md:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-2 text-xs lg:px-10">
          <div className="flex items-center gap-6">
            <a href="tel:1919" className="flex items-center gap-2 hover:text-white" data-testid="topbar-call"><Phone className="h-3.5 w-3.5 text-[var(--cyan)]" />{t.top.call} <b className="font-display text-white">1919</b></a>
            <a href="mailto:info@cnam.mr" className="flex items-center gap-2 hover:text-white" data-testid="topbar-email"><Mail className="h-3.5 w-3.5 text-[var(--cyan)]" />info@cnam.mr</a>
          </div>
          <LangSwitch />
        </div>
      </div>
      <div className="border-b border-[var(--sand)] bg-[rgba(246,242,236,0.82)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-3 lg:px-10">
          <Link to="/" className="flex items-center gap-3" data-testid="header-logo-link" onClick={() => setTimeout(() => window.__lenis?.scrollTo(0), 50)}>
            <img src={`${process.env.PUBLIC_URL}/img/logo.png`} alt="CNAM" className="h-11 w-auto" />
            <span className="hidden font-display text-sm font-semibold leading-tight text-[var(--ink)] xl:block">{t.brand}</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {ITEMS.map(([k, id]) => (
              <button key={k} data-testid={`nav-${k}`} onClick={() => go(id)}
                className="group relative rounded-full px-3 py-2 font-display text-sm text-[var(--text)] transition-colors hover:text-[var(--magenta)]">
                {t.nav[k]}
                <span className="absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 bg-[var(--magenta)] transition-transform duration-300 group-hover:scale-x-100" />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="https://ecnam.mr" target="_blank" rel="noreferrer" data-testid="header-ecnam-btn"
              className="group hidden items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--indigo)] sm:flex">
              E-CNAM <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <button className="rounded-full bg-[var(--ink)] p-2.5 text-white lg:hidden" onClick={() => setOpen(true)} data-testid="mobile-menu-open" aria-label={t.nav.menu}><Menu className="h-5 w-5" /></button>
          </div>
        </div>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} go={go} />
    </header>
  );
};

const MobileMenu = ({ open, onClose, go }) => {
  const { t } = useLang();
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex flex-col bg-[var(--ink)] px-6 py-6 text-white" data-testid="mobile-menu">
          <div className="flex items-center justify-between">
            <LangSwitch prefix="mobile-lang-switch" />
            <button onClick={onClose} className="rounded-full bg-white/10 p-2.5" data-testid="mobile-menu-close" aria-label={t.nav.close}><X className="h-5 w-5" /></button>
          </div>
          <div className="mt-10 flex flex-col gap-1">
            {ITEMS.map(([k, id], i) => (
              <motion.button key={k} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
                data-testid={`mobile-nav-${k}`} onClick={() => { onClose(); setTimeout(() => go(id), 150); }}
                className="border-b border-white/10 py-4 text-start font-display text-2xl font-semibold">
                {t.nav[k]}
              </motion.button>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 text-sm text-white/80">
            <a href="https://ecnam.mr" target="_blank" rel="noreferrer" className="rounded-full bg-[var(--magenta)] py-3 text-center font-display font-semibold text-white" data-testid="mobile-ecnam-btn">E-CNAM</a>
            <a href="tel:1919" className="text-center">{t.top.call} · 1919</a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
