import { Link, Navigate, useParams } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import { ProjectArtwork } from '../components/ProjectArtwork';
import { PageTransition } from '../components/PageTransition';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const project = PROJECTS.find((item) => item.id === id);

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  return (
    <PageTransition>
      <div className="inner-hero">
        <Link className="back" to="/projects">
          ← ALL PROJECTS
        </Link>
        <div className="eyebrow tabular">
          {project.category} / {project.year}
        </div>
        <h1>{project.name}</h1>
        <p>{project.desc}</p>
        <div className="hero-actions">
          <span className="pill">{project.status}</span>
          {project.url && (
            <a className="pill primary" href={project.url} target="_blank" rel="noreferrer">
              Visit project <span className="arrow">↗</span>
            </a>
          )}
        </div>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-visual">
            <ProjectArtwork id={project.id} />
            <span className="art-badge">{project.artLabel}</span>
          </div>

          <h2>The problem</h2>
          <p>{project.problem}</p>

          <h2>The approach</h2>
          <p>{project.solution}</p>

          <h2>What it does</h2>
          <ul>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>

          <h2>What I learned</h2>
          <p>{project.learning}</p>
        </div>

        <aside className="detail-side">
          <div className="side-block">
            <label>Project type</label>
            <div>{project.category}</div>
          </div>
          <div className="side-block">
            <label>Status</label>
            <div>{project.status}</div>
          </div>
          <div className="side-block">
            <label>Year</label>
            <div className="tabular">{project.year}</div>
          </div>
          <div className="side-block">
            <label>Built with</label>
            <div>
              {project.stack.map((item) => (
                <div key={item}>{item}</div>
              ))}
            </div>
          </div>
          {project.url && (
            <div className="side-block">
              <label>Links</label>
              <div>
                <a href={project.url} target="_blank" rel="noreferrer">
                  Live project ↗
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </PageTransition>
  );
}
