import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, PlayCircle } from "lucide-react";
import { useLang } from "@/i18n";
import { http, STATIC_PREVIEW } from "@/lib/api";
import { NewsCard, useNews } from "@/components/NewsSection";
import { Announcements } from "@/components/Announcements";
import { Eyebrow, Reveal } from "@/components/Primitives";

export function NewsList() {
  const { t } = useLang();
  const items = useNews();
  return (
    <main className="pt-36" data-testid="news-page">
      <section className="mx-auto max-w-[1400px] px-5 pb-24 lg:px-10">
        <Reveal><Eyebrow>{t.news.eyebrow}</Eyebrow><h1 className="mt-5 font-display text-4xl font-bold text-[var(--ink)] sm:text-5xl lg:text-6xl">{t.news.title}</h1></Reveal>
        <div className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((n, i) => <NewsCard key={n.id} n={n} i={i % 3} />)}
        </div>
        {items.length === 0 && <p className="mt-10 text-[var(--muted-ink)]">{t.news.empty}</p>}
      </section>
      <Announcements limit={50} />
    </main>
  );
}

const ytId = (url) => url?.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];

export function NewsDetail() {
  const { id } = useParams();
  const { t, pick, fmtDate } = useLang();
  const [n, setN] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (STATIC_PREVIEW) {
      setMissing(true);
      return;
    }
    http.get(`/news/${id}`).then((r) => setN(r.data)).catch(() => setMissing(true));
  }, [id]);
  const vid = ytId(n?.video_url);
  return (
    <main className="mx-auto max-w-4xl px-5 pb-24 pt-36" data-testid="news-detail-page">
      <Link to="/actualites" className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[var(--indigo)]" data-testid="news-back-link">
        <ArrowLeft className="flip-rtl h-4 w-4" />{t.news.back}
      </Link>
      {missing && <p className="mt-10 text-[var(--muted-ink)]">{t.news.empty}</p>}
      {n && (
        <Reveal>
          <div className="mt-8 text-sm text-[var(--muted-ink)]">{fmtDate(n.date)}</div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[var(--ink)] md:text-5xl" data-testid="news-detail-title">{pick(n, "title")}</h1>
          <div className="mt-10 overflow-hidden rounded-[28px] bg-[var(--sand)]">
            {vid ? (
              <iframe title="video" className="aspect-video w-full" src={`https://www.youtube.com/embed/${vid}`} allowFullScreen data-testid="news-detail-video" />
            ) : n.image && <img src={n.image} alt="" className="aspect-[16/9] w-full object-cover" />}
          </div>
          <p className="mt-10 whitespace-pre-line text-lg leading-relaxed text-[var(--text)]" data-testid="news-detail-body">{pick(n, "body")}</p>
          {n.video_url && (
            <a href={n.video_url} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--magenta)] px-6 py-3 font-display text-sm font-semibold text-white">
              <PlayCircle className="h-4 w-4" />{t.news.video}
            </a>
          )}
        </Reveal>
      )}
    </main>
  );
}
