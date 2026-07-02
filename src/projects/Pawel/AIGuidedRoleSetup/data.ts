/**
 * Static data + automation helpers for the AI-Guided Role Setup wizard.
 *
 * Scenario: Project Catalyst — LATAM cross-border fintech VDR.
 * The three automation helpers (suggestPermissionsForRole, draftDescription,
 * suggestWatermarkText) back the prototype's "AI-first" gallery description —
 * each step has a one-click AI fill that's deterministic and scenario-aware.
 */

import { amber, jade, moondust, ruby, tanzanite } from '~/theme/halo/theme';

export type PermissionLevel = 'none' | 'view' | 'print' | 'pdf' | 'orig' | 'manage';
export type WatermarkPlacement = 'diagonal' | 'header-footer' | 'tiled';
export type MatrixVariant = 'matrix' | 'dropdown' | 'cards';
export type StepId = 'start' | 'details' | 'download' | 'permissions' | 'features' | 'summary';

export interface RolePreset {
  id: string;
  title: string;
  best: string;
  bullets: string[];
  defaults: Partial<WizardData>;
}

export interface Fileroom {
  id: string;
  name: string;
  files: number;
  confidential: boolean;
}

export interface PermLevelMeta {
  id: PermissionLevel;
  label: string;
  color: string;
}

export interface FeatureItem {
  key: keyof WizardData;
  label: string;
  desc: string;
}

export interface FeatureGroup {
  title: string;
  icon: 'qa' | 'docs' | 'users' | 'sparkle';
  features: FeatureItem[];
}

export interface WizardData {
  roleType: string;
  name: string;
  description: string;
  tags: string[];
  downloadOrig: boolean;
  downloadPdf: boolean;
  print: boolean;
  bulkDownload: boolean;
  watermark: boolean;
  watermarkText: string;
  watermarkPos: WatermarkPlacement;
  qaAsk: boolean;
  qaRespond: boolean;
  qaPrivate: boolean;
  qaAttach: boolean;
  upload: boolean;
  editIndex: boolean;
  versionHist: boolean;
  inviteUsers: boolean;
  manageRoles: boolean;
  aiSummary: boolean;
  aiChat: boolean;
  exportAnalytics: boolean;
  permissions: Record<string, PermissionLevel>;
}

export const PROJECT_NAME = 'Project Catalyst';
export const PROJECT_SUBTITLE = 'Fintech · LATAM cross-border';

export const DEFAULT_DATA: WizardData = {
  roleType: 'buyside',
  name: 'Buy-side diligence — LATAM banks',
  description:
    'Bank syndicate reviewing Project Catalyst for financing purposes. Cross-border LATAM → US. NDA on file.',
  tags: ['Buy-side', 'Financing'],
  downloadOrig: false,
  downloadPdf: true,
  print: true,
  bulkDownload: false,
  watermark: true,
  watermarkText: 'CONFIDENTIAL — PROJECT CATALYST',
  watermarkPos: 'diagonal',
  qaAsk: true,
  qaRespond: false,
  qaPrivate: false,
  qaAttach: true,
  upload: false,
  editIndex: false,
  versionHist: false,
  inviteUsers: false,
  manageRoles: false,
  aiSummary: true,
  aiChat: true,
  exportAnalytics: false,
  permissions: {
    '00': 'view',
    '01': 'view',
    '02': 'pdf',
    '03': 'view',
    '04': 'view',
    '05': 'pdf',
    '06': 'none',
    '07': 'view',
  },
};

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'admin',
    title: 'Upload documents and manage files',
    best: 'Best for: sell-side teams managing the Data Room',
    bullets: [
      'Upload, organize, and replace documents and folders',
      'Edit the Document Index structure and folder hierarchy',
      'Manage file security and watermark settings',
    ],
    defaults: {
      downloadOrig: true,
      print: true,
      qaAsk: false,
      qaRespond: true,
      inviteUsers: true,
      manageRoles: true,
      watermark: true,
      editIndex: true,
      upload: true,
    },
  },
  {
    id: 'buyside',
    title: 'View documents and add questions',
    best: 'Best for: buy-side teams running due diligence',
    bullets: [
      'View and download documents in the Document Index',
      'Raise questions and respond to Q&A',
      'Track progress across assigned workstreams',
    ],
    defaults: {
      downloadOrig: false,
      downloadPdf: true,
      print: false,
      qaAsk: true,
      qaRespond: false,
      inviteUsers: false,
      manageRoles: false,
      watermark: false,
      editIndex: false,
      upload: false,
    },
  },
  {
    id: 'qareview',
    title: 'Respond to buy-side questions (Q&A expert)',
    best: 'Best for: subject-matter experts handling responses in LATAM / US deal teams',
    bullets: [
      'View a curated subset of the Document Index',
      'Answer assigned Q&A threads with document attachments',
      'Route questions to other specialists without leaving Datasite',
    ],
    defaults: {
      downloadOrig: false,
      print: true,
      qaAsk: false,
      qaRespond: true,
      inviteUsers: false,
      manageRoles: false,
      watermark: false,
      editIndex: false,
      upload: false,
    },
  },
  {
    id: 'observer',
    title: 'View-only observer',
    best: 'Best for: deal advisors, auditors, and legal counsel needing read access',
    bullets: [
      'View watermarked documents on-screen only',
      'See Q&A activity without being able to post',
      'No download, print, or export capabilities',
    ],
    defaults: {
      downloadOrig: false,
      print: false,
      qaAsk: false,
      qaRespond: false,
      inviteUsers: false,
      manageRoles: false,
      watermark: true,
      editIndex: false,
      upload: false,
    },
  },
  {
    id: 'bank',
    title: 'Financing / lender review',
    best: "Best for: banks and private credit reviewing the fintech's financing package",
    bullets: [
      'Access only the Financials and Legal filerooms',
      'Download watermarked PDFs with dynamic recipient watermark',
      'Submit questions to the deal team via Q&A',
    ],
    defaults: {
      downloadOrig: false,
      downloadPdf: true,
      print: true,
      qaAsk: true,
      qaRespond: false,
      inviteUsers: false,
      manageRoles: false,
      watermark: true,
      editIndex: false,
      upload: false,
    },
  },
  {
    id: 'custom',
    title: 'Start from a blank role',
    best: 'Best for: advanced admins who want to build permissions from scratch',
    bullets: [
      'No defaults applied — every permission is off',
      'Best paired with a cloned role for sensitive workstreams',
      'Takes ~5 minutes longer to configure',
    ],
    defaults: {
      downloadOrig: false,
      print: false,
      qaAsk: false,
      qaRespond: false,
      inviteUsers: false,
      manageRoles: false,
      watermark: true,
      editIndex: false,
      upload: false,
    },
  },
];

export const FILEROOMS: Fileroom[] = [
  { id: '00', name: '00 — Deal overview', files: 24, confidential: false },
  { id: '01', name: '01 — Corporate', files: 142, confidential: false },
  { id: '02', name: '02 — Financials', files: 318, confidential: true },
  { id: '03', name: '03 — Commercial & customers', files: 86, confidential: true },
  { id: '04', name: '04 — Technology & product', files: 54, confidential: false },
  { id: '05', name: '05 — Legal & regulatory (LATAM)', files: 197, confidential: true },
  { id: '06', name: '06 — HR & org', files: 41, confidential: true },
  { id: '07', name: '07 — Tax (Cross-border)', files: 73, confidential: true },
];

export const PERM_LEVELS: PermLevelMeta[] = [
  { id: 'none', label: 'No access', color: moondust[400] },
  { id: 'view', label: 'View only', color: tanzanite[600] },
  { id: 'print', label: 'View + Print', color: tanzanite[700] },
  { id: 'pdf', label: 'Download PDF', color: jade[700] },
  { id: 'orig', label: 'Download original', color: amber[700] },
  { id: 'manage', label: 'Manage', color: ruby[700] },
];

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    title: 'Q&A',
    icon: 'qa',
    features: [
      { key: 'qaAsk', label: 'Ask questions', desc: 'Submit questions to the deal team.' },
      { key: 'qaRespond', label: 'Respond to questions', desc: 'Answer and route incoming questions.' },
      { key: 'qaPrivate', label: 'See private threads', desc: 'View Q&A threads marked as internal-only.' },
      { key: 'qaAttach', label: 'Attach documents to answers', desc: 'Link files from the Document Index in responses.' },
    ],
  },
  {
    title: 'Documents',
    icon: 'docs',
    features: [
      { key: 'upload', label: 'Upload & replace files', desc: 'Add new documents and replace existing versions.' },
      { key: 'editIndex', label: 'Edit the Document Index', desc: 'Rename, move, or delete folders and files.' },
      { key: 'versionHist', label: 'Access version history', desc: 'View and restore previous document versions.' },
    ],
  },
  {
    title: 'Users & roles',
    icon: 'users',
    features: [
      { key: 'inviteUsers', label: 'Invite users', desc: 'Send invitations with this role preselected.' },
      { key: 'manageRoles', label: 'Manage roles and permissions', desc: 'Create, edit, and assign roles project-wide.' },
    ],
  },
  {
    title: 'AI & analytics',
    icon: 'sparkle',
    features: [
      { key: 'aiSummary', label: 'AI document summaries', desc: 'Use Datasite AI to summarize long documents.' },
      { key: 'aiChat', label: 'Chat with the deal room', desc: "Ask questions grounded in this project's files." },
      { key: 'exportAnalytics', label: 'Export engagement analytics', desc: 'Download CSV reports of user activity.' },
    ],
  },
];

export const HELP_RAIL_CONTENT: Record<StepId, Array<[string, string]>> = {
  start: [
    ['What is a Role?', 'A role is a group of users with the same access to the data room.'],
    [
      'Why do I need Roles?',
      'Creating and permissioning roles is the first step in managing users. Assign and restrict access to filerooms, folders, and documents, then invite users into the appropriate role.',
    ],
    [
      'Who can see role information?',
      'Admins and reviewers with access to the Users tab can view role names, descriptions, membership, and make changes.',
    ],
  ],
  details: [
    [
      'Name it for the reader',
      "Use names teammates will recognize in two weeks. Prefer 'Buy-side — LATAM banks' over 'Role 3'.",
    ],
    ['Keep descriptions short', 'One sentence about scope is usually enough.'],
  ],
  download: [
    [
      'Watermark recommendations',
      'For external parties on a cross-border deal, dynamic watermarks on PDF downloads are the LATAM-market default.',
    ],
    [
      'When to block downloads',
      'For early-stage buy-side review, consider view-only until an NDA is signed and countersigned.',
    ],
  ],
  permissions: [
    [
      'Fileroom hierarchy',
      'Permissions cascade — a restriction on 02 Financials applies to every subfolder unless overridden.',
    ],
    [
      'Confidential filerooms',
      'Confidential filerooms (lock icon) should only be opened to roles that have a signed NDA on file.',
    ],
  ],
  features: [
    [
      'Q&A in LATAM deals',
      'Cross-border transactions typically allow Ask but restrict Respond to a small group of subject-matter experts.',
    ],
    [
      'AI features',
      'AI summaries and chat are powerful, but some regulators require disclosure that AI was used. Confirm with your LATAM counsel.',
    ],
  ],
  summary: [
    [
      'What happens next?',
      'Saving creates the role immediately. No users are affected until you assign them from the Users tab.',
    ],
    [
      'Audit trail',
      'Every change to this role is logged and visible to project admins in the Settings → Audit log.',
    ],
  ],
};

// ─── Automations (the "AI-first" claim, made deterministic) ──────────────

const PERMISSION_RECIPES: Record<string, Record<string, PermissionLevel>> = {
  admin: {
    '00': 'manage', '01': 'manage', '02': 'manage', '03': 'manage',
    '04': 'manage', '05': 'manage', '06': 'manage', '07': 'manage',
  },
  buyside: {
    '00': 'view', '01': 'view', '02': 'pdf', '03': 'view',
    '04': 'view', '05': 'pdf', '06': 'none', '07': 'view',
  },
  qareview: {
    '00': 'view', '01': 'view', '02': 'view', '03': 'view',
    '04': 'view', '05': 'view', '06': 'none', '07': 'view',
  },
  observer: {
    '00': 'view', '01': 'view', '02': 'view', '03': 'view',
    '04': 'view', '05': 'view', '06': 'none', '07': 'view',
  },
  bank: {
    '00': 'view', '01': 'none', '02': 'pdf', '03': 'none',
    '04': 'none', '05': 'pdf', '06': 'none', '07': 'view',
  },
  custom: {
    '00': 'none', '01': 'none', '02': 'none', '03': 'none',
    '04': 'none', '05': 'none', '06': 'none', '07': 'none',
  },
};

export function suggestPermissionsForRole(roleType: string): Record<string, PermissionLevel> {
  return { ...(PERMISSION_RECIPES[roleType] ?? PERMISSION_RECIPES.buyside) };
}

export function draftDescription(roleType: string, roleName: string, tags: string[]): string {
  const preset = ROLE_PRESETS.find((r) => r.id === roleType);
  const audience = preset?.best.replace(/^Best for: /, '') ?? 'project members';
  const tagPhrase = tags.length > 0 ? ` (${tags.join(', ')})` : '';
  const labelled = roleName.trim() || preset?.title || 'this role';
  return `${labelled}${tagPhrase}: ${audience}. NDA on file. Scope: Project Catalyst — LATAM cross-border fintech sale.`;
}

export function suggestWatermarkText(roleType: string): string {
  const preset = ROLE_PRESETS.find((r) => r.id === roleType);
  const audience = preset?.id === 'bank' ? 'LENDER REVIEW' : preset?.id === 'observer' ? 'OBSERVER' : 'CONFIDENTIAL';
  return `${audience} — PROJECT CATALYST · ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()}`;
}

// ─── Canned AI assistant responses, keyed by step ──────────────────────────

const AI_RESPONSES: Record<StepId, Array<{ q: RegExp; a: string }>> = {
  start: [
    {
      q: /lender|bank|financing/i,
      a: 'For a LATAM lender, pick "Financing / lender review". It scopes access to Financials (02) and Legal & regulatory LATAM (05), turns on dynamic PDF watermarks, and lets the lender raise Q&A without responding to other threads.',
    },
    {
      q: /custom|blank|scratch/i,
      a: '"Start from a blank role" gives you a clean slate but costs about 5 minutes more. If a preset is even 60% right, start there and tweak — most LATAM cross-border deals use a customized version of "View documents and add questions".',
    },
  ],
  details: [
    {
      q: /label|tag/i,
      a: 'Labels filter the Users tab but stay hidden from end users. For Project Catalyst I\'d use "Buy-side" + "Financing" for lender review, or "Advisors" for legal counsel.',
    },
    {
      q: /describe|description/i,
      a: 'Click "Draft with AI" — it fills the field with the role type, audience, NDA status, and the LATAM cross-border scope. You can edit after.',
    },
  ],
  download: [
    {
      q: /watermark/i,
      a: 'Dynamic watermarks stamp each download with the viewer\'s email, IP, and timestamp. For LATAM lender review, this is non-negotiable — local counsel typically requires it on every PDF leaving the platform.',
    },
    {
      q: /bulk|zip/i,
      a: "Bulk download is off by default for external roles. Turn it on only for sell-side teams who need to repackage materials — otherwise it's a leakage vector.",
    },
  ],
  permissions: [
    {
      q: /suggest|recommend|auto/i,
      a: 'Click "Suggest for this role" above the matrix — it applies a recipe tuned for the role type. For "buyside" that\'s View on most filerooms, PDF on Financials and Legal LATAM, and no access to HR.',
    },
    {
      q: /confidential|lock/i,
      a: 'The lock icon marks filerooms with a signed-NDA requirement. Filerooms 02 (Financials), 03 (Commercial), 05 (Legal LATAM), 06 (HR), and 07 (Tax) are all NDA-gated for this deal.',
    },
  ],
  features: [
    {
      q: /q&a|qa|questions/i,
      a: "Ask = the role can raise questions. Respond = the role can answer them. For external buyers in LATAM cross-border, Ask-only is the norm; Respond is reserved for the deal team's SMEs.",
    },
    {
      q: /ai|summary/i,
      a: 'AI document summaries and deal-room chat work on whatever the role can see. Some LATAM regulators require disclosure that AI was used in diligence — confirm with local counsel before enabling for regulator-facing roles.',
    },
  ],
  summary: [
    {
      q: /save|publish|next/i,
      a: 'Saving creates the role immediately but doesn\'t affect any users — they only see the data room once you assign them from the Users tab and the project admin publishes the fileroom.',
    },
    {
      q: /audit|log|change/i,
      a: 'Every permission change is logged with the actor, timestamp, and before/after value. Project admins can export the log from Settings → Audit log.',
    },
  ],
};

const DEFAULT_AI_REPLY: Record<StepId, string> = {
  start: "Pick the preset that best matches the audience — you can customize every permission in the next steps. For LATAM lender review, start with \"Financing / lender review\".",
  details: 'Click "Draft with AI" on the description field to fill it from the current role type and Project Catalyst context.',
  download: 'For Project Catalyst (LATAM cross-border): watermarked PDF on, original files off, dynamic watermark on. Adjust based on whether the role is internal or external.',
  permissions: 'Use "Suggest for this role" above the matrix — it applies a sensible recipe based on the role type. You can override individual filerooms after.',
  features: 'Two LATAM-specific guidelines: keep Q&A Respond restricted to SMEs only, and confirm AI feature toggles with local counsel before enabling for regulator-facing roles.',
  summary: 'Review each section\'s "Edit" link if anything looks off. Saving creates the role but no users see the data room until you assign them on the Users tab.',
};

export function getAIResponse(stepId: StepId, question: string): string {
  const candidates = AI_RESPONSES[stepId] ?? [];
  const match = candidates.find((c) => c.q.test(question));
  if (match) return match.a;
  return DEFAULT_AI_REPLY[stepId];
}

export const AI_SUGGESTIONS: Record<StepId, string[]> = {
  start: [
    'Recommend a preset for a LATAM lender',
    'When should I use "Start from a blank role"?',
  ],
  details: [
    'What labels should I use?',
    'How should I word the description?',
  ],
  download: [
    'Why are watermarks important here?',
    'Should I enable bulk download?',
  ],
  permissions: [
    'Auto-suggest permissions for this role',
    'Which filerooms need an NDA?',
  ],
  features: [
    'How should Q&A be configured for buyers?',
    'Are AI features safe to enable?',
  ],
  summary: [
    'What happens after I save?',
    'Where is the audit log?',
  ],
};

export const STEP_SEQUENCE: StepId[] = ['start', 'details', 'download', 'permissions', 'features', 'summary'];
