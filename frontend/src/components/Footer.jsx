import { Link } from "react-router-dom";
import { Facebook, Youtube } from "lucide-react";
import { useLang } from "@/i18n";
import { STATIC_PREVIEW } from "@/lib/api";
import { Star } from "@/components/Primitives";

export const Footer = () => {
  const { t } = useLang();
  const links = [
    [t.footer.support, "https://www.cnam.mr/ar/"],
    [t.footer.tenders, `${process.env.PUBLIC_URL}/#tenders`],
    [t.footer.gallery, "https://www.cnam.mr/ar/%d8%a7%d9%84%d9%85%d8%b9%d8%b1%d8%b6/"],
    [t.footer.contact, `${process.env.PUBLIC_URL}/#contact`],
  ];
  return (
    <footer className="grain relative overflow-hidden bg-[var(--ink)] pt-20 text-white" data-testid="site-footer">
      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <div className="w-fit rounded-2xl bg-white p-3"><img src={`${process.env.PUBLIC_URL}/img/logo.png`} alt="CNAM" className="h-16 w-auto" /></div>
          <p className="mt-6 max-w-sm font-display text-lg text-white/85">{t.footer.tagline}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 text-sm lg:col-span-4">
          {links.map(([l, h]) => (
            <li key={l}><a href={h} className="text-white/80 transition-colors hover:text-[var(--cyan)]" data-testid={`footer-link-${h.slice(-8)}`}>{l}</a></li>
          ))}
          {!STATIC_PREVIEW && <li><Link to="/admin" className="text-white/80 transition-colors hover:text-[var(--cyan)]" data-testid="footer-admin-link">{t.nav.admin}</Link></li>}
        </ul>
        <div className="space-y-3 text-sm lg:col-span-3">
          <div className="eyebrow text-[var(--cyan)]">{t.footer.follow}</div>
          <div className="flex gap-3">
            <a href="https://www.facebook.com/cnam.mauritanie" target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full border border-white/20 p-3 hover:bg-white hover:text-[var(--ink)]" data-testid="footer-facebook"><Facebook className="h-4 w-4" /></a>
            <a href="http://www.youtube.com/@cnammauritanie3743" target="_blank" rel="noreferrer" aria-label="YouTube" className="rounded-full border border-white/20 p-3 hover:bg-white hover:text-[var(--ink)]" data-testid="footer-youtube"><Youtube className="h-4 w-4" /></a>
          </div>
          <a href="mailto:info@cnam.mr" className="block text-white/80">info@cnam.mr</a>
          <a href="tel:1919" className="block text-white/80">Call Center : 1919</a>
        </div>
      </div>
      <div className="relative mt-16 flex items-end justify-between gap-6 overflow-hidden px-5 lg:px-10" dir="ltr">
        <div className="select-none font-display text-[22vw] font-extrabold leading-[0.8] outline-word">CNAM</div>
        <div className="mb-6 hidden gap-2 md:flex">
          <Star color="var(--magenta)" className="h-10 w-10" /><Star color="var(--indigo)" className="h-10 w-10" /><Star color="var(--cyan)" className="h-10 w-10" />
        </div>
      </div>
      <div className="relative border-t border-white/10 py-6 text-center text-xs text-white/70">{t.footer.rights} {new Date().getFullYear()}</div>
    </footer>
  );
};
