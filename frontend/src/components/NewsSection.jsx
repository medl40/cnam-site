import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import { useLang } from "@/i18n";
import { http, asList, STATIC_PREVIEW } from "@/lib/api";
import { Eyebrow, Reveal } from "@/components/Primitives";

export const useNews = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (STATIC_PREVIEW) return;
    http.get("/news").then((r) => setItems(asList(r))).catch(() => setItems([]));
  }, []);
  return items;
};

export const NewsCard = ({ n, big = false, i = 0 }) => {
  const { pick, fmtDate, t } = useLang();
  return (
    <Reveal delay={0.08 * i} className="h-full">
      <Link to={`/actualites/${n.id}`} className="group flex h-full flex-col" data-testid={`news-card-${n.id}`}>
        <div className={`relative overflow-hidden rounded-[24px] bg-[var(--sand)] ${big ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          {n.image && <img src={n.image} alt="" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />}
          {n.video_url && <span className="absolute start-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"><PlayCircle className="h-4 w-4 text-[var(--magenta)]" />{t.news.video}</span>}
        </div>
        <div className="mt-5 flex items-center gap-3 text-xs font-medium text-[var(--muted-ink)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--magenta)]" />{fmtDate(n.date)}
        </div>
        <h3 className={`mt-2 font-display font-semibold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--indigo)] ${big ? "text-xl md:text-2xl" : "text-base md:text-lg"}`}>
          {pick(n, "title")}
        </h3>
      </Link>
    </Reveal>
  );
};

export const NewsSection = () => {
  const { t } = useLang();
  const items = useNews();
  const [first, ...rest] = items;
  return (
    <section id="news" className="mx-auto max-w-[1400px] px-5 py-24 md:py-32 lg:px-10" data-testid="news-section">
      <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>{t.news.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold text-[var(--ink)] md:text-5xl">{t.news.title}</h2>
        </div>
        <Link to="/actualites" data-testid="news-see-all"
          className="group flex items-center gap-2 rounded-full border border-[var(--ink)]/20 px-6 py-3 font-display text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white">
          {t.news.all}<ArrowUpRight className="flip-rtl h-4 w-4" />
        </Link>
      </Reveal>
      {!first ? <p className="text-[var(--muted-ink)]">{t.news.empty}</p> : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7"><NewsCard n={first} big /></div>
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {rest.slice(0, 2).map((n, i) => <NewsCard key={n.id} n={n} i={i + 1} />)}
          </div>
        </div>
      )}
    </section>
  );
};
