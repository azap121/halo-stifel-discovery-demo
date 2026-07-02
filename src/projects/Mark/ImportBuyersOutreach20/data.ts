// Data for the "Import buyers: Outreach 2.0" prototype.
//
// The prototype uses the buyer-tracker UI from Joe/BuyerTrackerOutreach as its
// base, so the rich `Buyer` (the tracker's row model) is re-exported from
// there. Mark's four import flows still build a slimmer `ImportBuyer` —
// `makeBuyer()` widens it to the rich shape at the boundary.
//
// Three local datasets remain: pre-loaded Excel-style INITIAL_BUYERS, the
// Grata mock DB (URL search + Manual typeahead), and the Salesforce mock (CRM
// import).

import {
  PROJECT_USERS,
  type Buyer as TrackerBuyer,
  type Source as TrackerSource,
} from '../../Joe/BuyerTrackerOutreach/data';
import { moondust } from '~/theme/halo/theme';

// Re-export Joe's tracker model so the in-folder tracker components can
// import them from '../data'.
export {
  ALL_BUYERS,
  ALL_NOTIFICATIONS,
  ACTIVE_STAGES,
  STAGE_ORDER,
  PRIORITY_ORDER,
  SCORE_BUCKETS,
  PROJECT_USERS,
  fmtAbsolute,
  fmtRelative,
  nextActionFor,
  scoreBucketKey,
  userById,
  userInitials,
} from '../../Joe/BuyerTrackerOutreach/data';
export type {
  Buyer,
  Contact as TrackerContact,
  HistoryCategory,
  HistoryEvent,
  HQ as TrackerHQ,
  NewsArticle,
  Note,
  Notification,
  OpenQuestion,
  ProjectUser,
  ScoreBreakdown,
  Source as BuyerSource,
  Task,
  Warning,
  WarningKind,
} from '../../Joe/BuyerTrackerOutreach/data';

export const STAGES = [
  'Identified',
  'Approved',
  'Contacted',
  'NDA Out',
  'NDA Signed',
  'CIM Sent',
  'IOI Received',
  'Shortlisted',
  'Management Presentation',
  'Final Round',
  'Passed',
] as const;
export type Stage = (typeof STAGES)[number];

/** Source identifier produced by Mark's import flows. Mapped to the
 *  tracker's `Source` union by `mapImportSource()`. */
export type ImportSource = 'CRM' | 'URL' | 'Excel' | 'Manual';

export type BuyerType = 'Financial' | 'Strategic' | 'Unassigned';
export type Priority = 'High' | 'Medium' | 'Low' | 'Unassigned';

export const TYPES: BuyerType[] = ['Financial', 'Strategic', 'Unassigned'];
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low', 'Unassigned'];

/** Simple HQ shape carried through the import flows. The tracker's HQ adds
 *  a `state` field — `makeBuyer()` fills it with an empty string. */
export interface HQ {
  city: string;
  country: string;
}

/** Simple contact shape used by the import flows and the Grata / CRM mocks.
 *  The tracker's Contact is much richer — `makeBuyer()` fills in defaults. */
export interface Contact {
  first: string;
  last: string;
  title: string;
  email: string;
}

/** Minimal projection of a buyer used by the import flows for dedup checks
 *  (URL match + fuzzy name match). The tracker's rich `Buyer` is widened
 *  down to this shape in `Main.tsx` before being passed to each flow. */
export interface ExistingBuyerRef {
  name: string;
  url: string;
}

/** Buyer shape produced by Mark's import flows. Converted to the tracker's
 *  rich `Buyer` via `makeBuyer()` at the boundary in `components/Main`. */
export interface ImportBuyer {
  id: string;
  name: string;
  url: string;
  anchor: boolean;
  stage: Stage;
  priority: Priority;
  type: BuyerType;
  hq: HQ;
  assignee: string; // initials e.g. "SC"
  contacts: Contact[];
  source: ImportSource;
}

export interface Assignee {
  initials: string;
  first: string;
  last: string;
}

export const ASSIGNEES: Assignee[] = [
  { initials: 'JM', first: 'Joe', last: 'Machin' },
  { initials: 'SC', first: 'Sarah', last: 'Chen' },
  { initials: 'MW', first: 'Michael', last: 'Williams' },
  { initials: 'PP', first: 'Priya', last: 'Patel' },
  { initials: 'DS', first: 'David', last: 'Sutherland' },
  { initials: 'AM', first: 'Anna', last: 'Müller' },
  { initials: 'JR', first: 'James', last: 'Reynolds' },
];

/** Sentinel value used in pickers when no one is assigned. */
export const UNASSIGNED = 'UN';

/** The signed-in user — surfaced first in assignee pickers. */
export const CURRENT_USER_INITIALS = 'JM';

// ─── Pre-loaded tracker (~12 buyers) ───────────────────────────────────────

let _id = 0;
const nextId = () => `b-${++_id}`;

export const INITIAL_BUYERS: ImportBuyer[] = [
  {
    id: nextId(),
    name: 'Vista Equity Partners',
    url: 'vistaequitypartners.com',
    anchor: true,
    stage: 'NDA Signed',
    priority: 'High',
    type: 'Financial',
    hq: { city: 'Austin', country: 'USA' },
    assignee: 'SC',
    contacts: [
      { first: 'Robert', last: 'Smith', title: 'CEO', email: 'r.smith@vistaequitypartners.com' },
      { first: 'Brian', last: 'Sheth', title: 'Co-founder', email: 'b.sheth@vistaequitypartners.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'Thoma Bravo',
    url: 'thomabravo.com',
    anchor: false,
    stage: 'CIM Sent',
    priority: 'High',
    type: 'Financial',
    hq: { city: 'Chicago', country: 'USA' },
    assignee: 'MW',
    contacts: [
      { first: 'Orlando', last: 'Bravo', title: 'Managing Partner', email: 'o.bravo@thomabravo.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'KKR',
    url: 'kkr.com',
    anchor: false,
    stage: 'Contacted',
    priority: 'High',
    type: 'Financial',
    hq: { city: 'New York', country: 'USA' },
    assignee: 'PP',
    contacts: [
      { first: 'Henry', last: 'Kravis', title: 'Co-founder', email: 'h.kravis@kkr.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'Salesforce',
    url: 'salesforce.com',
    anchor: false,
    stage: 'Identified',
    priority: 'Medium',
    type: 'Strategic',
    hq: { city: 'San Francisco', country: 'USA' },
    assignee: 'DS',
    contacts: [],
    source: 'Manual',
  },
  {
    id: nextId(),
    name: 'Adobe',
    url: 'adobe.com',
    anchor: false,
    stage: 'Approved',
    priority: 'Medium',
    type: 'Strategic',
    hq: { city: 'San Jose', country: 'USA' },
    assignee: 'AM',
    contacts: [
      { first: 'Anil', last: 'Chakravarthy', title: 'EVP Digital Experience', email: 'a.chakravarthy@adobe.com' },
    ],
    source: 'URL',
  },
  {
    id: nextId(),
    name: 'Microsoft',
    url: 'microsoft.com',
    anchor: true,
    stage: 'IOI Received',
    priority: 'High',
    type: 'Strategic',
    hq: { city: 'Redmond', country: 'USA' },
    assignee: 'SC',
    contacts: [
      { first: 'Satya', last: 'Nadella', title: 'CEO', email: 's.nadella@microsoft.com' },
      { first: 'Amy', last: 'Hood', title: 'CFO', email: 'a.hood@microsoft.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'Hg Capital',
    url: 'hgcapital.com',
    anchor: false,
    stage: 'NDA Out',
    priority: 'Medium',
    type: 'Financial',
    hq: { city: 'London', country: 'UK' },
    assignee: 'JR',
    contacts: [
      { first: 'Matthew', last: 'Brockman', title: 'Managing Partner', email: 'm.brockman@hgcapital.com' },
    ],
    source: 'URL',
  },
  {
    id: nextId(),
    name: 'EQT Partners',
    url: 'eqtgroup.com',
    anchor: false,
    stage: 'Contacted',
    priority: 'Medium',
    type: 'Financial',
    hq: { city: 'Stockholm', country: 'Sweden' },
    assignee: 'AM',
    contacts: [],
    source: 'Excel',
  },
  {
    id: nextId(),
    name: 'Permira',
    url: 'permira.com',
    anchor: false,
    stage: 'Identified',
    priority: 'Low',
    type: 'Financial',
    hq: { city: 'London', country: 'UK' },
    assignee: 'JR',
    contacts: [],
    source: 'Excel',
  },
  {
    id: nextId(),
    name: 'Oracle',
    url: 'oracle.com',
    anchor: false,
    stage: 'Identified',
    priority: 'Medium',
    type: 'Strategic',
    hq: { city: 'Austin', country: 'USA' },
    assignee: 'MW',
    contacts: [
      { first: 'Safra', last: 'Catz', title: 'CEO', email: 's.catz@oracle.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'Bain Capital',
    url: 'baincapital.com',
    anchor: false,
    stage: 'Shortlisted',
    priority: 'High',
    type: 'Financial',
    hq: { city: 'Boston', country: 'USA' },
    assignee: 'PP',
    contacts: [
      { first: 'John', last: 'Connaughton', title: 'Co-Managing Partner', email: 'j.connaughton@baincapital.com' },
    ],
    source: 'CRM',
  },
  {
    id: nextId(),
    name: 'Workday',
    url: 'workday.com',
    anchor: false,
    stage: 'Approved',
    priority: 'Low',
    type: 'Strategic',
    hq: { city: 'Pleasanton', country: 'USA' },
    assignee: 'DS',
    contacts: [],
    source: 'URL',
  },
];

// ─── Grata mock DB (~50 buyers, used by URL search + Manual typeahead) ────

export interface GrataRecord {
  name: string;
  url: string;
  sector: string;
  sizeBand: string;
  hq: HQ;
  type: BuyerType;
  recentActivity: string[];
  contacts: Contact[];
  parentOf?: string; // domain of subsidiary, surfaces parent-sub warning
  // Fields surfaced in the URL-match card. All optional — `describeGrata`
  // falls back to derived defaults for records that don't define them.
  description?: string;
  industry?: string;
  ownership?: string;
  yearFounded?: number | string;
  businessModel?: string;
  endCustomer?: string;
  estimatedRevenue?: string;
  employeeEstimate?: string;
  fundingStage?: string;
  totalFunding?: string;
}

/**
 * Returns the 6-field "scraped" profile shown in the URL-match card,
 * using explicit values from the record and falling back to derivations
 * from `type`/`sector` when they aren't defined.
 */
export function describeGrata(g: GrataRecord): {
  description: string;
  industry: string;
  ownership: string;
  yearFounded: string;
  businessModel: string;
  endCustomer: string;
  estimatedRevenue: string;
  employeeEstimate: string;
  fundingStage: string;
  totalFunding: string;
} {
  const isFinancial = g.type === 'Financial';
  return {
    description:
      g.description ??
      `${g.name} operates in ${g.sector.toLowerCase()}. ${g.sizeBand}.`,
    industry: g.industry ?? g.sector,
    ownership:
      g.ownership ??
      (isFinancial ? 'Private — partnership' : 'Public company'),
    yearFounded: g.yearFounded != null ? String(g.yearFounded) : '—',
    businessModel:
      g.businessModel ??
      (isFinancial
        ? 'Private equity / buyout fund'
        : 'Enterprise SaaS subscription'),
    endCustomer:
      g.endCustomer ??
      (isFinancial
        ? 'Portfolio companies in tech and services'
        : 'Enterprise and mid-market organisations'),
    // For strategics, sizeBand reads as revenue; for PE firms it reads as
    // AUM, which we surface under totalFunding instead.
    estimatedRevenue:
      g.estimatedRevenue ?? (isFinancial ? '—' : g.sizeBand),
    employeeEstimate: g.employeeEstimate ?? '—',
    fundingStage:
      g.fundingStage ??
      (isFinancial ? 'Established GP' : 'Public'),
    totalFunding:
      g.totalFunding ?? (isFinancial ? g.sizeBand : '—'),
  };
}

export const GRATA_DB: GrataRecord[] = [
  // Strategics
  { name: 'Salesforce', url: 'salesforce.com', sector: 'Enterprise SaaS — CRM', sizeBand: '$30B+ revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    description: 'Global leader in customer relationship management software, with a bundled platform spanning Sales Cloud, Service Cloud, Marketing Cloud, Slack and Data Cloud.',
    industry: 'Enterprise SaaS — CRM',
    ownership: 'Public (NYSE: CRM)',
    yearFounded: 1999,
    businessModel: 'Per-seat SaaS subscription with usage add-ons',
    endCustomer: 'Sales, service and marketing teams across SMB to enterprise',
    estimatedRevenue: '$34.9B',
    employeeEstimate: '79,000',
    fundingStage: 'Public',
    totalFunding: '$65M (pre-IPO)',
    recentActivity: ['Acquired Slack ($27.7B, 2021)', 'Acquired Tableau ($15.7B, 2019)'],
    contacts: [
      { first: 'Marc', last: 'Benioff', title: 'CEO', email: 'm.benioff@salesforce.com' },
      { first: 'Amy', last: 'Weaver', title: 'CFO', email: 'a.weaver@salesforce.com' },
    ],
  },
  { name: 'Adobe', url: 'adobe.com', sector: 'Enterprise SaaS — Creative + DX', sizeBand: '$19B revenue', hq: { city: 'San Jose', country: 'USA' }, type: 'Strategic',
    description: 'Creative and digital experience software leader. Combines Creative Cloud, Document Cloud and Experience Cloud across creative pros, businesses and end users.',
    industry: 'Creative & digital experience SaaS',
    ownership: 'Public (NASDAQ: ADBE)',
    yearFounded: 1982,
    businessModel: 'Per-user / per-org SaaS subscription with consumption add-ons',
    endCustomer: 'Creatives, marketers and enterprise digital experience teams',
    estimatedRevenue: '$21.5B',
    employeeEstimate: '30,000',
    fundingStage: 'Public',
    totalFunding: '$2.5M (pre-IPO)',
    recentActivity: ['Acquired Frame.io ($1.3B, 2021)', 'Marketo acquisition ($4.75B, 2018)'],
    contacts: [
      { first: 'Shantanu', last: 'Narayen', title: 'CEO', email: 's.narayen@adobe.com' },
    ],
  },
  { name: 'Microsoft', url: 'microsoft.com', sector: 'Diversified tech', sizeBand: '$200B+ revenue', hq: { city: 'Redmond', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Activision Blizzard ($68.7B, 2023)', 'Acquired Nuance ($19.7B, 2022)'],
    contacts: [
      { first: 'Satya', last: 'Nadella', title: 'CEO', email: 's.nadella@microsoft.com' },
    ],
  },
  { name: 'LinkedIn', url: 'linkedin.com', sector: 'B2B social network', sizeBand: '$15B revenue', hq: { city: 'Sunnyvale', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Microsoft subsidiary since 2016'],
    contacts: [
      { first: 'Ryan', last: 'Roslansky', title: 'CEO', email: 'r.roslansky@linkedin.com' },
    ],
    parentOf: 'microsoft.com',
  },
  { name: 'Oracle', url: 'oracle.com', sector: 'Enterprise software + cloud', sizeBand: '$50B revenue', hq: { city: 'Austin', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Cerner ($28.3B, 2022)', 'Acquired NetSuite ($9.3B, 2016)'],
    contacts: [
      { first: 'Safra', last: 'Catz', title: 'CEO', email: 's.catz@oracle.com' },
    ],
  },
  { name: 'SAP', url: 'sap.com', sector: 'Enterprise SaaS — ERP', sizeBand: '$32B revenue', hq: { city: 'Walldorf', country: 'Germany' }, type: 'Strategic',
    recentActivity: ['Acquired Qualtrics ($8B, 2018)', 'Concur acquisition ($8.3B, 2014)'],
    contacts: [
      { first: 'Christian', last: 'Klein', title: 'CEO', email: 'c.klein@sap.com' },
    ],
  },
  { name: 'Workday', url: 'workday.com', sector: 'Enterprise SaaS — HR/Finance', sizeBand: '$7.3B revenue', hq: { city: 'Pleasanton', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Peakon ($700M, 2021)', 'Adaptive Insights ($1.55B, 2018)'],
    contacts: [
      { first: 'Carl', last: 'Eschenbach', title: 'CEO', email: 'c.eschenbach@workday.com' },
    ],
  },
  { name: 'ServiceNow', url: 'servicenow.com', sector: 'Enterprise SaaS — Workflow', sizeBand: '$8.9B revenue', hq: { city: 'Santa Clara', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Element AI ($230M, 2020)'],
    contacts: [
      { first: 'Bill', last: 'McDermott', title: 'CEO', email: 'b.mcdermott@servicenow.com' },
    ],
  },
  { name: 'IBM', url: 'ibm.com', sector: 'Diversified tech + consulting', sizeBand: '$60B revenue', hq: { city: 'Armonk', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Red Hat ($34B, 2019)', 'Apptio acquisition ($4.6B, 2023)'],
    contacts: [
      { first: 'Arvind', last: 'Krishna', title: 'CEO', email: 'a.krishna@ibm.com' },
    ],
  },
  { name: 'HubSpot', url: 'hubspot.com', sector: 'Marketing/sales SaaS', sizeBand: '$2.2B revenue', hq: { city: 'Cambridge', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Clearbit ($150M, 2023)'],
    contacts: [
      { first: 'Yamini', last: 'Rangan', title: 'CEO', email: 'y.rangan@hubspot.com' },
    ],
  },
  { name: 'Atlassian', url: 'atlassian.com', sector: 'Developer tools SaaS', sizeBand: '$3.5B revenue', hq: { city: 'Sydney', country: 'Australia' }, type: 'Strategic',
    recentActivity: ['Acquired Trello ($425M, 2017)', 'Loom acquisition ($975M, 2023)'],
    contacts: [
      { first: 'Mike', last: 'Cannon-Brookes', title: 'Co-CEO', email: 'm.cannon-brookes@atlassian.com' },
    ],
  },
  { name: 'Zendesk', url: 'zendesk.com', sector: 'Customer service SaaS', sizeBand: '$1.7B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired by Hellman & Friedman + Permira ($10.2B, 2022)'],
    contacts: [
      { first: 'Tom', last: 'Eggemeier', title: 'CEO', email: 't.eggemeier@zendesk.com' },
    ],
  },

  // PE / financial buyers
  { name: 'Vista Equity Partners', url: 'vistaequitypartners.com', sector: 'PE — enterprise software', sizeBand: '$100B AUM', hq: { city: 'Austin', country: 'USA' }, type: 'Financial',
    description: 'Enterprise software-focused private equity firm. Buy-and-build playbook across flagship buyout funds, growth, and credit strategies.',
    industry: 'Private equity — enterprise software',
    ownership: 'Private partnership',
    yearFounded: 2000,
    businessModel: 'Sector-focused GP — management fees plus carried interest',
    endCustomer: 'Institutional LPs investing in B2B software buyouts',
    estimatedRevenue: '$1.4B (fee-related)',
    employeeEstimate: '600',
    fundingStage: 'Established GP',
    totalFunding: '$100B AUM',
    recentActivity: ['Acquired Avalara ($8.4B, 2022)', 'Acquired Citrix ($16.5B, with Evergreen, 2022)'],
    contacts: [
      { first: 'Robert', last: 'Smith', title: 'CEO', email: 'r.smith@vistaequitypartners.com' },
    ],
  },
  { name: 'Thoma Bravo', url: 'thomabravo.com', sector: 'PE — enterprise software', sizeBand: '$130B AUM', hq: { city: 'Chicago', country: 'USA' }, type: 'Financial',
    description: 'Software-focused private equity firm with deep specialisation in security, infrastructure, and application software take-privates.',
    industry: 'Private equity — enterprise software',
    ownership: 'Private partnership',
    yearFounded: 2008,
    businessModel: 'Sector-focused GP — management fees plus carried interest',
    endCustomer: 'Institutional LPs investing in B2B software buyouts',
    estimatedRevenue: '$1.7B (fee-related)',
    employeeEstimate: '500',
    fundingStage: 'Established GP',
    totalFunding: '$134B AUM',
    recentActivity: ['Acquired SailPoint ($6.9B, 2022)', 'Acquired Coupa ($8B, 2023)'],
    contacts: [
      { first: 'Orlando', last: 'Bravo', title: 'Managing Partner', email: 'o.bravo@thomabravo.com' },
    ],
  },
  { name: 'KKR', url: 'kkr.com', sector: 'PE — diversified', sizeBand: '$500B+ AUM', hq: { city: 'New York', country: 'USA' }, type: 'Financial',
    description: 'Global alternative asset manager spanning private equity, infrastructure, real estate, and credit. Mid-to-large-cap buyout focus with industry-aligned sector teams.',
    industry: 'Private equity — generalist',
    ownership: 'Public (NYSE: KKR)',
    yearFounded: 1976,
    businessModel: 'Multi-fund GP — management fees plus carried interest',
    endCustomer: 'Institutional LPs (pensions, sovereigns, insurers, family offices)',
    estimatedRevenue: '$5.0B (fee-related)',
    employeeEstimate: '4,490',
    fundingStage: 'Public',
    totalFunding: '$553B AUM',
    recentActivity: ['Acquired Cotiviti ($11B, 2024)', 'OneStream investment'],
    contacts: [
      { first: 'Henry', last: 'Kravis', title: 'Co-founder', email: 'h.kravis@kkr.com' },
    ],
  },
  { name: 'Hg Capital', url: 'hgcapital.com', sector: 'PE — European software', sizeBand: '$60B AUM', hq: { city: 'London', country: 'UK' }, type: 'Financial',
    recentActivity: ['Acquired Visma stake', 'Acquired Argus Media (2022)'],
    contacts: [
      { first: 'Matthew', last: 'Brockman', title: 'Managing Partner', email: 'm.brockman@hgcapital.com' },
    ],
  },
  { name: 'Bain Capital', url: 'baincapital.com', sector: 'PE — diversified', sizeBand: '$185B AUM', hq: { city: 'Boston', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Guidehouse ($5.3B, 2023)', 'Athenahealth acquisition'],
    contacts: [
      { first: 'John', last: 'Connaughton', title: 'Co-Managing Partner', email: 'j.connaughton@baincapital.com' },
    ],
  },
  { name: 'Permira', url: 'permira.com', sector: 'PE — diversified', sizeBand: '$80B AUM', hq: { city: 'London', country: 'UK' }, type: 'Financial',
    recentActivity: ['Acquired BioCatch (2023)', 'Acquired Mimecast ($5.8B, 2022)'],
    contacts: [
      { first: 'Kurt', last: 'Björklund', title: 'Managing Partner', email: 'k.bjorklund@permira.com' },
    ],
  },
  { name: 'EQT Partners', url: 'eqtgroup.com', sector: 'PE — European/global', sizeBand: '€230B AUM', hq: { city: 'Stockholm', country: 'Sweden' }, type: 'Financial',
    recentActivity: ['Acquired Zeus Industrial (2023)', 'Acquired Billtrust ($1.7B, 2022)'],
    contacts: [
      { first: 'Christian', last: 'Sinding', title: 'CEO', email: 'c.sinding@eqtgroup.com' },
    ],
  },
  { name: 'Advent International', url: 'adventinternational.com', sector: 'PE — diversified', sizeBand: '$95B AUM', hq: { city: 'Boston', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Maxar Technologies ($6.4B, 2023)'],
    contacts: [
      { first: 'David', last: 'Mussafer', title: 'Chairman', email: 'd.mussafer@adventinternational.com' },
    ],
  },
  { name: 'Francisco Partners', url: 'franciscopartners.com', sector: 'PE — tech', sizeBand: '$45B AUM', hq: { city: 'San Francisco', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Sumo Logic ($1.7B, 2023)', 'Acquired bswift'],
    contacts: [
      { first: 'Dipanjan', last: 'Deb', title: 'CEO', email: 'd.deb@franciscopartners.com' },
    ],
  },
  { name: 'Carlyle Group', url: 'carlyle.com', sector: 'PE — diversified', sizeBand: '$425B AUM', hq: { city: 'Washington DC', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Worldwise (2023)', 'Acquired Manning Navcomp'],
    contacts: [
      { first: 'Harvey', last: 'Schwartz', title: 'CEO', email: 'h.schwartz@carlyle.com' },
    ],
  },
  { name: 'Blackstone', url: 'blackstone.com', sector: 'PE/Real assets — diversified', sizeBand: '$1T+ AUM', hq: { city: 'New York', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired AirTrunk ($16B, 2024)', 'Multiple data-center plays'],
    contacts: [
      { first: 'Stephen', last: 'Schwarzman', title: 'CEO', email: 's.schwarzman@blackstone.com' },
    ],
  },
  { name: 'Silver Lake', url: 'silverlake.com', sector: 'PE — tech', sizeBand: '$100B AUM', hq: { city: 'Menlo Park', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Qualtrics ($12.5B, 2023)', 'Endeavor take-private (announced 2024)'],
    contacts: [
      { first: 'Egon', last: 'Durban', title: 'Co-CEO', email: 'e.durban@silverlake.com' },
    ],
  },
  { name: 'Apollo Global Management', url: 'apollo.com', sector: 'PE/Credit — diversified', sizeBand: '$650B AUM', hq: { city: 'New York', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Yahoo from Verizon ($5B, 2021)', 'Univar ($8.1B, 2023)'],
    contacts: [
      { first: 'Marc', last: 'Rowan', title: 'CEO', email: 'm.rowan@apollo.com' },
    ],
  },
  { name: 'TPG', url: 'tpg.com', sector: 'PE — diversified', sizeBand: '$220B AUM', hq: { city: 'Fort Worth', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Forcepoint ($2.5B, 2023)', 'Acquired Angelo Gordon ($2.7B, 2023)'],
    contacts: [
      { first: 'Jon', last: 'Winkelried', title: 'CEO', email: 'j.winkelried@tpg.com' },
    ],
  },
  { name: 'CVC Capital Partners', url: 'cvc.com', sector: 'PE — European', sizeBand: '€180B AUM', hq: { city: 'Luxembourg', country: 'Luxembourg' }, type: 'Financial',
    recentActivity: ['Acquired Hargreaves Lansdown ($6.9B, 2024)'],
    contacts: [
      { first: 'Rob', last: 'Lucas', title: 'Managing Partner', email: 'r.lucas@cvc.com' },
    ],
  },

  // Mid-market / smaller PE
  { name: 'Vector Capital', url: 'vectorcapital.com', sector: 'PE — software', sizeBand: '$4B AUM', hq: { city: 'San Francisco', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Riverbed (2021)', 'Several mid-market deals'],
    contacts: [
      { first: 'Alex', last: 'Slusky', title: 'Founder', email: 'a.slusky@vectorcapital.com' },
    ],
  },
  { name: 'Marlin Equity Partners', url: 'marlinequity.com', sector: 'PE — software', sizeBand: '$8B AUM', hq: { city: 'Hermosa Beach', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Tilkee (2022)', 'Active mid-market'],
    contacts: [
      { first: 'David', last: 'McGovern', title: 'Founder', email: 'd.mcgovern@marlinequity.com' },
    ],
  },
  { name: 'Insight Partners', url: 'insightpartners.com', sector: 'Growth equity — software', sizeBand: '$80B AUM', hq: { city: 'New York', country: 'USA' }, type: 'Financial',
    recentActivity: ['Lead Tipalti $8.3B round (2021)', 'Frequent ScaleUp investments'],
    contacts: [
      { first: 'Jeff', last: 'Horing', title: 'Managing Director', email: 'j.horing@insightpartners.com' },
    ],
  },
  { name: 'Genstar Capital', url: 'gencap.com', sector: 'PE — diversified', sizeBand: '$33B AUM', hq: { city: 'San Francisco', country: 'USA' }, type: 'Financial',
    recentActivity: ['Acquired Apex Service Partners (2022)'],
    contacts: [
      { first: 'Ryan', last: 'Clark', title: 'President', email: 'r.clark@gencap.com' },
    ],
  },
  { name: 'PSG Equity', url: 'psgequity.com', sector: 'Growth equity — software', sizeBand: '$28B AUM', hq: { city: 'Boston', country: 'USA' }, type: 'Financial',
    recentActivity: ['Active SaaS roll-up activity'],
    contacts: [
      { first: 'Mark', last: 'Hastings', title: 'Founder', email: 'm.hastings@psgequity.com' },
    ],
  },
  { name: 'Summit Partners', url: 'summitpartners.com', sector: 'Growth equity', sizeBand: '$45B AUM', hq: { city: 'Boston', country: 'USA' }, type: 'Financial',
    recentActivity: ['Healthcare and tech specialism'],
    contacts: [
      { first: 'Peter', last: 'Chung', title: 'Managing Director', email: 'p.chung@summitpartners.com' },
    ],
  },
  { name: 'Spectrum Equity', url: 'spectrumequity.com', sector: 'Growth equity — internet', sizeBand: '$10B AUM', hq: { city: 'Boston', country: 'USA' }, type: 'Financial',
    recentActivity: ['Lead investor in Ancestry, GoodRx'],
    contacts: [
      { first: 'Vic', last: 'Parker', title: 'Managing Director', email: 'v.parker@spectrumequity.com' },
    ],
  },

  // Mid-market strategics + niche
  { name: 'Splunk', url: 'splunk.com', sector: 'Data observability SaaS', sizeBand: '$3.7B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    description: 'Machine-data platform for security analytics, observability and IT operations. Now operating as a Cisco business unit.',
    industry: 'Data observability & SIEM',
    ownership: 'Wholly owned subsidiary of Cisco',
    yearFounded: 2003,
    businessModel: 'Workload-based SaaS subscription (ingest + retention pricing)',
    endCustomer: 'Enterprise security and IT operations teams',
    estimatedRevenue: '$3.7B',
    employeeEstimate: '8,000',
    fundingStage: 'Acquired (Cisco)',
    totalFunding: '$40M (pre-IPO)',
    recentActivity: ['Acquired by Cisco ($28B, 2024)'],
    contacts: [
      { first: 'Gary', last: 'Steele', title: 'CEO', email: 'g.steele@splunk.com' },
    ],
    parentOf: 'cisco.com',
  },
  { name: 'Cisco', url: 'cisco.com', sector: 'Networking + security', sizeBand: '$57B revenue', hq: { city: 'San Jose', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Splunk ($28B, 2024)'],
    contacts: [
      { first: 'Chuck', last: 'Robbins', title: 'CEO', email: 'c.robbins@cisco.com' },
    ],
  },
  { name: 'Datadog', url: 'datadoghq.com', sector: 'Observability SaaS', sizeBand: '$2.1B revenue', hq: { city: 'New York', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Hdiv Security (2022)'],
    contacts: [
      { first: 'Olivier', last: 'Pomel', title: 'CEO', email: 'o.pomel@datadoghq.com' },
    ],
  },
  { name: 'Snowflake', url: 'snowflake.com', sector: 'Data cloud', sizeBand: '$2.8B revenue', hq: { city: 'Bozeman', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Streamlit ($800M, 2022)', 'Mosaic ML offering'],
    contacts: [
      { first: 'Sridhar', last: 'Ramaswamy', title: 'CEO', email: 's.ramaswamy@snowflake.com' },
    ],
  },
  { name: 'MongoDB', url: 'mongodb.com', sector: 'Database SaaS', sizeBand: '$1.7B revenue', hq: { city: 'New York', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Realm (2019)'],
    contacts: [
      { first: 'Dev', last: 'Ittycheria', title: 'CEO', email: 'd.ittycheria@mongodb.com' },
    ],
  },
  { name: 'Cloudflare', url: 'cloudflare.com', sector: 'Edge networking', sizeBand: '$1.3B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Area 1 ($162M, 2022)'],
    contacts: [
      { first: 'Matthew', last: 'Prince', title: 'CEO', email: 'm.prince@cloudflare.com' },
    ],
  },
  { name: 'Okta', url: 'okta.com', sector: 'Identity SaaS', sizeBand: '$2.3B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Auth0 ($6.5B, 2021)'],
    contacts: [
      { first: 'Todd', last: 'McKinnon', title: 'CEO', email: 't.mckinnon@okta.com' },
    ],
  },
  { name: 'Twilio', url: 'twilio.com', sector: 'Communications APIs', sizeBand: '$4.2B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Segment ($3.2B, 2020)'],
    contacts: [
      { first: 'Khozema', last: 'Shipchandler', title: 'CEO', email: 'k.shipchandler@twilio.com' },
    ],
  },
  { name: 'Box', url: 'box.com', sector: 'Content management SaaS', sizeBand: '$1B revenue', hq: { city: 'Redwood City', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired SignRequest (2021)', 'Crooze acquisition (2024)'],
    contacts: [
      { first: 'Aaron', last: 'Levie', title: 'CEO', email: 'a.levie@box.com' },
    ],
  },
  { name: 'Dropbox', url: 'dropbox.com', sector: 'File sharing SaaS', sizeBand: '$2.5B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Reclaim (2024)', 'FormSwift acquisition (2023)'],
    contacts: [
      { first: 'Drew', last: 'Houston', title: 'CEO', email: 'd.houston@dropbox.com' },
    ],
  },
  { name: 'DocuSign', url: 'docusign.com', sector: 'eSignature SaaS', sizeBand: '$2.8B revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired Lexion (2024)'],
    contacts: [
      { first: 'Allan', last: 'Thygesen', title: 'CEO', email: 'a.thygesen@docusign.com' },
    ],
  },
  { name: 'Asana', url: 'asana.com', sector: 'Work management SaaS', sizeBand: '$650M revenue', hq: { city: 'San Francisco', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Active in AI features'],
    contacts: [
      { first: 'Dustin', last: 'Moskovitz', title: 'CEO', email: 'd.moskovitz@asana.com' },
    ],
  },
  { name: 'Monday.com', url: 'monday.com', sector: 'Work management SaaS', sizeBand: '$890M revenue', hq: { city: 'Tel Aviv', country: 'Israel' }, type: 'Strategic',
    recentActivity: ['CRM expansion'],
    contacts: [
      { first: 'Roy', last: 'Mann', title: 'Co-CEO', email: 'r.mann@monday.com' },
    ],
  },
  { name: 'Pegasystems', url: 'pega.com', sector: 'BPM/CRM SaaS', sizeBand: '$1.4B revenue', hq: { city: 'Cambridge', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Workflow automation expansion'],
    contacts: [
      { first: 'Alan', last: 'Trefler', title: 'CEO', email: 'a.trefler@pega.com' },
    ],
  },
  { name: 'Procore', url: 'procore.com', sector: 'Construction SaaS', sizeBand: '$950M revenue', hq: { city: 'Carpinteria', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Multiple construction-tech acquisitions'],
    contacts: [
      { first: 'Tooey', last: 'Courtemanche', title: 'CEO', email: 't.courtemanche@procore.com' },
    ],
  },
  { name: 'Veeva Systems', url: 'veeva.com', sector: 'Life sciences SaaS', sizeBand: '$2.4B revenue', hq: { city: 'Pleasanton', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Strong organic growth focus'],
    contacts: [
      { first: 'Peter', last: 'Gassner', title: 'CEO', email: 'p.gassner@veeva.com' },
    ],
  },
  { name: 'Coupa Software', url: 'coupa.com', sector: 'Spend management SaaS', sizeBand: '$880M revenue', hq: { city: 'San Mateo', country: 'USA' }, type: 'Strategic',
    recentActivity: ['Acquired by Thoma Bravo ($8B, 2023)'],
    contacts: [
      { first: 'Leagh', last: 'Turner', title: 'CEO', email: 'l.turner@coupa.com' },
    ],
    parentOf: 'thomabravo.com',
  },
];

// ─── Salesforce CRM mock (~30 accounts) ────────────────────────────────────

export interface CrmAccount {
  id: string;
  name: string;
  domain: string;
  accountType: 'Customer' | 'Prospect' | 'Partner' | 'Former customer';
  sector: string;
  geography: 'NA' | 'EMEA' | 'APAC' | 'LATAM';
  owner: string;
  lastActivity: string; // relative
}

export const CRM_ACCOUNTS: CrmAccount[] = [
  { id: 'sf-1', name: 'Vista Equity Partners', domain: 'vistaequitypartners.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Sarah Chen', lastActivity: '3 days ago' },
  { id: 'sf-2', name: 'Thoma Bravo', domain: 'thomabravo.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Michael Williams', lastActivity: '1 week ago' },
  { id: 'sf-3', name: 'KKR', domain: 'kkr.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Priya Patel', lastActivity: '2 days ago' },
  { id: 'sf-4', name: 'Hg Capital', domain: 'hgcapital.com', accountType: 'Customer', sector: 'PE', geography: 'EMEA', owner: 'James Reynolds', lastActivity: '5 days ago' },
  { id: 'sf-5', name: 'Bain Capital', domain: 'baincapital.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Priya Patel', lastActivity: '1 day ago' },
  { id: 'sf-6', name: 'Permira', domain: 'permira.com', accountType: 'Prospect', sector: 'PE', geography: 'EMEA', owner: 'James Reynolds', lastActivity: '2 weeks ago' },
  { id: 'sf-7', name: 'EQT Partners', domain: 'eqtgroup.com', accountType: 'Customer', sector: 'PE', geography: 'EMEA', owner: 'Anna Müller', lastActivity: '4 days ago' },
  { id: 'sf-8', name: 'Advent International', domain: 'adventinternational.com', accountType: 'Prospect', sector: 'PE', geography: 'NA', owner: 'David Sutherland', lastActivity: '3 weeks ago' },
  { id: 'sf-9', name: 'Francisco Partners', domain: 'franciscopartners.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Sarah Chen', lastActivity: '6 days ago' },
  { id: 'sf-10', name: 'Carlyle Group', domain: 'carlyle.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Michael Williams', lastActivity: '2 days ago' },
  { id: 'sf-11', name: 'Blackstone', domain: 'blackstone.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Priya Patel', lastActivity: 'Today' },
  { id: 'sf-12', name: 'Silver Lake', domain: 'silverlake.com', accountType: 'Customer', sector: 'PE — tech', geography: 'NA', owner: 'David Sutherland', lastActivity: '1 week ago' },
  { id: 'sf-13', name: 'Apollo Global Management', domain: 'apollo.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Sarah Chen', lastActivity: '3 days ago' },
  { id: 'sf-14', name: 'TPG', domain: 'tpg.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'Michael Williams', lastActivity: '5 days ago' },
  { id: 'sf-15', name: 'CVC Capital Partners', domain: 'cvc.com', accountType: 'Prospect', sector: 'PE', geography: 'EMEA', owner: 'James Reynolds', lastActivity: '1 month ago' },
  { id: 'sf-16', name: 'Vector Capital', domain: 'vectorcapital.com', accountType: 'Customer', sector: 'PE', geography: 'NA', owner: 'David Sutherland', lastActivity: '2 weeks ago' },
  { id: 'sf-17', name: 'Insight Partners', domain: 'insightpartners.com', accountType: 'Customer', sector: 'Growth equity', geography: 'NA', owner: 'Sarah Chen', lastActivity: '4 days ago' },
  { id: 'sf-18', name: 'Genstar Capital', domain: 'gencap.com', accountType: 'Prospect', sector: 'PE', geography: 'NA', owner: 'David Sutherland', lastActivity: '3 weeks ago' },
  { id: 'sf-19', name: 'PSG Equity', domain: 'psgequity.com', accountType: 'Prospect', sector: 'Growth equity', geography: 'NA', owner: 'Priya Patel', lastActivity: '1 week ago' },
  { id: 'sf-20', name: 'Salesforce', domain: 'salesforce.com', accountType: 'Customer', sector: 'Enterprise SaaS', geography: 'NA', owner: 'Anna Müller', lastActivity: '2 days ago' },
  { id: 'sf-21', name: 'Adobe', domain: 'adobe.com', accountType: 'Customer', sector: 'Enterprise SaaS', geography: 'NA', owner: 'Anna Müller', lastActivity: '6 days ago' },
  { id: 'sf-22', name: 'Microsoft', domain: 'microsoft.com', accountType: 'Customer', sector: 'Diversified tech', geography: 'NA', owner: 'Sarah Chen', lastActivity: 'Today' },
  { id: 'sf-23', name: 'Oracle', domain: 'oracle.com', accountType: 'Customer', sector: 'Enterprise software', geography: 'NA', owner: 'Michael Williams', lastActivity: '3 days ago' },
  { id: 'sf-24', name: 'SAP', domain: 'sap.com', accountType: 'Customer', sector: 'Enterprise SaaS', geography: 'EMEA', owner: 'Anna Müller', lastActivity: '4 days ago' },
  { id: 'sf-25', name: 'Workday', domain: 'workday.com', accountType: 'Customer', sector: 'Enterprise SaaS', geography: 'NA', owner: 'David Sutherland', lastActivity: '1 week ago' },
  { id: 'sf-26', name: 'ServiceNow', domain: 'servicenow.com', accountType: 'Customer', sector: 'Enterprise SaaS', geography: 'NA', owner: 'Priya Patel', lastActivity: '2 days ago' },
  { id: 'sf-27', name: 'IBM', domain: 'ibm.com', accountType: 'Former customer', sector: 'Diversified tech', geography: 'NA', owner: 'Michael Williams', lastActivity: '2 months ago' },
  { id: 'sf-28', name: 'Splunk', domain: 'splunk.com', accountType: 'Customer', sector: 'Data observability', geography: 'NA', owner: 'Sarah Chen', lastActivity: '5 days ago' },
  { id: 'sf-29', name: 'Datadog', domain: 'datadoghq.com', accountType: 'Prospect', sector: 'Observability', geography: 'NA', owner: 'David Sutherland', lastActivity: '1 week ago' },
  { id: 'sf-30', name: 'Snowflake', domain: 'snowflake.com', accountType: 'Customer', sector: 'Data cloud', geography: 'NA', owner: 'Anna Müller', lastActivity: '3 days ago' },
];

export const SAVED_SEARCHES = [
  { name: 'Mid-market PE buyers', filter: { sector: 'PE', geography: null } },
  { name: 'Strategic tech acquirers', filter: { sector: 'SaaS', geography: 'NA' } },
];

// ─── Helpers ───────────────────────────────────────────────────────────────

export function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
}

// Crude levenshtein for fuzzy-name match (≥85% similarity ≈ surface for review).
export function nameSimilarity(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();
  if (s1 === s2) return 1;
  const len = Math.max(s1.length, s2.length);
  if (len === 0) return 1;
  const dp: number[][] = Array.from({ length: s1.length + 1 }, () => Array(s2.length + 1).fill(0));
  for (let i = 0; i <= s1.length; i++) dp[i][0] = i;
  for (let j = 0; j <= s2.length; j++) dp[0][j] = j;
  for (let i = 1; i <= s1.length; i++) {
    for (let j = 1; j <= s2.length; j++) {
      dp[i][j] = s1[i - 1] === s2[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return 1 - dp[s1.length][s2.length] / len;
}

export function hqLabel(h: HQ): string {
  return `${h.city}, ${h.country}`;
}

export function assigneeLabel(initials: string): string {
  const a = ASSIGNEES.find((x) => x.initials === initials);
  return a ? `${a.first} ${a.last}` : initials;
}

// ─── Boundary: ImportBuyer → tracker Buyer ────────────────────────────────

/** Map Mark's import-flow source labels to the tracker's Source union. */
function mapImportSource(s: ImportSource): TrackerSource {
  switch (s) {
    case 'CRM':    return 'CRM';
    case 'URL':    return 'Grata';
    case 'Excel':  return 'Import';
    case 'Manual': return 'Datasite';
  }
}

/** Look up a tracker ProjectUser id from initials. The buyer tracker
 *  references owners by id ("u-sc"), not initials. */
function ownerIdFromInitials(initials: string): string | null {
  const trimmed = (initials ?? '').trim();
  if (!trimmed || trimmed === UNASSIGNED) return null;
  const match = PROJECT_USERS.find(
    (u) => (u.first[0] ?? '') + (u.last[0] ?? '') === trimmed,
  );
  return match?.id ?? null;
}

/**
 * Widen an `ImportBuyer` (produced by one of Mark's four import flows) into
 * the rich `Buyer` shape consumed by the buyer-tracker UI. Empty defaults are
 * used for everything not collected by the flows: score = 50, no notes/tasks/
 * history/news/warnings, lastActivity = today, watching = false.
 */
export function makeBuyer(input: ImportBuyer): TrackerBuyer {
  const ownerId = ownerIdFromInitials(input.assignee);
  const todayDate = new Date().toISOString().slice(0, 10);
  return {
    id: input.id,
    name: input.name,
    website: input.url ? `https://${input.url}` : '',
    description: '',
    source: mapImportSource(input.source),
    type: input.type,
    priority: input.priority,
    stage: input.stage,
    stageDays: 0,
    anchor: input.anchor,
    score: 50,
    scoreDir: 0,
    scoreBreakdown: {
      visits: 0,
      timeOnPortal: 0,
      qaBreadth: 0,
      qaDepth: 0,
      responseTime: 0,
      faqViews: 0,
      aiSummary: '',
      trend: [50, 50, 50, 50, 50, 50, 50, 50],
    },
    hq: { city: input.hq.city, state: '', country: input.hq.country },
    ownerId,
    contacts: input.contacts.map((c, i) => ({
      id: `c-${input.id}-${i}`,
      first: c.first,
      last: c.last,
      title: c.title,
      email: c.email,
      location: '',
      summary: '',
      linkedin: '',
      website: '',
      include: true,
      avatarColor: moondust[600],
    })),
    notes: [],
    tasks: [],
    openQuestions: [],
    history: [],
    news: [],
    warnings: [],
    lastActivity: todayDate,
    watching: false,
    isNew: true,
  };
}
