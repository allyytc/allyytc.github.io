export type ShelfLink = 'github' | 'linkedin'
/** The two glazed blocks in the study. Each has a real link lying over it (ShelfLinks.tsx) for keyboards and screen readers; the room keeps the links in place and lifts whichever block is pointed at or focused. */
export const shelf = { hot: null as ShelfLink | null, links: {} as Partial<Record<ShelfLink, HTMLAnchorElement | null>> }
