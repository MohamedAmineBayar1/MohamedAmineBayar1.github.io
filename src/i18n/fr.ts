import { PERSONAL_INFO } from '../data/portfolioData';
import type { Content } from '../types/portfolio';

const GH = PERSONAL_INFO.githubUrl;
const START = 'février 2027'; // ← confirmez votre vraie date de début (aussi dans en.ts)
const NB = ' '; // espace insécable avant % ? : (typographie française)

const fr: Content = {
  meta: { title: 'Mohamed Amine Bayar · Ingénieur IA' },
  location: 'Nabeul, Tunisie',

  availability: {
    headline: 'Ouvert à un stage de fin d’études de 6 mois',
    start: START,
    duration: '6 mois (PFE)',
    roles: 'Ingénierie IA / ML · Systèmes LLM et agents · Vision par ordinateur appliquée',
    workMode: 'Sur site en Tunisie, à distance ou avec relocalisation',
  },

  heroStats: [
    { value: `−16${NB}%`, label: 'd’attente patient grâce aux agents de triage LangGraph (simulé)' },
    { value: `−49${NB}%`, label: 'de temps jusqu’au triage (simulé)' },
    { value: `92${NB}%`, label: 'de précision sur un classifieur de défauts à 4 classes' },
    { value: '45→5', label: 'minutes par rapport d’inspection' },
  ],

  about: [
    'Je suis en dernière année du cycle ingénieur en IA à ESPRIT. Quatre ans de développement des systèmes d’information à l’ISET Nabeul m’ont appris à livrer du logiciel à de vrais utilisateurs : je m’intéresse à la place d’un modèle dans un système qui fonctionne, pas seulement à son score.',
    'Aujourd’hui, je travaille là où les LLM rencontrent des contraintes réelles : des agents qui réorganisent les parcours patients quand les lits manquent, des modèles qui doivent justifier leurs prédictions. Pour mon stage de fin d’études, je veux amener une fonctionnalité d’IA du prototype à la production.',
  ],

  projects: [
    {
      id: 'triage-agents',
      title: 'ED Flow : agents de triage aux urgences',
      context: 'Stage ingénierie IA · ESPRIT',
      year: '2026',
      featured: true,
      summary:
        'Des agents LangGraph qui réorientent les patients des urgences en temps réel selon le niveau de tri et la disponibilité des lits et du personnel, sans personnel supplémentaire.',
      highlights: [
        'Un graphe par patient évalue et oriente chaque arrivée sur les 6 niveaux de la grille FRENCH ; un agent superviseur ouvre des postes de tri, lance le tri en équipe et déplace les patients en attente de lit.',
        'Des garde-fous vérifient chaque décision : capacité, niveau 1 uniquement en SAUV, circuit court réservé aux cas simples.',
        `Comparé à des règles fixes sur 15 scénarios × 30 graines appariées avec intervalles de confiance à 95${NB}% : l’attente baisse de 16${NB}% un jour normal et de 32 à 86${NB}% en surcharge.`,
        'Une salle de contrôle React affiche les urgences en direct ; l’équipe accepte ou refuse chaque suggestion des agents.',
      ],
      metrics: [
        { value: `−16${NB}%`, label: 'd’attente moyenne, jour normal (simulé)' },
        { value: `−49${NB}%`, label: 'de temps jusqu’au triage (simulé)' },
        { value: `70→86${NB}%`, label: 'de patients critiques vus à temps' },
      ],
      flow: ['Arrivée du patient', 'Tri FRENCH + score', 'Orientation + garde-fous', 'Agent superviseur'],
      stack: ['Python', 'LangGraph', 'SimPy', 'FastAPI', 'React'],
      links: [{ label: 'Voir sur GitHub', href: `${GH}/ed-flow`, icon: 'github' }],
    },
    {
      id: 'xai-defects',
      title: 'Détection explicable de défauts structurels',
      context: 'Stage d’immersion IA · ESPRIT',
      year: '2025',
      featured: true,
      summary:
        'Un CNN affiné qui détecte fissures, corrosion et épaufrures, avec des cartes de chaleur qui montrent aux relecteurs pourquoi il a tranché.',
      highlights: [
        'CNN pré-entraîné affiné (TensorFlow/Keras) sur 4 classes.',
        'Explications SHAP et Grad-CAM utilisées par 5 relecteurs non techniques.',
        'Rapports PDF avec score de confiance générés automatiquement.',
      ],
      metrics: [
        { value: `92${NB}%`, label: 'de précision en validation' },
        { value: '4', label: 'classes de défauts' },
        { value: `<5${NB}min`, label: 'par rapport, contre ~45' },
      ],
      flow: ['Photo d’inspection', 'Classifieur CNN', 'Grad-CAM + SHAP', 'Rapport PDF'],
      stack: ['TensorFlow / Keras', 'SHAP', 'Grad-CAM', 'ReportLab', 'Python'],
    },
    {
      id: 'eurocode-rag',
      title: 'Assistant RAG Eurocode',
      context: 'Stage d’immersion IA · ESPRIT',
      year: '2025',
      summary: 'Un assistant conversationnel pour ingénieurs structure qui fonde ses réponses sur les normes Eurocode.',
      highlights: ['200 extraits d’Eurocode indexés dans FAISS, servis par une chaîne LangChain dans Streamlit.'],
      metrics: [{ value: '200', label: 'extraits de normes indexés' }],
      stack: ['LangChain', 'FAISS', 'RAG', 'Streamlit'],
    },
    {
      id: 'report-automation',
      title: 'Rapports d’inspection automatisés',
      context: 'Stage d’immersion IA · ESPRIT',
      year: '2025',
      summary: 'Un pipeline ReportLab qui transforme prédictions et explications en rapports PDF avec score de confiance.',
      highlights: ['Délai de production réduit d’environ 45 minutes à moins de 5.'],
      metrics: [{ value: '50+', label: 'rapports générés' }],
      stack: ['Python', 'ReportLab'],
    },
    {
      id: 'odoo-maintenance',
      title: 'Gestion de la maintenance sous Odoo',
      context: 'Stage de fin d’études · WeDo Consult',
      year: '2023',
      summary: 'Un module Odoo ERP qui automatise la maintenance corrective et préventive, avec des droits d’accès par rôle.',
      highlights: ['8 interfaces conçues dans Odoo Studio à partir des besoins métier.'],
      metrics: [{ value: '30', label: 'utilisateurs en production' }],
      stack: ['Odoo (Python, XML)', 'PostgreSQL', 'Odoo ORM'],
    },
    {
      id: 'medis-portal',
      title: 'Application de suivi des employés et des tâches',
      context: 'Stage full-stack · Laboratoires Medis',
      year: '2022',
      summary: 'Une application Symfony pour une équipe de 40 personnes, avec connexion par rôle et suivi des tâches en temps réel.',
      highlights: [`25${NB}% de temps en moins sur les mises à jour manuelles de statut.`],
      metrics: [{ value: `−25${NB}%`, label: 'de mises à jour manuelles' }],
      stack: ['Symfony', 'PHP', 'MySQL', 'Twig'],
    },
  ],

  personalProjects: [
    {
      id: 'clinical-trial-matcher',
      title: 'Clinical Trial Matcher',
      context: 'Projet personnel',
      year: '2026',
      featured: true,
      summary:
        'Associe la description d’un patient aux essais de ClinicalTrials.gov et juge chaque critère d’éligibilité (rempli, non rempli ou inconnu), avec une citation vérifiée mot pour mot dans le texte du patient.',
      highlights: [
        'Recherche : BM25 avec filtres stricts (âge, sexe, statut) ; recherche dense pgvector et fusion de classements également implémentées.',
        `Un agent LangGraph vérifie chaque citation et relance les échecs, ce qui élimine toute preuve inventée (2,7${NB}% des verdicts en un seul passage).`,
        'Évalué sur TREC 2021 Clinical Trials, avec prompts versionnés, cache et budgets de coût. Données synthétiques uniquement.',
      ],
      metrics: [
        { value: `100${NB}%`, label: 'des citations vérifiées mot pour mot' },
        { value: '0,553', label: 'nDCG@10 après reclassement' },
        { value: `8${NB}930`, label: 'essais dans le corpus d’évaluation' },
      ],
      flow: ['Description du patient', 'Filtre PHI + normalisation', 'BM25 + filtres stricts', 'Agent LangGraph par critère', 'Essais vérifiés et classés'],
      stack: ['Python', 'LangGraph', 'FastAPI', 'Streamlit', 'Postgres + pgvector', 'BM25', 'Gemini', 'Docker', 'GitHub Actions'],
      links: [{ label: 'Voir sur GitHub', href: `${GH}/clinical-trial-matcher`, icon: 'github' }],
    },
    {
      id: 'footage-finder',
      title: 'Footage Finder',
      context: 'Projet personnel',
      year: '2026',
      summary:
        'Transforme un script en vidéo finie à partir d’images d’archives : un LLM découpe le script en scènes, l’application trouve des clips sous licence et FFmpeg génère le MP4.',
      highlights: [
        'Clips issus de Pixabay, Wikimedia Commons et Internet Archive, avec licence et crédits suivis pour chaque clip.',
        'Éditeur de timeline dans le navigateur (découpe, sous-titres, voix off) ; rendus conformes aux recommandations de YouTube.',
      ],
      metrics: [{ value: 'Script → MP4', label: 'de bout en bout, en local' }],
      stack: ['Python', 'FastAPI', 'LLM', 'FFmpeg', 'JavaScript'],
      links: [{ label: 'Voir sur GitHub', href: `${GH}/footage-finder`, icon: 'github' }],
    },
    {
      id: 'episodle',
      title: 'Episodle',
      context: 'Projet perso',
      year: '2026',
      badge: 'Pour le plaisir',
      summary:
        'Un jeu quotidien autour des séries : chaque jour, le même épisode mystère pour tous et 6 essais pour trouver la série à partir de ses captures d’écran.',
      highlights: [
        'Puzzle du jour généré à partir de la date, sans base de données ; environ 250 séries via l’API TMDb.',
        'Séries de victoires, archives et grille de partage. En ligne sur Cloudflare Pages.',
      ],
      metrics: [{ value: '~250', label: 'séries sélectionnées' }],
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Cloudflare'],
      links: [
        { label: 'Jouer', href: 'https://episodle.me', icon: 'play' },
        { label: 'GitHub', href: `${GH}/episodle`, icon: 'github' },
      ],
    },
  ],

  experiences: [
    {
      id: 'exp-esprit-2026',
      role: 'Stagiaire en ingénierie IA',
      company: 'ESPRIT',
      location: 'Ariana, Tunisie',
      period: 'juin – août 2026',
      type: 'Stage d’été',
      summary: 'Conception d’un système multi-agents LangGraph pour orienter les patients des urgences en temps réel, évalué sur 15 scénarios simulés.',
      technologies: ['Python', 'LangGraph', 'SimPy', 'FastAPI', 'React'],
      projectIds: ['triage-agents'],
    },
    {
      id: 'exp-esprit-2025',
      role: 'Stagiaire en immersion IA',
      company: 'ESPRIT',
      location: 'Ariana, Tunisie',
      period: 'juil. – août 2025',
      type: 'Stage d’immersion',
      summary: 'Classifieur CNN explicable de défauts, assistant RAG sur l’Eurocode et génération automatique de rapports PDF.',
      technologies: ['TensorFlow/Keras', 'SHAP', 'Grad-CAM', 'LangChain', 'FAISS', 'Streamlit', 'ReportLab'],
      projectIds: ['xai-defects', 'eurocode-rag', 'report-automation'],
    },
    {
      id: 'exp-wedo',
      role: 'Stagiaire développeur Odoo',
      company: 'WeDo Consult',
      location: 'Grombalia, Tunisie',
      period: 'févr. – juil. 2023',
      type: 'Stage de fin d’études (ISET)',
      summary: 'Livraison d’un module de gestion de la maintenance sous Odoo ERP, des besoins métier à 8 interfaces en production.',
      technologies: ['Odoo', 'Python', 'XML', 'PostgreSQL', 'Odoo Studio'],
      projectIds: ['odoo-maintenance'],
    },
    {
      id: 'exp-medis',
      role: 'Stagiaire développeur full-stack',
      company: 'Laboratoires Medis',
      location: 'Nabeul, Tunisie',
      period: 'janv. – févr. 2022',
      type: 'Stage',
      summary: 'Développement d’une application Symfony de gestion des employés (connexion par rôle, suivi des tâches) pour 40 personnes.',
      technologies: ['Symfony', 'PHP', 'MySQL', 'Bootstrap', 'Twig'],
      projectIds: ['medis-portal'],
    },
  ],

  skillCategories: [
    {
      title: 'IA et systèmes LLM',
      skills: ['LangGraph', 'LangChain', 'LLM multi-agents', 'RAG', 'FAISS', 'pgvector', 'Recherche hybride (BM25)', 'Évaluation de LLM', 'TensorFlow / Keras', 'Vision par ordinateur', 'SHAP', 'Grad-CAM', 'Scikit-learn'],
    },
    { title: 'MLOps et déploiement', skills: ['Docker', 'MLflow', 'Airflow', 'Kubernetes', 'CI/CD', 'Monitoring de modèles'] },
    { title: 'Langages', skills: ['Python', 'SQL', 'Java', 'JavaScript', 'PHP'] },
    { title: 'Données et applications', skills: ['FastAPI', 'Streamlit', 'Pandas', 'Next.js', 'TypeScript', 'FFmpeg', 'Spring Boot', 'Angular', 'Symfony', 'API REST'] },
    { title: 'Bases de données', skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQLite'] },
    { title: 'Méthodes et outils', skills: ['Git et GitHub', 'Agile / Scrum', 'POO', 'MVC', 'Odoo ERP', 'Postman'] },
  ],

  education: [
    {
      degree: 'Diplôme d’ingénieur en intelligence artificielle',
      institution: 'ESPRIT',
      location: 'Ariana, Tunisie',
      period: '2024 – 2027',
      status: 'Dernière année',
      coursework: ['Apprentissage automatique', 'Apprentissage profond', 'TALN', 'Vision par ordinateur', 'MLOps et déploiement de modèles'],
    },
    {
      degree: 'Licence en développement des systèmes d’information',
      institution: 'ISET Nabeul',
      location: 'Nabeul, Tunisie',
      period: '2020 – 2024',
      status: 'Obtenue',
    },
  ],

  languages: [
    { name: 'Arabe', level: 'langue maternelle' },
    { name: 'Anglais', level: 'bilingue' },
    { name: 'Français', level: 'compétence professionnelle' },
  ],

  ui: {
    nav: { about: 'À propos', projects: 'Projets', personal: 'Perso', experience: 'Expérience', skills: 'Compétences', contact: 'Contact' },
    resume: 'CV',
    viewResume: 'Voir le CV',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    toLight: 'Passer en mode clair',
    toDark: 'Passer en mode sombre',
    language: 'Langue',
    hero: {
      from: 'dès',
      tagline: 'Élève ingénieur en IA @ ESPRIT',
      headline: 'Je conçois des systèmes d’IA qui *raisonnent*, *s’expliquent* et tiennent la route en conditions réelles.',
      sub: 'Pipelines LLM multi-agents, assistants RAG et vision par ordinateur explicable, évalués sur des résultats concrets.',
      ctaProjects: 'Voir mes projets',
      email: 'E-mail',
      portraitAlt: 'Portrait illustré de Mohamed Amine Bayar',
    },
    about: {
      eyebrow: 'À propos',
      title: 'Un développeur passé à l’IA, sans quitter le logiciel.',
      lookingFor: 'Ce que je recherche',
      rows: { role: 'Poste', duration: 'Durée', start: 'Début', where: 'Lieu', languages: 'Langues' },
      getInTouch: 'Me contacter',
    },
    projects: {
      eyebrow: 'Stages',
      title: 'Projets',
      intro: 'Les systèmes d’IA réalisés pendant mes stages, avec les résultats sur lesquels ils ont été évalués.',
      featuredLabel: 'Cas',
    },
    personal: {
      eyebrow: 'Sur mon temps libre',
      title: 'Projets personnels',
      intro: 'Un système d’IA clinique piloté par l’évaluation, un outil qui transforme un script en vidéo et un jeu quotidien en ligne.',
      featuredLabel: 'À la une',
    },
    howItWorks: 'Fonctionnement',
    experience: {
      eyebrow: 'Expérience',
      title: 'Mes expériences',
      intro: 'Quatre stages : deux en ingénierie IA, deux en développement de logiciels métier.',
    },
    skills: {
      eyebrow: 'Boîte à outils',
      title: 'Compétences et formation',
      highlighted: 'En bleu',
      introRest: `${NB}: les outils que j’ai le plus utilisés en projet.`,
      coursework: `Cours${NB}: `,
    },
    contact: {
      eyebrow: 'Contact',
      title: `Besoin d’un stagiaire en ingénierie IA dès ${START}${NB}?`,
      body: 'Je suis disponible pour un stage de fin d’études (PFE) de 6 mois. Envoyez-moi l’offre et quelques mots sur votre équipe.',
      email: 'E-mail',
      mailSubject: 'Stage de fin d’études',
      write: 'M’écrire',
      copy: 'Copier l’adresse',
      copied: 'Copiée',
      openInMailApp: 'Ouvrir dans l’application mail',
      closeModal: 'Fermer',
      phone: 'Téléphone',
      basedIn: 'Basé à',
    },
    footer: { credit: 'Conçu et développé par moi.', backToTop: 'Retour en haut' },
    resumeModal: { subtitle: 'CV · PDF (en anglais)', download: 'Télécharger', open: 'Ouvrir', close: 'Fermer le CV' },
  },

  manga: {
    vol: 'Tome 01',
    role: 'Ingénieur IA',
    bubble: 'Je cherche un stage PFE de 6 mois\u00a0!',
    cta: 'Lire les chapitres',
    chapter: 'Chapitre',
    chapters: { projects: 'Missions', personal: 'Quêtes annexes', journey: 'Parcours', skills: 'Pouvoirs', contact: 'Dernier chapitre' },
    taglines: {
      'triage-agents': 'Des agents IA qui orientent les patients des urgences.',
      'xai-defects': 'Repère les fissures du béton et explique pourquoi.',
      'eurocode-rag': 'Interrogez les Eurocodes, obtenez des réponses sourcées.',
      'report-automation': 'Des rapports d’inspection qui s’écrivent seuls.',
      'odoo-maintenance': 'La planification de maintenance dans Odoo.',
      'medis-portal': 'Suivi du personnel et des tâches pour 40 personnes.',
      'clinical-trial-matcher': 'Trouve les essais cliniques d’un patient, preuves à l’appui.',
      'footage-finder': 'Du script à la vidéo d’images d’archives.',
      episodle: 'Devinez la série en 6 captures d’écran.',
    },
    training: 'Arc d’entraînement',
    contactTitle: 'Construisons quelque chose ensemble\u00a0!',
    end: 'À suivre…',
  },
};

export default fr;
