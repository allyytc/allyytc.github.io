import type { ReactElement } from 'react'
/** Owner request: an illustrated cover for project cards that have no screenshot. Original inline art, decorative only. */
const ink = '#3b2a20'
function CoffeeArt() {
  return <svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">
    <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M86 30c-6-8 6-12 0-20M100 30c-6-8 6-12 0-20M114 30c-6-8 6-12 0-20" opacity=".55" />
      <path d="M66 40h68v30a26 26 0 0 1-26 26h-16a26 26 0 0 1-26-26z" fill="#fffaf2" />
      <path d="M134 48h8a14 14 0 0 1 0 28h-10" />
      <path d="M54 104h92" />
    </g>
    <path d="M74 52h52v14a18 18 0 0 1-18 18h-16a18 18 0 0 1-18-18z" fill="#c98b5c" />
    <path d="M92 64c4-6 12-6 16 0-4 6-12 6-16 0z" fill="#fffaf2" opacity=".8" />
  </svg>
}
function BrainArt() {
  return <svg viewBox="0 0 200 120" aria-hidden="true" focusable="false">
    <g fill="#fffaf2" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M98 20c-10-6-24-2-26 10-12 0-20 12-14 22-8 6-8 20 2 26 0 12 12 20 24 16 4 6 10 8 14 6z" />
      <path d="M102 20c10-6 24-2 26 10 12 0 20 12 14 22 8 6 8 20-2 26 0 12-12 20-24 16-4 6-10 8-14 6z" />
    </g>
    <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" opacity=".7">
      <path d="M100 22v76M78 44c8 0 12 4 12 10M74 70c8-2 14 2 16 8M122 44c-8 0-12 4-12 10M126 70c-8-2-14 2-16 8" />
    </g>
    <g fill="#c98b5c" stroke={ink} strokeWidth="2.5">
      <circle cx="160" cy="34" r="6" /><circle cx="172" cy="62" r="6" /><circle cx="158" cy="90" r="6" />
    </g>
    <path d="M142 52l12-14M146 62h20M142 74l12 12" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
  </svg>
}
const covers: Record<string, { art: () => ReactElement; tone: string; label: string }> = {
  'sallys-pos': { art: CoffeeArt, tone: '#f1dcc2', label: 'Point-of-sale · Loyalty · MySQL' },
  dementia: { art: BrainArt, tone: '#e9dccd', label: 'Random Forest · Streamlit' },
}
export default function ProjectCover({ id }: { id: string }) {
  const cover = covers[id]
  if (!cover) return null
  const Art = cover.art
  return <div className="project-cover" style={{ background: cover.tone }}><Art /><span>{cover.label}</span></div>
}
