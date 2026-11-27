import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** A quick, quiet entrance: a 14px rise and fade over 0.45s, triggered before the block reaches the screen
 *  (so it is already settling as it appears — never a "lazy loading" wait). Reduced motion: shown as is. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 80px 0px' }}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.18), ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
