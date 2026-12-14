export interface Metric {
  value: string;
  label: string;
}

export interface Link {
  label: string;
  href: string;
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
