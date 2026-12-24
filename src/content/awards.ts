/** Awards and recognition in one place, for the mantel, Quick View, the projects page and the text portfolio.
 *  Every line repeats what its case study says; scripts/static_portfolio.ts stops the build if the two ever differ. */
export type AwardId = 'fame' | 'cup25' | 'cup26' | 'star26'
export interface Award { id: AwardId; title: string; event: string; projectId: string; project: string; /** exact text in the case study */ source: string }
export const awards: readonly Award[] = [
  { id: 'cup25', title: '1st Place Overall', event: 'QuackHacks 2025', projectId: 'combocraft', project: 'ComboCraft', source: '1st Place Overall, QuackHacks 2025' },
  { id: 'cup26', title: '1st Place Overall', event: 'QuackHacks 2026', projectId: 'er-overwatch', project: 'ER Overwatch', source: '1st Place Overall, QuackHacks 2026' },
  { id: 'star26', title: '1st Place, SpaceXAI Track', event: 'DubHacks 2026', projectId: 'korbit', project: 'KO.rbit', source: '1st Place SpaceXAI Track, DubHacks 2026' },
  { id: 'fame', title: 'Hall of Fame', event: 'CS 290', projectId: 'afterlife-metro', project: 'Afterlife Metro', source: 'Hall of Fame - CS 290' },
]
/** Recognition that was not a win: the event's name, nothing more. */
export const recognition = [
  { event: 'HackMIT 2026', projectId: 'lantern', project: 'Lantern' },
  { event: 'Meta Closer Together Hackathon 2026', projectId: 'out-here', project: 'Out Here' },
] as const
