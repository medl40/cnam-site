import Marquee from "react-fast-marquee";
import { useLang } from "@/i18n";
import { Star } from "@/components/Primitives";

const COLORS = ["var(--cyan)", "#ffffff", "var(--indigo)"];

export const InfoMarquee = () => {
  const { t, lang } = useLang();
  return (
    <section className="relative bg-[var(--magenta-deep)] py-5 text-white" dir="ltr" data-testid="info-marquee">
      <Marquee key={lang} speed={28} pauseOnHover gradient={false} direction={lang === "ar" ? "right" : "left"}>
        {t.marquee.map((m, i) => (
          <span key={i} className="flex items-center" dir={lang === "ar" ? "rtl" : "ltr"}>
            <span className="font-display px-8 text-sm font-medium md:text-base">{m}</span>
            <Star color={COLORS[i % 3]} className="h-4 w-4" />
          </span>
        ))}
      </Marquee>
    </section>
  );
};
