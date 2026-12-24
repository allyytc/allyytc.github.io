import type { AwardId } from '../content/awards'
import type { Vec3 } from '../studio/cameraViews'

/** Where each award stands in the living room (scripts/rooms/awards.py), and the size of the shape that can be pointed at. */
export const mantel: Record<AwardId, { at: Vec3; box: Vec3 }> = {
  fame: { at: [-.58, 1.5, -2.25], box: [.36, .27, .16] }, cup25: { at: [-.13, 1.58, -2.25], box: [.36, .46, .24] },
  cup26: { at: [.32, 1.57, -2.25], box: [.42, .44, .26] }, star26: { at: [.76, 1.55, -2.25], box: [.36, .4, .22] },
}
/** Each award has a real button lying over it (AwardButtons.tsx) for keyboards and screen readers. */
export const honours = { hot: null as AwardId | null, buttons: {} as Partial<Record<AwardId, HTMLButtonElement | null>> }
