import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import StickerBook from './StickerBook'
import { leave } from './PortfolioDialog'

/** The book is its own modal object, independent of the portfolio navigation window. */
export default function StickerBookDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const invoker = document.activeElement as HTMLElement | null
    element?.showModal()
    element?.querySelector<HTMLButtonElement>('.sticker-book-close')?.focus()
    return () => {
      element?.close()
      if (invoker?.isConnected && invoker !== document.body) invoker.focus({ preventScroll: true })
      else document.getElementById('house-book-button')?.focus({ preventScroll: true })
    }
  }, [])
  function keepFocusInBook(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab' || !dialog.current) return
    const elements = [...dialog.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]')].filter(element => element.tabIndex >= 0 && !element.hasAttribute('disabled') && !element.closest('[inert]') && element.getClientRects().length > 0)
    const first = elements[0], last = elements.at(-1)
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }
  return <dialog ref={dialog} className="sticker-book-dialog" aria-labelledby="sticker-book-title" onKeyDown={keepFocusInBook} onCancel={event => { event.preventDefault(); leave(dialog.current, onClose) }} onClick={event => { if (event.target === event.currentTarget) leave(dialog.current, onClose) }}>
    <StickerBook onClose={() => leave(dialog.current, onClose)} />
  </dialog>
}
