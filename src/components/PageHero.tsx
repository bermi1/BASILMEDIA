// Inner-page openings. Two patterns, so the pages never open on the same band:
//  · `image` (About): a strong title on the flat navy, with the lead photo overlapping below it like an article.
//  · `photo` (Services, Our Work, Contact, Health News): a full-bleed picture of that page's own subject under the
//    navy, fading to clear on the right — the blue owns the image, the words sit on solid navy (AA).
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = { kicker: ReactNode; title: ReactNode; sub?: ReactNode; image?: string; photo?: string; photoPosition?: string; aside?: ReactNode; children?: ReactNode };

export function PageHero({ kicker, title, sub, image, photo, photoPosition = '50% 40%', aside, children }: Props) {
  const words = (
    <>
      <div className="kicker">{kicker}</div>
      <h1 className="mb-0 mt-4 max-w-[17ch] text-[clamp(30px,3.8vw,50px)] leading-[1.02]">{title}</h1>
      {sub && <p className="lede m-0 mt-5 sm:mt-6">{sub}</p>}
      {children}
    </>
  );
  if (photo) {
    return (
      <section className="photo-hero">
        <img src={photo} alt="" {...{ fetchpriority: "high" }} style={{ objectPosition: photoPosition }} />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}
          className="container-bm flex min-h-[420px] flex-wrap items-end gap-8 pb-10 pt-[168px] sm:min-h-[560px] sm:gap-12 sm:pb-16 sm:pt-[200px]">
          <div className="min-w-0 flex-[1_1_520px] md:max-w-[620px]">{words}</div>
          {aside}
        </motion.div>
      </section>
    );
  }
  return (
    <section className="relative">
      <div className={`band-navy ${image ? 'pb-24 sm:pb-40' : ''}`}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="container-bm pb-12 pt-[104px] sm:pb-16 sm:pt-[160px]">
          {words}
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
