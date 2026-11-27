// The opening every inner page shares: a deep-blue band with a small sky-blue label, a white serif title and one
// line of introduction. If the page has a picture it sits below, half over the band, like the lead photo of an article.
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export function PageHero({ kicker, title, sub, image, children }: { kicker: string; title: ReactNode; sub?: ReactNode; image?: string; children?: ReactNode }) {
  return (
    <section className="relative">
      <div className={`band-navy ${image ? 'pb-24 sm:pb-40' : ''}`}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="container-bm pb-12 pt-[104px] sm:pb-16 sm:pt-[160px]">
          <div className="kicker">{kicker}</div>
          <h1 className="mb-0 mt-4 max-w-[17ch] text-[clamp(30px,3.8vw,50px)] leading-[1.02]">{title}</h1>
          {sub && <p className="lede m-0 mt-5 sm:mt-6">{sub}</p>}
          {children}
        </motion.div>
      </div>
      {image && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }} className="container-bm -mt-20 sm:-mt-32">
          <img src={image} alt="" className="frame aspect-[4/3] w-full object-cover object-[50%_30%] sm:aspect-[21/9]" />
        </motion.div>
      )}
    </section>
  );
}
