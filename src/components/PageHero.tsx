// The quiet opening every inner page shares: a small label, a large light serif title and one line of
// introduction on white. If the page has a picture it follows below, wide, like the lead photo of an article.
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export function PageHero({ kicker, title, sub, image, children }: { kicker: string; title: ReactNode; sub?: ReactNode; image?: string; children?: ReactNode }) {
  return (
    <section className="relative">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="container-bm pb-10 pt-[112px] sm:pb-14 sm:pt-[168px]">
        <div className="kicker">{kicker}</div>
        <h1 className="mb-0 mt-4 max-w-[17ch] text-[clamp(40px,5.6vw,76px)] leading-[1.02]">{title}</h1>
        {sub && <p className="lede m-0 mt-5 sm:mt-6">{sub}</p>}
        {children}
      </motion.div>
      {image
        ? <div className="container-bm"><img src={image} alt="" className="aspect-[4/3] w-full rounded-[4px] object-cover object-[50%_30%] sm:aspect-[21/9]" /></div>
        : <div className="container-bm"><div className="h-px bg-basil-line" /></div>}
    </section>
  );
}
