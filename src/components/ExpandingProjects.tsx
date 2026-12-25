import { projectGroups, type projects } from '../content/projects'
import { ResponsiveImage } from './case-study/Media'
import ProjectCover from './ProjectCover'

type ProjectCard = (typeof projects)[number]

/** Projects grouped by type as a plain card grid: every card shows its image, title, highlight, summary and link at once. */
export default function ExpandingProjects({ items, group, onOpen }: { items: ProjectCard[]; /** The chosen filter: everything sits under this one heading. */ group?: string; onOpen: (id: string) => void }) {
  return <div className="project-grid-groups">{(group ? [group] : projectGroups).map(label => {
    const grouped = group ? items : items.filter(item => item.displayGroup === label)
    if (!grouped.length) return null
    return <section className="project-group" key={label} aria-label={`${label} projects`}>
      <h3 className="project-group-title">{label}</h3>
      <div className="project-grid">{grouped.map((project, index) => <article className="project-tile project-tile--clickable" data-project-id={project.id} key={project.id} onClick={() => onOpen(project.id)}>{/* whole card opens the project for pointer users; the button stays the keyboard/screen-reader control */}
        <div className="project-tile-image">{project.thumbnail?.kind === 'image' ? <ResponsiveImage asset={project.thumbnail} eager={index < 3} /> : <ProjectCover id={project.id} />}</div>
        <div className="project-tile-body">
          <h4>{project.title}</h4>
          {project.kind && <p className="project-tile-kind">{project.kind}</p>}
          <p className="project-tile-summary">{project.description}</p>
          <button id={`project-card-${project.id}`} className="project-tile-open" onClick={event => { event.stopPropagation(); onOpen(project.id) }}>View Project<span aria-hidden="true"> ↗</span></button>
        </div>
      </article>)}</div>
    </section>
  })}</div>
}
