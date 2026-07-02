// All static data for the Outreach 2.0 — Bake-off prep prototype.

export interface Office {
  name: string;
  label: string;
  type: 'HQ' | 'Sales' | 'Engineering' | 'Customer Success';
  lat: number;
  lng: number;
  hq?: boolean;
}

export interface Target {
  name: string;
  description: string;
  website: string;
  socials: { linkedin?: string; twitter?: string; crunchbase?: string };
  revenue: number;
  employees: number;
  empGrowth: Record<'1mo' | '3mo' | '6mo' | '1y', number>;
  hq: string;
  ownership: string;
  fundingStage: string;
  totalFunding: number;
  businessModel: string;
  industry: string;
  endCustomer: string;
  yearFounded: number;
  keywords: string[];
  offices: Office[];
}

export interface NewsItem {
  date: string;
  source: string;
  headline: string;
  byline?: string;
  bullets: string[];
}

export interface FundingRound {
  date: string;
  type: string;
  amount: number;
  investors: string;
}

export interface CompRow {
  date: string;
  buyer: string;
  target: string;
  dealType: 'Strategic' | 'Financial';
  banker: string;
  value: number;
  evRev: string;
  size: string;
  multiple: string;
}

export interface MgmtMember {
  name: string;
  title: string;
  loc: string;
  photo: string;
  summary: string;
  history: string;
}

export interface Competitor {
  id: number;
  name: string;
  city: string;
  revenue: number;
  employees: number;
  isTarget: boolean;
}

export interface SectionDef {
  id: 'company' | 'market-light' | 'competitors' | 'mgmt' | 'news' | 'funding' | 'comps';
  label: string;
  subtitle: string;
  loadAt: number;
}

// ──────────────────────────────────────────────────────────────────────────

export const TARGET: Target = {
  name: 'Helios Climate Systems',
  description:
    "Helios Climate Systems is a B2B building-intelligence SaaS platform serving commercial real estate operators, REITs, hospitality, healthcare, and higher education. Founded in 2017 in Denver, CO, the company provides real-time energy monitoring, HVAC optimisation, and decarbonisation analytics across portfolio-scale commercial buildings. Helios's core differentiation is its proprietary BMS abstraction layer — supporting 28+ building management protocols across 14,000+ sites — and its AI-driven energy optimisation engine, which delivers an average 22% reduction in HVAC energy consumption within 90 days. The company serves over 380 enterprise customers including Brookfield Properties, Hyatt, and Stanford University, and manages live telemetry from approximately 240M square feet of commercial real estate. Helios has historically grown through a land-and-expand motion at the portfolio level, with net revenue retention consistently above 130%. Recent product investments have focused on Scope 1/2/3 carbon accounting and ESG reporting — extending the platform from operational efficiency into compliance-grade emissions reporting.",
  website: 'https://helios-climate.example',
  socials: {
    linkedin: 'https://linkedin.com/company/helios-climate-systems',
    twitter: 'https://twitter.com/helios_climate',
    crunchbase: 'https://crunchbase.com/organization/helios-climate-systems',
  },
  revenue: 58_000_000,
  employees: 342,
  empGrowth: { '1mo': 2.1, '3mo': 5.4, '6mo': 9.8, '1y': 28.4 },
  hq: 'Denver, CO, United States',
  ownership: 'Private (PE-backed)',
  fundingStage: 'Series D',
  totalFunding: 164_500_000,
  businessModel: 'Subscription SaaS',
  industry: 'Building Intelligence / Climate Tech',
  endCustomer: 'B2B (Mid-market & Enterprise)',
  yearFounded: 2017,
  keywords: ['Building intelligence', 'Decarbonisation', 'HVAC optimisation', 'Energy management', 'Climate tech', 'BMS', 'ESG', 'Carbon accounting', 'Commercial real estate', 'B2B SaaS'],
  offices: [
    { name: 'Denver (HQ)', label: 'Denver, CO', type: 'HQ', lat: 39.7392, lng: -104.9903, hq: true },
    { name: 'London', label: 'London, UK', type: 'Sales', lat: 51.5074, lng: -0.1278 },
    { name: 'Toronto', label: 'Toronto, ON', type: 'Engineering', lat: 43.6532, lng: -79.3832 },
    { name: 'Singapore', label: 'Singapore', type: 'Sales', lat: 1.3521, lng: 103.8198 },
    { name: 'Sydney', label: 'Sydney, AU', type: 'Sales', lat: -33.8688, lng: 151.2093 },
  ],
};

export const NEWS: NewsItem[] = [
  {
    date: 'Apr 22, 2026',
    source: 'Bloomberg',
    headline: 'Helios Climate Systems weighs strategic options as Generation IM eyes exit',
    byline: 'Sarah Chen',
    bullets: [
      'Cited people familiar with the matter; Generation Investment Management has hired advisors to explore a sale of its 58% stake.',
      'Helios is targeting valuation in the $750M–$1.0B range based on ~13x EV/Revenue.',
      'Schneider Electric, Honeywell and Johnson Controls are flagged as likely strategic buyers; Vista Equity and TPG Rise Climate named as financial candidates.',
    ],
  },
  {
    date: 'Mar 14, 2026',
    source: 'TechCrunch',
    headline: 'Helios expands into Scope 3 carbon accounting with Verdant acquisition',
    byline: 'Connie Loizos',
    bullets: [
      'Acquired Boston-based Verdant Analytics for an undisclosed sum, reportedly near $32M.',
      'Move extends Helios beyond operational energy into supply-chain emissions reporting.',
      'Combined platform claims coverage of 95% of CSRD-mandated reporting requirements.',
    ],
  },
  {
    date: 'Feb 04, 2026',
    source: 'GreenBiz',
    headline: 'Helios wins Brookfield Properties multi-year decarbonisation deal',
    byline: 'James Halliday',
    bullets: [
      "Five-year contract covering Brookfield's North American office portfolio.",
      "Deal includes Helios's HVAC optimisation, energy intelligence, and ESG reporting modules.",
      'Estimated ACV of $5.4M based on company filings.',
    ],
  },
  {
    date: 'Jan 09, 2026',
    source: 'The Information',
    headline: 'Helios CFO departs as PE backer pushes IPO timeline',
    byline: 'Erin Griffith',
    bullets: [
      "CFO Marcus Reyes leaves after 4 years; cited as 'mutual decision'.",
      'Replacement Diane Park brings prior IPO experience from Procore.',
      'Move signals possible IPO track in 12–18 months.',
    ],
  },
];

export const FUNDING: FundingRound[] = [
  { date: '2024-09', type: 'Series D', amount: 72_000_000, investors: 'Generation Investment Management (lead), Insight Partners, Energize Ventures' },
  { date: '2022-10', type: 'Series C', amount: 48_000_000, investors: 'Insight Partners (lead), Energize Ventures, Bain Capital Ventures' },
  { date: '2021-04', type: 'Series B', amount: 26_000_000, investors: 'Energize Ventures (lead), Foundation Capital' },
  { date: '2019-08', type: 'Series A', amount: 14_000_000, investors: 'Foundation Capital (lead), MIT Engine' },
  { date: '2018-03', type: 'Seed', amount: 4_500_000, investors: 'MIT Engine, Powerhouse Ventures, Climate Capital' },
];

export const COMPS: CompRow[] = [
  { date: 'Mar 2026', buyer: 'Schneider Electric', target: 'Aquicore', dealType: 'Strategic', banker: 'Goldman Sachs', value: 880, evRev: '13.1x', size: '$67M / 380 FTE', multiple: '$2.32M' },
  { date: 'Dec 2025', buyer: 'Vista Equity', target: 'Density', dealType: 'Financial', banker: 'Morgan Stanley', value: 540, evRev: '10.4x', size: '$52M / 290 FTE', multiple: '$1.86M' },
  { date: 'Sep 2025', buyer: 'Honeywell', target: 'Carbon Lighthouse', dealType: 'Strategic', banker: 'Qatalyst Partners', value: 380, evRev: '10.6x', size: '$36M / 220 FTE', multiple: '$1.73M' },
  { date: 'Jun 2025', buyer: 'TPG Rise Climate', target: 'Watershed (carve-out)', dealType: 'Financial', banker: 'Lazard', value: 1100, evRev: '8.9x', size: '$124M / 680 FTE', multiple: '$1.62M' },
  { date: 'Apr 2025', buyer: 'Johnson Controls', target: 'Persefoni (segment)', dealType: 'Strategic', banker: 'JP Morgan', value: 670, evRev: '9.6x', size: '$70M / 420 FTE', multiple: '$1.60M' },
  { date: 'Oct 2024', buyer: 'KKR', target: 'BrainBox AI (minority)', dealType: 'Financial', banker: 'Goldman Sachs', value: 950, evRev: '11.8x', size: '$80M / 510 FTE', multiple: '$1.86M' },
  { date: 'Jul 2024', buyer: 'IBM', target: 'Envizi', dealType: 'Strategic', banker: 'Raymond James', value: 320, evRev: '10.2x', size: '$31M / 170 FTE', multiple: '$1.88M' },
  { date: 'Mar 2024', buyer: 'Bain Capital', target: 'Sweep', dealType: 'Financial', banker: 'Evercore', value: 270, evRev: '8.7x', size: '$31M / 200 FTE', multiple: '$1.35M' },
  { date: 'Nov 2023', buyer: 'Cisco', target: 'JouleBug Enterprise', dealType: 'Strategic', banker: 'Morgan Stanley', value: 1620, evRev: '13.8x', size: '$118M / 850 FTE', multiple: '$1.91M' },
];

export const MGMT: MgmtMember[] = [
  {
    name: 'Elena Vasquez', title: 'Founder & CEO', loc: 'Denver, CO',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces&auto=format',
    summary: 'Co-founder since 2017. Previously VP Product at View Inc., leading their commercial smart-glass IoT platform. Stanford BSE, Harvard MBA.',
    history: 'View Inc. (VP Product), McKinsey & Company, Bain & Company',
  },
  {
    name: 'Diane Park', title: 'Chief Financial Officer', loc: 'San Francisco, CA',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=faces&auto=format',
    summary: 'Joined Jan 2026 from Procore, where she was VP Finance through their 2021 IPO. Brings public-company readiness — widely read as IPO track positioning.',
    history: 'Procore Technologies (VP Finance), Salesforce (Senior Director, FP&A), PwC',
  },
  {
    name: 'Rajesh Krishnan', title: 'Chief Technology Officer', loc: 'Denver, CO',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=faces&auto=format',
    summary: 'Co-founder since 2017. Previously principal engineer at Nest Labs. IIT Bombay, MIT MS. Holds 6 patents in HVAC controls.',
    history: 'Nest Labs (Principal Engineer), Google (Staff SWE), MIT CSAIL',
  },
  {
    name: 'Tom Bridgewater', title: 'Chief Revenue Officer', loc: 'Chicago, IL',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=faces&auto=format',
    summary: 'Joined 2022 from Honeywell Connected Buildings ($1.8B segment) where he was SVP Sales. Northwestern Kellogg MBA.',
    history: 'Honeywell (SVP Sales, Connected Buildings), Siemens Building Technologies, Schneider Electric',
  },
];

// ── Section schedule ────────────────────────────────────────────────────

export const SECTIONS: SectionDef[] = [
  { id: 'company',     label: 'Company info',     subtitle: 'Verified company information',                               loadAt: 3000 },
  { id: 'market-light',label: 'Market analysis',  subtitle: 'AI-generated market overview',                                loadAt: 5500 },
  { id: 'competitors', label: 'Competitor map',   subtitle: 'Comparable companies plotted by revenue and employees',       loadAt: 9000 },
  { id: 'mgmt',        label: 'Management bios',  subtitle: 'Active C-suite at Helios Climate Systems',                    loadAt: 13000 },
  { id: 'news',        label: 'Company news',     subtitle: 'Recent news, last 6 months',                                  loadAt: 16500 },
  { id: 'funding',     label: 'Funding history',  subtitle: 'Investment rounds and investors',                             loadAt: 20500 },
  { id: 'comps',       label: 'Related comps',    subtitle: 'Comparable transactions in the last 3 years',                 loadAt: 24000 },
];

export const DEEP_LOAD_DELAY = 3_000;
export const TAB_CHECK_MS = 1600;

// ── Generated competitor set (99 + target) ─────────────────────────────

const NAMES = [
  'Aquicore','BrainBox AI','Carbon Lighthouse','Density','Watershed','Persefoni','Sweep','Cervest','Envizi','JouleBug',
  'Kaiterra','Awair','Honeywell Forge','Schneider EcoStruxure','Siemens Desigo','Johnson Metasys','Trane Symbio','Carrier Abound','Daikin Trella','75F',
  'BuildingIQ','Switch Automation','GridPoint','Verdigris','Logical Buildings','Microshare','Ecorithm','Enertiv','PointGuard','Optera',
  'Sustain.Life','Plan A','Greenly','Salesforce NetZero','Workiva ESG','SAP Sustainability','MS Cloud Sustainability','IBM Envizi','Sphera','Climatiq',
  'Normative','Greenhouse','One Click LCA','Ecochain','EcoVadis','Nuvolo','UpKeep','ServiceTrade','FieldEdge','Eptura',
  'Spacewell','Planon','Tango','Archibus','iOFFICE','SpaceIQ','OfficeSpace','VTS','MRI Software','Yardi',
  'Acuity','RealPage','BuildingsIOT','Joulea','Dragos OT','Claroty','Nozomi','Verdant Analytics','Drift Energy','Voltus',
  'Span','Sense','Arcadia','SparkFund','Carbon Trace','Climate Vault','South Pole','Pachama','Indigo','Kuva Systems',
  'Truss','Measurabl','Patch','CoolPlanet','Calix','Verde Solutions','SmartRent','Latch','Convene Smart','Honest Buildings',
  'VTS Lease','Biba','Nantum','BuildingMinds','Verdantix','BuildPulse','Crete Energy','Aurora Solar','Form Energy','Span Edison',
];
const CITIES = ['Denver, CO','Boston, MA','San Francisco, CA','New York, NY','Chicago, IL','Toronto, ON','London, UK','Amsterdam, NL','Berlin, DE','Paris, FR','Singapore','Sydney, AU','Atlanta, GA','Austin, TX','Seattle, WA','Munich, DE'];

export function generateCompetitors(): Competitor[] {
  // Deterministic so the same chart renders identically on every mount.
  let seed = 1;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const arr: Competitor[] = [];
  for (let i = 0; i < 99; i++) {
    const rev = Math.pow(10, 6 + rand() * 2.2);
    const fte = Math.pow(10, 1.7 + rand() * 2.0);
    arr.push({
      id: i,
      name: NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + Math.floor(i / NAMES.length + 1) : ''),
      city: CITIES[Math.floor(rand() * CITIES.length)],
      revenue: Math.round(rev),
      employees: Math.round(fte),
      isTarget: false,
    });
  }
  arr.push({
    id: 999,
    name: TARGET.name,
    city: 'Denver, CO',
    revenue: TARGET.revenue,
    employees: TARGET.employees,
    isTarget: true,
  });
  return arr;
}

// ── Formatters ──────────────────────────────────────────────────────────

export function fmtCurrency(n: number): string {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'K';
  return '$' + n;
}
export function fmtNum(n: number): string {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toLocaleString();
}
export function fmtCompactDate(iso: string): string {
  const [y, m] = iso.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return months[parseInt(m, 10) - 1] + ' ' + y;
}
