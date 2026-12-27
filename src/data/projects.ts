export type ProjectType = 'product' | 'ai' | 'web';

export type ProjectVisualMotif =
  | 'prism'
  | 'lattice'
  | 'stack'
  | 'matrix'
  | 'orbit'
  | 'vector';

export type ProjectVisualTone = 'obsidian' | 'silver' | 'frosted' | 'graphite';

export interface ProjectVisualConfig {
  motif: ProjectVisualMotif;
  subElements: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  tone: ProjectVisualTone;
}

export interface Project {
  id: string;
  name: string;
  artLabel: string;
  type: ProjectType;
  category: string;
  desc: string;
  stack: string[];
  status: string;
  year: string;
  url?: string;
  problem: string;
  solution: string;
  features: string[];
  learning: string;
  visual?: Partial<ProjectVisualConfig>;
}

const DEFAULT_MOTIF_BY_TYPE: Record<ProjectType, ProjectVisualMotif> = {
  product: 'prism',
  web: 'stack',
  ai: 'orbit',
};

const DEFAULT_TONE_BY_TYPE: Record<ProjectType, ProjectVisualTone> = {
  product: 'silver',
  web: 'frosted',
  ai: 'obsidian',
};

/**
 * Resolves a complete, deterministic visual configuration for any project,
 * providing safe defaults when optional fields are omitted.
 */
export function resolveProjectVisual(project: Project): ProjectVisualConfig {
  const hash = Array.from(project.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const motifs: ProjectVisualMotif[] = ['prism', 'lattice', 'stack', 'matrix', 'orbit', 'vector'];
  const fallbackMotif = DEFAULT_MOTIF_BY_TYPE[project.type] ?? motifs[hash % motifs.length];

  const subElements = Math.max(
    1,
    Math.min(8, Math.round(project.visual?.subElements ?? (3 + (hash % 4))))
  );

  const dims = project.visual?.dimensions;
  return {
    motif: project.visual?.motif ?? fallbackMotif,
    subElements,
    dimensions: {
      width: Math.max(0.4, dims?.width ?? 0.9),
      height: Math.max(0.4, dims?.height ?? 0.9),
      depth: Math.max(0.4, dims?.depth ?? 0.8),
    },
    tone: project.visual?.tone ?? DEFAULT_TONE_BY_TYPE[project.type] ?? 'silver',
  };
}

export const PROJECTS: Project[] = [
  {
    id: 'cricker',
    name: 'Cricker Auction',
    artLabel: 'LIVE AUCTION',
    type: 'product',
    category: 'Product · Real-time web app',
    desc: 'An IPL-style auction room where friends can create teams, join a room, and bid for players in a live auction experience.',
    stack: ['React', 'Node.js', 'Realtime', 'Vercel'],
    status: 'Live prototype',
    year: '2026',
    url: 'https://cricker-auction.vercel.app/',
    problem:
      'Recreating the energy of an IPL player auction with friends is difficult when everyone is using spreadsheets or messaging apps.',
    solution:
      'Cricker Auction turns that experience into a shared room. Users create or join rooms, configure up to ten teams, and run mini, mega, or sprint auctions. It is designed to support online play as well as local-network play.',
    features: [
      'Create and join auction rooms',
      'Support for up to 10 teams',
      'Mini, mega, and sprint auction formats',
      'Online and local Wi-Fi play modes',
      'Live auction state and broadcast updates',
    ],
    learning:
      'This project pushed me to think about real-time state, room coordination, and how to keep multiple participants in sync.',
    visual: {
      motif: 'prism',
      subElements: 5,
      dimensions: { width: 0.96, height: 0.92, depth: 0.72 },
      tone: 'silver',
    },
  },
  {
    id: 'campus',
    name: 'Campus Toolkit KARE',
    artLabel: 'CAMPUS / TOOLS',
    type: 'product',
    category: 'Product · Campus utility',
    desc: 'A student-focused platform that brings useful campus information and everyday academic tools into one place.',
    stack: ['React', 'FastAPI', 'MongoDB'],
    status: 'Built / evolving',
    year: '2025',
    problem:
      'Students often need to search across different sources for academic resources and campus information.',
    solution:
      'Campus Toolkit brings together study materials, question papers, faculty cabin information, and an attendance calculator in one student-oriented interface.',
    features: [
      'Study materials and question papers',
      'Faculty cabin information',
      'Attendance calculator',
      'REST API-backed data operations',
    ],
    learning:
      'Building this taught me how to structure a full-stack application around real student workflows and how to connect a frontend to backend CRUD APIs.',
    visual: {
      motif: 'lattice',
      subElements: 4,
      dimensions: { width: 0.94, height: 0.86, depth: 0.86 },
      tone: 'graphite',
    },
  },
  {
    id: 'wishcraft',
    name: 'WishCraft',
    artLabel: 'RESUME / STUDIO',
    type: 'web',
    category: 'Web · Resume workflow',
    desc: 'A resume-building workflow with templates, review steps, and an admin-controlled publishing pipeline.',
    stack: ['Next.js', 'Supabase', 'Edge Functions'],
    status: 'Built',
    year: '2026',
    problem:
      'Creating and managing consistent resume templates can become repetitive when content, preview, and review steps are disconnected.',
    solution:
      'WishCraft explores a structured template pipeline with a CLI, Supabase Edge Functions, admin review, and sandbox previews.',
    features: [
      'Template-driven resume workflow',
      'Admin review process',
      'Five Supabase Edge Functions',
      'Sandbox preview experience',
    ],
    learning:
      'I explored how to connect frontend flows with serverless functions and organize a multi-step content pipeline.',
    visual: {
      motif: 'stack',
      subElements: 3,
      dimensions: { width: 0.9, height: 0.84, depth: 0.78 },
      tone: 'frosted',
    },
  },
  {
    id: 'menu',
    name: 'QR Digital Menu',
    artLabel: 'SCAN / EXPLORE',
    type: 'product',
    category: 'Product · Small business',
    desc: 'A QR-based digital menu experience designed for small food businesses, including a juice bar client.',
    stack: ['Node.js', 'Express', 'Supabase', 'React'],
    status: 'Used by clients',
    year: '2025',
    problem:
      'Small food businesses need a simple way to show menus and update items without repeatedly printing physical menus.',
    solution:
      'A QR menu lets customers scan and view a digital menu. The project evolved toward a multi-tenant setup so different businesses can manage their own menu data.',
    features: [
      'QR-based menu access',
      'Digital menu management',
      'Multi-tenant architecture exploration',
      'Backend powered by Supabase',
    ],
    learning:
      'Working with a real small-business use case helped me think beyond code and consider onboarding, updates, and what a paying client actually needs.',
    visual: {
      motif: 'matrix',
      subElements: 6,
      dimensions: { width: 0.86, height: 0.86, depth: 0.86 },
      tone: 'obsidian',
    },
  },
  {
    id: 'learnify',
    name: 'Learnify',
    artLabel: 'LEARN / CONNECT',
    type: 'ai',
    category: 'AI · Learning product',
    desc: 'A learning-focused resource hub exploring how generative AI and knowledge structures can support discovery.',
    stack: ['Next.js', 'React', 'Gemini', 'Knowledge graphs'],
    status: 'Prototype',
    year: '2025',
    problem:
      'Learning resources can be scattered, making it harder for students to discover connected concepts and useful material.',
    solution:
      'Learnify explored a resource hub with Gemini-powered assistance and knowledge-graph ideas to connect learning topics.',
    features: ['Resource hub', 'Gemini integration', 'Knowledge graph exploration'],
    learning:
      'This project introduced me to product thinking around AI-assisted learning and connecting information through structured relationships.',
    visual: {
      motif: 'orbit',
      subElements: 4,
      dimensions: { width: 0.98, height: 0.94, depth: 0.92 },
      tone: 'silver',
    },
  },
  {
    id: 'word2vec',
    name: 'Word2Vec from scratch',
    artLabel: 'WORD / VECTOR',
    type: 'ai',
    category: 'AI / ML · Learning experiment',
    desc: 'A hands-on implementation exploring vocabulary construction, skip-gram pairs, and the intuition behind word embeddings.',
    stack: ['Python', 'NumPy', 'NLP'],
    status: 'Learning experiment',
    year: '2026',
    problem:
      'Word embeddings are easier to use than to understand. I wanted to see how context becomes a numerical representation.',
    solution:
      'I worked through the skip-gram approach, vocabulary construction, context windows, training pairs, and negative-sampling concepts while implementing the foundations in Python.',
    features: [
      'Vocabulary construction',
      'Skip-gram training pairs',
      'Context-window experiments',
      'Embedding intuition',
    ],
    learning:
      'The biggest takeaway was understanding how a model learns relationships from context rather than treating words as isolated labels.',
    visual: {
      motif: 'vector',
      subElements: 5,
      dimensions: { width: 0.92, height: 0.92, depth: 0.92 },
      tone: 'frosted',
    },
  },
];

export const PROJECT_FILTERS: { id: 'all' | ProjectType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'product', label: 'Products' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'web', label: 'Web' },
];
