import { PERSONAL_INFO } from '../data/portfolioData';
import type { Content } from '../types/portfolio';

const GH = PERSONAL_INFO.githubUrl;
const START = 'February 2027'; // ← confirm your real start date (also in fr.ts)

const en: Content = {
  meta: { title: 'Mohamed Amine Bayar · AI Engineer' },
  location: 'Nabeul, Tunisia',

  availability: {
    headline: 'Open to a 6-month end-of-studies internship',
    start: START,
    duration: '6 months (PFE)',
    roles: 'AI / ML engineering · LLM & agent systems · Applied computer vision',
    workMode: 'On-site in Tunisia, remote, or relocation',
  },

  heroStats: [
    { value: '−16%', label: 'patient wait with LangGraph triage agents (simulated)' },
    { value: '−49%', label: 'time to triage (simulated)' },
    { value: '92%', label: 'accuracy on a 4-class defect classifier' },
    { value: '45→5', label: 'minutes per inspection report' },
  ],

  about: [
    "I'm a final-year AI Engineering student at ESPRIT. Four years of information-systems development at ISET Nabeul taught me to ship software for real users, so I care about how a model fits into a working system, not only about its score.",
    'Lately I build where LLMs meet real constraints: agents that re-plan hospital pathways when beds run out, and models that have to justify their predictions. For my end-of-studies internship, I want to take an AI feature from prototype to production.',
  ],

  projects: [
    {
      id: 'triage-agents',
      title: 'ED Flow: emergency-department triage agents',
      context: 'AI Engineering internship · ESPRIT',
      year: '2026',
      featured: true,
      summary:
        'LangGraph agents that re-route emergency patients in real time based on triage level and bed and staff availability, without adding staff.',
      highlights: [
        'A per-patient graph scores and routes each arrival over the 6 FRENCH triage levels; a supervisor agent opens triage posts, starts team triage and moves boarders.',
        'Guardrails check every decision: capacity, level 1 only to resuscitation, fast track only for simple cases.',
        'Benchmarked against fixed rules on 15 scenarios × 30 paired seeds with 95% confidence intervals: wait falls 16% on a normal day and 32–86% under overload.',
        'A React control room streams the live ED; staff accept or reject each agent suggestion.',
      ],
      metrics: [
        { value: '−16%', label: 'average wait, normal day (simulated)' },
        { value: '−49%', label: 'time to triage (simulated)' },
        { value: '70→86%', label: 'critical patients seen on time' },
      ],
      flow: ['Patient arrival', 'FRENCH triage + score', 'Routing + guardrails', 'Supervisor agent'],
      stack: ['Python', 'LangGraph', 'SimPy', 'FastAPI', 'React'],
      links: [{ label: 'View on GitHub', href: `${GH}/ed-flow`, icon: 'github' }],
    },
    {
      id: 'xai-defects',
      title: 'Explainable structural-defect detection',
      context: 'AI immersion internship · ESPRIT',
      year: '2025',
      featured: true,
      summary:
        'A fine-tuned CNN that spots cracks, corrosion and spalling, with heatmaps that show reviewers why it decided.',
      highlights: [
        'Fine-tuned a pre-trained CNN (TensorFlow/Keras) on 4 classes.',
        'SHAP and Grad-CAM explanations used by 5 non-technical reviewers.',
        'Confidence-scored PDF reports generated automatically.',
      ],
      metrics: [
        { value: '92%', label: 'validation accuracy' },
        { value: '4', label: 'defect classes' },
        { value: '<5 min', label: 'per report, down from ~45' },
      ],
      flow: ['Inspection photo', 'CNN classifier', 'Grad-CAM + SHAP', 'PDF report'],
      stack: ['TensorFlow / Keras', 'SHAP', 'Grad-CAM', 'ReportLab', 'Python'],
    },
    {
      id: 'eurocode-rag',
      title: 'Eurocode RAG assistant',
      context: 'AI immersion internship · ESPRIT',
      year: '2025',
      summary: 'A chat assistant for structural engineers that grounds its answers in Eurocode standards.',
      highlights: ['200 Eurocode excerpts indexed in FAISS, served through a LangChain retrieval chain in Streamlit.'],
      metrics: [{ value: '200', label: 'standard excerpts indexed' }],
      stack: ['LangChain', 'FAISS', 'RAG', 'Streamlit'],
    },
    {
      id: 'report-automation',
      title: 'Automated inspection reports',
      context: 'AI immersion internship · ESPRIT',
      year: '2025',
      summary: 'A ReportLab pipeline that turns predictions and explanations into confidence-scored PDF reports.',
      highlights: ['Turnaround cut from about 45 minutes to under 5.'],
      metrics: [{ value: '50+', label: 'reports generated' }],
      stack: ['Python', 'ReportLab'],
    },
    {
      id: 'odoo-maintenance',
      title: 'Maintenance management in Odoo',
      context: 'End-of-studies internship · WeDo Consult',
      year: '2023',
      summary: 'An Odoo ERP module that automates corrective and preventive maintenance, with role-based access.',
      highlights: ['8 interfaces designed in Odoo Studio from stakeholder requirements.'],
      metrics: [{ value: '30', label: 'users in production' }],
      stack: ['Odoo (Python, XML)', 'PostgreSQL', 'Odoo ORM'],
    },
    {
      id: 'medis-portal',
      title: 'Employee & task-tracking web app',
      context: 'Full-stack internship · Medis Laboratories',
      year: '2022',
      summary: 'A Symfony app for a 40-person team, with role-based login and live task tracking.',
      highlights: ['Cut time spent on manual status updates by 25%.'],
      metrics: [{ value: '−25%', label: 'manual status updates' }],
      stack: ['Symfony', 'PHP', 'MySQL', 'Twig'],
    },
  ],

  personalProjects: [
    {
      id: 'clinical-trial-matcher',
      title: 'Clinical Trial Matcher',
      context: 'Personal project',
      year: '2026',
      featured: true,
      summary:
        'Matches a patient description to ClinicalTrials.gov studies and judges each eligibility criterion as met, not met or unknown, backed by a quote checked word for word against the patient text.',
      highlights: [
        'Retrieval: BM25 with hard filters (age, sex, status); dense pgvector search and rank fusion also implemented.',
        'A LangGraph agent verifies every quote and retries failures, removing all invented evidence (2.7% of single-shot verdicts).',
        'Evaluated on TREC 2021 Clinical Trials, with versioned prompts, caching and cost budgets. Synthetic data only.',
      ],
      metrics: [
        { value: '100%', label: 'evidence quotes verified verbatim' },
        { value: '0.553', label: 'nDCG@10 after re-ranking' },
        { value: '8,930', label: 'trials in the eval corpus' },
      ],
      flow: ['Patient description', 'PHI guard + normalizer', 'BM25 + hard filters', 'LangGraph criterion matcher', 'Verified, ranked trials'],
      stack: ['Python', 'LangGraph', 'FastAPI', 'Streamlit', 'Postgres + pgvector', 'BM25', 'Gemini', 'Docker', 'GitHub Actions'],
      links: [{ label: 'View on GitHub', href: `${GH}/clinical-trial-matcher`, icon: 'github' }],
    },
    {
      id: 'footage-finder',
      title: 'Footage Finder',
      context: 'Personal project',
      year: '2026',
      summary:
        'Turns a video script into a finished stock-footage video: an LLM splits it into scenes, the app finds licensed clips and FFmpeg renders the MP4.',
      highlights: [
        'Clips from Pixabay, Wikimedia Commons and the Internet Archive, with licences and credits tracked per clip.',
        'Browser timeline editor with trimming, captions and voiceover; renders follow YouTube upload specs.',
      ],
      metrics: [{ value: 'Script → MP4', label: 'end to end, on your machine' }],
      stack: ['Python', 'FastAPI', 'LLMs', 'FFmpeg', 'JavaScript'],
      links: [{ label: 'View on GitHub', href: `${GH}/footage-finder`, icon: 'github' }],
    },
    {
      id: 'episodle',
      title: 'Episodle',
      context: 'Side project',
      year: '2026',
      badge: 'Just for fun',
      summary:
        'A daily TV-show guessing game: everyone gets the same mystery episode and has 6 tries to name the show from its screenshots.',
      highlights: [
        'Seeded daily puzzle with no database; about 250 shows from the TMDb API.',
        'Streaks, archive and a share grid. Live on Cloudflare Pages.',
      ],
      metrics: [{ value: '~250', label: 'curated TV shows' }],
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Cloudflare'],
      links: [
        { label: 'Play it', href: 'https://episodle.me', icon: 'play' },
        { label: 'GitHub', href: `${GH}/episodle`, icon: 'github' },
      ],
    },
  ],

  experiences: [
    {
      id: 'exp-esprit-2026',
      role: 'AI Engineering Intern',
      company: 'ESPRIT',
      location: 'Ariana, Tunisia',
      period: 'Jun – Aug 2026',
      type: 'Summer internship',
      summary: 'Built a LangGraph multi-agent system for real-time emergency-department patient routing, benchmarked on 15 simulated scenarios.',
      technologies: ['Python', 'LangGraph', 'SimPy', 'FastAPI', 'React'],
      projectIds: ['triage-agents'],
    },
    {
      id: 'exp-esprit-2025',
      role: 'AI Immersion Intern',
      company: 'ESPRIT',
      location: 'Ariana, Tunisia',
      period: 'Jul – Aug 2025',
      type: 'Immersion internship',
      summary: 'An explainable CNN defect classifier, a RAG assistant over Eurocode, and automated PDF reporting.',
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
      summary: 'Delivered a maintenance-management module in Odoo ERP, from requirements to 8 production interfaces.',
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
      summary: 'Built a Symfony employee-management app with role-based login and live task tracking for 40 staff.',
      technologies: ['Symfony', 'PHP', 'MySQL', 'Bootstrap', 'Twig'],
      projectIds: ['medis-portal'],
    },
  ],

  skillCategories: [
    {
      title: 'AI & LLM systems',
      skills: ['LangGraph', 'LangChain', 'Multi-agent LLMs', 'RAG', 'FAISS', 'pgvector', 'Hybrid retrieval (BM25)', 'LLM evaluation', 'TensorFlow / Keras', 'Computer vision', 'SHAP', 'Grad-CAM', 'Scikit-learn'],
    },
    { title: 'MLOps & deployment', skills: ['Docker', 'MLflow', 'Airflow', 'Kubernetes', 'CI/CD', 'Model monitoring'] },
    { title: 'Languages', skills: ['Python', 'SQL', 'Java', 'JavaScript', 'PHP'] },
    { title: 'Data & apps', skills: ['FastAPI', 'Streamlit', 'Pandas', 'Next.js', 'TypeScript', 'FFmpeg', 'Spring Boot', 'Angular', 'Symfony', 'REST APIs'] },
    { title: 'Databases', skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite'] },
    { title: 'Ways of working', skills: ['Git & GitHub', 'Agile / Scrum', 'OOP', 'MVC', 'Odoo ERP', 'Postman'] },
  ],

  education: [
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
  ],

  languages: [
    { name: 'Arabic', level: 'native' },
    { name: 'English', level: 'bilingual' },
    { name: 'French', level: 'working proficiency' },
  ],

  ui: {
    nav: { about: 'About', projects: 'Projects', personal: 'Personal', experience: 'Experience', skills: 'Skills', contact: 'Contact' },
    resume: 'Résumé',
    viewResume: 'View résumé',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
    language: 'Language',
    hero: {
      from: 'from',
      tagline: 'AI Engineering student @ ESPRIT',
      headline: 'I build AI systems that *reason*, *explain* and hold up in the real world.',
      sub: 'Multi-agent LLM pipelines, retrieval-augmented assistants and explainable computer vision, measured by real results.',
      ctaProjects: 'See my projects',
      email: 'Email',
      portraitAlt: 'Illustrated portrait of Mohamed Amine Bayar',
    },
    about: {
      eyebrow: 'About',
      title: 'A developer who moved into AI, not away from software.',
      lookingFor: "What I'm looking for",
      rows: { role: 'Looking for', duration: 'Duration', start: 'Start', where: 'Where', languages: 'Languages' },
      getInTouch: 'Get in touch',
    },
    projects: {
      eyebrow: 'Internship work',
      title: 'Projects',
      intro: 'AI systems I built during internships, each with the numbers it was judged on.',
      featuredLabel: 'Case',
    },
    personal: {
      eyebrow: 'Built on my own time',
      title: 'Personal projects',
      intro: 'A clinical AI system built around evaluation, a script-to-video tool, and a daily game that is live online.',
      featuredLabel: 'Featured',
    },
    howItWorks: 'How it works',
    experience: {
      eyebrow: 'Experience',
      title: "Where I've worked",
      intro: 'Four internships: two in AI engineering, two shipping business software.',
    },
    skills: {
      eyebrow: 'Toolkit',
      title: 'Skills & education',
      highlighted: 'Highlighted',
      introRest: " tools are the ones I've used most in projects.",
      coursework: 'Coursework: ',
    },
    contact: {
      eyebrow: 'Contact',
      title: `Need an AI engineering intern from ${START}?`,
      body: "I'm available for a 6-month end-of-studies internship (PFE). Send me the role and a line about your team.",
      email: 'Email',
      mailSubject: 'End-of-studies internship',
      write: 'Write to me',
      copy: 'Copy address',
      copied: 'Copied',
      openInMailApp: 'Open in mail app',
      closeModal: 'Close',
      phone: 'Phone',
      basedIn: 'Based in',
    },
    footer: { credit: 'Designed and built by me.', backToTop: 'Back to top' },
    resumeModal: { subtitle: 'Résumé · PDF', download: 'Download', open: 'Open', close: 'Close résumé' },
  },

  manga: {
    vol: 'Vol. 01',
    role: 'AI Engineer',
    bubble: 'Looking for a 6-month PFE internship!',
    cta: 'Read the chapters',
    chapter: 'Chapter',
    chapters: { projects: 'Missions', personal: 'Side quests', journey: 'Journey', skills: 'Abilities', contact: 'Final chapter' },
    taglines: {
      'triage-agents': 'AI agents that route ER patients in real time.',
      'xai-defects': 'Finds cracks in concrete and shows why.',
      'eurocode-rag': 'Ask the Eurocodes, get grounded answers.',
      'report-automation': 'Inspection reports that write themselves.',
      'odoo-maintenance': 'Maintenance planning inside Odoo ERP.',
      'medis-portal': 'Staff and task tracking for 40 people.',
      'clinical-trial-matcher': 'Matches patients to clinical trials, with proof.',
      'footage-finder': 'From script to stock-footage video.',
      episodle: 'Guess the TV show from 6 screenshots.',
    },
    training: 'Training arc',
    contactTitle: 'Let’s build something together!',
    end: 'To be continued…',
  },
};

export default en;
