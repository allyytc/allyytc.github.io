// A soft ripple that spreads from the press point of any button or button-like link.
// Purely decorative: the span is aria-hidden, ignores pointer events and removes itself.
const target = 'button, [role="button"], .section-tabs a, .primary-link, .panel-link, .case-links a, .related-links a, .text-link, .involvement-contact a'

export function installRipple() {
  if (typeof window === 'undefined') return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener('pointerdown', event => {
    if (reduced.matches || event.button !== 0) return
    const element = (event.target as Element | null)?.closest<HTMLElement>(target)
    if (!element || element.closest('canvas') || (element as HTMLButtonElement).disabled) return
    const rect = element.getBoundingClientRect()
    if (getComputedStyle(element).position === 'static') element.style.position = 'relative'
    const size = Math.hypot(rect.width, rect.height) * 2
    const ripple = document.createElement('span')
    ripple.className = 'press-ripple'
    ripple.setAttribute('aria-hidden', 'true')
    ripple.style.setProperty('--ripple-x', `${event.clientX - rect.left}px`)
    ripple.style.setProperty('--ripple-y', `${event.clientY - rect.top}px`)
    ripple.style.setProperty('--ripple-size', `${size}px`)
    element.appendChild(ripple)
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
    window.setTimeout(() => ripple.remove(), 900)
  }, { passive: true })
}
