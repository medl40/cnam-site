import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1];

export const Reveal = ({ children, delay = 0, y = 28, className = "", as = "div" }) => {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  );
};

export const Star = ({ color, className = "" }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <polygon
      points="50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38"
      fill={color}
      stroke={color}
      strokeWidth="10"
      strokeLinejoin="round"
    />
  </svg>
);

export const Eyebrow = ({ children, tone = "magenta", className = "" }) => (
  <div className={`eyebrow flex items-center gap-3 ${className}`} style={{ color: `var(--${tone})` }}>
    <span className="inline-block h-px w-10" style={{ background: `var(--${tone})` }} />
    {children}
  </div>
);
