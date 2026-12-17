import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useContent } from '../i18n';
import { Reveal } from '../components/ui';
import ProjectCard from './ProjectCard';
import SectionHead from './SectionHead';
import { FIRST_PROJECTS, orderedProjects } from './model';

/** "My Latest Projects": the first four cards, and a button that reveals the rest. */
export default function Projects() {
  const c = useContent();
  const [expanded, setExpanded] = useState(false);
  const projects = orderedProjects(c);
  const shown = expanded ? projects : projects.slice(0, FIRST_PROJECTS);
  const hidden = projects.length - FIRST_PROJECTS;

  const toggle = () => {
    if (expanded) document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    setExpanded((v) => !v);
  };

  return (
    <section id="projects" className="scroll-mt-28 pt-24">
      <SectionHead pill={c.simple.projectsPill} title={c.simple.projectsTitle} />
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {shown.map((project, i) => (
          <Reveal key={project.id} delay={(i % 2) * 0.06}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </div>
      {hidden > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={expanded}
            className="focus-ring card inline-flex h-12 cursor-pointer items-center gap-2 !rounded-xl px-6 font-medium transition-transform hover:-translate-y-0.5"
          >
            {expanded ? c.simple.showLess : `${c.simple.showMore} (${hidden})`}
            <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}
    </section>
  );
}
