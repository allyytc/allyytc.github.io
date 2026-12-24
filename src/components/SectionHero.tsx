import type { ReactNode } from 'react'
import type { ImageAsset } from './case-study/Media'

/** The same photograph in a size made for the head of a page (the originals run to 6 MB). Copies are in public/media/heads. */
export const headCopy = (asset: ImageAsset, name: 'projects' | 'leadership' | 'about'): ImageAsset => ({ ...asset, src: `media/heads/${name}.webp`, width: undefined, height: undefined })

/** How every page begins: its name, a line or two about it, and a large photograph in the other half, with the top of the work itself still showing below. */
export function SectionHero({ title, intro = [], media, extra }: { title: ReactNode; intro?: readonly ReactNode[]; media?: ReactNode; extra?: ReactNode }) {
  return <header className="page-head">
    <div className="page-head-copy">
      <h3 aria-hidden="true">{title}</h3>{/* visual only: the dialog's hidden h2 already names the section */}
      {intro.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {extra}
    </div>
    {media && <div className="page-head-photo">{media}</div>}
  </header>
}

/** A titled part of a page. */
export function PanelBand({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return <section className={`panel-band ${className}`.trim()} id={id} aria-labelledby={`${id}-title`}>
    <h3 id={`${id}-title`}>{title}</h3>
    {children}
  </section>
}
