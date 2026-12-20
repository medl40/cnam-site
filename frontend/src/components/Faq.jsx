import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useLang } from "@/i18n";
import { Eyebrow, Reveal } from "@/components/Primitives";

export const Faq = () => {
  const { t } = useLang();
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 md:py-32 lg:px-10" data-testid="faq-section">
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <Eyebrow tone="indigo">{t.faq.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-[var(--ink)] md:text-5xl">{t.faq.title}</h2>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-7">
          <Accordion type="single" collapsible defaultValue="q0" className="border-t border-[var(--ink)]/15">
            {t.faq.q.map((q, i) => (
              <AccordionItem key={i} value={`q${i}`} className="border-b border-[var(--ink)]/15">
                <AccordionTrigger data-testid={`faq-trigger-${i}`} className="py-6 text-start font-display text-lg font-semibold text-[var(--ink)] hover:no-underline md:text-xl">
                  <span className="flex items-center gap-4"><span className="text-sm text-[var(--magenta)]">0{i + 1}</span>{q}</span>
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-[var(--muted-ink)]">
                  <p>{t.faq.a}</p>
                  <ul className="my-4 grid gap-2 sm:grid-cols-2">
                    {t.faq.channels.map((c) => (
                      <li key={c} className="rounded-xl bg-[var(--sand)] px-4 py-3 text-sm font-medium text-[var(--ink)]">{c}</li>
                    ))}
                  </ul>
                  <p>{t.faq.foot}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
};
