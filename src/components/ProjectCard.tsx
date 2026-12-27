import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Project } from '../data/projects';
import { ProjectArtwork } from './ProjectArtwork';
import { SpotlightCard } from './SpotlightCard';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to={`/projects/${project.id}`} aria-label={`View ${project.name} case study`}>
        <SpotlightCard className="project-card">
          <div className="project-art">
            <span className="art-index tabular">0{index + 1}</span>
            <ProjectArtwork id={project.id} />
            <span className="art-badge">{project.artLabel}</span>
          </div>
          <div className="project-info">
            <div className="project-top">
              <h3>{project.name}</h3>
              <span className="mini-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
            <p>{project.desc}</p>
            <div className="tags">
              {project.stack.slice(0, 3).map((tech) => (
                <span className="tag" key={tech}>
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </Link>
    </motion.div>
  );
}
