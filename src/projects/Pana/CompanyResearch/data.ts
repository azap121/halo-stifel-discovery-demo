// Static reference data for the Company Research prototype.
// Target: Acme Technologies — a fictional industrial-automation SaaS used to demo
// the full PRD brief surface (Overview / Financials / Leadership / Funding /
// Competitors / News / Locations / Conferences).

export interface Office {
  label: string;
  type: 'HQ' | 'Engineering' | 'Sales' | 'Operations';
  lat: number;
  lng: number;
  hq?: boolean;
}

export interface Product {
  name: string;
  description: string;
}

export interface MarketAnalysis {
  tam: string;
  cagr: string;
  share: string;
  maturity: string;
  narrative: string;
}

export interface NewsItem {
  date: string;
  source: string;
  headline: string;
  byline?: string;
  summary: string;
}

export interface FundingRound {
  date: string;
  type: string;
  amount: number;
  leadInvestors: string;
}

export interface SimilarCompany {
  name: string;
  description: string;
  revenue: string;
  employees: number;
  hq: string;
  fundingStage: string;
  ownership: string;
  founded: number;
}

export interface ExecMember {
  name: string;
  title: string;
  photo: string;
  linkedinUrl: string;
  email: string | null;
}

export interface Conference {
  name: string;
  dateRange: string;
  location: string;
  context: string;
}

export interface RecentBrief {
  name: string;
  initials: string;
  color: string;
  category: string;
  stage: string;
  generated: string;
}

export interface SuggestedTarget {
  name: string;
  initials: string;
  color: string;
  reason: string;
}

export interface SectionDef {
  id: 'overview' | 'market-analysis' | 'financials' | 'leadership' | 'competitors' | 'news';
  label: string;
  loadAt: number;
}

// ──────────────────────────────────────────────────────────────────────────

export const TARGET = {
  name: 'Acme Technologies',
  domain: 'acmetechnologies.example',
  website: 'https://acmetechnologies.example',
  initials: 'AC',
  hq: 'Austin, TX, United States',
  yearFounded: 2018,
  industry: 'Industrial Robotics / Warehouse Automation',
  industryCode: 'SIC 3559',
  ownership: 'Private (PE-backed)',
  fundingStage: 'Series D',
  totalFunding: 218_000_000,
  estRevenue: '$72M – $84M',
  employees: 412,
  empGrowth: 24.6, // 1-yr %
  businessModel: 'Subscription SaaS + per-unit licensing',
  endCustomer: 'B2B (Enterprise & Mid-market)',
  description:
    "Acme Technologies is a B2B warehouse-automation platform serving 3PL operators, omnichannel retailers, and high-throughput distribution networks across North America, EMEA, and APAC. Founded in 2018 in Austin, TX, Acme combines its proprietary mobile-robot fleet (the Vector and Lattice families) with the Conductor orchestration layer — an OS-agnostic platform that integrates with 18+ WMS, 9 MHE control systems, and the leading conveyor / sortation vendors. Acme's core differentiation is its retrofit-first deployment model: customers begin with a 90-day pilot on existing infrastructure, expand at the slot level, and convert to platform subscription within 6–9 months. The company serves over 140 enterprise customers including Niagara Bottling, Ryder, and Helen of Troy, and manages live fleet operations across approximately 38M square feet of warehouse footprint. Recent investments have focused on AI-driven slot optimisation and a robotics-as-a-service (RaaS) financial model that has helped Acme achieve net revenue retention above 138%.",
  marketAnalysis: {
    tam: '$24.6B',
    cagr: '17.8%',
    share: '~1.4%',
    maturity: 'Early growth',
    narrative:
      'The mobile-robot warehouse-automation category sits at the inflection where pilots routinely scale to platform contracts. Labor inflation, 3PL margin compression, and SKU proliferation have driven structural demand, while the RaaS financing model has unlocked mid-market deployments that capex constraints previously blocked. Strategic consolidation has accelerated since 2024 — Symbotic, Locus, and Berkshire Grey-style platforms are absorbing point solutions, and process-control incumbents (Honeywell Intelligrated, Dematic, Knapp) are acquiring software-led entrants to round out their stacks.',
  } as MarketAnalysis,
  socials: {
    linkedin: 'https://linkedin.com/company/acmetechnologies',
    twitter: 'https://twitter.com/acmetechnologies',
    crunchbase: 'https://crunchbase.com/organization/acmetechnologies',
  },
};

export const PRODUCTS: Product[] = [
  { name: 'Vector AMR Fleet',     description: 'Autonomous mobile robots optimised for goods-to-person picking at 200+ units/hour.' },
  { name: 'Lattice Heavy',        description: 'Pallet-class AMRs (up to 1,500 kg) for cross-dock and bulk transfer workflows.' },
  { name: 'Conductor Platform',   description: 'Orchestration OS that integrates with 18+ WMS, conveyor, and sortation vendors.' },
  { name: 'SlotIQ',               description: 'AI-driven slot optimisation; reduces travel-time per pick by 22–34% on average.' },
  { name: 'Acme RaaS',         description: 'Robotics-as-a-Service financing model — opex-only deployment with 90-day pilot.' },
];

export const OFFICES: Office[] = [
  { label: 'Austin, TX',     type: 'HQ',          lat: 30.2672, lng: -97.7431, hq: true },
  { label: 'Boston, MA',     type: 'Engineering', lat: 42.3601, lng: -71.0589 },
  { label: 'Atlanta, GA',    type: 'Sales',       lat: 33.7490, lng: -84.3880 },
  { label: 'London, UK',     type: 'Sales',       lat: 51.5074, lng: -0.1278 },
  { label: 'Amsterdam, NL',  type: 'Operations',  lat: 52.3676, lng: 4.9041 },
  { label: 'Singapore',      type: 'Sales',       lat: 1.3521, lng: 103.8198 },
];

export const LEADERSHIP: ExecMember[] = [
  {
    name: 'Maya Okonkwo',
    title: 'Co-founder & CEO',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces&auto=format',
    linkedinUrl: 'https://linkedin.com/in/maya-okonkwo',
    email: 'maya@acmetechnologies.example',
  },
  {
    name: 'Daniel Reyes',
    title: 'Co-founder & CTO',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=faces&auto=format',
    linkedinUrl: 'https://linkedin.com/in/daniel-reyes',
    email: 'daniel@acmetechnologies.example',
  },
  {
    name: 'Priya Mehta',
    title: 'Chief Financial Officer',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=faces&auto=format',
    linkedinUrl: 'https://linkedin.com/in/priya-mehta',
    email: null,
  },
  {
    name: 'Carlos Vasquez',
    title: 'Chief Revenue Officer',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=faces&auto=format',
    linkedinUrl: 'https://linkedin.com/in/carlos-vasquez',
    email: 'carlos@acmetechnologies.example',
  },
  {
    name: 'Anya Petrov',
    title: 'Chief Operating Officer',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=faces&auto=format',
    linkedinUrl: 'https://linkedin.com/in/anya-petrov',
    email: 'anya@acmetechnologies.example',
  },
];

export const FUNDING: FundingRound[] = [
  { date: '2025-03', type: 'Series D', amount: 92_000_000, leadInvestors: 'Vista Equity Partners (lead), Coatue, Insight Partners' },
  { date: '2023-08', type: 'Series C', amount: 60_000_000, leadInvestors: 'Insight Partners (lead), Tiger Global, Bessemer' },
  { date: '2022-01', type: 'Series B', amount: 38_000_000, leadInvestors: 'Bessemer Venture Partners (lead), Foundry Group' },
  { date: '2020-06', type: 'Series A', amount: 22_000_000, leadInvestors: 'Foundry Group (lead), Khosla Ventures' },
  { date: '2019-02', type: 'Seed',     amount: 6_000_000,  leadInvestors: 'Khosla Ventures, S2G Ventures, individual angels' },
];

export const SIMILAR_COMPANIES: SimilarCompany[] = [
  {
    name: 'Locus Robotics',
    description: 'Mobile-robot platform for goods-to-person picking, primarily serving 3PL and retail distribution.',
    revenue: '$160M – $180M',
    employees: 720,
    hq: 'Wilmington, MA',
    fundingStage: 'Series F',
    ownership: 'Private (VC-backed)',
    founded: 2014,
  },
  {
    name: 'Geek+ Americas',
    description: 'Global leader in AMR-based goods-to-person systems; strong APAC presence with growing US footprint.',
    revenue: '$280M – $310M',
    employees: 1_400,
    hq: 'Beijing, China',
    fundingStage: 'Series E',
    ownership: 'Private (VC-backed)',
    founded: 2015,
  },
  {
    name: '6 River Systems',
    description: 'Collaborative-robot picking platform; acquired by Shopify in 2019, divested to Ocado in 2023.',
    revenue: '$95M – $110M',
    employees: 320,
    hq: 'Waltham, MA',
    fundingStage: 'Acquired',
    ownership: 'Subsidiary (Ocado Group)',
    founded: 2015,
  },
];

export const NEWS: NewsItem[] = [
  {
    date: 'Apr 30, 2026',
    source: 'Bloomberg',
    headline: 'Acme Technologies weighs strategic options as Vista Equity explores partial exit',
    byline: 'Daniel Wu',
    summary:
      'Vista Equity has hired Goldman Sachs to explore a partial sale of its Series D position; sources cite a valuation band of $1.6B–$2.1B and strategic interest from Symbotic and Honeywell Intelligrated.',
  },
  {
    date: 'Mar 18, 2026',
    source: 'TechCrunch',
    headline: 'Acme launches Conductor 4.0 with native SAP EWM integration',
    byline: 'Connie Loizos',
    summary:
      'New release adds native SAP EWM connector and OPC-UA support for legacy MHE; positions Acme to compete in upper-mid-market accounts previously locked into Dematic and Knapp stacks.',
  },
  {
    date: 'Feb 11, 2026',
    source: 'Modern Materials Handling',
    headline: 'Acme wins multi-year Niagara Bottling deployment across 18 DCs',
    byline: 'James Halliday',
    summary:
      "Five-year platform contract covering Niagara's North American distribution footprint; reported ACV of $7.2M based on filings. Includes Vector AMRs and Conductor orchestration platform.",
  },
  {
    date: 'Jan 22, 2026',
    source: 'The Information',
    headline: 'Acme CFO Priya Mehta brings public-company experience as IPO chatter grows',
    byline: 'Erin Griffith',
    summary:
      'Mehta — previously VP Finance at Klaviyo through its 2023 IPO — joined Acme in Q4 2025. Sources read the hire as preparation for a 12–18 month public-company readiness track.',
  },
  {
    date: 'Dec 04, 2025',
    source: 'Crunchbase News',
    headline: 'Acme closes $92M Series D led by Vista Equity Partners',
    byline: 'Marlize van Romburgh',
    summary:
      "Vista leads round at a reported $1.4B post-money valuation; Coatue and Insight participate. Acme's third consecutive year of >100% growth at the platform-subscription line.",
  },
];

export const CONFERENCES: Conference[] = [
  {
    name: 'MODEX 2026',
    dateRange: 'Jun 9–12, 2026',
    location: 'Atlanta, GA',
    context: 'Booth #C2218 — Material Handling Industry tradeshow. CEO Maya Okonkwo keynoting Tuesday.',
  },
  {
    name: 'Manifest Vegas 2026',
    dateRange: 'Aug 18–20, 2026',
    location: 'Las Vegas, NV',
    context: 'Logistics + supply chain conference. Acme featured on the "Automation at Scale" panel.',
  },
  {
    name: 'LogiMAT 2026',
    dateRange: 'Oct 6–8, 2026',
    location: 'Stuttgart, Germany',
    context: 'European intralogistics tradeshow. Acme launching Conductor EU compliance suite.',
  },
];

export const RECENT_BRIEFS: RecentBrief[] = [
  { name: 'Northwind Vision',  initials: 'NV', color: '#10B981', category: 'Healthtech',    stage: 'PE-backed',   generated: 'Yesterday' },
  { name: 'Contoso Biotech',   initials: 'CB', color: '#F97316', category: 'Biotech',       stage: 'Series B',    generated: '2 days ago' },
  { name: 'Fabrikam Analytics',initials: 'FA', color: '#7C3AED', category: 'Data',          stage: 'Bootstrapped',generated: 'Mar 28' },
  { name: 'Volcano Cyber',     initials: 'VC', color: '#EF4444', category: 'Cybersecurity', stage: 'Series D',    generated: 'Mar 26' },
];

export const SUGGESTED: SuggestedTarget[] = [
  { name: 'Tailspin Group',     initials: 'TG', color: '#A78BFA', reason: 'Linked to "Project Atlas" target' },
  { name: 'Wingtip Software',   initials: 'WS', color: '#14B8A6', reason: 'Mentioned in CIM uploaded yesterday' },
  { name: 'Adventure Works',    initials: 'AD', color: '#3B82F6', reason: 'Similar to Acme Technologies' },
  { name: 'Proseware',          initials: 'PR', color: '#F59E0B', reason: 'Conference follow-up · DealCon' },
];

// ── Section schedule (progressive load) ───────────────────────────────────

export const SECTIONS: SectionDef[] = [
  { id: 'overview',        label: 'Overview',         loadAt: 600   },
  { id: 'market-analysis', label: 'Market analysis',  loadAt: 1_800 },
  { id: 'financials',      label: 'Financials',       loadAt: 3_000 },
  { id: 'leadership',      label: 'Leadership',       loadAt: 4_200 },
  { id: 'competitors',     label: 'Competitors',      loadAt: 5_400 },
  { id: 'news',            label: 'News',             loadAt: 6_400 },
];

// ── Helpers ───────────────────────────────────────────────────────────────

export function fmtCurrency(n: number): string {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'K';
  return '$' + n;
}

export function fmtCompactDate(iso: string): string {
  const [y, m] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[parseInt(m, 10) - 1] + ' ' + y;
}
