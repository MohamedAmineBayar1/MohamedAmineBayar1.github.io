export interface Metric {
  value: string;
  label: string;
}

export interface Link {
  label: string;
  href: string;
  icon?: 'github' | 'play' | 'external';
}

export interface Project {
  id: string;
  title: string;
  context: string;
  year: string;
  summary: string;
  highlights: string[];
  metrics: Metric[];
  /** Short pipeline shown as a diagram on featured projects. */
  flow?: string[];
  stack: string[];
  featured?: boolean;
  /** Small label such as "Personal project" or "Just for fun". */
  badge?: string;
  /** GitHub repo, demo video, write-up… Rendered only when present. */
  links?: Link[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  summary: string;
  technologies: string[];
  /** ids of projects built during this role */
  projectIds: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  status: string;
  coursework?: string[];
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface SectionText {
  eyebrow: string;
  title: string;
  intro: string;
}

/** Everything on the page that changes with the language. en.ts and fr.ts must both match it. */
export interface Content {
  meta: { title: string };
  location: string;
  availability: {
    headline: string;
    start: string;
    duration: string;
    roles: string;
    workMode: string;
  };
  heroStats: Metric[];
  about: string[];
  projects: Project[];
  personalProjects: Project[];
  experiences: ExperienceItem[];
  skillCategories: SkillCategory[];
  education: EducationItem[];
  languages: { name: string; level: string }[];
  ui: {
    nav: Record<'about' | 'projects' | 'personal' | 'experience' | 'skills' | 'contact', string>;
    resume: string;
    viewResume: string;
    openMenu: string;
    closeMenu: string;
    toLight: string;
    toDark: string;
    language: string;
    hero: {
      from: string;
      tagline: string;
      /** Words wrapped in *asterisks* are highlighted in lime. */
      headline: string;
      sub: string;
      ctaProjects: string;
      email: string;
      portraitAlt: string;
    };
    about: {
      eyebrow: string;
      title: string;
      lookingFor: string;
      rows: Record<'role' | 'duration' | 'start' | 'where' | 'languages', string>;
      getInTouch: string;
    };
    projects: SectionText & { featuredLabel: string };
    personal: SectionText & { featuredLabel: string };
    howItWorks: string;
    experience: SectionText;
    skills: { eyebrow: string; title: string; highlighted: string; introRest: string; coursework: string };
    contact: {
      eyebrow: string;
      title: string;
      body: string;
      email: string;
      mailSubject: string;
      write: string;
      copy: string;
      copied: string;
      phone: string;
      basedIn: string;
    };
    footer: { credit: string; backToTop: string };
    resumeModal: { subtitle: string; download: string; open: string; close: string };
    /** Link from the hero to the 3D page. */
    explore3d: string;
  };
  lab: {
    title: string;
    intro: string;
    searchLabel: string;
    searchPlaceholder: string;
    suggestions: string[];
    results: string;
    noResults: string;
    hintDesktop: string;
    hintMobile: string;
    classic: string;
    loading: string;
    note: string;
    reset: string;
    zoomIn: string;
    zoomOut: string;
    close: string;
    kinds: Record<'project' | 'experience' | 'education' | 'skill', string>;
    usedIn: string;
    skillsUsed: string;
    projects: string;
    coursework: string;
    legend: string;
  };
}
