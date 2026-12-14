import type {
  EducationItem,
  ExperienceItem,
  Metric,
  Project,
  SkillCategory,
} from '../types/portfolio';

// ─────────────────────────────────────────────────────────────
// Everything on the site is driven from this file.
// ─────────────────────────────────────────────────────────────

export const PERSONAL_INFO = {
  name: 'Mohamed Amine Bayar',
  shortName: 'Amine Bayar',
  role: 'AI Engineering student',
  school: 'ESPRIT',
  location: 'Nabeul, Tunisia',
  phone: '+216 26 097 932',
  phoneHref: 'tel:+21626097932',
  email: 'mohamedamine.bayar@outlook.com',
  linkedin: 'linkedin.com/in/amine-bayar',
  linkedinUrl: 'https://www.linkedin.com/in/amine-bayar',
  githubUrl: 'https://github.com/MohamedAmineBayar1',
  resumePdfPath: '/assets/aistudio/Mohamed_Amine_Bayar_resume2__2__9de176c5.pdf',
  avatarSrc: '/assets/anime_user_avatar_transparent.png',
};

// What recruiters need to know in the first five seconds.
export const AVAILABILITY = {
  headline: 'Open to a 6-month end-of-studies internship',
  start: 'February 2027', // ← confirm your real start date
  duration: '6 months (PFE)',
  roles: 'AI / ML Engineering · LLM & agent systems · Applied computer vision',
  workMode: 'On-site in Tunisia, remote, or relocation',
};

export const HERO_STATS: Metric[] = [
  { value: '−20%', label: 'patient wait time with LangGraph triage agents' },
  { value: '−35%', label: 'time-to-triage decision via 5-tier scoring' },
  { value: '92%', label: 'accuracy on a 4-class defect classifier' },
  { value: '45→5', label: 'minutes per inspection report, automated' },
];

export const ABOUT = [
  "I'm a final-year AI Engineering student at ESPRIT. Before that I spent four years in information-systems development at ISET Nabeul, shipping an ERP module and a web app for real users. So I came to AI as a software developer first: I care about how a model fits into a working system, not only about its validation score.",
  'Lately my work sits where LLMs meet real constraints: agents that re-plan hospital pathways when beds run out, and vision models that have to justify their predictions to people who are not engineers. For my end-of-studies internship I want to join a team where I can take an AI feature from prototype to production over six months.',
];

// Add links (GitHub, demo video, write-up) to any project and they will show on its card.
export const PROJECTS: Project[] = [
  {
    id: 'triage-agents',
    title: 'Emergency-department triage agents',
    context: 'AI Engineering internship · ESPRIT',
    year: '2026',
    featured: true,
    summary:
      'A LangGraph multi-agent system that re-routes emergency-department patients in real time, using triage severity and bed and staff availability.',
    highlights: [
      'Designed cooperating agents that adapt clinical workflows to patient condition, resource availability and operational constraints.',
      'Wrote a weighted prioritization score that ranks incoming patients across 5 urgency tiers under resource contention.',
      'Validated the system across 15 simulated emergency scenarios.',
    ],
    metrics: [
      { value: '−20%', label: 'average wait (simulated)' },
      { value: '−35%', label: 'time-to-triage decision' },
      { value: '15', label: 'scenarios validated' },
    ],
    flow: ['Patient intake', 'Severity scoring', 'Resource agent', 'Pathway router'],
    stack: ['Python', 'LangGraph', 'LLMs', 'Multi-agent systems'],
    links: [],
  },
  {
    id: 'xai-defects',
    title: 'Explainable structural-defect detection',
    context: 'AI immersion internship · ESPRIT',
    year: '2025',
    featured: true,
    summary:
      'A fine-tuned CNN that classifies cracks, corrosion and spalling, paired with SHAP and Grad-CAM so non-technical reviewers can see why the model decided.',
    highlights: [
      'Evaluated and fine-tuned a pre-trained CNN in TensorFlow/Keras across 4 classes (cracks, corrosion, spalling, normal).',
      'Added SHAP and Grad-CAM heatmaps showing which image regions drove each prediction, used by 5 non-technical reviewers.',
      'Generated confidence-scored PDF reports automatically with ReportLab.',
    ],
    metrics: [
      { value: '92%', label: 'validation accuracy' },
      { value: '4', label: 'defect classes' },
      { value: '<5 min', label: 'per report, from ~45' },
    ],
    flow: ['Inspection photo', 'CNN classifier', 'Grad-CAM + SHAP', 'PDF report'],
    stack: ['TensorFlow / Keras', 'SHAP', 'Grad-CAM', 'ReportLab', 'Python'],
    links: [],
  },
  {
    id: 'eurocode-rag',
    title: 'Eurocode RAG assistant',
    context: 'AI immersion internship · ESPRIT',
    year: '2025',
    summary:
      'A conversational assistant for structural engineers that grounds its answers in Eurocode standards through retrieval-augmented generation.',
    highlights: [
      'Indexed 200 Eurocode excerpts in a FAISS vector store.',
      'Built the chat interface in Streamlit on top of a LangChain retrieval chain.',
    ],
    metrics: [{ value: '200', label: 'standard excerpts indexed' }],
    stack: ['LangChain', 'FAISS', 'RAG', 'Streamlit'],
    links: [],
  },
  {
    id: 'report-automation',
    title: 'Automated inspection reports',
    context: 'AI immersion internship · ESPRIT',
    year: '2025',
    summary:
      'A ReportLab pipeline that turns model predictions and explanations into confidence-scored PDF inspection reports.',
    highlights: ['Cut report turnaround from about 45 minutes to under 5 across 50+ generated reports.'],
    metrics: [{ value: '50+', label: 'reports generated' }],
    stack: ['Python', 'ReportLab'],
    links: [],
  },
  {
    id: 'odoo-maintenance',
    title: 'Maintenance management in Odoo',
    context: 'End-of-studies internship · WeDo Consult',
    year: '2023',
    summary:
      'A complete maintenance module in Odoo ERP that automates corrective and preventive workflows, with role-based access.',
    highlights: [
      'Gathered requirements with stakeholders and designed 8 interfaces in Odoo Studio.',
      'Role-based access control for 30 users.',
    ],
    metrics: [{ value: '30', label: 'users in production' }],
    stack: ['Odoo (Python, XML)', 'PostgreSQL', 'Odoo ORM'],
    links: [],
  },
  {
    id: 'medis-portal',
    title: 'Employee & task-tracking web app',
    context: 'Full-stack internship · Medis Laboratories',
    year: '2022',
    summary:
      'A Symfony web app for a 40-person team with role-based authentication and real-time task-status tracking.',
    highlights: ['Cut time spent on manual status updates by 25%.'],
    metrics: [{ value: '−25%', label: 'manual status updates' }],
    stack: ['Symfony', 'PHP', 'MySQL', 'Twig'],
    links: [],
  },
];

const GH = 'https://github.com/MohamedAmineBayar1';

// Projects built on my own time.
export const PERSONAL_PROJECTS: Project[] = [
  {
    id: 'clinical-trial-matcher',
    title: 'Clinical Trial Matcher',
    context: 'Personal project',
    year: '2026',
    featured: true,
    summary:
      'Matches a patient description to ClinicalTrials.gov studies and judges every inclusion and exclusion criterion as met, not met or unknown. Each decision is backed by a quote checked word for word against the patient text.',
    highlights: [
      'Retrieval with BM25 plus hard filters (age, sex, trial status), with dense embeddings in pgvector and Reciprocal Rank Fusion implemented alongside.',
      'A LangGraph agent evaluates the criteria, verifies every evidence quote verbatim and retries failed ones. It removed all invented quotes (2.7% of single-shot verdicts) for about 6% more LLM calls.',
      'Evaluated on the TREC 2021 Clinical Trials track so every layer is justified by a measured gain. Versioned prompts, cached calls, cost dry-runs and call budgets keep runs reproducible and cheap.',
      'Built as decision support on synthetic data only, with a PHI guard on the input.',
    ],
    metrics: [
      { value: '100%', label: 'evidence quotes verified verbatim' },
      { value: '0.553', label: 'nDCG@10 after re-ranking' },
      { value: '8,930', label: 'trials in the eval corpus' },
    ],
    flow: ['Patient description', 'PHI guard + normalizer', 'BM25 + hard filters', 'LangGraph criterion matcher', 'Verified, ranked trials'],
    stack: ['Python', 'LangGraph', 'FastAPI', 'Streamlit', 'Postgres + pgvector', 'BM25', 'Gemini', 'Docker', 'GitHub Actions'],
    links: [{ label: 'View on GitHub', href: `${GH}/clinical-trial-matcher` }],
  },
  {
    id: 'footage-finder',
    title: 'Footage Finder',
    context: 'Personal project',
    year: '2026',
    summary:
      'A local web app that turns a video script into a finished stock-footage video. An LLM splits the script into scenes, the app finds licensed clips for each one, and FFmpeg renders the MP4 with captions.',
    highlights: [
      'LLM scene splitting and optional vision-model ranking of clip thumbnails, with daily call caps to stay on free tiers.',
      'Searches Pixabay, Wikimedia Commons and the Internet Archive, tracks the licence of every clip and writes the credits files.',
      'Browser timeline editor with trimming, captions and voiceover waveform. Renders follow YouTube upload specs and are checked back with ffprobe.',
    ],
    metrics: [{ value: 'Script → MP4', label: 'end to end, on your machine' }],
    stack: ['Python', 'FastAPI', 'LLMs', 'FFmpeg', 'JavaScript'],
    links: [{ label: 'View on GitHub', href: `${GH}/footage-finder` }],
  },
  {
    id: 'episodle',
    title: 'Episodle',
    context: 'Side project',
    year: '2026',
    badge: 'Just for fun',
    summary:
      'A daily TV-show guessing game. Everyone gets the same mystery episode each day and has 6 tries to name the show from its screenshots.',
    highlights: [
      'A seeded daily puzzle gives everyone the same game without a database.',
      'About 250 curated shows from the TMDb API, called server-side only. Streaks, stats, an archive and a spoiler-free share grid.',
      'Live on Cloudflare Pages through OpenNext.',
    ],
    metrics: [{ value: '~250', label: 'curated TV shows' }],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Cloudflare'],
    links: [
      { label: 'Play it', href: 'https://episodle.me' },
      { label: 'GitHub', href: `${GH}/episodle` },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-esprit-2026',
    role: 'AI Engineering Intern',
    company: 'ESPRIT',
    location: 'Ariana, Tunisia',
    period: 'Jun – Aug 2026',
    type: 'Summer internship',
    summary:
      'Built a LangGraph multi-agent system for real-time emergency-department patient routing, including a 5-tier prioritization algorithm.',
    technologies: ['Python', 'LangGraph', 'LLMs', 'Multi-agent systems'],
    projectIds: ['triage-agents'],
  },
  {
    id: 'exp-esprit-2025',
    role: 'AI Immersion Intern',
    company: 'ESPRIT',
    location: 'Ariana, Tunisia',
    period: 'Jul – Aug 2025',
    type: 'Immersion internship',
    summary:
      'Fine-tuned and explained a CNN defect classifier, built a RAG assistant over Eurocode standards, and automated PDF reporting.',
    technologies: ['TensorFlow/Keras', 'SHAP', 'Grad-CAM', 'LangChain', 'FAISS', 'Streamlit', 'ReportLab'],
    projectIds: ['xai-defects', 'eurocode-rag', 'report-automation'],
  },
  {
    id: 'exp-wedo',
    role: 'Odoo Developer Intern',
    company: 'WeDo Consult',
    location: 'Grombalia, Tunisia',
    period: 'Feb – Jul 2023',
    type: 'End-of-studies internship (ISET)',
    summary:
      'Delivered a full maintenance-management system in Odoo ERP, from stakeholder requirements to 8 production interfaces.',
    technologies: ['Odoo', 'Python', 'XML', 'PostgreSQL', 'Odoo Studio'],
    projectIds: ['odoo-maintenance'],
  },
  {
    id: 'exp-medis',
    role: 'Full-Stack Developer Intern',
    company: 'Medis Laboratories',
    location: 'Nabeul, Tunisia',
    period: 'Jan – Feb 2022',
    type: 'Internship',
    summary:
      'Developed a Symfony employee-management app with role-based authentication and live task tracking for 40 staff.',
    technologies: ['Symfony', 'PHP', 'MySQL', 'Bootstrap', 'Twig'],
    projectIds: ['medis-portal'],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'AI & LLM systems',
    skills: ['LangGraph', 'LangChain', 'Multi-agent LLMs', 'RAG', 'FAISS', 'pgvector', 'Hybrid retrieval (BM25)', 'LLM evaluation', 'TensorFlow / Keras', 'Computer vision', 'SHAP', 'Grad-CAM', 'Scikit-learn'],
  },
  {
    title: 'MLOps & deployment',
    skills: ['Docker', 'MLflow', 'Airflow', 'Kubernetes', 'CI/CD', 'Model monitoring'],
  },
  {
    title: 'Languages',
    skills: ['Python', 'SQL', 'Java', 'JavaScript', 'PHP'],
  },
  {
    title: 'Data & apps',
    skills: ['FastAPI', 'Streamlit', 'Pandas', 'Next.js', 'TypeScript', 'FFmpeg', 'Spring Boot', 'Angular', 'Symfony', 'REST APIs'],
  },
  {
    title: 'Databases',
    skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite'],
  },
  {
    title: 'Ways of working',
    skills: ['Git & GitHub', 'Agile / Scrum', 'OOP', 'MVC', 'Odoo ERP', 'Postman'],
  },
];

/** Skills highlighted in blue: the ones a recruiter for an AI role should notice first. */
export const CORE_SKILLS = new Set(['LangGraph', 'LangChain', 'Multi-agent LLMs', 'RAG', 'FAISS', 'pgvector', 'FastAPI', 'TensorFlow / Keras', 'Python', 'Docker', 'MLflow']);

export const EDUCATION_LIST: EducationItem[] = [
  {
    degree: 'Engineering degree, AI Engineering',
    institution: 'ESPRIT',
    location: 'Ariana, Tunisia',
    period: '2024 – 2027',
    status: 'Final year',
    coursework: ['Machine learning', 'Deep learning', 'NLP', 'Computer vision', 'MLOps & model deployment'],
  },
  {
    degree: 'Degree in Information Systems Development',
    institution: 'ISET Nabeul',
    location: 'Nabeul, Tunisia',
    period: '2020 – 2024',
    status: 'Completed',
  },
];

export const SPOKEN_LANGUAGES = [
  { name: 'Arabic', level: 'Native' },
  { name: 'English', level: 'Bilingual' },
  { name: 'French', level: 'Working proficiency' },
];
