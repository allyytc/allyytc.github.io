import { invalidate } from '@react-three/fiber'
import { letter, useDustlings } from './store'

/** Pebble carries a letter: the button lies over the envelope wherever it hops, and opens the contact page. */
export default function LetterButton({ onOpen, onLabel }: { onOpen: () => void; onLabel: (at: { x: number; y: number; label: string } | null) => void }) {
  const out = useDustlings(); if (!out) return null
  const show = (b: HTMLButtonElement) => { const r = b.getBoundingClientRect(); onLabel({ x: r.left + r.width / 2, y: r.top, label: 'A letter: write to me' }); invalidate() }
  return <button type="button" className="letter-button" ref={b => { letter.button = b }} style={{ visibility: 'hidden' }} aria-label="Pebble’s letter: contact Ally" onClick={() => { onLabel(null); onOpen() }} onPointerEnter={e => show(e.currentTarget)} onPointerLeave={() => onLabel(null)} onFocus={e => show(e.currentTarget)} onBlur={() => onLabel(null)} />
}
