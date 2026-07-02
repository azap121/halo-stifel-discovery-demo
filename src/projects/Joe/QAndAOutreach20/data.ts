// Static data for Q&A: Outreach 2.0 prototype.
// Seeded so the prototype renders deterministically.

export interface User {
  id: string;
  first: string;
  last: string;
  avatarColor: string;
  team: 'seller' | 'buyer';
  buyerId?: string;
}

export type WorkflowStage =
  | 'Contacted'
  | 'NDA Out'
  | 'NDA Signed'
  | 'CIM Sent'
  | 'IOI Received'
  | 'Shortlisted'
  | 'Management Presentation'
  | 'Final Round';

export const WORKFLOW_STAGES: WorkflowStage[] = [
  'Contacted',
  'NDA Out',
  'NDA Signed',
  'CIM Sent',
  'IOI Received',
  'Shortlisted',
  'Management Presentation',
  'Final Round',
];

const STAGE_ORDER: Record<WorkflowStage, number> = Object.fromEntries(
  WORKFLOW_STAGES.map((s, i) => [s, i]),
) as Record<WorkflowStage, number>;

export function stageRank(s: WorkflowStage): number {
  return STAGE_ORDER[s];
}

export interface BuyerCompany {
  id: string;
  name: string;
  isAnchor: boolean;
  stage: WorkflowStage;
}

export type QuestionStatus = 'Open' | 'Closed';

export type Priority = 'High' | 'Mid' | 'Low' | 'No priority';

export const PRIORITY_OPTIONS: Priority[] = ['High', 'Mid', 'Low', 'No priority'];

const PRIORITY_ORDER: Record<Priority, number> = {
  High: 0,
  Mid: 1,
  Low: 2,
  'No priority': 3,
};

export function priorityRank(p: Priority): number {
  return PRIORITY_ORDER[p];
}

export type AttachmentKind = 'word' | 'excel' | 'pdf' | 'ppt';

export interface Attachment {
  id: string;
  name: string;
  kind: AttachmentKind;
  sizeKb: number;
}

export type ThreadAuthorTeam = 'seller' | 'buyer';

export interface ThreadEntry {
  id: string;
  authorId: string;
  authorTeam: ThreadAuthorTeam;
  body: string;
  attachments?: Attachment[];
  submittedAt: string; // ISO date
}

export type AISuggestionKind = 'similar-question' | 'cim-extract' | 'faq-match';

export interface AISuggestion {
  kind: AISuggestionKind;
  headline: string;
  body: string;
  source?: string;
}

export interface BuyerQuestion {
  id: string;
  description: string;
  status: QuestionStatus;
  requiresAttention: boolean;
  priority: Priority;
  buyerId: string;
  buyerContactId: string;
  buyerStageAtReport: WorkflowStage;
  assigneeId: string | null;
  submittedAt: string;
  lastActivityAt: string;
  attachments?: Attachment[];
  thread: ThreadEntry[];
  aiSuggestion?: AISuggestion;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  stage: WorkflowStage;
  createdAt: string;
  reporterId: string;
  viewerCount: number;
  attachments?: Attachment[];
}

export const CURRENT_USER_ID = 'u-joe';
export const PROJECT_NAME = 'Helios Climate Systems';

// Avatars are monochrome — grey shades within the Halo moondust ramp.
// Matches the Task Manager: Outreach 2.0 palette so the same person renders
// identically across both prototypes.
export const USERS: User[] = [
  // Seller-side (deal team) users
  { id: 'u-joe',      first: 'Joe',      last: 'Machin',     avatarColor: '#191919', team: 'seller' },
  { id: 'u-sarah',    first: 'Sarah',    last: 'Chen',       avatarColor: '#3A3A3A', team: 'seller' },
  { id: 'u-michael',  first: 'Michael',  last: 'Williams',   avatarColor: '#4E4E4D', team: 'seller' },
  { id: 'u-priya',    first: 'Priya',    last: 'Patel',      avatarColor: '#5C5C5B', team: 'seller' },
  { id: 'u-david',    first: 'David',    last: 'Sutherland', avatarColor: '#6A6A69', team: 'seller' },
  { id: 'u-anna',     first: 'Anna',     last: 'Müller',     avatarColor: '#7A7A78', team: 'seller' },
  { id: 'u-jennifer', first: 'Jennifer', last: 'Brooks',     avatarColor: '#878684', team: 'seller' },

  // Buyer-side contacts (rendered as outlined `BuyerContactAvatar` — the
  // avatarColor isn't used for fill, but kept in the moondust ramp for
  // consistency).
  { id: 'b-asp-arias',   first: 'Maria',   last: 'Arias',   avatarColor: '#191919', team: 'buyer', buyerId: 'b-aspire' },
  { id: 'b-van-okafor',  first: 'Tunde',   last: 'Okafor',  avatarColor: '#3A3A3A', team: 'buyer', buyerId: 'b-vanguard' },
  { id: 'b-str-park',    first: 'Hyejin',  last: 'Park',    avatarColor: '#4E4E4D', team: 'buyer', buyerId: 'b-stratford' },
  { id: 'b-mer-lambert', first: 'Olivia',  last: 'Lambert', avatarColor: '#5C5C5B', team: 'buyer', buyerId: 'b-meridian' },
  { id: 'b-cob-kapoor',  first: 'Rohit',   last: 'Kapoor',  avatarColor: '#6A6A69', team: 'buyer', buyerId: 'b-cobalt' },
  { id: 'b-nor-bauer',   first: 'Stefan',  last: 'Bauer',   avatarColor: '#7A7A78', team: 'buyer', buyerId: 'b-northwind' },
  { id: 'b-cat-roussel', first: 'Léa',     last: 'Roussel', avatarColor: '#878684', team: 'buyer', buyerId: 'b-catalyst' },
  { id: 'b-hel-pham',    first: 'Quynh',   last: 'Pham',    avatarColor: '#191919', team: 'buyer', buyerId: 'b-helia' },
  { id: 'b-pac-okada',   first: 'Riko',    last: 'Okada',   avatarColor: '#3A3A3A', team: 'buyer', buyerId: 'b-pacific' },
  { id: 'b-opt-sutton',  first: 'Eleanor', last: 'Sutton',  avatarColor: '#4E4E4D', team: 'buyer', buyerId: 'b-optera' },
];

export const BUYERS: BuyerCompany[] = [
  { id: 'b-aspire',    name: 'Aspire Building Solutions',   isAnchor: true,  stage: 'Management Presentation' },
  { id: 'b-vanguard',  name: 'Vanguard Capital Partners',   isAnchor: true,  stage: 'Final Round' },
  { id: 'b-stratford', name: 'Stratford Equity',            isAnchor: false, stage: 'Shortlisted' },
  { id: 'b-meridian',  name: 'Meridian Industrial',         isAnchor: false, stage: 'IOI Received' },
  { id: 'b-cobalt',    name: 'Cobalt Climate Technologies', isAnchor: true,  stage: 'IOI Received' },
  { id: 'b-northwind', name: 'Northwind Software Group',    isAnchor: false, stage: 'CIM Sent' },
  { id: 'b-catalyst',  name: 'Catalyst Growth Partners',    isAnchor: false, stage: 'CIM Sent' },
  { id: 'b-helia',     name: 'Helia Energy Networks',       isAnchor: false, stage: 'NDA Signed' },
  { id: 'b-pacific',   name: 'Pacific Real Assets',         isAnchor: false, stage: 'NDA Out' },
  { id: 'b-optera',    name: 'Optera Industrial Group',     isAnchor: false, stage: 'Contacted' },
];

// Today anchor — 2026-05-13 per the conversation context.
export const TODAY = new Date(2026, 4, 13);

function offsetDate(days: number, hour = 9, minute = 0): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

// ── Helpers ─────────────────────────────────────────────────────────────────

export function userById(id: string | null | undefined): User | null {
  if (!id) return null;
  return USERS.find((u) => u.id === id) ?? null;
}

export function buyerById(id: string | null | undefined): BuyerCompany | null {
  if (!id) return null;
  return BUYERS.find((b) => b.id === id) ?? null;
}

export function userFullName(u: User): string {
  return `${u.first} ${u.last}`;
}

export function userInitials(u: User): string {
  return (u.first[0] ?? '') + (u.last[0] ?? '');
}

export function buyerName(id: string | null | undefined): string {
  if (!id) return 'Unknown';
  return BUYERS.find((b) => b.id === id)?.name ?? 'Unknown';
}

export function relativeTimeLabel(iso: string, today: Date = TODAY): string {
  const t = new Date(iso).getTime();
  const diffMs = today.getTime() - t;
  const diffDays = Math.round(diffMs / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return '1 week ago';
  if (diffDays < 30) return `${Math.round(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return '1 month ago';
  if (diffDays < 365) return `${Math.round(diffDays / 30)} months ago`;
  return `${Math.round(diffDays / 365)} years ago`;
}

export function fmtDateLong(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ── Buyer question seeds ───────────────────────────────────────────────────
// Mix of statuses, attention flags, anchor/non-anchor buyers, and stages so
// the default filter (Status = Open; Assignee = me or Unassigned) yields a
// rich set of visible rows that exercise the sort order.

const SEED_BUYER_QUESTIONS: BuyerQuestion[] = [
  {
    id: 'q-1',
    description:
      'Could you share the most recent breakdown of recurring revenue by customer segment for FY25?',
    status: 'Open',
    requiresAttention: true,
    priority: 'High',
    buyerId: 'b-vanguard',
    buyerContactId: 'b-van-okafor',
    buyerStageAtReport: 'Final Round',
    assigneeId: 'u-joe',
    submittedAt: offsetDate(-1, 14, 22),
    lastActivityAt: offsetDate(-1, 14, 22),
    attachments: [
      { id: 'a-q1-1', name: 'Vanguard-Reference-CIM-Excerpt.pdf', kind: 'pdf',   sizeKb: 412 },
      { id: 'a-q1-2', name: 'Vanguard-RR-Worksheet.xlsx',         kind: 'excel', sizeKb: 218 },
      { id: 'a-q1-3', name: 'Vanguard-Question-Notes.docx',       kind: 'word',  sizeKb: 64  },
    ],
    thread: [],
    aiSuggestion: {
      kind: 'similar-question',
      headline: 'A similar question was asked by Aspire Building Solutions',
      body:
        'We previously answered: "FY25 recurring revenue splits 62% Enterprise / 27% Mid-market / 11% SMB. See section 4.2 of the CIM for the full waterfall." — Joe Machin, 8 Apr 2026',
      source: 'Aspire · CIM Sent stage',
    },
  },
  {
    id: 'q-2',
    description: 'What customer concentration risk does the top-5 represent on a trailing-twelve-month basis?',
    status: 'Open',
    requiresAttention: true,
    priority: 'High',
    buyerId: 'b-aspire',
    buyerContactId: 'b-asp-arias',
    buyerStageAtReport: 'Management Presentation',
    assigneeId: null,
    submittedAt: offsetDate(-2, 11, 5),
    lastActivityAt: offsetDate(-2, 11, 5),
    attachments: [
      { id: 'a-q2-1', name: 'Aspire-Concentration-Request.pdf', kind: 'pdf',   sizeKb: 184 },
      { id: 'a-q2-2', name: 'Top-5-Customer-Workbook.xlsx',     kind: 'excel', sizeKb: 332 },
    ],
    thread: [],
    aiSuggestion: {
      kind: 'cim-extract',
      headline: 'Answer available in the CIM',
      body:
        "From the CIM (p.28, Customer Concentration): \"Top-5 customers represented 31.4% of TTM revenue as of Q1 2026, down from 38.2% at the start of FY24. No single customer exceeded 9%.\"",
      source: 'CIM v3 · Section 4.4',
    },
  },
  {
    id: 'q-3',
    description: 'Can you confirm the EBITDA add-backs related to the Atlas restructuring? We need to reconcile to the QoE.',
    status: 'Open',
    requiresAttention: true,
    priority: 'High',
    buyerId: 'b-cobalt',
    buyerContactId: 'b-cob-kapoor',
    buyerStageAtReport: 'IOI Received',
    assigneeId: 'u-joe',
    submittedAt: offsetDate(-3, 9, 30),
    lastActivityAt: offsetDate(-3, 9, 30),
    attachments: [
      { id: 'a-1', name: 'Atlas-Restructuring-Schedule.xlsx', kind: 'excel', sizeKb: 412 },
    ],
    thread: [],
  },
  {
    id: 'q-4',
    description: 'Please share the most recent organisational chart, including direct reports to the CFO.',
    status: 'Open',
    requiresAttention: true,
    priority: 'Mid',
    buyerId: 'b-stratford',
    buyerContactId: 'b-str-park',
    buyerStageAtReport: 'Shortlisted',
    assigneeId: null,
    submittedAt: offsetDate(-4, 16, 0),
    lastActivityAt: offsetDate(-4, 16, 0),
    attachments: [],
    thread: [],
    aiSuggestion: {
      kind: 'faq-match',
      headline: 'This looks like an existing FAQ',
      body:
        '"Current organisational chart is published in the data room at /04-People/Org-Chart-Apr-2026.pdf. Updated quarterly; next refresh due 1 Jul 2026."',
      source: 'FAQ · Organisation & people',
    },
  },
  {
    id: 'q-5',
    description: 'What is the contractual notice period on the Frankfurt office lease and is there an early-exit clause?',
    status: 'Open',
    requiresAttention: false,
    priority: 'Mid',
    buyerId: 'b-aspire',
    buyerContactId: 'b-asp-arias',
    buyerStageAtReport: 'Management Presentation',
    assigneeId: 'u-joe',
    submittedAt: offsetDate(-6, 10, 12),
    lastActivityAt: offsetDate(-1, 9, 45),
    attachments: [],
    thread: [
      {
        id: 't-5-1',
        authorId: 'u-joe',
        authorTeam: 'seller',
        body:
          "The Frankfurt lease runs to 31 March 2029 with a 12-month notice period for early termination, which triggers a break fee equal to 6 months' rent. Full lease is in /05-Real-Estate/Leases/Frankfurt-Lease-2024.pdf.",
        submittedAt: offsetDate(-1, 9, 45),
      },
    ],
  },
  {
    id: 'q-6',
    description: 'Can the management team walk us through the Q1 vs forecast bridge in the upcoming session?',
    status: 'Open',
    requiresAttention: false,
    priority: 'Mid',
    buyerId: 'b-vanguard',
    buyerContactId: 'b-van-okafor',
    buyerStageAtReport: 'Final Round',
    assigneeId: 'u-joe',
    submittedAt: offsetDate(-8, 13, 4),
    lastActivityAt: offsetDate(-2, 17, 30),
    attachments: [],
    thread: [
      {
        id: 't-6-1',
        authorId: 'u-joe',
        authorTeam: 'seller',
        body: 'Confirmed — Priya will cover the Q1 vs forecast bridge in slide 14 of the management deck, with a deeper Q&A on the back of it.',
        submittedAt: offsetDate(-2, 17, 30),
      },
    ],
  },
  {
    id: 'q-7',
    description: 'We would like to review the customer cohort retention data underpinning the 92% gross-retention figure.',
    status: 'Open',
    requiresAttention: true,
    priority: 'Mid',
    buyerId: 'b-meridian',
    buyerContactId: 'b-mer-lambert',
    buyerStageAtReport: 'IOI Received',
    assigneeId: 'u-sarah',
    submittedAt: offsetDate(-9, 11, 20),
    lastActivityAt: offsetDate(-1, 9, 0),
    attachments: [
      { id: 'a-q7-1', name: 'Meridian-Cohort-Question.pdf', kind: 'pdf', sizeKb: 96 },
    ],
    // 10-message back-and-forth (latest first). Demonstrates a long
    // diligence Q&A negotiation thread with attachments interleaved.
    thread: [
      {
        id: 't-7-10',
        authorId: 'b-mer-lambert',
        authorTeam: 'buyer',
        body:
          'Thanks Sarah, very helpful. Final ask — could we get the underlying contract list for the FY24 renewals (anonymised) so we can stress-test against our own concentration model? Happy to caveat assumptions in writing.',
        submittedAt: offsetDate(-1, 9, 0),
      },
      {
        id: 't-7-9',
        authorId: 'u-sarah',
        authorTeam: 'seller',
        body:
          "FY24 stabilisation chart attached. The remaining renegotiated cohort is renewing at 94.8% in FY24, which is now ahead of the broader book. We've effectively cleared the legacy pricing overhang.",
        attachments: [
          { id: 'a-7-9', name: 'FY24-Stabilisation-Chart.pdf', kind: 'pdf', sizeKb: 312 },
        ],
        submittedAt: offsetDate(-2, 14, 30),
      },
      {
        id: 't-7-8',
        authorId: 'b-mer-lambert',
        authorTeam: 'buyer',
        body:
          "Helpful — and that aligns with what we saw in the customer file. Have you got any view on whether the rest of the FY22 renegotiated cohort is at similar risk going into FY26?",
        submittedAt: offsetDate(-2, 11, 15),
      },
      {
        id: 't-7-7',
        authorId: 'u-sarah',
        authorTeam: 'seller',
        body:
          "Q2 FY23 reflects the planned non-renewal of BigCo Holdings (£2.1m ARR, ~3% of book at the time). Memo on the strategic rationale is attached — they were below our gross-margin floor after the FY22 contract renegotiation and we elected not to chase the renewal.",
        attachments: [
          { id: 'a-7-7', name: 'BigCo-Non-Renewal-Memo.pdf', kind: 'pdf', sizeKb: 224 },
        ],
        submittedAt: offsetDate(-3, 16, 45),
      },
      {
        id: 't-7-6',
        authorId: 'b-mer-lambert',
        authorTeam: 'buyer',
        body:
          "There's a visible dip in Q2 FY23 in the aggregate series. Can you walk us through what drove that?",
        submittedAt: offsetDate(-3, 10, 20),
      },
      {
        id: 't-7-5',
        authorId: 'u-joe',
        authorTeam: 'seller',
        body:
          'FY21 cohort split attached — enterprise sub-cohort holds at 96.1% gross at year 4, mid-market at 89.4%. The mid-market dilution is concentrated in the legacy renewals we phased out in FY23.',
        attachments: [
          { id: 'a-7-5', name: 'FY21-Cohort-Breakout.xlsx', kind: 'excel', sizeKb: 416 },
        ],
        submittedAt: offsetDate(-4, 14, 0),
      },
      {
        id: 't-7-4',
        authorId: 'b-mer-lambert',
        authorTeam: 'buyer',
        body:
          "Understood, that aligns with what we'd expect. Could we see the FY21 cohort broken out by enterprise vs mid-market? The aggregate looks healthy but the mix would help calibrate the diligence model.",
        submittedAt: offsetDate(-4, 9, 45),
      },
      {
        id: 't-7-3',
        authorId: 'u-sarah',
        authorTeam: 'seller',
        body:
          'Pricing uplift sits in our net-retention calculation, not gross. Gross retention is strictly ARR-at-birth minus churn / downgrades, computed at each cohort anniversary. No price increases are layered in.',
        submittedAt: offsetDate(-5, 15, 30),
      },
      {
        id: 't-7-2',
        authorId: 'b-mer-lambert',
        authorTeam: 'buyer',
        body:
          "Thanks for the workbook. Quick methodology question — when you define cohort gross retention, are you including pricing uplift in the numerator, or netting only against the contracted ARR at cohort birth?",
        submittedAt: offsetDate(-6, 11, 0),
      },
      {
        id: 't-7-1',
        authorId: 'u-sarah',
        authorTeam: 'seller',
        body: 'Cohort retention workbook is in /03-Financials/KPIs/Cohort-Retention-Q1-2026.xlsx (FY21–Q1 26). Let us know if you would like a guided walkthrough.',
        attachments: [
          { id: 'a-7-1', name: 'Cohort-Retention-Q1-2026.xlsx', kind: 'excel', sizeKb: 1280 },
        ],
        submittedAt: offsetDate(-7, 16, 0),
      },
    ],
  },
  {
    id: 'q-8',
    description: 'Please share the FY26 budget board pack along with the supporting variance commentary.',
    status: 'Open',
    requiresAttention: false,
    priority: 'Low',
    buyerId: 'b-northwind',
    buyerContactId: 'b-nor-bauer',
    buyerStageAtReport: 'CIM Sent',
    assigneeId: null,
    submittedAt: offsetDate(-11, 8, 50),
    lastActivityAt: offsetDate(-11, 8, 50),
    attachments: [],
    thread: [],
  },
  {
    id: 'q-9',
    description: 'Can you confirm whether the IP related to the Helios SaaS platform is owned outright or licensed from a third party?',
    status: 'Closed',
    requiresAttention: false,
    priority: 'Low',
    buyerId: 'b-aspire',
    buyerContactId: 'b-asp-arias',
    buyerStageAtReport: 'CIM Sent',
    assigneeId: 'u-joe',
    submittedAt: offsetDate(-21, 10, 4),
    lastActivityAt: offsetDate(-19, 14, 18),
    attachments: [],
    thread: [
      {
        id: 't-9-1',
        authorId: 'b-asp-arias',
        authorTeam: 'buyer',
        body: 'Thank you — that answers the question. Closing out on our side.',
        submittedAt: offsetDate(-19, 14, 18),
      },
      {
        id: 't-9-2',
        authorId: 'u-joe',
        authorTeam: 'seller',
        body:
          'All core IP for the Helios SaaS platform is wholly owned by the company. Patent register and trademark schedule are in /06-IP/Schedules/. Two minor open-source dependencies are catalogued in /06-IP/OSS-Inventory.pdf.',
        attachments: [
          { id: 'a-9-1', name: 'OSS-Inventory.pdf', kind: 'pdf', sizeKb: 612 },
        ],
        submittedAt: offsetDate(-20, 9, 15),
      },
      {
        id: 't-9-3',
        authorId: 'b-asp-arias',
        authorTeam: 'buyer',
        body: 'Please confirm whether any of the Helios SaaS platform IP is licensed from a third party.',
        submittedAt: offsetDate(-21, 10, 4),
      },
    ],
  },
  {
    id: 'q-10',
    description: 'Have any material customer contracts been renegotiated in the last twelve months?',
    status: 'Closed',
    requiresAttention: false,
    priority: 'No priority',
    buyerId: 'b-cobalt',
    buyerContactId: 'b-cob-kapoor',
    buyerStageAtReport: 'NDA Signed',
    assigneeId: 'u-sarah',
    submittedAt: offsetDate(-28, 12, 0),
    lastActivityAt: offsetDate(-25, 11, 0),
    attachments: [],
    thread: [
      {
        id: 't-10-1',
        authorId: 'u-sarah',
        authorTeam: 'seller',
        body:
          'Three material contracts were renegotiated in the past 12 months — Acme, Vertex, and Northstar. Summary memo and amended contracts are in /02-Commercial/Renegotiations/.',
        submittedAt: offsetDate(-25, 11, 0),
      },
    ],
  },
  {
    id: 'q-11',
    description: 'Is there a documented disaster-recovery plan for the European data centres?',
    status: 'Closed',
    requiresAttention: false,
    priority: 'No priority',
    buyerId: 'b-helia',
    buyerContactId: 'b-hel-pham',
    buyerStageAtReport: 'NDA Signed',
    assigneeId: 'u-michael',
    submittedAt: offsetDate(-32, 9, 30),
    lastActivityAt: offsetDate(-30, 17, 22),
    attachments: [],
    thread: [
      {
        id: 't-11-1',
        authorId: 'u-michael',
        authorTeam: 'seller',
        body: 'Yes — the DR plan covers the Frankfurt and Dublin sites with a 4-hour RPO and 12-hour RTO. Latest version is in /07-Technology/DR/DR-Plan-Mar-2026.pdf.',
        attachments: [
          { id: 'a-11-1', name: 'DR-Plan-Mar-2026.pdf', kind: 'pdf', sizeKb: 1850 },
        ],
        submittedAt: offsetDate(-30, 17, 22),
      },
    ],
  },
  // Assigned-to-other-people open questions (hidden by default filter)
  {
    id: 'q-12',
    description: 'Can you provide a breakdown of FY25 capex by category, split between maintenance and growth?',
    status: 'Open',
    requiresAttention: false,
    priority: 'Low',
    buyerId: 'b-catalyst',
    buyerContactId: 'b-cat-roussel',
    buyerStageAtReport: 'CIM Sent',
    assigneeId: 'u-priya',
    submittedAt: offsetDate(-4, 14, 0),
    lastActivityAt: offsetDate(-4, 14, 0),
    attachments: [],
    thread: [],
  },
  {
    id: 'q-13',
    description: 'Has the company experienced any cyber-security incidents in the past 24 months?',
    status: 'Open',
    requiresAttention: true,
    priority: 'Mid',
    buyerId: 'b-pacific',
    buyerContactId: 'b-pac-okada',
    buyerStageAtReport: 'NDA Out',
    assigneeId: 'u-david',
    submittedAt: offsetDate(-2, 8, 55),
    lastActivityAt: offsetDate(-2, 8, 55),
    attachments: [],
    thread: [],
  },
  {
    id: 'q-14',
    description: 'Please share the ESG report and any third-party assurance over Scope 1 and 2 emissions.',
    status: 'Open',
    requiresAttention: false,
    priority: 'No priority',
    buyerId: 'b-optera',
    buyerContactId: 'b-opt-sutton',
    buyerStageAtReport: 'Contacted',
    assigneeId: 'u-anna',
    submittedAt: offsetDate(-7, 13, 12),
    lastActivityAt: offsetDate(-7, 13, 12),
    attachments: [
      { id: 'a-14-1', name: 'ESG-Disclosure-FY25.pdf', kind: 'pdf', sizeKb: 2150 },
    ],
    thread: [],
  },
];

export const SEED_BUYER_QUESTIONS_DATA: BuyerQuestion[] = SEED_BUYER_QUESTIONS;

// ── FAQ seeds ──────────────────────────────────────────────────────────────

const SEED_FAQS: FAQ[] = [
  {
    id: 'f-1',
    question: 'When will the management presentation slot for shortlisted buyers be confirmed?',
    answer:
      'Management presentations will be confirmed within 5 business days of buyers being shortlisted. Sessions will run between 15 June and 3 July 2026, held in person in London with optional dial-in.',
    stage: 'Shortlisted',
    createdAt: offsetDate(-2, 11, 0),
    reporterId: 'u-joe',
    viewerCount: 6,
  },
  {
    id: 'f-2',
    question: 'What is the timeline for Round 2 bid submissions?',
    answer:
      'Round 2 bids are due 17 July 2026 at 17:00 BST. Detailed instructions including bid-letter template will be distributed via the data room one week prior.',
    stage: 'Management Presentation',
    createdAt: offsetDate(-5, 14, 30),
    reporterId: 'u-sarah',
    viewerCount: 4,
  },
  {
    id: 'f-3',
    question: 'How is recurring revenue defined for the purposes of the CIM?',
    answer:
      'Recurring revenue is defined as contracted subscription, support and managed-service revenue under contracts of 12+ months. One-off implementation and professional-service fees are excluded.',
    stage: 'CIM Sent',
    createdAt: offsetDate(-9, 9, 15),
    reporterId: 'u-priya',
    viewerCount: 11,
    attachments: [
      { id: 'a-f3-1', name: 'Recurring-Revenue-Definition.pdf',  kind: 'pdf',   sizeKb: 184 },
      { id: 'a-f3-2', name: 'RR-Methodology-Memo.docx',          kind: 'word',  sizeKb: 96  },
      { id: 'a-f3-3', name: 'RR-Audit-Trail-FY25.xlsx',          kind: 'excel', sizeKb: 412 },
    ],
  },
  {
    id: 'f-4',
    question: 'What materials will be made available at the IOI stage?',
    answer:
      'IOI-stage buyers will receive the full CIM, latest audited accounts (FY23–FY25), a Q&A document of frequently asked questions, and access to a curated subset of the data room.',
    stage: 'IOI Received',
    createdAt: offsetDate(-14, 16, 0),
    reporterId: 'u-michael',
    viewerCount: 8,
  },
  {
    id: 'f-5',
    question: 'Will sellers consider unsolicited offers ahead of the formal Round 2 deadline?',
    answer:
      'Sellers will only consider offers submitted through the formal process. Buyers wishing to indicate enhanced terms ahead of Round 2 should contact their Datasite-assigned banker directly.',
    stage: 'Shortlisted',
    createdAt: offsetDate(-16, 10, 45),
    reporterId: 'u-joe',
    viewerCount: 3,
  },
  {
    id: 'f-6',
    question: 'When is the NDA expected to be returned after distribution?',
    answer:
      'NDAs should be executed and returned within 5 business days of distribution. Extension requests should be made in writing to the lead banker.',
    stage: 'NDA Out',
    createdAt: offsetDate(-25, 13, 22),
    reporterId: 'u-sarah',
    viewerCount: 14,
    attachments: [
      { id: 'a-f6', name: 'NDA-Template-v3.docx', kind: 'word', sizeKb: 84 },
    ],
  },
  {
    id: 'f-7',
    question: 'What level of management access will be granted at the diligence stage?',
    answer:
      'Shortlisted buyers will be granted access to functional management (CFO, CRO, CTO) during scheduled diligence sessions. CEO access will be reserved for final-round bidders.',
    stage: 'Final Round',
    createdAt: offsetDate(-30, 11, 0),
    reporterId: 'u-michael',
    viewerCount: 2,
  },
  {
    id: 'f-8',
    question: 'How are NDAs distributed to interested parties?',
    answer:
      'NDAs are distributed through Datasite Outreach following the buyer signing in to the buyer portal. The NDA is auto-populated with company information from the IOI form.',
    stage: 'Contacted',
    createdAt: offsetDate(-42, 9, 0),
    reporterId: 'u-anna',
    viewerCount: 19,
  },
];

export const SEED_FAQS_DATA: FAQ[] = SEED_FAQS;

// ── Default-sort utility for buyer questions ────────────────────────────────
// Default order:
//   1. Requires attention: true before false
//   2. Buyer anchor: true before false
//   3. Priority: High → Mid → Low → No priority
//   4. Buyer stage: descending (later stage first)
//   5. Last activity: oldest first
export function defaultBuyerQuestionSort(a: BuyerQuestion, b: BuyerQuestion): number {
  if (a.requiresAttention !== b.requiresAttention) return a.requiresAttention ? -1 : 1;
  const ba = buyerById(a.buyerId);
  const bb = buyerById(b.buyerId);
  const aAnchor = ba?.isAnchor ?? false;
  const bAnchor = bb?.isAnchor ?? false;
  if (aAnchor !== bAnchor) return aAnchor ? -1 : 1;
  const pa = priorityRank(a.priority);
  const pb = priorityRank(b.priority);
  if (pa !== pb) return pa - pb;
  const sa = ba ? stageRank(ba.stage) : -1;
  const sb = bb ? stageRank(bb.stage) : -1;
  if (sa !== sb) return sb - sa;
  return new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime();
}

export function attentionAvailableCount(
  questions: BuyerQuestion[],
): number {
  // Total count of open buyer questions that require attention — the
  // headline number surfaced on the nav badge and the table-header
  // attention chip. Not scoped to "assigned to me" so the figure on
  // the badge matches what a viewer counts in the table.
  return questions.filter(
    (q) => q.requiresAttention && q.status === 'Open',
  ).length;
}
