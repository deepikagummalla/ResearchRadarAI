import {
  Atom,
  Bookmark,
  Brain,
  Compass,
  Cpu,
  HeartPulse,
  Info,
  ShieldCheck,
  Bot,
} from 'lucide-react';

export const SIDEBAR_NAV = [
  { id: 'discover', label: 'Discover Research', icon: Compass, kind: 'page' },
  { id: 'ai', label: 'Artificial Intelligence', icon: Brain, kind: 'category', code: 'cs.AI' },
  { id: 'cs', label: 'Computer Science', icon: Cpu, kind: 'category', code: 'cs.CV' },
  { id: 'cybersecurity', label: 'Cybersecurity', icon: ShieldCheck, kind: 'category', code: 'cs.CR' },
  { id: 'robotics', label: 'Robotics', icon: Bot, kind: 'category', code: 'cs.RO' },
  { id: 'science', label: 'Science', icon: Atom, kind: 'category', code: 'physics' },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse, kind: 'category', code: 'q-bio' },
  { id: 'saved', label: 'Saved Research', icon: Bookmark, kind: 'page' },
  { id: 'about', label: 'About', icon: Info, kind: 'page' },
];

export const CATEGORY_CARDS = [
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    code: 'cs.AI · cs.LG · cs.CL',
    description: 'Reasoning models, agents, deep learning, and language systems.',
    icon: Brain,
    accent: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    badge: 'bg-indigo-50 text-indigo-700',
  },
  {
    id: 'cs',
    title: 'Computer Science',
    code: 'cs.CV · cs.SE · cs.DC',
    description: 'Computer vision, distributed systems, algorithms, and software.',
    icon: Cpu,
    accent: 'text-blue-700 bg-blue-50 border-blue-100',
    badge: 'bg-blue-50 text-blue-700',
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    code: 'cs.CR',
    description: 'Cryptography, privacy engineering, and adversarial defense.',
    icon: ShieldCheck,
    accent: 'text-violet-700 bg-violet-50 border-violet-100',
    badge: 'bg-violet-50 text-violet-700',
  },
  {
    id: 'robotics',
    title: 'Robotics',
    code: 'cs.RO',
    description: 'Autonomous navigation, manipulation, and embodied AI.',
    icon: Bot,
    accent: 'text-sky-700 bg-sky-50 border-sky-100',
    badge: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'science',
    title: 'Science & Physics',
    code: 'physics · quant-ph',
    description: 'Quantum computing, condensed matter, and computational physics.',
    icon: Atom,
    accent: 'text-purple-700 bg-purple-50 border-purple-100',
    badge: 'bg-purple-50 text-purple-700',
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Bio',
    code: 'q-bio',
    description: 'Bioinformatics, medical imaging, genomics, and neuroscience.',
    icon: HeartPulse,
    accent: 'text-teal-700 bg-teal-50 border-teal-100',
    badge: 'bg-teal-50 text-teal-700',
  },
];

export const ARXIV_CODE_CHIPS = [
  { id: 'cs.AI', label: 'cs.AI', name: 'Artificial Intelligence' },
  { id: 'cs.LG', label: 'cs.LG', name: 'Machine Learning' },
  { id: 'cs.CV', label: 'cs.CV', name: 'Computer Vision' },
  { id: 'cs.CR', label: 'cs.CR', name: 'Cybersecurity' },
  { id: 'cs.RO', label: 'cs.RO', name: 'Robotics' },
  { id: 'cs.CL', label: 'cs.CL', name: 'Language & NLP' },
  { id: 'physics', label: 'physics', name: 'Physics' },
  { id: 'q-bio', label: 'q-bio', name: 'Quantitative Biology' },
];

export const TRENDING_TOPICS = [
  { label: 'Large Language Models', query: 'large language models' },
  { label: 'AI Agents', query: 'autonomous AI agents' },
  { label: 'Quantum Computing', query: 'quantum computing' },
  { label: 'Diffusion Models', query: 'diffusion models' },
  { label: 'Reinforcement Learning', query: 'reinforcement learning robotics' },
  { label: 'Zero-Knowledge Proofs', query: 'zero knowledge proof cryptography' },
  { label: 'Protein Folding', query: 'protein structure prediction' },
  { label: 'Multimodal Vision', query: 'vision language model' },
];

export const SUGGESTED_CHAT_QUESTIONS = [
  'Explain this research in simpler language.',
  'What is the main innovation?',
  'How is this different from traditional approaches?',
  'What are the practical applications?',
  'Explain the methodology with an example.',
  'What should I learn before understanding this paper?',
];

export const CATEGORY_META_BY_ID = Object.fromEntries(
  CATEGORY_CARDS.map((c) => [c.id, c])
);
