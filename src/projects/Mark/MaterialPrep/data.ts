// Seed data for the Material Prep prototype.
// Deal: Project Atlas — sell-side, industrial sector, mid-market.
// 50 buyers in the universe (30 financial, 20 strategic).

export type DocType = 'Teaser' | 'CIM' | 'Process Letter' | 'NDA' | 'Mgmt. presentation docs';
export type BuyerTag = 'Generic' | 'Type-specific' | 'Buyer-specific';
/** Buyers who haven't been classified yet show as 'Unassigned' — they
 *  fall through any type-specific document scoping until a type is set. */
export type BuyerType = 'Financial' | 'Strategic' | 'Unassigned';
export type Stage =
  | 'Long list'
  | 'Outreach sent'
  | 'NDA out'
  | 'NDA signed'
  | 'CIM out'
  | 'IOI received'
  | 'Mgmt pres'
  | 'Diligence';

export const STAGES: Stage[] = [
  'Long list',
  'Outreach sent',
  'NDA out',
  'NDA signed',
  'CIM out',
  'IOI received',
  'Mgmt pres',
  'Diligence',
];

export interface Buyer {
  id: string;
  name: string;
  type: BuyerType;
  stage: Stage;
  ndaStatus: 'None' | 'Sent' | 'Under Negotiation' | 'Signed' | 'Declined';
  /** Anchor buyers get sorted to the top of buyer lists. */
  anchor: boolean;
}

const FINANCIAL_NAMES = [
  'Project Atlas Capital',
  'Bayhill Capital',
  'Vector Equity Partners',
  'Cascade PE',
  'Ironbridge Partners',
  'Sterling Capital Group',
  'Crescent Capital Holdings',
  'Greystone Equity',
  'Pinnacle Industrial Fund',
  'Redwood Capital Partners',
  'Thornbury PE',
  'Harbourstone Equity',
  'Larkspur Capital',
  'Monarch Industrial Partners',
  'Northgate Equity',
  'Oakhaven Capital',
  'Quartermill Partners',
  'Ridgemont PE',
  'Saltwater Equity',
  'Tidewater Industrial Capital',
  'Underwood Partners',
  'Valemont PE',
  'Westbrook Equity',
  'Yardley Capital Group',
  'Zenith Industrial Partners',
  'Ashford PE',
  'Blackthorn Capital',
  'Cedarbrook Equity',
  'Dunmore Industrial Partners',
  'Evermore Capital',
];

const STRATEGIC_NAMES = [
  'Meridian Industrial Partners',
  'Crescent Strategic Holdings',
  'Northstar Industries',
  'Lockwood Holdings',
  'Apex Industrial Group',
  'Heritage Strategic',
  'Beacon Industrial',
  'Continental Manufacturing Holdings',
  'Drayton Group',
  'Eastman Industrial Holdings',
  'Falcon Heavy Industries',
  'Granger Manufacturing',
  'Holloway Industrial',
  'Ironwood Holdings',
  'Jackson Strategic Group',
  'Kingsbridge Industrial',
  'Lattimer Holdings',
  'Mansfield Industrial',
  'Norwood Strategic',
  'Pemberton Industrial Group',
];

// Deterministic stage distribution — keeps the prototype reproducible.
// Aim: ~10 still in Long list / Outreach sent, ~22 at CIM out (matches live counts),
// ~9 strategic CIM out, etc. Project Atlas Capital is the NDA red-line target.
function seedBuyers(): Buyer[] {
  const buyers: Buyer[] = [];

  FINANCIAL_NAMES.forEach((name, i) => {
    let stage: Stage;
    let ndaStatus: Buyer['ndaStatus'];
    if (i === 0) {
      // Project Atlas Capital — under NDA negotiation.
      stage = 'NDA out';
      ndaStatus = 'Under Negotiation';
    } else if (i < 4) {
      stage = 'Diligence';
      ndaStatus = 'Signed';
    } else if (i < 8) {
      stage = 'Mgmt pres';
      ndaStatus = 'Signed';
    } else if (i < 12) {
      stage = 'IOI received';
      ndaStatus = 'Signed';
    } else if (i < 20) {
      stage = 'CIM out';
      ndaStatus = 'Signed';
    } else if (i < 24) {
      stage = 'NDA signed';
      ndaStatus = 'Signed';
    } else if (i < 27) {
      stage = 'NDA out';
      ndaStatus = 'Sent';
    } else {
      stage = 'Outreach sent';
      ndaStatus = 'None';
    }
    buyers.push({ id: `f-${i + 1}`, name, type: 'Financial', stage, ndaStatus, anchor: false });
  });

  STRATEGIC_NAMES.forEach((name, i) => {
    let stage: Stage;
    let ndaStatus: Buyer['ndaStatus'];
    if (i < 2) {
      stage = 'Diligence';
      ndaStatus = 'Signed';
    } else if (i < 5) {
      stage = 'Mgmt pres';
      ndaStatus = 'Signed';
    } else if (i < 9) {
      stage = 'CIM out';
      ndaStatus = 'Signed';
    } else if (i < 13) {
      stage = 'NDA signed';
      ndaStatus = 'Signed';
    } else if (i < 16) {
      stage = 'NDA out';
      ndaStatus = 'Sent';
    } else if (i < 18) {
      stage = 'Outreach sent';
      ndaStatus = 'None';
    } else {
      stage = 'Long list';
      ndaStatus = 'None';
    }
    buyers.push({ id: `s-${i + 1}`, name, type: 'Strategic', stage, ndaStatus, anchor: false });
  });

  return buyers;
}

export const ALL_BUYERS: Buyer[] = (() => {
  const list = seedBuyers();
  // Inject a couple of "Unassigned" buyers in active stages so the Needs-
  // attention surface always has a Type A issue to demonstrate.
  const unassign = (id: string) => {
    const b = list.find((x) => x.id === id);
    if (b) b.type = 'Unassigned';
  };
  unassign('f-9');   // Pinnacle Industrial Fund (NDA signed stage)
  unassign('s-7');   // Beacon Industrial (CIM out stage)
  // Mark a handful of buyers as anchor buyers — these surface first in
  // any list, regardless of alphabetical order.
  const anchor = (id: string) => {
    const b = list.find((x) => x.id === id);
    if (b) b.anchor = true;
  };
  anchor('f-1');  // Project Atlas Capital
  anchor('f-7');  // Crescent Capital Holdings
  anchor('s-1');  // Meridian Industrial Partners
  anchor('s-2');  // Crescent Strategic Holdings
  return list;
})();

// Project users (deal team) — mirrors Joe's tracker assignee styling. ───
export interface ProjectUser {
  id: string;
  first: string;
  last: string;
  color: string;
}

export const PROJECT_USERS: ProjectUser[] = [
  { id: 'u-sc', first: 'Sarah',   last: 'Chen',    color: '#191919' },
  { id: 'u-mw', first: 'Marcus',  last: 'Webb',    color: '#3A3A3A' },
  { id: 'u-ps', first: 'Priya',   last: 'Sharma',  color: '#4E4E4D' },
  { id: 'u-ac', first: 'Atlas',   last: 'Counsel', color: '#7A7A78' },
];

export function userById(id: string): ProjectUser | undefined {
  return PROJECT_USERS.find((u) => u.id === id);
}
export function userInitials(u: ProjectUser): string {
  return `${u.first[0]}${u.last[0]}`;
}

// Documents ────────────────────────────────────────────────────────────

export interface DocVersion {
  version: string;        // 'v1', 'v2', 'v3 (draft)'
  uploadedAt: string;     // ISO date
  uploaderId: string;     // ProjectUser id
  liveForBuyers: string[]; // buyer ids who can see this version in their portal
  changeSummary?: string;
}

/** Technical file format — drives the file-type icon in the table. */
export type FileFormat = 'pdf' | 'docx' | 'xlsx' | 'pptx';

export interface Document {
  id: string;
  name: string;
  type: DocType;
  tag: BuyerTag;
  tagDetail?: string;       // e.g. "Financial buyers" or "Project Atlas Capital"
  scopedBuyerIds?: string[]; // buyers this doc applies to (when tag !== 'Generic')
  versions: DocVersion[];
  currentVersion: string;   // version id that's "live" — i.e. the active distributable
  format: FileFormat;       // technical file format of the underlying file
}

// helpers — get buyer ids by stage threshold for plausible "live in portal" counts.
const buyersAtOrBeyond = (stage: Stage): string[] => {
  const idx = STAGES.indexOf(stage);
  return ALL_BUYERS.filter((b) => STAGES.indexOf(b.stage) >= idx).map((b) => b.id);
};

const financialBuyersAtCimOut = ALL_BUYERS.filter(
  (b) => b.type === 'Financial' && STAGES.indexOf(b.stage) >= STAGES.indexOf('CIM out'),
).map((b) => b.id);

const strategicBuyersAtCimOut = ALL_BUYERS.filter(
  (b) => b.type === 'Strategic' && STAGES.indexOf(b.stage) >= STAGES.indexOf('CIM out'),
).map((b) => b.id);

const ndaSignedBuyers = ALL_BUYERS.filter((b) => b.ndaStatus === 'Signed').map((b) => b.id);
const ndaTouchedBuyers = ALL_BUYERS.filter(
  (b) => b.ndaStatus !== 'None',
).map((b) => b.id);

export const ALL_DOCUMENTS: Document[] = [
  {
    id: 'doc-teaser',
    name: 'Project Atlas — Teaser (Financial)',
    type: 'Teaser',
    tag: 'Type-specific',
    tagDetail: 'Financial buyers',
    scopedBuyerIds: ALL_BUYERS.filter((b) => b.type === 'Financial').map((b) => b.id),
    versions: [
      { version: 'v1', uploadedAt: '2026-04-02', uploaderId: 'u-sc', liveForBuyers: [] },
      { version: 'v2', uploadedAt: '2026-04-14', uploaderId: 'u-sc', liveForBuyers: [], changeSummary: 'Updated FY25 financial highlights' },
      {
        version: 'v3',
        uploadedAt: '2026-04-23',
        uploaderId: 'u-mw',
        liveForBuyers: buyersAtOrBeyond('Outreach sent').filter((id) => {
          const b = ALL_BUYERS.find((x) => x.id === id);
          return b?.type === 'Financial';
        }),
        changeSummary: 'Final teaser — 18% growth claim and updated transaction perimeter',
      },
    ],
    currentVersion: 'v3',
    format: 'pdf',
  },
  {
    id: 'doc-process-letter',
    name: 'Process Letter — Phase 1',
    type: 'Process Letter',
    tag: 'Generic',
    versions: [
      {
        version: 'v1',
        uploadedAt: '2026-04-25',
        uploaderId: 'u-sc',
        liveForBuyers: buyersAtOrBeyond('NDA out'),
        changeSummary: 'Initial issue — IOI deadline 23 May',
      },
    ],
    currentVersion: 'v1',
    format: 'docx',
  },
  {
    id: 'doc-cim-financial',
    name: 'CIM — Financial buyers',
    type: 'CIM',
    tag: 'Type-specific',
    tagDetail: 'Financial buyers',
    scopedBuyerIds: ALL_BUYERS.filter((b) => b.type === 'Financial').map((b) => b.id),
    versions: [
      { version: 'v1', uploadedAt: '2026-04-08', uploaderId: 'u-mw', liveForBuyers: [] },
      {
        version: 'v2',
        uploadedAt: '2026-04-30',
        uploaderId: 'u-mw',
        liveForBuyers: financialBuyersAtCimOut,
        changeSummary: 'Refined return profile and revised customer concentration disclosure',
      },
      {
        version: 'v3',
        uploadedAt: '2026-05-18',
        uploaderId: 'u-ps',
        liveForBuyers: financialBuyersAtCimOut,
        changeSummary: '12 edits across 3 sections — updated FY25 financials, refreshed mgmt org chart, expanded synergy framing',
      },
    ],
    currentVersion: 'v3',
    format: 'pdf',
  },
  {
    id: 'doc-cim-strategic',
    name: 'CIM — Strategic buyers',
    type: 'CIM',
    tag: 'Type-specific',
    tagDetail: 'Strategic buyers',
    scopedBuyerIds: ALL_BUYERS.filter((b) => b.type === 'Strategic').map((b) => b.id),
    versions: [
      { version: 'v1', uploadedAt: '2026-04-08', uploaderId: 'u-mw', liveForBuyers: [] },
      {
        version: 'v2',
        uploadedAt: '2026-04-30',
        uploaderId: 'u-mw',
        liveForBuyers: strategicBuyersAtCimOut,
        changeSummary: 'Strategic-tilt: deeper product overlap and customer-base analysis',
      },
    ],
    currentVersion: 'v2',
    format: 'pdf',
  },
  {
    id: 'doc-nda-mutual',
    name: 'NDA — Mutual Standard',
    type: 'NDA',
    tag: 'Generic',
    versions: [
      {
        version: 'v1',
        uploadedAt: '2026-04-20',
        uploaderId: 'u-sc',
        liveForBuyers: ndaTouchedBuyers,
        changeSummary: 'Standard mutual NDA — 2-year term, no non-solicit carve-out',
      },
    ],
    currentVersion: 'v1',
    format: 'docx',
  },
  {
    id: 'doc-nda-atlas',
    name: 'NDA — Project Atlas Capital (red-lined)',
    type: 'NDA',
    tag: 'Buyer-specific',
    tagDetail: 'Project Atlas Capital',
    scopedBuyerIds: ['f-1'],
    versions: [
      {
        version: 'v1',
        uploadedAt: '2026-05-04',
        uploaderId: 'u-sc',
        liveForBuyers: ['f-1'],
        changeSummary: 'Mutual Standard sent to Atlas counsel',
      },
      {
        version: 'v2',
        uploadedAt: '2026-05-12',
        uploaderId: 'u-ac',
        liveForBuyers: [],
        changeSummary: '5 red-lined changes — term, non-solicit, jurisdiction, residuals, definitions',
      },
    ],
    currentVersion: 'v2',
    format: 'docx',
  },
  {
    id: 'doc-fin-summary',
    name: 'Financial model summary',
    type: 'Mgmt. presentation docs',
    tag: 'Generic',
    versions: [
      {
        version: 'v2',
        uploadedAt: '2026-05-10',
        uploaderId: 'u-ps',
        liveForBuyers: ndaSignedBuyers,
        changeSummary: 'Tagged for Q&A — supporting exhibit on FY25 quality of earnings',
      },
    ],
    currentVersion: 'v2',
    format: 'xlsx',
  },
  {
    id: 'doc-mgmt-bios',
    name: 'Management bios deck',
    type: 'Mgmt. presentation docs',
    tag: 'Generic',
    versions: [
      {
        version: 'v1',
        uploadedAt: '2026-05-06',
        uploaderId: 'u-sc',
        liveForBuyers: ndaSignedBuyers,
        changeSummary: 'Bios + tenure for top 8 executives — used in mgmt presentation prep',
      },
    ],
    currentVersion: 'v1',
    format: 'pptx',
  },
];

// AI Review findings ───────────────────────────────────────────────────

export type Severity = 'info' | 'warning' | 'risk';

export interface AIFinding {
  id: string;
  severity: Severity;
  title: string;
  quote: string;
  suggestion: string;
}

export interface AIReviewSection {
  heading: string;
  body: string;
}

export interface AIReviewSet {
  context: string;
  summary: string;
  /** Structured analysis grouped by the standard CIM headings. When
   *  present, the panel renders these instead of the findings list. */
  sections?: AIReviewSection[];
  findings: AIFinding[];
}

/** Canonical headings the AI review uses when analysing a CIM. */
export const CIM_ANALYSIS_HEADINGS = [
  'Executive summary',
  'Strategic rationale',
  'Investment highlights & risks',
  'Market overview & competitive landscape',
  'Management team overview',
  'Product / service offering summary',
  'Historical financial performance',
  'Management forecast',
  'Missing information',
] as const;

// helper — assemble a CIM review set from a per-scope section overlay.
function cimReview(
  context: string,
  summary: string,
  overrides: Partial<Record<typeof CIM_ANALYSIS_HEADINGS[number], string>>,
): AIReviewSet {
  // Baseline body for each section — overrides replace specific headings
  // with scope-tailored content. Anything unspecified falls back to the
  // generic baseline so every review is "complete" against the rubric.
  const baseline: Record<typeof CIM_ANALYSIS_HEADINGS[number], string> = {
    'Executive summary':
      'Project Atlas is a mid-market industrial automation business generating $548M of FY25 revenue at a 20.4% EBITDA margin, serving Fortune 500 customers across North America and EMEA with a 3-year organic revenue CAGR of 18%.',
    'Strategic rationale':
      'The CIM positions Atlas as a high-quality, recurring-revenue automation platform with cross-sell, footprint-consolidation, and software-attach upside available to both financial and strategic acquirers.',
    'Investment highlights & risks':
      'Highlights include a 90%+ recurring software-attach model, a blue-chip customer base, and structural automation tailwinds. Risks include top-10 customer concentration at 28%, a recent CFO transition, and a modest historical M&A track record.',
    'Market overview & competitive landscape':
      'The global industrial automation market is sized at ~$290B, growing 7% per annum. Atlas competes with NorthWind, Acme Industrial, and BetaPak; the CIM differentiates Atlas via mission-critical workflow integration and a sticky platform layer.',
    'Management team overview':
      'CEO Anita Park (joined 2017), COO Ana Bremmer (2018), and incoming CFO Helena Park (March 2026). The recent CFO transition is well-flagged with documented handover; the broader leadership bench is stable.',
    'Product / service offering summary':
      'Three lines: factory automation hardware (52% of FY25 revenue), platform software & analytics (31% — 90%+ recurring), and managed services (17%). Software-attach is growing ~14% per annum, lifting blended margins.',
    'Historical financial performance':
      'FY22–FY25 revenue CAGR of 18% organic, EBITDA margin expansion from 17.4% to 20.4%, and FY25 FCF conversion of ~62%. Net working capital has trended favourably as the software mix rises.',
    'Management forecast':
      'Management projects $620–650M FY26 revenue and 21–22% EBITDA margins, anchored on a $185M booked backlog and pricing actions taken in Q4 FY25.',
    'Missing information':
      'Customer concentration sensitivity, ESG / Scope 1+2 emissions disclosure, capex split (maintenance vs growth), and quarterly net working capital seasonality are absent and will likely be diligence requests.',
  };
  return {
    context,
    summary,
    sections: CIM_ANALYSIS_HEADINGS.map((h) => ({ heading: h, body: overrides[h] ?? baseline[h] })),
    findings: [],
  };
}

// Per-scope review outputs for the Financial CIM draft. Each scope keeps
// the baseline rubric and overlays scope-specific framing for the headings
// where the perspective genuinely matters.
export const AI_REVIEW_BY_DOC: Record<string, {
  generic: AIReviewSet;
  byType: Record<'Financial' | 'Strategic', AIReviewSet>;
  byBuyer: Record<string, AIReviewSet>;
}> = {
  'doc-cim-financial': {
    generic: cimReview(
      'General review',
      'Strong narrative arc with a clean executive summary and a credible management forecast. Two cross-document consistency issues and one disclosure gap are worth resolving before distribution.',
      {
        'Strategic rationale':
          'The CIM positions Atlas as a high-quality, recurring-revenue automation platform with operational and revenue synergy potential. The synergy framing reads slightly stronger than typical for a balanced rationale — consider toning it for the financial variant.',
      },
    ),
    byType: {
      Financial: cimReview(
        'By type — Financial / PE perspective',
        'Returns profile is tightly framed but several LBO-relevant disclosures are thin. Expect financial buyers to push on FCF conversion mechanics and management equity rollover.',
        {
          'Investment highlights & risks':
            'Highlights from a sponsor lens: recurring-revenue platform with EBITDA expansion, attractive FCF conversion at 62%, and a stable management bench. Risks: customer concentration (28% top-10), NWC seasonality not disclosed, and capex split not broken out.',
          'Historical financial performance':
            '18% organic CAGR is credible against the disclosed backlog. Margin expansion is real but driven materially by mix shift; LBO modellers will want a like-for-like view excluding software-attach to underwrite the multiple.',
          'Management forecast':
            'Forecast assumes pricing actions hold and software-attach continues at trend. PE diligence will likely re-base growth to a 12–14% CAGR for downside-case modelling and stress-test the $185M backlog.',
          'Missing information':
            'For an LBO model: split maintenance vs growth capex, provide quarterly NWC seasonality, customer cohort retention metrics, and management equity-rollover willingness. Customary disclosures for PE-marketed CIMs.',
        },
      ),
      Strategic: cimReview(
        'By type — Strategic / industrial perspective',
        'Synergy framing is appropriately strong, but integration-risk disclosures are sparse. Strategic buyers will want a clearer view of IT systems landscape, customer overlap, and product adjacencies.',
        {
          'Strategic rationale':
            'Atlas\' platform layer and customer base align well with mid-mkt automation strategics — clear cross-sell and footprint-consolidation logic. The synergy framing in the CIM lands well for this audience.',
          'Investment highlights & risks':
            'Highlights from a strategic lens: portable software platform, blue-chip customer base, geographic footprint extension. Risks: integration complexity is hard to assess from the CIM, customer overlap with named strategics not addressed.',
          'Market overview & competitive landscape':
            'Strategic readers will benchmark Atlas against their own portfolio — the CIM\'s peer set is appropriate but adjacencies (e.g. industrial IoT, predictive maintenance SaaS) are not surfaced. Consider an adjacencies map for the strategic variant.',
          'Missing information':
            'For a strategic acquirer: IT systems / ERP description, anonymised customer overlap tiering, product roadmap with named adjacencies, and headcount-by-function for integration planning.',
        },
      ),
    },
    byBuyer: {
      'f-1': cimReview(
        'By specific buyer — Project Atlas Capital',
        'Atlas Capital has historically passed on mid-market industrials lacking ESG disclosure and labour-relations transparency. Two gaps in the CIM map directly to their prior decline rationale.',
        {
          'Investment highlights & risks':
            'Atlas Capital weights ESG and labour exposure heavily in IC scoring. Strong recurring-revenue mix and customer quality will resonate; the absence of ESG baseline and union/non-union mix are likely to be IOI-blocking gaps.',
          'Management team overview':
            'Atlas Capital previously raised concerns on industrials with founder-CEO concentration. Anita Park\'s 9-year tenure plus the broader bench presented here should land well, though the CFO transition will draw a question.',
          'Missing information':
            'Atlas Capital-specific gaps: ESG / Scope 1+2 emissions baseline (their LPs require this), labour relations and union exposure summary, and a tighter peer comp set focused on mid-mkt automation rather than broad industrials.',
        },
      ),
      'f-7': cimReview(
        'By specific buyer — Crescent Capital Holdings',
        'Crescent typically requests a 5-year normalised P&L and an FCF conversion ratio for their IC paper. The current CIM does not surface these in a Crescent-friendly format.',
        {
          'Historical financial performance':
            'Crescent\'s IC template requires a 5-year normalised P&L, restated for one-offs and FX. The CIM\'s FY22–FY25 view is helpful but will be re-cut by Crescent\'s analyst — consider including a normalised view directly.',
          'Management forecast':
            'Crescent\'s IC paper tracks FCF / EBITDA conversion as a headline metric. Add an explicit FCF conversion ratio to the forecast section to anchor their IC discussion.',
          'Missing information':
            'Crescent-specific: 5-year normalised P&L, explicit FCF / EBITDA conversion ratio, and a sensitivity table on top-customer churn (their IC has flagged this in adjacent deals).',
        },
      ),
    },
  },
};

// NDA red-line thread ──────────────────────────────────────────────────

export type RedlineStatus = 'pending' | 'accepted' | 'rejected';

export interface RedlineChange {
  id: string;
  clause: string;            // section reference
  title: string;             // short heading for the change
  original: string;          // current text
  proposed: string;          // buyer's edit
  rationale: string;         // why the buyer suggests it
  status: RedlineStatus;
}

export const ATLAS_REDLINES: RedlineChange[] = [
  {
    id: 'rl-1',
    clause: 'Clause 4.2 — Term',
    title: 'Reduce confidentiality term from 2 years to 18 months',
    original:
      'The confidentiality obligations herein shall survive for a period of two (2) years from the date of disclosure.',
    proposed:
      'The confidentiality obligations herein shall survive for a period of eighteen (18) months from the date of disclosure.',
    rationale: 'Atlas standard for mid-mkt industrials. They will not sign 2 yr.',
    status: 'pending',
  },
  {
    id: 'rl-2',
    clause: 'Clause 6.1 — Non-solicit',
    title: 'Carve-out for general advertising and recruiters',
    original:
      'For a period of 12 months, the Recipient shall not solicit any employee of the Disclosing Party.',
    proposed:
      'For a period of 12 months, the Recipient shall not solicit any employee of the Disclosing Party, provided that general public advertising and engagement of third-party recruiters not directed at specific employees shall not constitute solicitation.',
    rationale: 'Customary carve-out — Atlas applies this on every deal.',
    status: 'pending',
  },
  {
    id: 'rl-3',
    clause: 'Clause 9.4 — Jurisdiction',
    title: 'Change governing law from New York to Delaware',
    original: 'This Agreement shall be governed by and construed under the laws of the State of New York.',
    proposed: 'This Agreement shall be governed by and construed under the laws of the State of Delaware.',
    rationale: 'Atlas fund domicile and most portfolio docs use Delaware.',
    status: 'pending',
  },
  {
    id: 'rl-4',
    clause: 'Clause 7.3 — Residuals',
    title: 'Add a residuals clause',
    original: '',
    proposed:
      'Nothing in this Agreement shall restrict the Recipient from using Residuals — defined as information retained in the unaided memory of personnel who have had access to the Confidential Information — for any purpose, provided that no Confidential Information is disclosed in such use.',
    rationale: 'Standard PE residuals provision.',
    status: 'pending',
  },
  {
    id: 'rl-5',
    clause: 'Definitions §1 — Confidential Information',
    title: 'Tighten definition to exclude information independently developed',
    original:
      'Confidential Information means all information disclosed by the Disclosing Party, whether oral, written, or otherwise.',
    proposed:
      'Confidential Information means all information disclosed by the Disclosing Party, excluding information that (a) is or becomes publicly available through no fault of the Recipient, (b) was known to the Recipient prior to disclosure, or (c) is independently developed by the Recipient without reference to the Confidential Information.',
    rationale: 'Standard definitional carve-outs. Atlas counsel marks these on every NDA.',
    status: 'pending',
  },
];

export interface NDAThreadEvent {
  id: string;
  ts: string;        // ISO date
  actor: string;
  kind: 'sent' | 'redlined' | 'note' | 'escalated' | 'response' | 'signed';
  text: string;
}

export const ATLAS_THREAD: NDAThreadEvent[] = [
  {
    id: 't-1',
    ts: '2026-05-04',
    actor: 'Sarah Chen',
    kind: 'sent',
    text: 'Sent v1 (Mutual Standard) to Atlas counsel — 2 yr term, no carve-out.',
  },
  {
    id: 't-2',
    ts: '2026-05-12',
    actor: 'Atlas counsel',
    kind: 'redlined',
    text: 'Returned v2 with 5 proposed changes across term, non-solicit, jurisdiction, residuals, and definitions.',
  },
  {
    id: 't-3',
    ts: '2026-05-18',
    actor: 'Marcus Webb',
    kind: 'note',
    text: 'Initial read: term reduction and residuals are firm rejects per our prior playbook — escalate.',
  },
];

// Helpers ──────────────────────────────────────────────────────────────
export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// Treat "today" as the prototype's reference date so the seed data shows
// stable relative times in every demo run.
const REFERENCE_NOW = new Date('2026-05-20T10:00:00Z').getTime();

export function fmtRelative(iso: string): string {
  const d = new Date(iso).getTime();
  const days = Math.round((REFERENCE_NOW - d) / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return 'last week';
  if (days < 30) return `${Math.round(days / 7)} weeks ago`;
  if (days < 60) return 'last month';
  return `${Math.round(days / 30)} months ago`;
}

/** Active buyers for a document — those in its scope, excluding any in
 *  pre-engagement stages (Long list). For Generic, scope is all buyers. */
export function applicableBuyerIds(doc: Document): string[] {
  const inScope = doc.tag === 'Generic'
    ? ALL_BUYERS.map((b) => b.id)
    : doc.scopedBuyerIds ?? [];
  return inScope.filter((id) => {
    const b = ALL_BUYERS.find((x) => x.id === id);
    return b && b.stage !== 'Long list';
  });
}

/** Buyers with current-version access (live in their portal). */
export function availableBuyerIds(doc: Document): string[] {
  const current = doc.versions.find((v) => v.version === doc.currentVersion);
  return current ? current.liveForBuyers : [];
}

/** Buyers who have actually opened the document at least once.
 *  Deterministic subset of the "available to" list — seeded per-doc so
 *  the count stays stable across renders. */
export function seenByBuyerIds(doc: Document): string[] {
  const live = availableBuyerIds(doc);
  if (live.length === 0) return [];
  // Doc-id-driven hash so different docs surface different counts.
  const seed = doc.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  // ~50–80% of live buyers, with a per-doc offset so the ones who've seen
  // it aren't always the same slice.
  const ratio = 0.5 + (seed % 31) / 100;
  const take = Math.max(0, Math.min(live.length, Math.round(live.length * ratio)));
  const offset = seed % Math.max(1, live.length);
  const seen: string[] = [];
  for (let i = 0; i < take; i++) {
    seen.push(live[(offset + i) % live.length]);
  }
  return seen;
}

// Requires-attention issues ───────────────────────────────────────────
export type IssueKind = 'untyped-buyers' | 'type-coverage-gap';

export interface Issue {
  id: string;
  kind: IssueKind;
  /** Short title shown as the row heading in the panel. */
  title: string;
  /** Plain-language body explaining the issue and impact. */
  detail: string;
  /** Buyers this issue affects — used to render the chip rollup. */
  buyerIds: string[];
  /** Optional doc type the issue centres on (Type B issues). */
  docType?: DocType;
}

const ACTIVE_BUYER = (b: Buyer) => b.stage !== 'Long list';

/** Render doc-type names naturally in body copy: keep CIM/NDA as
 *  initialisms, lowercase the rest. */
export function labelForDocType(t: DocType): string {
  if (t === 'CIM' || t === 'NDA') return t;
  return t.toLowerCase();
}

export function computeIssues(documents: Document[]): Issue[] {
  const issues: Issue[] = [];
  const activeBuyers = ALL_BUYERS.filter(ACTIVE_BUYER);

  // ── Type A — buyers without a type assigned, while at least one
  //    type-specific document exists in the materials list.
  const hasAnyTypeSpecific = documents.some((d) => d.tag === 'Type-specific');
  if (hasAnyTypeSpecific) {
    const untyped = activeBuyers.filter((b) => b.type === 'Unassigned');
    if (untyped.length > 0) {
      issues.push({
        id: 'issue-untyped',
        kind: 'untyped-buyers',
        title: `${untyped.length} buyer${untyped.length === 1 ? '' : 's'} missing a type`,
        detail:
          'You have type-specific documents in this deal, but these buyers don\'t have a financial or strategic type yet. They\'ll fall through type-scoped documents until you assign a type.',
        buyerIds: untyped.map((b) => b.id),
      });
    }
  }

  // ── Type B — per doc-type coverage gaps.
  // For each doc type, compute the set of active buyer ids covered by at
  // least one doc of that type. Compare to the active universe.
  const docTypes: DocType[] = ['Teaser', 'CIM', 'Process Letter', 'NDA'];
  for (const t of docTypes) {
    const docsOfType = documents.filter((d) => d.type === t);
    if (docsOfType.length === 0) continue; // No coverage at all isn't an issue — admin hasn't uploaded yet.
    const covered = new Set<string>();
    for (const d of docsOfType) {
      if (d.tag === 'Generic') {
        activeBuyers.forEach((b) => covered.add(b.id));
        break;
      }
      (d.scopedBuyerIds ?? []).forEach((id) => covered.add(id));
    }
    const uncovered = activeBuyers.filter((b) => !covered.has(b.id));
    if (uncovered.length > 0) {
      // Friendlier copy when only one doc exists for the type and it's
      // scoped to a single buyer type.
      const onlyDoc = docsOfType.length === 1 ? docsOfType[0] : null;
      let detail: string;
      if (onlyDoc && onlyDoc.tag === 'Type-specific') {
        detail = `The only ${labelForDocType(t)} document you have is scoped to ${onlyDoc.tagDetail?.toLowerCase()}, but ${uncovered.length} active buyer${uncovered.length === 1 ? '' : 's'} fall outside that scope.`;
      } else if (docsOfType.length === 1) {
        detail = `The only ${labelForDocType(t)} document covers some buyers but leaves ${uncovered.length} active buyer${uncovered.length === 1 ? '' : 's'} without an applicable ${labelForDocType(t)}.`;
      } else {
        detail = `Your ${labelForDocType(t)} documents cover ${covered.size} buyer${covered.size === 1 ? '' : 's'}, but ${uncovered.length} other active buyer${uncovered.length === 1 ? '' : 's'} aren't in scope for any of them.`;
      }
      issues.push({
        id: `issue-coverage-${t}`,
        kind: 'type-coverage-gap',
        title: `${t} coverage gap`,
        detail,
        buyerIds: uncovered.map((b) => b.id),
        docType: t,
      });
    }
  }

  return issues;
}
