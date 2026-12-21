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
      openInMailApp: string;
      closeModal: string;
      phone: string;
      basedIn: string;
    };
    footer: { credit: string; backToTop: string };
    resumeModal: { subtitle: string; download: string; open: string; close: string };
  };
  /** The manga version of the site. */
  manga: {
    vol: string;
    role: string;
    bubble: string;
    cta: string;
    chapter: string;
    chapters: Record<'projects' | 'personal' | 'journey' | 'skills' | 'contact', string>;
    /** One short line per project id. */
    taglines: Record<string, string>;
    training: string;
    contactTitle: string;
    end: string;
  };
  /** UI strings for the simple version (the homepage). */
  simple: {
    openTo: string;
    hi: string;
    iAm: string;
    role: string;
    viewCv: string;
    writeToMe: string;
    projectsPill: string;
    projectsTitle: string;
    showMore: string;
    showLess: string;
    experiencePill: string;
    experienceTitle: string;
    skillsPill: string;
    skillsTitle: string;
    educationTitle: string;
    languagesTitle: string;
    contactTitle: string;
    menu: string;
    /** The welcome popup and the Play button that lead to /play/. */
    game: Record<'title' | 'body' | 'play' | 'skip' | 'later' | 'nav' | 'navLabel', string>;
    nav: Record<'home' | 'projects' | 'experience' | 'skills' | 'contact', string>;
  };
  book: { contents: string; prev: string; next: string; page: string; turnHint: string };
}
