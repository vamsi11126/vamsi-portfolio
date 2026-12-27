import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECT_FILTERS, PROJECTS, type ProjectType } from '../data/projects';
import { ProjectCard } from '../components/ProjectCard';
import { PageTransition } from '../components/PageTransition';

export function ProjectsPage() {
  const [filter, setFilter] = useState<'all' | ProjectType>('all');

  const filtered = PROJECTS.filter((project) => filter === 'all' || project.type === filter);

  return (
    <PageTransition>
      <div className="inner-hero">
        <Link className="back" to="/">
          ← BACK HOME
        </Link>
        <div className="eyebrow">Selected work / experiments</div>
        <h1>
          Built, broken,
          <br />
          learned from.
        </h1>
        <p>
          A collection of products, experiments, and small bets. Some are live, some are works in
          progress — each one taught me something worth keeping.
        </p>
      </div>

      <section className="section no-border">
        <div className="filter-row" role="tablist" aria-label="Filter projects">
          {PROJECT_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              className={`filter${filter === item.id ? ' active' : ''}`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="project-grid">
          {filtered.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
