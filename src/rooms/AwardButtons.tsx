import { invalidate } from '@react-three/fiber'
import { awards } from '../content/awards'
import type { Award } from '../content/awards'
import { honours } from './mantel'

export const awardLabel = (a: Award) => `${a.title}, ${a.event}`
/** Real buttons over the awards on the mantel. The pointer is left to the room itself, so the view can still be dragged. */
export default function AwardButtons({ onLabel, onOpen }: { onLabel: (at: { x: number; y: number; label: string } | null) => void; onOpen: (projectId: string) => void }) {
  const leave = (a: Award) => { if (honours.hot === a.id) honours.hot = null; onLabel(null); invalidate() }
  return <nav className="award-buttons" aria-label="Awards on the mantel">{awards.map(a => <button key={a.id} type="button" ref={b => { honours.buttons[a.id] = b }} aria-label={`${awardLabel(a)}. Open ${a.project}`} onClick={() => { leave(a); onOpen(a.projectId) }}
    onFocus={event => { const b = event.currentTarget; honours.hot = a.id; onLabel({ x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop, label: awardLabel(a) }); invalidate() }} onBlur={() => leave(a)} />)}</nav>
}
