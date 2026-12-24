// Shares the intro's scroll progress (0 = sky, 1 = normal room view) with the 3D camera.
// null means the intro is not running.
let progress: number | null = null
const listeners = new Set<() => void>()
export const introProgress = () => progress
export function setIntroProgress(value: number | null) {
  progress = value
  listeners.forEach(listener => listener())
}
export function onIntroProgress(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
