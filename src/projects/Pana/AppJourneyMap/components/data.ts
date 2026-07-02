// State model: default = shipped (no special callout). Only flag the non-shipped.
//   in-progress  → actively being built
//   concept      → exploration / "want to see" (Company Research is the focus of the map)
export type ProductState = 'shipped' | 'in-progress' | 'concept';

// Where each thing belongs in the broader Datasite portfolio.
//   core         → flagship platform products (Diligence, Acquire, Pipeline, Prepare, Outreach, Archive)
//   ai           → AI/data layer (Grata, Blueflame AI)
//   app          → Marketplace apps (Convert to Excel, Translate, Company Research, etc.)
export type ProductCategory = 'core' | 'ai' | 'app';

// Inline access indicators — these are the things designers actually need to know.
//   no-login           → can be used without authentication (only Prepare today)
//   invited-reviewer   → buy-side advisors enter via invitation rather than a separate license (Diligence)
//   standalone         → works outside an active deal room
//   requires-vdr       → only works inside an active VDR (Project Dashboard)
export type AccessFlag = 'no-login' | 'invited-reviewer' | 'standalone' | 'requires-vdr';

export type Product = {
  id: string;
  name: string;
  state: ProductState;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  iconUrl?: string;
  letterMark?: string;
  access: AccessFlag[];
};

export type StageId =
  | 'sourcing'
  | 'research'
  | 'pitch'
  | 'preparation'
  | 'marketing'
  | 'diligence'
  | 'close'
  | 'postclose';

export type Stage = {
  id: StageId;
  number: number;
  shortName: string;
  name: string;
  blurb: string;
};

export type ProductTouchpoint = {
  productId: string;
  usage: string;
  emphasis: 'primary' | 'secondary' | 'tertiary';
};

export type PersonaStageDetail = {
  goal: string;
  jobs: string[];
  pains: string[];
  products: ProductTouchpoint[];
  emphasis: 'high' | 'medium' | 'light';
};

export type PersonaId = 'daniel' | 'desmond' | 'deborah';

export type StandaloneAppUse = {
  productId: string;
  context: string;
};

export type Persona = {
  id: PersonaId;
  name: string;
  fullName: string;
  role: string;
  side: 'Sell-side' | 'Buy-side';
  age: number;
  location: string;
  tagline: string;
  primaryGoal: string;
  topPains: string[];
  initials: string;
  photo: string;
  accent: {
    main: string;
    bg: string;
    text: string;
    border: string;
  };
  stages: Record<StageId, PersonaStageDetail>;
  // Apps this persona reaches for outside an active deal — usable independent of any one VDR.
  standaloneToolkit: StandaloneAppUse[];
};

// ─── Stages ────────────────────────────────────────────────────────────────────
export const STAGES: Stage[] = [
  {
    id: 'sourcing',
    number: 1,
    shortName: 'Sourcing',
    name: 'Sourcing & pipeline',
    blurb: 'Surface and qualify new opportunities.',
  },
  {
    id: 'research',
    number: 2,
    shortName: 'Research',
    name: 'Company research',
    blurb: 'Understand any company in under 60 seconds.',
  },
  {
    id: 'pitch',
    number: 3,
    shortName: 'Pitch',
    name: 'Pitch & engagement',
    blurb: 'Win the mandate or engage the target.',
  },
  {
    id: 'preparation',
    number: 4,
    shortName: 'Prep',
    name: 'Pre-launch & VDR setup',
    blurb: 'Stand up the room — folders, permissions, materials.',
  },
  {
    id: 'marketing',
    number: 5,
    shortName: 'Marketing',
    name: 'Marketing & outreach',
    blurb: 'Distribute teasers, manage NDAs, run process.',
  },
  {
    id: 'diligence',
    number: 6,
    shortName: 'Diligence',
    name: 'Diligence & Q&A',
    blurb: 'Review documents, run Q&A, surface risks.',
  },
  {
    id: 'close',
    number: 7,
    shortName: 'Close',
    name: 'Negotiation & close',
    blurb: 'Final terms, SPA mark-ups, signing logistics.',
  },
  {
    id: 'postclose',
    number: 8,
    shortName: 'Post-close',
    name: 'Post-close & archive',
    blurb: 'Closing bible, archive, follow-on opportunities.',
  },
];

// ─── Products ──────────────────────────────────────────────────────────────────
// Core platform products use letter-marks (no public logo URLs available).
// Marketplace apps use the official Datasite icon SVGs from media.datasite.com.
export const PRODUCTS: Record<string, Product> = {
  // ── Core platform ──
  pipeline: {
    id: 'pipeline',
    name: 'Pipeline',
    state: 'shipped',
    category: 'core',
    letterMark: 'PI',
    iconUrl:
      'https://media.datasite.com/540b0026-ed65-49d6-9a58-b27d01091335/datasite-app-tile_pipeline-random-pi-only-original-file.png',
    shortDescription: 'Sell-side opportunity & relationship pipeline.',
    description:
      'Centralizes deal sourcing, target tracking, and relationship history in one collaborative workspace. Sell-side advisors and corp dev teams use it to manage hundreds of opportunities at various stages.',
    access: ['standalone'],
  },
  prepare: {
    id: 'prepare',
    name: 'Prepare',
    state: 'shipped',
    category: 'core',
    letterMark: 'PR',
    iconUrl:
      'https://media.datasite.com/c4f67230-bd32-4f58-a197-b27d0109156e/datasite-app-tile_prepare-random-p-only-original-file.png',
    shortDescription: 'Pre-VDR document organization and pitch prep.',
    description:
      'A pre-VDR workspace for organizing transaction documents and assembling pitch materials before a deal goes to market. The only Datasite product that does not require login or sales contact.',
    access: ['no-login', 'standalone'],
  },
  outreach: {
    id: 'outreach',
    name: 'Outreach',
    state: 'shipped',
    category: 'core',
    letterMark: 'OU',
    iconUrl:
      'https://media.datasite.com/d3911c60-b573-4428-b9e4-b27d01091333/datasite-app-tile_outreach-random-o-only-original-file.png',
    shortDescription: 'Buyer outreach, NDA execution, CIM distribution.',
    description:
      'Optimizes deal marketing — running buyer outreach, tracking NDA execution, and distributing CIMs across the buyer universe. Pairs with Diligence for the full sell-side process.',
    access: [],
  },
  diligence: {
    id: 'diligence',
    name: 'Diligence',
    state: 'shipped',
    category: 'core',
    letterMark: 'DI',
    iconUrl:
      'https://media.datasite.com/089f9696-a2bc-46e7-aecb-b27d01090c37/datasite-app-tile_diligence-random-d-only-original-file.png',
    shortDescription: 'The world\'s most trusted data room.',
    description:
      'The flagship VDR — built for M&A due diligence with AI search, Q&A workflow, redaction, bookmarks, and granular permissioning. Buy-side advisors join existing rooms via invitation rather than standing up their own.',
    access: ['invited-reviewer'],
  },
  acquire: {
    id: 'acquire',
    name: 'Acquire',
    state: 'shipped',
    category: 'core',
    letterMark: 'AC',
    iconUrl:
      'https://media.datasite.com/71d57037-54ec-4f16-8437-b27d01090889/datasite-app-tile_acquire-random-a-only-original-file.png',
    shortDescription: 'Buy-side data room platform.',
    description:
      'Buy-side data room platform — where buy-side teams (legal, financial, commercial advisors) live during diligence: document review, Q&A, bookmarks, internal stakeholder collaboration, and target tracking. The buy-side counterpart to Diligence on the sell-side.',
    access: [],
  },
  archive: {
    id: 'archive',
    name: 'Archive',
    state: 'shipped',
    category: 'core',
    letterMark: 'AR',
    iconUrl:
      'https://media.datasite.com/15dfd685-607f-4abb-90bc-b27d01090a3b/datasite-app-tile_archive-random-ar-only-original-file.png',
    shortDescription: 'Post-close deal archive and closing bible.',
    description:
      'Preserves and secures project data after close. Used to produce closing bibles, deliver final document packages to clients, and meet retention obligations.',
    access: [],
  },
  grata: {
    id: 'grata',
    name: 'Grata',
    state: 'shipped',
    category: 'core',
    letterMark: 'GR',
    iconUrl:
      'https://media.datasite.com/4b8a7cd3-b19e-4c79-b4e2-b41100fc6459/app-tile-web-grata-original-file.svg',
    shortDescription: 'Private market data and intelligence.',
    description:
      'Datasite\'s private-market data layer — firmographics, ownership, financials, and company intelligence on millions of private companies. Powers Pipeline, Company Research, Similar Companies, and Market Mapper, and can be queried directly for sourcing and target screening.',
    access: ['standalone'],
  },
  blueflameAi: {
    id: 'blueflameAi',
    name: 'Blueflame AI',
    state: 'shipped',
    category: 'core',
    letterMark: 'BF',
    iconUrl:
      'https://media.datasite.com/493c1669-7f12-44ed-98ef-b41100fac911/app-tile-web-bf-original-file.svg',
    shortDescription: 'Agentic AI for transaction insights.',
    description:
      'Datasite\'s AI platform — agentic semantic search across data rooms, document synthesis, and transaction insights. Powers Blueflame Research and Company Research, and is embedded in Diligence search and Q&A workflows.',
    access: ['standalone'],
  },
  sherpany: {
    id: 'sherpany',
    name: 'Sherpany',
    state: 'shipped',
    category: 'core',
    letterMark: 'SH',
    iconUrl:
      'https://media.datasite.com/6b0e227f-0f21-4a38-b351-b41100fac895/app-tile-web-sherpany-01-original-file.svg',
    shortDescription: 'Board and executive meeting management.',
    description:
      'Secure board and executive meeting platform — agenda management, materials distribution, decision tracking. Used at the board moments in a deal: engagement approval, IC sign-off, signing approval, and post-close updates.',
    access: [],
  },

  // ── Productivity Apps (shipped) ──
  watermarking: {
    id: 'watermarking',
    name: 'Watermarking',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/c3650702-8389-48b3-9d7f-b1f70135b534/icon-tools-watermarking-original-file.svg',
    shortDescription: 'Apply watermarks to documents for multiple recipients.',
    description:
      'Stamps documents with custom watermarks for distribution control. Designed for processes where the same document is sent to many parties under different access levels.',
    access: ['standalone'],
  },
  convertToExcel: {
    id: 'convertToExcel',
    name: 'Convert to Excel',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/8afd276e-473f-419a-961e-b2dd01572c1b/toolicons-hybrid_converttoexcel-noname-original-file.svg',
    shortDescription: 'Transform PDFs, Word docs, PowerPoint into Excel.',
    description:
      'Pulls structured data out of unstructured documents. Aimed at the analyst-level pain of retyping numbers from PDFs into models.',
    access: ['standalone'],
  },
  documentComparison: {
    id: 'documentComparison',
    name: 'Document Comparison',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/2b2552b4-f953-43d1-966f-b212014e4041/icon-tools-doc-compare-original-file.svg',
    shortDescription: 'Identify differences between documents instantly.',
    description:
      'Side-by-side document diff for contracts, marked-up drafts, and disclosure schedules. Useful any time two versions of the same document need to be reconciled.',
    access: ['standalone'],
  },
  eSignature: {
    id: 'eSignature',
    name: 'E-Signature',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/8d48ee74-b087-46c8-b3a1-b2dc017211a9/toolicons-hybrid_esign-noname-original-file.svg',
    shortDescription: 'Secure document signing.',
    description:
      'Embedded electronic signing for engagement letters, NDAs, and closing documents — without leaving the Datasite platform.',
    access: ['standalone'],
  },
  projectDashboard: {
    id: 'projectDashboard',
    name: 'Project Dashboard',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/c499c61b-0013-44b5-bd68-b2800110086b/toolicons-hybrid_diligenceoverview-noname-original-file.svg',
    shortDescription: 'Real-time project visibility and metrics.',
    description:
      'Roll-up of activity across a deal — document completion, Q&A volume, buyer engagement signals — surfaced as dashboards and exports for client briefings and internal reviews.',
    access: ['requires-vdr'],
  },
  rapidRedact: {
    id: 'rapidRedact',
    name: 'Rapid Redact',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/eb04b9a7-5e0c-42a6-93c6-b1f70135b8c5/icon-tools-rapid-redact-original-file.svg',
    shortDescription: 'Redact single documents securely.',
    description:
      'Single-document redaction for sensitive content — names, financial figures, contract terms — when a full deal-level redaction workflow is overkill.',
    access: ['standalone'],
  },
  translate: {
    id: 'translate',
    name: 'Translate',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/4ecf34da-5fd0-49b3-b378-b3c90128ef50/toolicons-hybrid_translate-full-noname-original-file.svg',
    shortDescription: 'Securely convert deal documents into other languages.',
    description:
      'In-platform document translation. Critical for cross-border deals where contracts, regulatory filings, and disclosure schedules arrive in multiple languages.',
    access: ['standalone'],
  },

  // ── Data & Analysis Apps (shipped) ──
  similarCompanies: {
    id: 'similarCompanies',
    name: 'Similar Companies',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/df71e89e-4bee-470b-9f4b-b3aa01189797/similarcompanies-grata-original-file.svg',
    shortDescription: 'Find prospective targets via Grata AI.',
    description:
      'Grata-powered preview app — surfaces companies similar to a seed company. The downstream destination of Company Research\'s daisy chain.',
    access: ['standalone'],
  },
  blueflameResearch: {
    id: 'blueflameResearch',
    name: 'Blueflame Research',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/c3f5e0ed-5037-4bed-8fe2-b3da016c56a0/blueflame-research-original-file.svg',
    shortDescription: 'AI-driven transaction insights.',
    description:
      'Agentic AI for deeper research questions — extends a Company Research brief with follow-up analysis, market context, and synthesis across documents.',
    access: ['standalone'],
  },
  mergerLinks: {
    id: 'mergerLinks',
    name: 'MergerLinks',
    state: 'shipped',
    category: 'app',
    iconUrl:
      'https://media.datasite.com/3b9560f0-c7d9-44fa-83c4-b1f000ed2adb/toolicons-hybrid_mergerlinks-noname-original-file.svg',
    shortDescription: 'Discover expert dealmakers.',
    description:
      'Database of M&A practitioners — used by sell-side advisors to identify the right counterparty bankers and by buy-side teams to vet advisor experience.',
    access: ['standalone'],
  },

  // ── In progress ──
  cimSummary: {
    id: 'cimSummary',
    name: 'CIM Summary',
    state: 'in-progress',
    category: 'app',
    letterMark: 'CS',
    shortDescription: 'AI-generated summaries of CIMs for fast triage.',
    description:
      'In-progress app. Ingests a CIM and returns the 5–10 data points an analyst needs for a screening decision — financials, business model, customer mix, risks. Aimed at compressing the hours analysts spend on PDF triage every week.',
    access: ['standalone'],
  },

  // ── Concept ──
  marketMapper: {
    id: 'marketMapper',
    name: 'Market Mapper',
    state: 'concept',
    category: 'app',
    letterMark: 'MM',
    shortDescription: 'Map the competitive landscape around a sector.',
    description:
      'Concept. Generates peer landscapes and market maps from a target company or sector — speeds thematic screening and competitive context for both sell-side advisors and buy-side teams.',
    access: ['standalone'],
  },
  companyResearch: {
    id: 'companyResearch',
    name: 'Company Research',
    state: 'concept',
    category: 'app',
    letterMark: 'CR',
    shortDescription: '60-second structured research briefs from a URL.',
    description:
      'Concept. Enter a URL or domain → receive a structured brief in under 60 seconds: business overview, key financials, leadership, funding history, competitive landscape, recent news, locations, conferences. Powered by Grata data and Blueflame AI. Designed to be the highest-frequency app in the Marketplace and the entry point to a daisy chain (Similar Companies → Market Mapper → Pipeline).',
    access: ['standalone'],
  },
};

// ─── Personas ──────────────────────────────────────────────────────────────────
export const PERSONAS: Record<PersonaId, Persona> = {
  daniel: {
    id: 'daniel',
    name: 'Daniel',
    fullName: 'Daniel Samuels',
    role: 'Deal Coordinator / Sr Associate',
    side: 'Sell-side',
    age: 28,
    location: 'New York, NY',
    tagline:
      'I run the deal — end to end. The more clarity and control I have, the faster we all move.',
    primaryGoal:
      'Run flawless deal execution — keep every detail tight, every stakeholder aligned, and every workstream moving on time.',
    topPains: [
      'Fragmented deal status across email, trackers, and the VDR',
      'Context switching across multiple deals erodes focus',
      'Late discovery of risks compresses timelines and forces last-minute scrambles',
    ],
    initials: 'DA',
    photo:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
    accent: { main: '#534AB7', bg: '#EEEDFE', text: '#3C3489', border: '#AFA9EC' },
    standaloneToolkit: [
      { productId: 'companyResearch', context: 'Daily reflex — runs every new opportunity through it before further work.' },
      { productId: 'cimSummary', context: 'Triages CIMs from competing processes that hit the inbox before any deal is live.' },
      { productId: 'convertToExcel', context: 'Pulling structured data out of inbound CIM PDFs into the deal model.' },
      { productId: 'similarCompanies', context: 'Proactive sourcing — surfaces look-alikes against any seed company.' },
      { productId: 'eSignature', context: 'Engagement letter and NDA execution outside the VDR.' },
      { productId: 'translate', context: 'Cross-border deals — regulatory filings and contracts in multiple languages.' },
    ],
    stages: {
      sourcing: {
        emphasis: 'medium',
        goal: 'Log new mandates and qualify inbound opportunities so the team has a clear pipeline view.',
        jobs: [
          'Capture new opportunities the moment they come in',
          'Coordinate qualification calls with the deal team',
          'Brief leadership on mandate fit and pipeline health',
        ],
        pains: [
          'Pipeline data lives in email, spreadsheets, and the MD\'s head',
          'Rebuilding pipeline updates from scratch every week',
        ],
        products: [
          { productId: 'companyResearch', emphasis: 'primary', usage: 'Pulls a fast brief on every new inbound opportunity to support a quick go/no-go conversation.' },
          { productId: 'grata', emphasis: 'secondary', usage: 'Direct queries against the data layer for firmographics, ownership, and financial signals on potential mandates.' },
          { productId: 'mergerLinks', emphasis: 'tertiary', usage: 'Identifies the right counterparty bankers when sourcing through relationships.' },
        ],
      },
      research: {
        emphasis: 'high',
        goal: 'Build a research brief on any company in under 60 seconds — for triage, pitch prep, and stakeholder briefings.',
        jobs: [
          'Triage inbound teasers and CIMs at speed',
          'Prep talking points for management calls',
          'Populate the deal tracker and competitive landscape exhibits',
        ],
        pains: [
          '15–30 minutes per company across 5–6 browser tabs',
          'Re-typing data from PDFs into models and decks',
          'Same comp table built from scratch, deal after deal',
        ],
        products: [
          { productId: 'companyResearch', emphasis: 'primary', usage: 'Daily reflex — runs every new company through Company Research before any further work.' },
          { productId: 'similarCompanies', emphasis: 'secondary', usage: 'Expands the brief into a wider universe of comparable targets.' },
          { productId: 'marketMapper', emphasis: 'secondary', usage: 'Builds peer landscapes for thematic screens and pitch exhibits.' },
          { productId: 'grata', emphasis: 'secondary', usage: 'Direct queries against the Grata data layer for firmographics, ownership, and financial signals beyond what a brief surfaces.' },
          { productId: 'blueflameAi', emphasis: 'tertiary', usage: 'Foundation underneath Company Research and Blueflame Research — synthesizes across documents and surfaces investment insights.' },
          { productId: 'convertToExcel', emphasis: 'tertiary', usage: 'Extracts financials from inbound CIMs and teasers straight into Excel.' },
          { productId: 'blueflameResearch', emphasis: 'tertiary', usage: 'Goes deeper on questions Company Research surfaces — market context, risks, follow-up analysis.' },
        ],
      },
      pitch: {
        emphasis: 'high',
        goal: 'Deliver a polished pitch and win the mandate without burning the team in revision cycles.',
        jobs: [
          'Draft the pitch book and supporting valuation exhibits',
          'Pull comparable transactions and trading multiples',
          'Coordinate with the MD on positioning and fee structure',
        ],
        pains: [
          'Multiple revision rounds compress the timeline',
          'Coordinating senior reviewers across time zones',
        ],
        products: [
          { productId: 'prepare', emphasis: 'primary', usage: 'Organizes pitch materials and precedent decks ahead of submission.' },
          { productId: 'sherpany', emphasis: 'secondary', usage: 'Prepares board materials when the client board needs to formally approve the engagement.' },
          { productId: 'eSignature', emphasis: 'tertiary', usage: 'Engagement letter execution once the mandate is won.' },
        ],
      },
      preparation: {
        emphasis: 'high',
        goal: 'Stand up the VDR — folder structure, permissions, and key transaction documents — so the deal launches cleanly.',
        jobs: [
          'Define scope and approve the folder structure',
          'Upload LOI, NDA, and process letter; permission the room',
          'Cleanse documents (remove macros, passwords, redact early)',
        ],
        pains: [
          'Document prep is manual, time-consuming, and error-prone',
          'Inconsistent file quality and naming from the company',
          'Hunting down document owners across departments',
        ],
        products: [
          { productId: 'prepare', emphasis: 'primary', usage: 'Pre-VDR staging — collects materials and previews structure before the room opens.' },
          { productId: 'diligence', emphasis: 'primary', usage: 'Sets up the VDR itself — folders, permissions, Q&A configuration.' },
          { productId: 'rapidRedact', emphasis: 'secondary', usage: 'Redacts sensitive items before phase 1 access opens.' },
          { productId: 'translate', emphasis: 'tertiary', usage: 'Translates company-language source documents for the buyer-facing room.' },
          { productId: 'watermarking', emphasis: 'tertiary', usage: 'Watermarks sensitive documents per recipient before distribution.' },
        ],
      },
      marketing: {
        emphasis: 'high',
        goal: 'Distribute teasers and CIMs, manage NDAs, and run a clean buyer process with no surprises.',
        jobs: [
          'Distribute teasers and track buyer responses',
          'Manage NDA negotiation and CIM distribution',
          'Maintain the buyer list tracker with status and engagement signals',
        ],
        pains: [
          'NDA mark-ups from buyers cause unexpected delays',
          'Tracking NDA status across a large buyer field is operationally heavy',
        ],
        products: [
          { productId: 'outreach', emphasis: 'primary', usage: 'Runs buyer outreach, NDA execution, and CIM distribution end to end.' },
          { productId: 'cimSummary', emphasis: 'secondary', usage: 'Speeds up review of incoming CIMs from competing processes.' },
          { productId: 'eSignature', emphasis: 'secondary', usage: 'NDA execution against buyer-side counterparties.' },
          { productId: 'watermarking', emphasis: 'tertiary', usage: 'Per-recipient watermarking on outbound CIMs.' },
        ],
      },
      diligence: {
        emphasis: 'high',
        goal: 'Keep the deal moving — Q&A flowing, documents updated, risks visible — without anything slipping through.',
        jobs: [
          'Monitor Q&A volume, themes, and aging questions',
          'Coordinate responses with company SMEs and reviewers',
          'Track issues, red flags, and outstanding follow-ups',
        ],
        pains: [
          'High Q&A volume creates coordination bottlenecks',
          'Inconsistent answer quality from different SMEs',
          'Issues resurfacing late disrupts deal momentum',
        ],
        products: [
          { productId: 'diligence', emphasis: 'primary', usage: 'Primary working environment — Q&A management, document monitoring, permissions.' },
          { productId: 'projectDashboard', emphasis: 'primary', usage: 'Activity rollups for executive briefings and weekly project review.' },
          { productId: 'blueflameAi', emphasis: 'secondary', usage: 'Semantic search and synthesis across the room — accelerates Q&A response prep and surfaces unanswered themes.' },
          { productId: 'translate', emphasis: 'secondary', usage: 'Cross-border diligence — translates buyer-requested documents on demand.' },
          { productId: 'rapidRedact', emphasis: 'tertiary', usage: 'Late-cycle redaction when new sensitive items surface.' },
        ],
      },
      close: {
        emphasis: 'medium',
        goal: 'Manage versioning, signing logistics, and final coordination across counsel and counterparties.',
        jobs: [
          'Coordinate SPA mark-ups across legal teams',
          'Manage signing logistics and conditions to close',
          'Drive the deal to a clean execution',
        ],
        pains: [
          'Last-minute conditions to close delay signing',
          'Coordinating simultaneous execution across jurisdictions',
        ],
        products: [
          { productId: 'diligence', emphasis: 'primary', usage: 'Final document versioning and signing coordination in the VDR.' },
          { productId: 'documentComparison', emphasis: 'primary', usage: 'Compares SPA versions across negotiation rounds.' },
          { productId: 'eSignature', emphasis: 'primary', usage: 'Coordinates signing logistics across multiple parties and jurisdictions.' },
          { productId: 'sherpany', emphasis: 'secondary', usage: 'Stages board materials for the client board\'s signing approval.' },
          { productId: 'projectDashboard', emphasis: 'tertiary', usage: 'Closing checklist progress at a glance.' },
        ],
      },
      postclose: {
        emphasis: 'medium',
        goal: 'Archive the deal cleanly and produce a closing bible — and capture process learnings for the next mandate.',
        jobs: [
          'Archive all deal materials and close VDR access',
          'Produce final closing bible and document package',
          'Debrief the deal team on process learnings',
        ],
        pains: [
          'Archiving gets deprioritized under post-close pressure',
          'Process learnings rarely carry forward to the next deal',
        ],
        products: [
          { productId: 'archive', emphasis: 'primary', usage: 'Owns the closing archive and produces final deliverables.' },
        ],
      },
    },
  },

  desmond: {
    id: 'desmond',
    name: 'Desmond',
    fullName: 'Desmond Harrington',
    role: 'Managing Director, Sell-Side M&A',
    side: 'Sell-side',
    age: 42,
    location: 'London, UK',
    tagline:
      'I\'m the relationship anchor who keeps clients calm, informed, and coming back.',
    primaryGoal:
      'Be the client\'s most trusted advisor — translate complexity into clarity, surface risks before the client does, and grow long-term relationships.',
    topPains: [
      'Limited real-time visibility across workstreams',
      'Information overload — technical detail hard to translate',
      'Risk of surprises eroding client trust at the worst moments',
    ],
    initials: 'DE',
    photo:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=faces',
    accent: { main: '#0F6E56', bg: '#E1F5EE', text: '#085041', border: '#5DCAA5' },
    standaloneToolkit: [
      { productId: 'companyResearch', context: 'Pre-meeting briefs — runs the company through it before every client call or board appearance.' },
      { productId: 'blueflameResearch', context: 'Deeper analysis questions ahead of strategic conversations.' },
      { productId: 'similarCompanies', context: 'Frames "who else looks like this client" for follow-on opportunities.' },
      { productId: 'marketMapper', context: 'Frames the competitive landscape ahead of board conversations and conference outreach.' },
      { productId: 'cimSummary', context: 'Reviews buyer-facing CIMs at a glance to ensure they\'re client-ready and to monitor competing processes.' },
    ],
    stages: {
      sourcing: {
        emphasis: 'high',
        goal: 'Surface opportunities through the relationship — and keep follow-on mandates from slipping.',
        jobs: [
          'Maintain the relationship-led opportunity pipeline',
          'Identify follow-on mandates from existing clients',
          'Brief partners on relationship status across the book',
        ],
        pains: [
          'Hard to keep continuity across deals and mandates',
          'Follow-on opportunities slip when client attention shifts post-close',
        ],
        products: [
          { productId: 'companyResearch', emphasis: 'primary', usage: 'Quick brief before any client outreach or warm introduction.' },
          { productId: 'grata', emphasis: 'secondary', usage: 'Looks up firmographics, ownership, and management on companies in the relationship book.' },
          { productId: 'mergerLinks', emphasis: 'secondary', usage: 'Identifies the right people to introduce on the buyer side and vets advisor counterparties.' },
        ],
      },
      research: {
        emphasis: 'high',
        goal: 'Have client-ready context before any meeting, board conversation, or warm introduction.',
        jobs: [
          'Prep for client calls and board discussions',
          'Understand new buyers and their portfolio fit',
          'Curate context for conferences and external networking',
        ],
        pains: [
          'Need context fast — typically <5 minutes between meetings',
          'Generic web summaries don\'t cut it for senior client conversations',
        ],
        products: [
          { productId: 'companyResearch', emphasis: 'primary', usage: 'Pre-meeting brief — runs the target or buyer through Company Research immediately before every client interaction.' },
          { productId: 'grata', emphasis: 'secondary', usage: 'Pulls firmographics, ownership, and management background straight from the data layer when the brief leaves a question open.' },
          { productId: 'blueflameAi', emphasis: 'secondary', usage: 'Synthesizes across sources when a board conversation needs a tighter narrative than a brief alone.' },
          { productId: 'blueflameResearch', emphasis: 'tertiary', usage: 'Goes deeper when a brief surfaces a question worth pulling on.' },
          { productId: 'similarCompanies', emphasis: 'tertiary', usage: 'Frames "who else looks like this" when prepping for board conversations.' },
        ],
      },
      pitch: {
        emphasis: 'high',
        goal: 'Anchor the relationship in the pitch and set the tone for a controlled, confidence-building process.',
        jobs: [
          'Lead pitch narrative and address board-level concerns',
          'Align the company on expectations and process',
          'Navigate fee discussions without damaging goodwill',
        ],
        pains: [
          'Board dynamics can be unpredictable',
          'Risk of losing to incumbent advisors with longer relationships',
        ],
        products: [
          { productId: 'sherpany', emphasis: 'primary', usage: 'Leads board-level conversations to win formal engagement approval — Desmond is the face in the room.' },
          { productId: 'prepare', emphasis: 'primary', usage: 'Reviews and approves pitch decks; sets positioning before submission.' },
          { productId: 'eSignature', emphasis: 'tertiary', usage: 'Closes engagement letters once mandates are won.' },
        ],
      },
      preparation: {
        emphasis: 'medium',
        goal: 'Onboard the client confidently and set expectations for a well-run, predictable process.',
        jobs: [
          'Educate the company on how the data room works',
          'Align internal upload owners and document priorities',
          'Set communication cadence with company stakeholders',
        ],
        pains: [
          'Limited real-time visibility on setup progress',
          'Calming nervous executives during early ambiguity',
        ],
        products: [
          { productId: 'prepare', emphasis: 'primary', usage: 'Sets the early tone for organized prep — visible, controlled, client-facing.' },
          { productId: 'projectDashboard', emphasis: 'secondary', usage: 'Watches setup progress without micromanaging.' },
        ],
      },
      marketing: {
        emphasis: 'high',
        goal: 'Translate buyer signals into clear, confidence-building updates the client can act on.',
        jobs: [
          'Update the client on response rates and engagement',
          'Manage expectations around bid range and timing',
          'Communicate buyer composition with appropriate framing',
        ],
        pains: [
          'Anchoring on early valuations circulating informally',
          'Confidentiality vs. client visibility — careful messaging required',
        ],
        products: [
          { productId: 'outreach', emphasis: 'primary', usage: 'Watches buyer engagement signals to prep client updates.' },
          { productId: 'projectDashboard', emphasis: 'primary', usage: 'Curates client-ready dashboards and status exports.' },
          { productId: 'cimSummary', emphasis: 'tertiary', usage: 'Reviews buyer-facing materials at a glance to ensure client-ready quality.' },
        ],
      },
      diligence: {
        emphasis: 'high',
        goal: 'Stay ahead of the client — informed before they ask, with a coherent narrative ready before every call.',
        jobs: [
          'Review high-level status before every client call',
          'Flag and escalate client-sensitive issues early',
          'Curate exportable client-view dashboards and reports',
        ],
        pains: [
          'No real-time roll-up across workstreams',
          'Raw technical detail is hard to translate for client conversations',
          'Hates being the last to know — caught off-guard on a client call',
        ],
        products: [
          { productId: 'projectDashboard', emphasis: 'primary', usage: 'Status overviews — document completion, Q&A backlog, milestones — for every client briefing.' },
          { productId: 'blueflameAi', emphasis: 'secondary', usage: 'Synthesizes across reviewer findings into a coherent narrative when prepping the next client update.' },
          { productId: 'diligence', emphasis: 'secondary', usage: 'Spot-checks the room when an issue is escalated.' },
        ],
      },
      close: {
        emphasis: 'high',
        goal: 'Steward the relationship through SPA negotiation; protect long-term trust through every twist.',
        jobs: [
          'Translate complexity into client-friendly updates',
          'Hold the room steady through re-trades and last-minute issues',
          'Align board, counsel, and counterparty on key terms',
        ],
        pains: [
          'Client anxiety peaks during SPA — high communication demand',
          'Risk that any process hiccup erodes months of trust-building',
        ],
        products: [
          { productId: 'sherpany', emphasis: 'primary', usage: 'Leads the board conversations that approve the signing — every step framed for the directors.' },
          { productId: 'projectDashboard', emphasis: 'primary', usage: 'Client-ready exports of SPA status and outstanding conditions.' },
          { productId: 'documentComparison', emphasis: 'secondary', usage: 'Frames version-to-version changes for the client without legal-level detail.' },
          { productId: 'archive', emphasis: 'tertiary', usage: 'Previews the closing package the client will receive.' },
        ],
      },
      postclose: {
        emphasis: 'high',
        goal: 'Capture follow-on opportunities before client attention shifts entirely to integration.',
        jobs: [
          'Run the client satisfaction debrief',
          'Document client feedback and identify follow-on mandates',
          'Hand off the closing bible with a clear narrative',
        ],
        pains: [
          'Relationship drifts post-close without active outreach',
          'Capturing follow-on opportunities competes with the next live deal',
        ],
        products: [
          { productId: 'archive', emphasis: 'primary', usage: 'Delivers the closing package — the last impression on this mandate.' },
          { productId: 'sherpany', emphasis: 'primary', usage: 'Frames the post-close board update — the moment to surface follow-on mandates while the relationship is warm.' },
          { productId: 'mergerLinks', emphasis: 'tertiary', usage: 'Tracks relationships and identifies adjacent introductions that emerge from the closed deal.' },
        ],
      },
    },
  },

  deborah: {
    id: 'deborah',
    name: 'Deborah',
    fullName: 'Deborah Carter',
    role: 'Buy-Side M&A Counsel / Diligence Manager',
    side: 'Buy-side',
    age: 44,
    location: 'Chicago, IL',
    tagline:
      'I\'m the legal anchor who turns complexity into contractual certainty — and keeps transactions on the right side of risk.',
    primaryGoal:
      'Make sure every material legal risk is surfaced, assessed, and reflected in the contract — before close, not after.',
    topPains: [
      'Information overload — inconsistent naming and folder structure',
      'Delayed Q&A responses bottleneck drafting and negotiation',
      'Disparate documents — agreements, disclosures, regulatory filings — hard to connect into a coherent narrative',
    ],
    initials: 'DB',
    photo:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=faces',
    accent: { main: '#993C1D', bg: '#FAECE7', text: '#712B13', border: '#F0997B' },
    standaloneToolkit: [
      { productId: 'companyResearch', context: 'Pre-call and pre-diligence research on every new target.' },
      { productId: 'blueflameResearch', context: 'Goes deeper on regulatory, IP, and compliance questions ahead of substantive review.' },
      { productId: 'cimSummary', context: 'Compresses inbound CIMs into legal-relevant signals fast — even before her team formally engages.' },
      { productId: 'rapidRedact', context: 'Single-document redaction for sensitive items outside the active VDR.' },
      { productId: 'translate', context: 'Translates contracts and regulatory filings on cross-border targets.' },
      { productId: 'convertToExcel', context: 'Pulls structured data out of contract schedules and disclosure exhibits.' },
    ],
    stages: {
      sourcing: {
        emphasis: 'light',
        goal: 'Stay aware of the team\'s deal flow — without driving it. Sourcing happens upstream of legal.',
        jobs: [
          'Glance at Pipeline to see what the corp-dev / IB team is screening',
          'Stay loosely informed on strategic priorities so legal can resource ahead',
          'Spot-check entries that might carry regulatory or jurisdictional complexity',
        ],
        pains: [
          'Targets arrive with little context once they\'re ready for legal review',
          'No structured way to flag regulatory or jurisdictional concerns early',
        ],
        products: [
          { productId: 'pipeline', emphasis: 'primary', usage: 'Convergence point — Deborah\'s passive window into the team\'s buy-side deal flow. The downstream destination of the research apps below.' },
          { productId: 'companyResearch', emphasis: 'secondary', usage: 'Feeds Pipeline via "Track in Pipeline." Deborah may run it directly when a target shows legal complexity worth flagging early.' },
          { productId: 'similarCompanies', emphasis: 'secondary', usage: 'Feeds Pipeline by surfacing adjacent targets to add to the team\'s screen.' },
          { productId: 'marketMapper', emphasis: 'tertiary', usage: 'Feeds Pipeline with peer-landscape context for thematic screens.' },
        ],
      },
      research: {
        emphasis: 'light',
        goal: 'Quick context on a target the moment her team escalates it — before substantive review begins.',
        jobs: [
          'Pre-call research when a target is escalated for legal scoping',
          'Flag jurisdictional, IP, or compliance posture early',
          'Validate the target against adjacent companies the team has flagged',
        ],
        pains: [
          'Generic web research doesn\'t surface legal-relevant context',
          'No carry-forward from research into the eventual diligence workstream',
        ],
        products: [
          { productId: 'companyResearch', emphasis: 'primary', usage: 'Pre-call brief whenever a target is escalated for legal review — entity structure, ownership history, regulatory posture.' },
          { productId: 'blueflameResearch', emphasis: 'secondary', usage: 'Goes deeper on regulatory, IP, or compliance questions surfaced in the brief.' },
          { productId: 'similarCompanies', emphasis: 'secondary', usage: 'Surfaces adjacent targets — useful when an escalated target is part of a broader thesis the team is screening.' },
          { productId: 'marketMapper', emphasis: 'tertiary', usage: 'Frames the competitive landscape around an escalated target before substantive review begins.' },
        ],
      },
      pitch: {
        emphasis: 'light',
        goal: 'Not Deborah\'s stage — advisor selection and engagement letter are entirely sell-side.',
        jobs: [
          'Track the deal\'s progression toward LOI in case legal scoping is needed mid-process',
        ],
        pains: [
          'Sell-side delays in opening the room compress legal scoping when she does enter',
        ],
        products: [],
      },
      preparation: {
        emphasis: 'medium',
        goal: 'Get oriented to the data room — folder structure, scope of legal materials, and request list.',
        jobs: [
          'Receive VDR access and orient to folder structure',
          'Identify document gaps and priority Q&A topics',
          'Build her review framework before substantive analysis begins',
        ],
        pains: [
          'Inconsistent naming and folder structure undermines confidence in completeness',
          'Unclear ownership of certain document categories',
        ],
        products: [
          { productId: 'acquire', emphasis: 'primary', usage: 'Her primary VDR — orients to legal categories, request list, and document scope as Phase 1 access opens.' },
        ],
      },
      marketing: {
        emphasis: 'light',
        goal: 'Receive and triage CIMs and disclosure packs — flag legal concerns early.',
        jobs: [
          'Triage initial materials for legal red flags',
          'Note items requiring early Q&A or specialist review',
        ],
        pains: [
          'CIM volume is high; legal-relevant detail is buried',
          'Marketing materials are sell-side framed — not designed for buy-side legal review',
        ],
        products: [
          { productId: 'cimSummary', emphasis: 'primary', usage: 'Compresses 50-page CIMs into legal-relevant signals fast.' },
          { productId: 'acquire', emphasis: 'secondary', usage: 'Initial review of phase 1 materials in her buy-side VDR.' },
        ],
      },
      diligence: {
        emphasis: 'high',
        goal: 'Lead the legal workstream — review every material agreement, run Q&A, and flag risks against contract drafting.',
        jobs: [
          'Systematic review of commercial contracts, corporate governance, IP, regulatory, employment, litigation',
          'Submit and track legal Q&A; iterate on responses',
          'Bookmark critical agreements and disclosures for memos and closing checklists',
          'Synthesize findings with specialist diligence teams',
        ],
        pains: [
          'Delayed Q&A responses bottleneck drafting',
          'Disparate documents hard to connect — contradictory or undefined cross-references',
          'Information overload — needs deep focus, hates context-switching',
        ],
        products: [
          { productId: 'acquire', emphasis: 'primary', usage: 'Primary working environment — Search, Q&A, bookmarks, version history. Lives here for weeks at a time.' },
          { productId: 'blueflameAi', emphasis: 'primary', usage: 'Semantic search across the entire room — finds clauses across hundreds of contracts in seconds. Game-changer for legal review.' },
          { productId: 'translate', emphasis: 'secondary', usage: 'Cross-border targets — contracts and regulatory filings translated on demand.' },
          { productId: 'documentComparison', emphasis: 'secondary', usage: 'Compares contract versions surfaced through Q&A against original disclosures.' },
          { productId: 'projectDashboard', emphasis: 'tertiary', usage: 'Tracks Q&A backlog and open issues at the workstream level.' },
        ],
      },
      close: {
        emphasis: 'high',
        goal: 'Translate diligence findings into contract positions — mark up SPA, schedules, ancillaries, and closing checklist.',
        jobs: [
          'Draft mark-ups of the SPA and ancillary documents',
          'Negotiate reps & warranties and indemnification structure',
          'Manage closing conditions and final sign-offs',
        ],
        pains: [
          'Outstanding diligence items create ambiguity in final sign-off',
          'SPA negotiations re-open issues thought resolved',
        ],
        products: [
          { productId: 'acquire', emphasis: 'primary', usage: 'Final document review, redlines, and closing condition tracking in her buy-side VDR.' },
          { productId: 'documentComparison', emphasis: 'primary', usage: 'Reconciles SPA versions across negotiation rounds against disclosure schedules.' },
          { productId: 'sherpany', emphasis: 'secondary', usage: 'Stages buy-side board materials for the IC / board signing approval.' },
          { productId: 'eSignature', emphasis: 'secondary', usage: 'Closing document execution across counterparties.' },
          { productId: 'archive', emphasis: 'tertiary', usage: 'Begins assembling the closing bible structure for the buy-side record.' },
        ],
      },
      postclose: {
        emphasis: 'medium',
        goal: 'Hand off diligence findings to the integration team and deliver the closing bible.',
        jobs: [
          'Package legal diligence findings for integration handoff',
          'Deliver final closing bible and document package',
          'Capture lessons learned for the next acquisition',
        ],
        pains: [
          'Knowledge walks out the door if the handoff isn\'t structured',
          'Integration team often lacks full diligence context',
        ],
        products: [
          { productId: 'archive', emphasis: 'primary', usage: 'Owns the closing bible, deliverables, and structured handoff documentation.' },
        ],
      },
    },
  },
};

export const PERSONA_ORDER: PersonaId[] = ['daniel', 'desmond', 'deborah'];
