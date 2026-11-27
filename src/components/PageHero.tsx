// The compact hero every inner page opens with: same family as the home hero, but short.
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export function PageHero({ kicker, title, sub, image, children }: { kicker: string; title: ReactNode; sub?: ReactNode; image?: string; children?: ReactNode }) {
  return (
    <section className="on-dark grain relative isolate overflow-hidden text-white" style={{ background: 'radial-gradient(ellipse at 88% 0%, rgba(124,192,245,0.18), transparent 55%), linear-gradient(160deg, #0A2F5C, #061E3D)' }}>
      {image && <><img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-basil-night via-basil-night/75 to-basil-night/40" /></>}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="container-bm relative pb-10 pt-[100px] sm:pb-16 sm:pt-36">
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">{kicker}</div>
        <h1 className="mb-0 mt-2 max-w-[760px] text-[clamp(26px,3.6vw,40px)] font-semibold leading-[1.1] tracking-[-0.03em]">{title}</h1>
        {sub && <p className="m-0 mt-2 max-w-[520px] text-[13.5px] text-basil-frost sm:text-base">{sub}</p>}
        {children}
      </motion.div>
    </section>
  );
}
