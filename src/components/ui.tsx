import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  intro,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <Reveal className="mb-12 md:mb-16 grid gap-6 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-cobalt mb-4">
          <span className="text-muted">{index}</span> / {eyebrow}
        </p>
        <h2 className="text-4xl md:text-6xl font-bold tracking-[-0.03em] leading-[0.95]">{title}</h2>
      </div>
      {intro && <p className="md:col-span-5 text-muted text-base md:text-lg leading-relaxed">{intro}</p>}
    </Reveal>
  );
}

export function Tag({ children, strong = false }: { children: ReactNode; strong?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[12px] leading-none ${
        strong ? 'bg-cobalt text-white dark:bg-cobalt-deep' : 'bg-surface text-fg/80 ring-1 ring-line'
      }`}
    >
      {children}
    </span>
  );
}
