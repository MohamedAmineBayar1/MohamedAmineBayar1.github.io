import { useContent } from '../i18n';
import { Reveal } from '../components/ui';
import ProjectCard from './ProjectCard';
import SectionHead from './SectionHead';
import { orderedProjects } from './model';

/** "My Latest Projects": personal projects first, then internship work, two per row. */
export default function Projects() {
  const c = useContent();
  const projects = orderedProjects(c);

  return (
    <section id="projects" className="scroll-mt-28 pt-24">
      <SectionHead pill={c.simple.projectsPill} title={c.simple.projectsTitle} />
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {projects.map((project, i) => (
          <Reveal key={project.id} delay={(i % 2) * 0.06}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
