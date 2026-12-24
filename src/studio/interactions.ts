import { identity } from '../content/identity'
import type { PanelType } from '../content/experiences'
import type { CameraViewName } from './cameraViews'

export type InteractionId = 'projects' | 'design' | 'community' | 'about' | 'archive' | 'resume' | 'github' | 'linkedin' | 'contact' | 'stickers' | 'esc' | 'startup' | 'dfa' | 'beaverhacks' | 'ai-club' | 'beaverhacks2026' | 'innovationJam2026' | 'engineersWeek' | 'archive-skills'
export interface Interaction {
  id: InteractionId
  label: string
  shortLabel: string
  keyboardLabel: string
  objects: readonly string[]
  /** Open shared content immediately, without a scene camera transition. */
  direct?: boolean
  hitObjects?: readonly string[]
  /** Editable pieces (registry ids) whose whole body is also a click target. Local to the piece, so it follows edits. */
  hitPivots?: readonly string[]
  /** Per-object camera view: when the clicked object has its own anchored view (e.g. the experience shelf), that view is used instead of `view`. */
  viewByObject?: Readonly<Record<string, CameraViewName>>
  view: CameraViewName
  panel: PanelType
  item?: string
  navigation?: boolean
  title: string
  description?: string
  href?: string
}
export const interactions: Record<InteractionId, Interaction> = {
  projects: { id: 'projects', label: 'Projects', shortLabel: 'Projects', keyboardLabel: 'Focus Projects', objects: ['ProjectsMonitor', 'ProjectsSign'], hitObjects: ['ProjectsMonitor','ProjectsSign'], view: 'studyDesk', panel: 'projects', title: 'Projects' },
  design: { id: 'design', label: 'My Designs', shortLabel: 'Design', keyboardLabel: 'Focus Design Work', objects: ['ArtEasel'], view: 'artEasel', panel: 'design', title: 'Design work · Unwrap', description: 'Unwrap content is pending verification.' },
  community: { id: 'community', label: 'Leadership', shortLabel: 'Leadership', keyboardLabel: 'Focus Leadership', objects: ['CommunitySign'], view: 'communityBoard', panel: 'community', title: 'Leadership & involvement', description: 'Engineering Student Council · Startup Hub · BeaverHacks · AI Club. Event details will join these reserved frames.' },
  about: { id: 'about', label: 'About Me', shortLabel: 'About', keyboardLabel: 'Open About Me', objects: ['AboutSign'], direct: true, view: 'default', panel: 'about', title: 'About me', description: `${identity.subtitle} — ${identity.role}.` },
  'archive-skills': { id: 'archive-skills', label: 'Skills', shortLabel: 'Skills', keyboardLabel: 'Focus Skills', objects: [], view: 'sittingBooks', panel: 'about', item: 'skills', title: 'Skills', navigation: false },
  // Experience lives on the About page now; this id stays so older links and buttons land on its band there.
  archive: { id: 'archive', label: 'Experience', shortLabel: 'Experience', keyboardLabel: 'Focus Experience', objects: [], view: 'sittingBooks', panel: 'about', item: 'experience', navigation: false, title: 'Experience', description: 'Work and leadership experience.' },
  // The Resume page is removed (2026-12-19): the printer opens the PDF directly from the click, like the GitHub/LinkedIn signs.
  resume: { id: 'resume', label: 'Resume', shortLabel: 'Resume', keyboardLabel: 'Print Resume', objects: ['PrinterBody', 'ResumePaper', 'ResumeSign'], viewByObject: { PrinterBody: 'printer', ResumePaper: 'printer', ResumeSign: 'printer' }, view: 'studyContact', panel: 'resume', title: 'Resume' }, // zoom to the printer, print the page, then open the Resume page (owner request, 2026-12-19)
  github: { id: 'github', label: 'GitHub', shortLabel: 'GitHub', keyboardLabel: 'Focus GitHub', objects: ['ExternalGitHub'], view: 'externalLinks', panel: 'external', item: 'github', title: 'GitHub', href: 'https://github.com/allyytc' },
  linkedin: { id: 'linkedin', label: 'LinkedIn', shortLabel: 'LinkedIn', keyboardLabel: 'Focus LinkedIn', objects: ['ExternalLinkedIn'], view: 'externalLinks', panel: 'external', item: 'linkedin', title: 'LinkedIn', href: 'https://linkedin.com/in/allyychen/' },
  contact: { id: 'contact', label: 'Contact Ally', shortLabel: 'Contact', keyboardLabel: 'Focus Contact', objects: ['ContactSign'], viewByObject: { ContactSign: 'externalLinks' }, view: 'studyContact', panel: 'about', item: 'contact', title: 'Get in touch', href: `mailto:${identity.email}`, description: identity.email },
  stickers: { id: 'stickers', label: 'Sticker Book', shortLabel: 'Sticker book', keyboardLabel: 'Focus Sticker Book', objects: ['StickerBook'], view: 'artBook', panel: 'stickers', title: 'The sticker book' },
  // Pinboard photos open the Community board at their own section: a club selects its tab, an event highlights its Events card.
  'esc': { id: 'esc', label: 'Engineering Student Council', shortLabel: 'Engineering Student Council', keyboardLabel: 'Focus Engineering Student Council', objects: ['Community_ESC'], view: 'communityBoard', panel: 'community', item: 'esc', title: 'Engineering Student Council', navigation: false },
  'startup': { id: 'startup', label: 'Startup Hub', shortLabel: 'Startup Hub', keyboardLabel: 'Focus Startup Hub', objects: ['Community_StartupHub'], view: 'communityBoard', panel: 'community', item: 'startup', title: 'Startup Hub', navigation: false },
  'dfa': { id: 'dfa', label: 'Design for America', shortLabel: 'Design for America', keyboardLabel: 'Focus Design for America', objects: ['Community_DFA'], view: 'sittingBooks', panel: 'about', item: 'design-for-america', title: 'Design for America', navigation: false },
  'beaverhacks': { id: 'beaverhacks', label: 'BeaverHacks', shortLabel: 'BeaverHacks', keyboardLabel: 'Focus BeaverHacks', objects: ['Community_BeaverHacks'], view: 'communityBoard', panel: 'community', item: 'beaverhacks', title: 'BeaverHacks', navigation: false },
  'ai-club': { id: 'ai-club', label: 'AI Club', shortLabel: 'AI Club', keyboardLabel: 'Focus AI Club', objects: ['Community_AIClub'], view: 'communityBoard', panel: 'community', item: 'ai-club', title: 'AI Club', navigation: false },
  'beaverhacks2026': { id: 'beaverhacks2026', label: 'BeaverHacks 2026', shortLabel: 'BeaverHacks 2026', keyboardLabel: 'Focus BeaverHacks 2026', objects: ['Community_BeaverHacks2026'], view: 'communityBoard', panel: 'community', item: 'card-beaverhacks2026', title: 'BeaverHacks 2026', navigation: false },
  'innovationJam2026': { id: 'innovationJam2026', label: 'Innovation Jam 2026', shortLabel: 'Innovation Jam 2026', keyboardLabel: 'Focus Innovation Jam 2026', objects: ['Community_InnovationJam2026'], view: 'communityBoard', panel: 'community', item: 'card-innovationJam2026', title: 'Innovation Jam 2026', navigation: false },
  'engineersWeek': { id: 'engineersWeek', label: 'Engineers’ Week 2026', shortLabel: 'Engineers’ Week 2026', keyboardLabel: 'Focus Engineers’ Week 2026', objects: ['Community_EngineersWeek'], view: 'communityBoard', panel: 'community', item: 'card-engineersWeek', title: 'Engineers’ Week 2026', navigation: false },
}
export const interactionList = Object.values(interactions)
export const navigationList = interactionList.filter(entry => entry.navigation !== false)
const objectActions = new Map(interactionList.flatMap(entry => entry.objects.map(name => [name, entry.id] as const)))
export function interactionForObject(object: { userData: Record<string, unknown>; parent: unknown }): InteractionId | null {
  let current = object as typeof object | null
  while (current) {
    if (current.userData.interactionId) return current.userData.interactionId as InteractionId
    const id = objectActions.get(String(current.userData.stable_id ?? ''))
    if (id) return id
    current = current.parent as typeof object | null
  }
  return null
}
export interface NavigationRequest {
  id: InteractionId | null
  view: CameraViewName
  serial: number
  keyboard: boolean
}
