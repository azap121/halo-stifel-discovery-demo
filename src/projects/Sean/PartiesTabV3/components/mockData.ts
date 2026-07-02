export type AccessLevel = 'hidden' | 'view' | 'download' | 'manage';
export type ColorScheme = 'purple' | 'coral' | 'teal' | 'gray';
export type PartyStatus = 'active' | 'invited' | 'pending';

export interface Member {
  id: string;
  name: string;
  email: string;
  status: PartyStatus;
}

export interface Party {
  id: string;
  label: string;
  function: string;
  side: 'internal' | 'external';
  colorScheme: ColorScheme;
  avatarInitials: string;
  memberCount: number;
  members: Member[];
  accessSummary: {
    sectionsVisible: number;
    sectionsTotal: number;
    hasExceptions: boolean;
    exceptionCount: number;
  };
  status: PartyStatus;
  statusTag: string;
  isFullAccess?: boolean;
  folderCount: number;
  docCount: number;
  lastActivity?: string;
}

export interface FolderNode {
  id: string;
  label: string;
  type: 'folder' | 'document';
  children?: FolderNode[];
  accessByParty: Record<string, AccessLevel>;
  hasException: boolean;
  exceptionDetail?: string;
}

export interface IndividualException {
  id: string;
  name: string;
  email: string;
  partyId: string | null;
  partyLabel: string | null;
  colorScheme: ColorScheme;
  accessNote: string;
  folderCount: number;
  documentCount: number;
  status: PartyStatus;
}

export const PARTIES: Party[] = [
  {
    id: 'deal-team',
    label: 'Coverage team',
    function: 'Internal admin',
    side: 'internal',
    colorScheme: 'teal',
    avatarInitials: 'DT',
    memberCount: 4,
    members: [
      { id: 'm1', name: 'Marcus Chen', email: 'marcus.chen@acme.com', status: 'active' },
      { id: 'm2', name: "Sarah O'Brien", email: 'sarah.obrien@acme.com', status: 'active' },
      { id: 'm3', name: 'James Park', email: 'james.park@acme.com', status: 'active' },
      { id: 'm4', name: 'Priya Sharma', email: 'priya.sharma@acme.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 8, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Full access',
    isFullAccess: true,
    folderCount: 44,
    docCount: 118,
    lastActivity: 'Updated permissions for Bidder A · 2 hr ago',
  },
  {
    id: 'clean-team',
    label: 'Clean team',
    function: 'Restricted internal',
    side: 'internal',
    colorScheme: 'coral',
    avatarInitials: 'CT',
    memberCount: 2,
    members: [
      { id: 'm5', name: 'Elena Torres', email: 'elena.torres@acme.com', status: 'active' },
      { id: 'm6', name: 'David Osei', email: 'david.osei@acme.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 7, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'View only',
    isFullAccess: false,
    folderCount: 36,
    docCount: 89,
    lastActivity: 'Opened Org Chart – Executive.pdf · Yesterday',
  },
  {
    id: 'bidder-a',
    label: 'Bidder A',
    function: 'Corp dev + advisors',
    side: 'external',
    colorScheme: 'purple',
    avatarInitials: 'BA',
    memberCount: 5,
    members: [
      { id: 'm7', name: 'Thomas Wright', email: 'twright@biddera.com', status: 'active' },
      { id: 'm8', name: 'Natalie Koch', email: 'nkoch@biddera.com', status: 'active' },
      { id: 'm9', name: 'Henry Liu', email: 'hliu@biddera.com', status: 'active' },
      { id: 'm10', name: 'Sophia Müller', email: 'smuller@biddera.com', status: 'invited' },
      { id: 'm11', name: 'Carlos Reyes', email: 'creyes@biddera.com', status: 'invited' },
    ],
    accessSummary: { sectionsVisible: 7, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Reviewer',
    folderCount: 28,
    docCount: 74,
    lastActivity: 'Downloaded Confidential Information Memorandum.pdf · 12 min ago',
  },
  {
    id: 'bidder-b',
    label: 'Bidder B',
    function: 'Financial sponsor',
    side: 'external',
    colorScheme: 'purple',
    avatarInitials: 'BB',
    memberCount: 3,
    members: [
      { id: 'm12', name: 'Rachel Kim', email: 'rkim@bidderb.com', status: 'invited' },
      { id: 'm13', name: 'Antoine Dubois', email: 'adubois@bidderb.com', status: 'invited' },
      { id: 'm14', name: 'Yuki Tanaka', email: 'ytanaka@bidderb.com', status: 'pending' },
    ],
    accessSummary: { sectionsVisible: 4, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'invited',
    statusTag: 'Reviewer',
    folderCount: 16,
    docCount: 48,
    lastActivity: 'Opened Financial Overview folder · 1 day ago',
  },
  {
    id: 'legal-counsel',
    label: 'Legal counsel',
    function: 'External legal',
    side: 'external',
    colorScheme: 'gray',
    avatarInitials: 'LC',
    memberCount: 2,
    members: [
      { id: 'm15', name: 'Jennifer Walsh', email: 'jwalsh@counsellegal.com', status: 'active' },
      { id: 'm16', name: 'Michael Adeyemi', email: 'madeyemi@counsellegal.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 5, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Reviewer',
    folderCount: 18,
    docCount: 52,
    lastActivity: 'Saved redaction on Employment Agreement – CEO.pdf · 45 min ago',
  },
  // ─── Additional internal teams ────────────────────────────────────────────────
  {
    id: 'fin-advisors',
    label: 'Financial advisors',
    function: 'M&A advisory',
    side: 'internal',
    colorScheme: 'teal',
    avatarInitials: 'FA',
    memberCount: 3,
    members: [
      { id: 'm17', name: 'Laura Kim', email: 'lkim@acme.com', status: 'active' },
      { id: 'm18', name: 'Robert Nguyen', email: 'rnguyen@acme.com', status: 'active' },
      { id: 'm19', name: 'Diana Soto', email: 'dsoto@acme.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 6, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Limited admin',
    isFullAccess: false,
    folderCount: 30,
    docCount: 82,
    lastActivity: 'Downloaded LBO Model FY2023.xlsx · 3 hr ago',
  },
  {
    id: 'compliance',
    label: 'Compliance',
    function: 'Regulatory & legal',
    side: 'internal',
    colorScheme: 'coral',
    avatarInitials: 'CO',
    memberCount: 2,
    members: [
      { id: 'm20', name: 'Angela Park', email: 'apark@acme.com', status: 'active' },
      { id: 'm21', name: 'Kevin Obi', email: 'kobi@acme.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 5, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Reviewer',
    isFullAccess: false,
    folderCount: 22,
    docCount: 61,
    lastActivity: 'Viewed GDPR Compliance Report 2024.pdf · Mar 18',
  },
  // ─── Additional external teams ────────────────────────────────────────────────
  {
    id: 'bidder-c',
    label: 'Bidder C',
    function: 'Strategic acquirer',
    side: 'external',
    colorScheme: 'purple',
    avatarInitials: 'BC',
    memberCount: 4,
    members: [
      { id: 'm22', name: 'Oliver Hayes', email: 'ohayes@bidderc.com', status: 'invited' },
      { id: 'm23', name: 'Mei Lin', email: 'mlin@bidderc.com', status: 'invited' },
      { id: 'm24', name: 'Arjun Patel', email: 'apatel@bidderc.com', status: 'pending' },
      { id: 'm25', name: 'Camille Blanc', email: 'cblanc@bidderc.com', status: 'pending' },
    ],
    accessSummary: { sectionsVisible: 3, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'invited',
    statusTag: 'Reviewer',
    isFullAccess: false,
    folderCount: 12,
    docCount: 34,
    lastActivity: 'Viewed Project Apex – Teaser.pdf · Mar 16',
  },
  {
    id: 'debt-advisor',
    label: 'Debt advisor',
    function: 'Financing advisor',
    side: 'external',
    colorScheme: 'gray',
    avatarInitials: 'DA',
    memberCount: 2,
    members: [
      { id: 'm26', name: 'François Moreau', email: 'fmoreau@debtco.com', status: 'active' },
      { id: 'm27', name: 'Nia Okafor', email: 'nokafor@debtco.com', status: 'active' },
    ],
    accessSummary: { sectionsVisible: 4, sectionsTotal: 8, hasExceptions: false, exceptionCount: 0 },
    status: 'active',
    statusTag: 'Reviewer',
    isFullAccess: false,
    folderCount: 14,
    docCount: 40,
    lastActivity: 'Downloaded LBO Model FY2023.xlsx · 4 hr ago',
  },
];

export const INDIVIDUAL_EXCEPTIONS: IndividualException[] = [
  {
    id: 'exc1',
    name: 'Marcus Witt',
    email: 'mwitt@regulatorybody.gov',
    partyId: null,
    partyLabel: null,
    colorScheme: 'gray',
    accessNote: 'No party — view only, Legal + Corporate folders',
    folderCount: 2,
    documentCount: 9,
    status: 'active',
  },
  {
    id: 'exc2',
    name: 'Sophia Müller',
    email: 'smuller@biddera.com',
    partyId: 'bidder-a',
    partyLabel: 'Bidder A',
    colorScheme: 'purple',
    accessNote: 'Bidder A — restricted from HR folder',
    folderCount: 5,
    documentCount: 23,
    status: 'invited',
  },
];

// Shorthand helpers keep the access records DRY
const ap = (ct: AccessLevel, ba: AccessLevel, bb: AccessLevel, lc: AccessLevel): Record<string, AccessLevel> =>
  ({ 'deal-team': 'manage', 'clean-team': ct, 'bidder-a': ba, 'bidder-b': bb, 'legal-counsel': lc });

export const FOLDER_TREE: FolderNode[] = [

  // ───────────────────────────────────────────────────────────────────────────
  // 1. FINANCIAL
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'financial', label: 'Financial', type: 'folder',
    accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
    children: [
      {
        id: 'hist-financials', label: 'Historical financials', type: 'folder',
        accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
        children: [
          {
            id: 'fy2023', label: 'FY2023', type: 'folder',
            accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
            children: [
              {
                id: 'fy2023-audited', label: 'Audited statements', type: 'folder',
                accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
                children: [
                  { id: 'fy2023-pl',    label: 'Income Statement FY2023.pdf',      type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
                  { id: 'fy2023-bs',    label: 'Balance Sheet FY2023.pdf',         type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
                  { id: 'fy2023-cf',    label: 'Cash Flow Statement FY2023.pdf',   type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
                  { id: 'fy2023-notes', label: 'Notes to Accounts FY2023.pdf',     type: 'document', accessByParty: ap('view', 'download', 'view',     'view'),   hasException: false },
                ],
              },
              {
                id: 'fy2023-mgmt', label: 'Management accounts', type: 'folder',
                accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
                children: [
                  { id: 'fy2023-bp-q4', label: 'Board Pack Q4 2023.pdf',       type: 'document', accessByParty: ap('view', 'download', 'download', 'view'), hasException: false },
                  { id: 'fy2023-bp-q3', label: 'Board Pack Q3 2023.pdf',       type: 'document', accessByParty: ap('view', 'download', 'view',     'view'), hasException: false },
                  { id: 'fy2023-lbo',   label: 'LBO Model FY2023.xlsx',        type: 'document', accessByParty: ap('view', 'download', 'download', 'view'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'fy2022', label: 'FY2022', type: 'folder',
            accessByParty: ap('view', 'download', 'view', 'view'), hasException: false,
            children: [
              {
                id: 'fy2022-audited', label: 'Audited statements', type: 'folder',
                accessByParty: ap('view', 'download', 'view', 'view'), hasException: false,
                children: [
                  { id: 'fy2022-pl', label: 'Income Statement FY2022.pdf',    type: 'document', accessByParty: ap('view', 'download', 'view', 'view'),   hasException: false },
                  { id: 'fy2022-bs', label: 'Balance Sheet FY2022.pdf',       type: 'document', accessByParty: ap('view', 'download', 'view', 'view'),   hasException: false },
                  { id: 'fy2022-cf', label: 'Cash Flow Statement FY2022.pdf', type: 'document', accessByParty: ap('view', 'download', 'view', 'hidden'), hasException: false },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'projections', label: 'Projections & budgets', type: 'folder',
        accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
        children: [
          {
            id: 'revenue-model', label: 'Revenue model', type: 'folder',
            accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
            children: [
              {
                id: 'rev-by-segment', label: 'By segment', type: 'folder',
                accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
                children: [
                  { id: 'rev-enterprise', label: 'Segment Model – Enterprise.xlsx',  type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
                  { id: 'rev-smb',        label: 'Segment Model – SMB.xlsx',         type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
                  { id: 'rev-gov',        label: 'Segment Model – Government.xlsx',  type: 'document', accessByParty: ap('view', 'download', 'view',     'hidden'), hasException: false },
                ],
              },
              { id: 'rev-consolidated', label: 'Consolidated Revenue Forecast FY25–27.xlsx', type: 'document', accessByParty: ap('view', 'download', 'download', 'view'), hasException: false },
            ],
          },
          {
            id: 'cost-structure', label: 'Cost structure', type: 'folder',
            accessByParty: ap('view', 'download', 'view', 'view'), hasException: false,
            children: [
              { id: 'headcount-plan', label: 'Headcount Plan FY2025.xlsx',       type: 'document', accessByParty: ap('view', 'download', 'view', 'view'), hasException: false },
              { id: 'capex-schedule', label: 'Capex Schedule 2025–2027.xlsx',    type: 'document', accessByParty: ap('view', 'download', 'view', 'view'), hasException: false },
            ],
          },
          {
            id: 'bva', label: 'Budget vs. actual', type: 'folder',
            accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
            children: [
              { id: 'bva-q1', label: 'Q1 2025 Budget vs Actual.xlsx', type: 'document', accessByParty: ap('view', 'download', 'download', 'view'), hasException: false },
              { id: 'bva-q2', label: 'Q2 2025 Budget vs Actual.xlsx', type: 'document', accessByParty: ap('view', 'download', 'download', 'view'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'kpis', label: 'KPIs & metrics', type: 'folder',
        accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
        children: [
          {
            id: 'monthly-ops', label: 'Monthly operating reports', type: 'folder',
            accessByParty: ap('view', 'download', 'download', 'view'), hasException: false,
            children: [
              { id: 'mor-apr', label: 'MOR April 2025.pdf',    type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
              { id: 'mor-mar', label: 'MOR March 2025.pdf',    type: 'document', accessByParty: ap('view', 'download', 'download', 'view'),   hasException: false },
              { id: 'mor-feb', label: 'MOR February 2025.pdf', type: 'document', accessByParty: ap('view', 'download', 'view',     'view'),   hasException: false },
            ],
          },
          {
            id: 'saas-metrics', label: 'SaaS metrics', type: 'folder',
            accessByParty: ap('view', 'download', 'download', 'hidden'), hasException: false,
            children: [
              { id: 'arr-cohort',   label: 'ARR Cohort Analysis.xlsx',           type: 'document', accessByParty: ap('view', 'download', 'download', 'hidden'), hasException: false },
              { id: 'churn-report', label: 'Churn & Retention Report Q1 2025.xlsx', type: 'document', accessByParty: ap('view', 'download', 'download', 'hidden'), hasException: false },
              { id: 'nrr-waterfall', label: 'NRR Waterfall FY2024.xlsx',          type: 'document', accessByParty: ap('view', 'download', 'download', 'hidden'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 2. LEGAL
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'legal', label: 'Legal', type: 'folder',
    accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
    children: [
      {
        id: 'corp-governance', label: 'Corporate governance', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
        children: [
          {
            id: 'entity-docs', label: 'Entity documents', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
            children: [
              {
                id: 'formation-docs', label: 'Formation & structure', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
                children: [
                  { id: 'cert-inc',      label: 'Certificate of Incorporation.pdf',      type: 'document', accessByParty: ap('view', 'view', 'view',   'download'), hasException: false },
                  { id: 'bylaws',        label: 'Bylaws (Amended & Restated).pdf',       type: 'document', accessByParty: ap('view', 'view', 'view',   'download'), hasException: false },
                  { id: 'shareholder-reg', label: 'Shareholder Register.pdf',            type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'board-materials', label: 'Board materials', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
            children: [
              {
                id: 'board-minutes', label: 'Minutes', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
                children: [
                  { id: 'bm-may25', label: 'Board Minutes – May 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'download'), hasException: false },
                  { id: 'bm-mar25', label: 'Board Minutes – Mar 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'download'), hasException: false },
                  { id: 'bm-jan25', label: 'Board Minutes – Jan 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'download'), hasException: false },
                ],
              },
              {
                id: 'board-resolutions', label: 'Resolutions', type: 'folder',
                accessByParty: ap('view', 'hidden', 'hidden', 'download'), hasException: false,
                children: [
                  { id: 'res-options', label: 'Resolution – Option Grant Feb 2025.pdf', type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'download'), hasException: false },
                  { id: 'res-cfo',     label: 'Resolution – CFO Appointment.pdf',      type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'material-contracts', label: 'Material contracts', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
        children: [
          {
            id: 'customer-agreements', label: 'Customer agreements', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
            children: [
              {
                id: 'msas', label: 'Master service agreements', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
                children: [
                  { id: 'msa-techcorp',  label: 'MSA – TechCorp Inc.pdf',        type: 'document', accessByParty: ap('view', 'view', 'view',   'download'), hasException: false },
                  { id: 'msa-globalv',   label: 'MSA – Global Ventures Ltd.pdf', type: 'document', accessByParty: ap('view', 'view', 'view',   'download'), hasException: false },
                  { id: 'nda-bidder-a',  label: 'NDA – Bidder A.pdf',            type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'vendor-contracts', label: 'Vendor & supplier contracts', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false,
            children: [
              {
                id: 'it-vendors', label: 'IT infrastructure', type: 'folder',
                accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false,
                children: [
                  { id: 'aws-agreement',  label: 'AWS Enterprise Agreement.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
                  { id: 'snowflake-msa',  label: 'Snowflake MSA.pdf',            type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'litigation', label: 'Litigation & disputes', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
        children: [
          {
            id: 'active-matters', label: 'Active matters', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
            children: [
              {
                id: 'case-summaries', label: 'Case summaries', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
                children: [
                  { id: 'ip-dispute',  label: 'IP Dispute Summary.pdf',         type: 'document', accessByParty: ap('view', 'view',   'view',   'download'), hasException: false },
                  { id: 'emp-matter',  label: 'Employment Matter Summary.pdf',  type: 'document', accessByParty: ap('view', 'view',   'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'regulatory', label: 'Regulatory filings', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'download'), hasException: false,
            children: [
              { id: 'gdpr-report', label: 'GDPR Compliance Report 2024.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'download'), hasException: false },
              { id: 'soc2-bridge', label: 'SOC 2 Bridge Letter.pdf',         type: 'document', accessByParty: ap('view', 'view', 'view', 'download'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 3. HR & PEOPLE
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'hr', label: 'HR & People', type: 'folder',
    accessByParty: ap('view', 'hidden', 'hidden', 'hidden'),
    hasException: true,
    exceptionDetail: 'HR / Compensation Bands FY2025 is unexpectedly visible to Bidder A.',
    children: [
      {
        id: 'org-structure', label: 'Organizational structure', type: 'folder',
        accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'org-charts', label: 'Org charts', type: 'folder',
            accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              {
                id: 'org-by-function', label: 'By function', type: 'folder',
                accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'org-exec', label: 'Org Chart – Executive.pdf',    type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false },
                  { id: 'org-eng',  label: 'Org Chart – Engineering.pdf',  type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false },
                  { id: 'org-gtm',  label: 'Org Chart – GTM.pdf',          type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'headcount', label: 'Headcount & attrition', type: 'folder',
            accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'headcount-dept', label: 'Headcount by Department Apr 2025.xlsx', type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'attrition',      label: 'Attrition Report FY2024.xlsx',          type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'exec-agreements', label: 'Executive agreements', type: 'folder',
        accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'exec-ceo', label: 'CEO', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'ceo-employment', label: 'Employment Agreement – CEO.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'ceo-equity',     label: 'Equity Grant Schedule – CEO.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
          {
            id: 'exec-cfo', label: 'CFO', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'cfo-employment', label: 'Employment Agreement – CFO.pdf',  type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'cfo-equity',     label: 'Equity Grant Schedule – CFO.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
          {
            id: 'exec-other', label: 'Other named officers', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'coo-employment', label: 'Employment Agreement – COO.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'cto-employment', label: 'Employment Agreement – CTO.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'compensation', label: 'Compensation & benefits', type: 'folder',
        accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'),
        hasException: true,
        exceptionDetail: 'Compensation Bands FY2025 is visible to Bidder A — expected to be hidden for all external parties.',
        children: [
          {
            id: 'salary-bands', label: 'Salary bands', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: true,
            children: [
              {
                id: 'comp-bands',
                label: 'Compensation Bands FY2025.xlsx',
                type: 'document',
                accessByParty: { 'deal-team': 'manage', 'clean-team': 'hidden', 'bidder-a': 'view', 'bidder-b': 'hidden', 'legal-counsel': 'hidden' },
                hasException: true,
                exceptionDetail: 'Compensation Bands FY2025 is visible to Bidder A — expected to be hidden for all external parties.',
              },
              { id: 'bonus-plan', label: 'Bonus Plan FY2025.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
          {
            id: 'equity-plans', label: 'Equity & option plans', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'equity-plan-doc',  label: 'Equity Incentive Plan (2020 Restatement).pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'options-schedule', label: 'Outstanding Options Schedule.xlsx',             type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'vesting-schedule', label: 'Vesting Schedule Summary.xlsx',                 type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
          {
            id: 'benefits', label: 'Benefits', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'health-plan', label: 'Health & Dental Plan Summary.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: '401k-plan',   label: '401(k) Plan Document.pdf',         type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 4. COMMERCIAL
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'commercial', label: 'Commercial', type: 'folder',
    accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
    children: [
      {
        id: 'sales', label: 'Sales', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false,
        children: [
          {
            id: 'pipeline', label: 'Pipeline & CRM', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false,
            children: [
              {
                id: 'pipeline-by-quarter', label: 'By quarter', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false,
                children: [
                  { id: 'pipeline-q2', label: 'Q2 2025 Pipeline Report.xlsx', type: 'document', accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false },
                  { id: 'pipeline-q1', label: 'Q1 2025 Pipeline Report.xlsx', type: 'document', accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false },
                ],
              },
              { id: 'win-loss', label: 'Win/Loss Analysis FY2024.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false },
            ],
          },
          {
            id: 'customer-data', label: 'Key customer data', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false,
            children: [
              {
                id: 'customer-tiers', label: 'By contract tier', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false,
                children: [
                  { id: 'cust-enterprise', label: 'Customer Summary – Enterprise Tier.pdf', type: 'document', accessByParty: ap('view', 'view',   'view',   'hidden'), hasException: false },
                  { id: 'cust-midmarket',  label: 'Customer Summary – Mid-Market Tier.pdf', type: 'document', accessByParty: ap('view', 'view',   'hidden', 'hidden'), hasException: false },
                ],
              },
              { id: 'cust-concentration', label: 'Customer Concentration Analysis.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false },
              { id: 'top10-customers',     label: 'Top 10 Customers – Anonymized.xlsx', type: 'document', accessByParty: ap('view', 'view', 'view', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'marketing', label: 'Marketing', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
        children: [
          {
            id: 'brand', label: 'Brand & positioning', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
            children: [
              { id: 'brand-guidelines', label: 'Brand Guidelines v3.pdf',     type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
              { id: 'messaging',        label: 'Messaging Framework 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
            ],
          },
          {
            id: 'market-analysis', label: 'Market analysis', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
            children: [
              {
                id: 'analyst-reports', label: 'Analyst reports', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
                children: [
                  { id: 'gartner-2024', label: 'Gartner Market Guide 2024.pdf',      type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                  { id: 'forrester-q1', label: 'Forrester Wave Report Q1 2025.pdf',  type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                ],
              },
              { id: 'tam',        label: 'TAM/SAM/SOM Analysis.pdf',        type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
              { id: 'competitive', label: 'Competitive Landscape Report.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'pricing', label: 'Pricing', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'price-books', label: 'Price books', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'price-enterprise', label: 'Price Book – Enterprise 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
              { id: 'price-smb',        label: 'Price Book – SMB 2025.pdf',        type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
            ],
          },
          { id: 'pricing-strategy', label: 'Pricing Strategy Memo.pdf',     type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
          { id: 'discount-matrix',  label: 'Discount Authority Matrix.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 5. IP & TECHNOLOGY
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'ip-tech', label: 'IP & Technology', type: 'folder',
    accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
    children: [
      {
        id: 'intellectual-property', label: 'Intellectual property', type: 'folder',
        accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'patents', label: 'Patents', type: 'folder',
            accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              {
                id: 'pending-patents', label: 'Pending applications', type: 'folder',
                accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'patent-app-1', label: 'Patent Application – Core Algorithm.pdf',       type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'patent-app-2', label: 'Patent Application – Data Processing Method.pdf', type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                ],
              },
              {
                id: 'granted-patents', label: 'Granted patents', type: 'folder',
                accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'patent-us-1', label: 'Patent #US11234567 – Search Optimization.pdf',   type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'patent-us-2', label: 'Patent #US10987654 – Encryption Protocol.pdf',   type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'trademarks', label: 'Trademarks', type: 'folder',
            accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'tm-wordmark', label: 'Trademark – Primary Wordmark.pdf', type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
              { id: 'tm-device',   label: 'Trademark – Device Mark.pdf',      type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'tech-infrastructure', label: 'Technology infrastructure', type: 'folder',
        accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'architecture', label: 'Architecture & engineering', type: 'folder',
            accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              {
                id: 'system-diagrams', label: 'System diagrams', type: 'folder',
                accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'arch-platform', label: 'Platform Architecture v2.4.pdf', type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'arch-dataflow', label: 'Data Flow Diagrams.pdf',          type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'api-external',  label: 'API Reference – External.pdf',    type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'source-code', label: 'Source code inventory', type: 'folder',
            accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'repo-inventory', label: 'Code Repository Inventory.pdf', type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
              { id: 'tech-debt',      label: 'Tech Debt Assessment.pdf',       type: 'document', accessByParty: ap('hidden', 'hidden', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'security', label: 'Security & compliance', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false,
        children: [
          {
            id: 'certifications', label: 'Certifications', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false,
            children: [
              { id: 'soc2-report', label: 'SOC 2 Type II Report 2024.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false },
              { id: 'iso27001',    label: 'ISO 27001 Certificate.pdf',     type: 'document', accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false },
            ],
          },
          {
            id: 'pen-testing', label: 'Penetration testing', type: 'folder',
            accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'pentest-report', label: 'Pen Test Report Q4 2024.pdf',   type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
              { id: 'remediation',    label: 'Remediation Status Report.pdf', type: 'document', accessByParty: ap('hidden', 'view', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 6. OPERATIONS
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'operations', label: 'Operations', type: 'folder',
    accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
    children: [
      {
        id: 'facilities', label: 'Facilities & real estate', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'office-leases', label: 'Office leases', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              {
                id: 'lease-by-location', label: 'By location', type: 'folder',
                accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'lease-hq',     label: 'HQ Lease – 123 Market St.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'lease-ny',     label: 'New York Office Lease.pdf',     type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'lease-london', label: 'London Office Lease.pdf',       type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'assets', label: 'Equipment & assets', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'asset-register', label: 'Asset Register 2025.xlsx', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'supply-chain', label: 'Supply chain', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'supplier-agreements', label: 'Supplier agreements', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              {
                id: 'tier1-suppliers', label: 'Tier 1 suppliers', type: 'folder',
                accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
                children: [
                  { id: 'supply-comp-a', label: 'Supply Agreement – Component A.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
                  { id: 'supply-comp-b', label: 'Supply Agreement – Component B.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'processes', label: 'Processes & procedures', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
        children: [
          {
            id: 'sops', label: 'Standard operating procedures', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false,
            children: [
              { id: 'sop-onboarding', label: 'SOP – Customer Onboarding.pdf',    type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
              { id: 'sop-support',    label: 'SOP – Support Escalation.pdf',     type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
              { id: 'sop-finance',    label: 'SOP – Finance Close Process.pdf',  type: 'document', accessByParty: ap('view', 'view', 'hidden', 'hidden'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 7. TAX & INSURANCE  (id kept as mgmt-comp for backward compatibility)
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'mgmt-comp', label: 'Tax & Insurance', type: 'folder',
    accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false,
    children: [
      {
        id: 'tax', label: 'Tax', type: 'folder',
        accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false,
        children: [
          {
            id: 'federal-returns', label: 'Federal tax returns', type: 'folder',
            accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false,
            children: [
              {
                id: 'federal-by-year', label: 'By year', type: 'folder',
                accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false,
                children: [
                  { id: 'tax-fy2023', label: 'Federal Return FY2023.pdf', type: 'document', accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false },
                  { id: 'tax-fy2022', label: 'Federal Return FY2022.pdf', type: 'document', accessByParty: ap('view', 'download', 'hidden', 'download'), hasException: false },
                  { id: 'tax-fy2021', label: 'Federal Return FY2021.pdf', type: 'document', accessByParty: ap('view', 'view',     'hidden', 'download'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'state-returns', label: 'State tax returns', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false,
            children: [
              { id: 'tax-ca', label: 'California Return FY2023.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
              { id: 'tax-ny', label: 'New York Return FY2023.pdf',   type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
            ],
          },
          {
            id: 'transfer-pricing', label: 'Transfer pricing', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false,
            children: [
              { id: 'tp-docs', label: 'Transfer Pricing Documentation FY2023.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'download'), hasException: false },
            ],
          },
        ],
      },
      {
        id: 'insurance', label: 'Insurance', type: 'folder',
        accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false,
        children: [
          {
            id: 'active-policies', label: 'Active policies', type: 'folder',
            accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false,
            children: [
              { id: 'do-policy',    label: 'D&O Policy 2025.pdf',            type: 'document', accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false },
              { id: 'eo-policy',    label: 'E&O Policy 2025.pdf',            type: 'document', accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false },
              { id: 'cyber-policy', label: 'Cyber Liability Policy 2025.pdf', type: 'document', accessByParty: ap('view', 'view', 'hidden', 'view'), hasException: false },
            ],
          },
          {
            id: 'claims', label: 'Claims history', type: 'folder',
            accessByParty: ap('view', 'hidden', 'hidden', 'view'), hasException: false,
            children: [
              { id: 'claims-summary', label: 'Claims Summary Report.pdf', type: 'document', accessByParty: ap('view', 'hidden', 'hidden', 'view'), hasException: false },
            ],
          },
        ],
      },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  // 8. CORPORATE
  // ───────────────────────────────────────────────────────────────────────────
  {
    id: 'corporate', label: 'Corporate', type: 'folder',
    accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
    children: [
      {
        id: 'corp-structure', label: 'Corporate structure', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
        children: [
          {
            id: 'subsidiary-chart', label: 'Subsidiary structure', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
            children: [
              {
                id: 'entity-charts', label: 'Entity charts', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
                children: [
                  { id: 'group-structure',  label: 'Group Structure Chart.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                  { id: 'jurisdiction-map', label: 'Jurisdiction Map.pdf',       type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'transaction-materials', label: 'Transaction materials', type: 'folder',
        accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
        children: [
          {
            id: 'process-materials', label: 'Process materials', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
            children: [
              {
                id: 'cim-teaser', label: 'CIM & teaser', type: 'folder',
                accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
                children: [
                  { id: 'teaser',           label: 'Project Apex – Teaser.pdf',                 type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                  { id: 'cim',              label: 'Confidential Information Memorandum.pdf',   type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                  { id: 'mgmt-pres',        label: 'Management Presentation v3.pdf',            type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
                ],
              },
            ],
          },
          {
            id: 'qa-logs', label: 'Q&A logs', type: 'folder',
            accessByParty: ap('view', 'view', 'view', 'view'), hasException: false,
            children: [
              { id: 'qa-round1', label: 'QA Log – Round 1.xlsx', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
              { id: 'qa-round2', label: 'QA Log – Round 2.xlsx', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
              { id: 'process-letter-r2', label: 'Round 2 Process Letter.pdf', type: 'document', accessByParty: ap('view', 'view', 'view', 'view'), hasException: false },
            ],
          },
        ],
      },
    ],
  },
];

export const TOTAL_SECTIONS = FOLDER_TREE.length;

// ─── Sandbox ──────────────────────────────────────────────────────────────────
// Internal-only space. Permission options are Hidden | Manage only.
// External parties see blank cells — they are not aware this space exists.

const sandboxHidden: Record<string, AccessLevel> = {
  'deal-team':    'manage',
  'clean-team':   'hidden',
  'fin-advisors': 'manage',
  'compliance':   'manage',
  'bidder-a':     'hidden',
  'bidder-b':     'hidden',
  'bidder-c':     'hidden',
  'legal-counsel':'hidden',
  'debt-advisor': 'hidden',
};

export const SANDBOX_FOLDER: FolderNode = {
  id: 'sandbox', label: 'Sandbox', type: 'folder', hasException: false,
  accessByParty: sandboxHidden,
  children: [
    {
      id: 'sandbox-working', label: 'Working files', type: 'folder', hasException: false,
      accessByParty: sandboxHidden,
      children: [
        {
          id: 'sandbox-draft', label: 'Draft models', type: 'folder', hasException: false,
          accessByParty: sandboxHidden,
          children: [
            { id: 'sandbox-draft-lbo', label: 'LBO Sensitivity Draft.xlsx', type: 'document', hasException: false, accessByParty: sandboxHidden },
            { id: 'sandbox-draft-dcf', label: 'DCF Working Model.xlsx',      type: 'document', hasException: false, accessByParty: sandboxHidden },
          ],
        },
        {
          id: 'sandbox-notes', label: 'Internal analysis', type: 'folder', hasException: false,
          accessByParty: sandboxHidden,
          children: [
            { id: 'sandbox-note1', label: 'Synergy Analysis – Preliminary.docx', type: 'document', hasException: false, accessByParty: sandboxHidden },
            { id: 'sandbox-note2', label: 'Risk Register – Internal.docx',       type: 'document', hasException: false, accessByParty: sandboxHidden },
          ],
        },
      ],
    },
    {
      id: 'sandbox-templates', label: 'Templates', type: 'folder', hasException: false,
      accessByParty: sandboxHidden,
      children: [
        {
          id: 'sandbox-deal-tpl', label: 'Deal templates', type: 'folder', hasException: false,
          accessByParty: sandboxHidden,
          children: [
            { id: 'sandbox-tpl1', label: 'NDA Template – Standard.docx',      type: 'document', hasException: false, accessByParty: sandboxHidden },
            { id: 'sandbox-tpl2', label: 'LOI Template – Bilateral.docx',     type: 'document', hasException: false, accessByParty: sandboxHidden },
          ],
        },
      ],
    },
  ],
};

export const getPartyById = (id: string): Party | undefined =>
  PARTIES.find((p) => p.id === id);

export const getInternalParties = (): Party[] =>
  PARTIES.filter((p) => p.side === 'internal');

export const getExternalParties = (): Party[] =>
  PARTIES.filter((p) => p.side === 'external');
