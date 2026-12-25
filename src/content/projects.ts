import { caseStudies, projectCategories } from './catalog'
// Card summaries are owner-approved discovery copy. Full technical details stay in the case studies.
const cardCopy: Record<string, { description: string; subtitle?: string; title?: string; thumbnailMediaId?: string }> = {
  korbit: { thumbnailMediaId: 'korbit-image-1', description: 'A real-time, two-player lightsaber duel using full-body motion tracking and your phone as a saber.' },
  'er-overwatch': { thumbnailMediaId: 'ero-gal/logo.webp', description: 'An AI-powered emergency room monitoring prototype designed to detect patient distress and alert medical staff.' },
  combocraft: { description: 'A gesture-controlled fantasy combat game where real-world hand movements cast elemental spells.' },
  lantern: { thumbnailMediaId: 'lantern-logo', description: 'A robotic companion for individuals living with dementia, paired with a remote monitoring app for caregivers.' },
  unwrap: { description: 'An interactive, AI-powered gifting experience that helps friends discover and choose meaningful gifts together.', subtitle: 'CalHacks 13.0' },
  'out-here': { thumbnailMediaId: 'out-here-hero-3d-city', subtitle: 'Meta Closer Together Hackathon', description: 'A live map for plans you can join right now, where an AI companion turns "I\'m free" into a real plan with friends.' },
  'impact-studio': { title: 'Impact Studio', thumbnailMediaId: 'impact-home-hero', subtitle: 'Website Redesign', description: 'A full redesign of 11 pages of Oregon State\'s Impact Studio website, focused on accessibility, intuitive navigation, and responsive design. Now live.' },
  cddc: { title: 'Corvallis Daytime Drop-In Center', thumbnailMediaId: 'cddc-home-top', subtitle: 'In Development', description: 'An accessible nonprofit website connecting unhoused individuals with essential resources and donors with opportunities to contribute.' },
  'family-computer': { subtitle: 'Live on Roblox', description: 'A multiplayer Roblox game set inside a 2000s family computer, where players fight off viruses, build bases and collect pets while Grandma sleeps.' },
  'sallys-pos': { title: "Sally's Coffee Shop", subtitle: 'Full-Stack Development', description: 'A full-stack point-of-sale system featuring a relational database, REST API, and customer loyalty program.' },
  'afterlife-metro': { subtitle: 'CS 290 Hall of Fame', description: 'A multiplayer narrative game featuring dynamic events and player-driven storytelling.' },
  dementia: { subtitle: 'Machine Learning', description: 'A machine learning web app that predicts dementia risk from clinical measurements, trained on the OASIS study.' },
}
export const projectGroups = ['Hackathon', 'Web Design & Development', 'Games', 'Other Projects'] as const
export type ProjectGroup = (typeof projectGroups)[number]
// Hackathon games keep their Hackathon heading and also answer to the Games filter.
const gameIds = ['family-computer', 'afterlife-metro', 'korbit', 'combocraft']
const groupOf = (id: string, category: string): ProjectGroup => ['impact-studio', 'cddc'].includes(id) ? 'Web Design & Development' : category === 'hackathons' ? 'Hackathon' : gameIds.includes(id) ? 'Games' : 'Other Projects'
export const inGroup = (project: { id: string; displayGroup: ProjectGroup }, group: string) => project.displayGroup === group || (group === 'Games' && gameIds.includes(project.id))
export const projects = Object.values(caseStudies).map(project => ({
  id: project.id, title: cardCopy[project.id]?.title ?? project.title,
  category: projectCategories.find(category => category.id === project.category)!.label,
  displayGroup: groupOf(project.id, project.category),
  kind: cardCopy[project.id]?.subtitle ?? project.awards?.[0] ?? project.recognition?.[0] ?? project.status ?? projectCategories.find(category => category.id === project.category)!.label,
  description: cardCopy[project.id]?.description ?? project.overview, tags: project.technologies,
  href: project.links[0]?.href, linkLabel: project.links[0]?.label,
  thumbnail: project.media.find(asset => asset.id === (cardCopy[project.id]?.thumbnailMediaId ?? project.heroMediaId) && asset.kind === 'image'),
  pending: project.verification.status === 'pending',
}))
export const featuredProjectIds = ['impact-studio','korbit','er-overwatch']
