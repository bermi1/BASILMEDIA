// Brand accent for headings: the closing word (or, after a dash, the closing phrase) set in the logo blue,
// italic — one consistent signature across every section heading.
import type { ReactNode } from 'react';

export function Accent({ children }: { children: string }): ReactNode {
  const text = (children ?? '').trim();
  if (!text) return null;
  const dash = text.lastIndexOf(' — ');
  if (dash > 0) return <>{text.slice(0, dash)} — <span className="text-glow">{text.slice(dash + 3)}</span></>;
  const sp = text.lastIndexOf(' ');
  if (sp < 0) return <span className="text-glow">{text}</span>;
  return <>{text.slice(0, sp)} <span className="text-glow">{text.slice(sp + 1)}</span></>;
}
