import { invalidate } from '@react-three/fiber'
import { interactions } from '../studio/interactions'
import { shelf } from './shelf'
import type { ShelfLink } from './shelf'

const ids: readonly ShelfLink[] = ['github', 'linkedin']
/** Real links to the profiles, lying exactly over the blocks in the study. The pointer is left to the room itself, so the view can still be dragged. */
export default function ShelfLinks({ onLabel }: { onLabel: (at: { x: number; y: number; label: string } | null) => void }) {
  const point = (id: ShelfLink, link: HTMLAnchorElement) => { shelf.hot = id; onLabel({ x: link.offsetLeft + link.offsetWidth / 2, y: link.offsetTop, label: interactions[id].label }); invalidate() }
  const leave = (id: ShelfLink) => { if (shelf.hot === id) shelf.hot = null; onLabel(null); invalidate() }
  return <nav className="shelf-links" aria-label="Profiles on the study shelf">{ids.map(id => <a key={id} ref={link => { shelf.links[id] = link }} href={interactions[id].href} target="_blank" rel="noopener noreferrer" aria-label={`${interactions[id].label} (opens in a new tab)`} onFocus={event => point(id, event.currentTarget)} onBlur={() => leave(id)} />)}</nav>
}
