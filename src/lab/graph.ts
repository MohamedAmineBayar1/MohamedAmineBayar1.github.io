import type { Content, EducationItem, ExperienceItem, Project } from '../types/portfolio';
import type { Lang } from '../i18n';

/**
 * The CV as a 3D "latent space".
 * Positions are not learned: each item gets hand-assigned topic weights, and its position is the
 * weighted mix of the topic centres plus a small deterministic jitter. Search matches keywords and
 * topics in the browser. The page says so, so nothing here pretends to be a real embedding model.
 */

export type Topic = 'agents' | 'retrieval' | 'vision' | 'mlops' | 'software' | 'core';
export type NodeKind = 'project' | 'experience' | 'education' | 'skill';
export type Vec3 = [number, number, number];

export const TOPICS: Record<
  Topic,
  { center: Vec3; light: string; dark: string; label: Record<Lang, string>; synonyms: string[] }
> = {
  agents: {
    center: [-0.25, 0.8, 0.3],
    light: '#0553f5',
    dark: '#7aa2ff',
    label: { en: 'LLMs & agents', fr: 'LLM et agents' },
    synonyms: ['agent', 'agents', 'llm', 'llms', 'langgraph', 'multi', 'multiagent', 'gpt', 'gemini', 'genai', 'generative', 'generative', 'orchestration', 'prompt', 'prompts'],
  },
  retrieval: {
    center: [0.9, 0.2, -0.15],
    light: '#4d7c0f',
    dark: '#c6ff3d',
    label: { en: 'Retrieval & RAG', fr: 'Recherche et RAG' },
    synonyms: ['rag', 'retrieval', 'search', 'recherche', 'vector', 'vectorielle', 'vecteur', 'embedding', 'embeddings', 'faiss', 'pgvector', 'bm25', 'semantic', 'semantique', 'hybrid', 'hybride'],
  },
  vision: {
    center: [-0.9, -0.15, -0.35],
    light: '#7c3aed',
    dark: '#b69cff',
    label: { en: 'Vision & explainable AI', fr: 'Vision et IA explicable' },
    synonyms: ['vision', 'image', 'images', 'cnn', 'deep', 'explainable', 'explicable', 'xai', 'gradcam', 'grad', 'cam', 'shap', 'classification', 'tensorflow', 'keras', 'ordinateur'],
  },
  mlops: {
    center: [0.5, -0.8, 0.5],
    light: '#0e7490',
    dark: '#5ee0f5',
    label: { en: 'MLOps', fr: 'MLOps' },
    synonyms: ['mlops', 'deploy', 'deployment', 'deploiement', 'docker', 'kubernetes', 'k8s', 'mlflow', 'airflow', 'ci', 'cd', 'cicd', 'devops', 'monitoring', 'production', 'pipeline'],
  },
  software: {
    center: [-0.1, -0.6, -0.95],
    light: '#b45309',
    dark: '#ffc35c',
    label: { en: 'Software & web', fr: 'Logiciel et web' },
    synonyms: ['web', 'software', 'logiciel', 'fullstack', 'full', 'stack', 'frontend', 'backend', 'api', 'app', 'apps', 'application', 'react', 'nextjs', 'next', 'symfony', 'odoo', 'erp', 'php', 'typescript', 'javascript', 'developpement', 'development'],
  },
  core: {
    center: [0.05, 0.05, 0.05],
    light: '#0e1014',
    dark: '#e9ebf0',
    label: { en: 'Foundations', fr: 'Fondamentaux' },
    synonyms: ['python', 'sql', 'data', 'donnees', 'database', 'databases', 'postgres', 'postgresql', 'git'],
  },
};

/** Multiplies topic centres into world units. */
export const WORLD_SCALE = 2.4;

type Weights = Partial<Record<Topic, number>>;

interface SkillDef {
  id: string;
  label: string | Record<Lang, string>;
  topics: Weights;
  related: string[];
  keywords?: string[];
  /** Kept on phones, where only the most important skills are shown. */
  core?: boolean;
}

const SKILLS: SkillDef[] = [
  { id: 's-llms', label: { en: 'LLMs', fr: 'LLM' }, topics: { agents: 1 }, related: ['triage-agents', 'clinical-trial-matcher', 'footage-finder', 'eurocode-rag'], core: true },
  { id: 's-langgraph', label: 'LangGraph', topics: { agents: 1, retrieval: 0.15 }, related: ['triage-agents', 'clinical-trial-matcher', 'exp-esprit-2026'], core: true },
  { id: 's-multiagent', label: { en: 'Multi-agent systems', fr: 'Systèmes multi-agents' }, topics: { agents: 1 }, related: ['triage-agents', 'exp-esprit-2026'] },
  { id: 's-llmeval', label: { en: 'LLM evaluation', fr: 'Évaluation de LLM' }, topics: { agents: 0.6, retrieval: 0.4 }, related: ['clinical-trial-matcher'], keywords: ['eval', 'evaluation', 'trec', 'ndcg', 'benchmark', 'metrics'], core: true },
  { id: 's-gemini', label: 'Gemini', topics: { agents: 1 }, related: ['clinical-trial-matcher'] },
  { id: 's-rag', label: 'RAG', topics: { retrieval: 1, agents: 0.3 }, related: ['eurocode-rag', 'clinical-trial-matcher', 'exp-esprit-2025'], core: true },
  { id: 's-langchain', label: 'LangChain', topics: { retrieval: 0.7, agents: 0.3 }, related: ['eurocode-rag', 'exp-esprit-2025'], core: true },
  { id: 's-faiss', label: 'FAISS', topics: { retrieval: 1 }, related: ['eurocode-rag'] },
  { id: 's-pgvector', label: 'pgvector', topics: { retrieval: 1 }, related: ['clinical-trial-matcher'], core: true },
  { id: 's-bm25', label: { en: 'BM25 / hybrid search', fr: 'BM25 / recherche hybride' }, topics: { retrieval: 1 }, related: ['clinical-trial-matcher'] },
  { id: 's-tf', label: 'TensorFlow / Keras', topics: { vision: 1 }, related: ['xai-defects', 'exp-esprit-2025'], core: true },
  { id: 's-cnn', label: 'CNN', topics: { vision: 1 }, related: ['xai-defects'] },
  { id: 's-gradcam', label: 'Grad-CAM', topics: { vision: 1 }, related: ['xai-defects'], core: true },
  { id: 's-shap', label: 'SHAP', topics: { vision: 0.8, core: 0.2 }, related: ['xai-defects'] },
  { id: 's-cv', label: { en: 'Computer vision', fr: 'Vision par ordinateur' }, topics: { vision: 1 }, related: ['xai-defects', 'edu-esprit'] },
  { id: 's-sklearn', label: 'Scikit-learn', topics: { core: 0.6, vision: 0.4 }, related: ['edu-esprit'] },
  { id: 's-docker', label: 'Docker', topics: { mlops: 1 }, related: ['clinical-trial-matcher'], core: true },
  { id: 's-mlflow', label: 'MLflow', topics: { mlops: 1 }, related: ['edu-esprit'] },
  { id: 's-airflow', label: 'Airflow', topics: { mlops: 1 }, related: ['edu-esprit'] },
  { id: 's-k8s', label: 'Kubernetes', topics: { mlops: 1 }, related: ['edu-esprit'] },
  { id: 's-cicd', label: 'CI/CD · GitHub Actions', topics: { mlops: 1 }, related: ['clinical-trial-matcher'], core: true },
  { id: 's-fastapi', label: 'FastAPI', topics: { software: 0.7, mlops: 0.3 }, related: ['clinical-trial-matcher', 'footage-finder'], core: true },
  { id: 's-streamlit', label: 'Streamlit', topics: { software: 0.6, retrieval: 0.4 }, related: ['eurocode-rag', 'clinical-trial-matcher'] },
  { id: 's-nextjs', label: 'Next.js · React', topics: { software: 1 }, related: ['episodle'], core: true },
  { id: 's-ts', label: 'TypeScript', topics: { software: 1 }, related: ['episodle'] },
  { id: 's-symfony', label: 'Symfony', topics: { software: 1 }, related: ['medis-portal', 'exp-medis'] },
  { id: 's-odoo', label: 'Odoo ERP', topics: { software: 1 }, related: ['odoo-maintenance', 'exp-wedo'] },
  { id: 's-spring', label: 'Spring Boot · Angular', topics: { software: 1 }, related: [] },
  { id: 's-ffmpeg', label: 'FFmpeg', topics: { software: 0.6, vision: 0.3 }, related: ['footage-finder'] },
  { id: 's-reportlab', label: 'ReportLab', topics: { software: 0.5, vision: 0.5 }, related: ['report-automation', 'xai-defects'] },
  { id: 's-python', label: 'Python', topics: { core: 1 }, related: ['triage-agents', 'xai-defects', 'eurocode-rag', 'clinical-trial-matcher', 'footage-finder', 'odoo-maintenance'], core: true },
  { id: 's-sql', label: 'SQL · PostgreSQL', topics: { core: 0.8, software: 0.2 }, related: ['odoo-maintenance', 'clinical-trial-matcher', 'medis-portal'], core: true },
  { id: 's-mongo', label: 'MongoDB', topics: { core: 0.7, software: 0.3 }, related: [] },
  { id: 's-git', label: 'Git & GitHub', topics: { core: 0.7, mlops: 0.3 }, related: [] },
];

/** Topic weights and search keywords for items that come from the CV content. */
const ITEM_META: Record<string, { topics: Weights; keywords?: string[] }> = {
  'triage-agents': { topics: { agents: 1 }, keywords: ['hospital', 'health', 'healthcare', 'medical', 'emergency', 'triage', 'routing', 'sante', 'urgence', 'urgences', 'hopital', 'patient'] },
  'xai-defects': { topics: { vision: 1 }, keywords: ['defect', 'defects', 'crack', 'corrosion', 'inspection', 'civil', 'construction', 'heatmap', 'explainability', 'defaut', 'defauts'] },
  'eurocode-rag': { topics: { retrieval: 1, agents: 0.25 }, keywords: ['chatbot', 'assistant', 'chat', 'eurocode', 'standards', 'normes', 'qa'] },
  'report-automation': { topics: { vision: 0.5, software: 0.5 }, keywords: ['pdf', 'report', 'reports', 'rapport', 'rapports', 'automation', 'automatisation'] },
  'odoo-maintenance': { topics: { software: 1 }, keywords: ['erp', 'maintenance', 'odoo', 'business'] },
  'medis-portal': { topics: { software: 1 }, keywords: ['symfony', 'hr', 'employees', 'employes', 'tasks', 'taches', 'pharma'] },
  'clinical-trial-matcher': { topics: { retrieval: 0.6, agents: 0.6, mlops: 0.2 }, keywords: ['clinical', 'trial', 'trials', 'health', 'healthcare', 'medical', 'patient', 'sante', 'essai', 'essais', 'clinique', 'eligibility', 'evaluation', 'trec'] },
  'footage-finder': { topics: { software: 0.6, agents: 0.4, vision: 0.2 }, keywords: ['video', 'ffmpeg', 'stock', 'media', 'script', 'youtube', 'captions', 'montage'] },
  episodle: { topics: { software: 1 }, keywords: ['game', 'jeu', 'fun', 'tv', 'series', 'wordle', 'nextjs', 'cloudflare'] },
  'exp-esprit-2026': { topics: { agents: 1, core: 0.2 }, keywords: ['internship', 'stage', 'esprit', 'health', 'sante'] },
  'exp-esprit-2025': { topics: { vision: 0.6, retrieval: 0.5 }, keywords: ['internship', 'stage', 'esprit'] },
  'exp-wedo': { topics: { software: 1 }, keywords: ['internship', 'stage', 'wedo', 'odoo', 'erp'] },
  'exp-medis': { topics: { software: 1 }, keywords: ['internship', 'stage', 'medis', 'symfony'] },
  'edu-esprit': { topics: { core: 0.6, vision: 0.3, agents: 0.3, mlops: 0.3 }, keywords: ['education', 'formation', 'school', 'ecole', 'engineering', 'ingenieur', 'esprit', 'degree', 'diplome'] },
  'edu-iset': { topics: { software: 0.7, core: 0.3 }, keywords: ['education', 'formation', 'school', 'ecole', 'iset', 'degree', 'licence'] },
};

export interface LatentNode {
  id: string;
  kind: NodeKind;
  label: string;
  topic: Topic;
  pos: Vec3;
  /** Ids this node is linked to (projects ↔ skills ↔ internships). */
  related: string[];
  /** Skill shown on phones too. */
  essential: boolean;
  search: { label: string; keywords: string[]; text: string };
  topics: Weights;
  data?: Project | ExperienceItem | EducationItem;
}

export function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Small deterministic hash → three numbers in [-1, 1]. */
function jitter(id: string): Vec3 {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (((h ^= h >>> 16) >>> 0) / 4294967295) * 2 - 1;
  };
  return [next(), next(), next()];
}

function place(id: string, topics: Weights, spread: number): Vec3 {
  let x = 0, y = 0, z = 0, total = 0;
  for (const [t, w] of Object.entries(topics) as [Topic, number][]) {
    const c = TOPICS[t].center;
    x += c[0] * w; y += c[1] * w; z += c[2] * w; total += w;
  }
  const j = jitter(id);
  const S = WORLD_SCALE;
  return [(x / total + j[0] * spread) * S, (y / total + j[1] * spread) * S, (z / total + j[2] * spread) * S];
}

function primaryTopic(topics: Weights): Topic {
  return (Object.entries(topics) as [Topic, number][]).sort((a, b) => b[1] - a[1])[0][0];
}

export function buildGraph(c: Content, lang: Lang): LatentNode[] {
  const nodes: LatentNode[] = [];
  const projectText = (p: Project) => [p.title, p.context, p.summary, ...p.highlights, ...p.stack].join(' ');

  for (const p of [...c.projects, ...c.personalProjects]) {
    const meta = ITEM_META[p.id];
    nodes.push({
      id: p.id,
      kind: 'project',
      label: p.title,
      topic: primaryTopic(meta.topics),
      topics: meta.topics,
      pos: place(p.id, meta.topics, 0.14),
      related: [],
      essential: true,
      search: { label: normalize(p.title), keywords: meta.keywords ?? [], text: normalize(projectText(p)) },
      data: p,
    });
  }

  for (const e of c.experiences) {
    const meta = ITEM_META[e.id];
    nodes.push({
      id: e.id,
      kind: 'experience',
      label: `${e.role} · ${e.company}`,
      topic: primaryTopic(meta.topics),
      topics: meta.topics,
      pos: place(e.id, meta.topics, 0.16),
      related: [...e.projectIds],
      essential: true,
      search: {
        label: normalize(`${e.role} ${e.company}`),
        keywords: meta.keywords ?? [],
        text: normalize([e.role, e.company, e.summary, e.type, ...e.technologies].join(' ')),
      },
      data: e,
    });
  }

  const eduIds = ['edu-esprit', 'edu-iset'];
  c.education.forEach((ed, i) => {
    const id = eduIds[i];
    const meta = ITEM_META[id];
    nodes.push({
      id,
      kind: 'education',
      label: ed.institution,
      topic: primaryTopic(meta.topics),
      topics: meta.topics,
      pos: place(id, meta.topics, 0.12),
      related: [],
      essential: true,
      search: {
        label: normalize(ed.institution),
        keywords: meta.keywords ?? [],
        text: normalize([ed.degree, ed.institution, ...(ed.coursework ?? [])].join(' ')),
      },
      data: ed,
    });
  });

  for (const s of SKILLS) {
    const label = typeof s.label === 'string' ? s.label : s.label[lang];
    const allLabels = typeof s.label === 'string' ? s.label : `${s.label.en} ${s.label.fr}`;
    nodes.push({
      id: s.id,
      kind: 'skill',
      label,
      topic: primaryTopic(s.topics),
      topics: s.topics,
      pos: place(s.id, s.topics, 0.3),
      related: [...s.related],
      essential: !!s.core,
      search: { label: normalize(label), keywords: [...(s.keywords ?? []), ...normalize(allLabels).split(' ')], text: '' },
    });
  }

  // Make links symmetric so a project also knows its skills.
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const n of nodes) {
    for (const r of n.related) {
      const other = byId.get(r);
      if (other && !other.related.includes(n.id)) other.related.push(n.id);
    }
  }
  return nodes;
}

/** Topic → synonyms, used to let a query like "vision" pull in a whole cluster. */
export function searchGraph(nodes: LatentNode[], query: string, limit = 6): { node: LatentNode; score: number }[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const tokens = q.split(' ').filter((t) => t.length >= 2);
  const scored = nodes.map((node) => {
    let score = 0;
    if (node.search.label === q) score += 8;
    if (q.length >= 3 && node.search.label.includes(q)) score += 5;
    for (const t of tokens) {
      if (node.search.label.split(' ').includes(t)) score += 4;
      else if (t.length >= 3 && node.search.label.includes(t)) score += 2;
      if (node.search.keywords.includes(t)) score += 3;
      if (t.length >= 3 && node.search.text.includes(t)) score += 1;
      for (const [topic, def] of Object.entries(TOPICS) as [Topic, (typeof TOPICS)[Topic]][]) {
        if (def.synonyms.includes(t)) score += 2.5 * (node.topics[topic] ?? 0);
      }
    }
    // Projects and internships are the most useful answers; nudge them up on ties.
    if (score > 0 && node.kind !== 'skill') score += 0.5;
    return { node, score };
  });
  return scored
    .filter((s) => s.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
