// All static data for the Buyer Sourcing: Outreach 2.0 prototype.
// Seeded RNG so the prototype renders deterministically.

export type Source = 'CRM' | 'Datasite' | 'Grata';
export type BuyerType = 'Strategic' | 'Financial';

export interface HQ {
  city: string;
  state: string;
  country: string;
}

export interface Contact {
  first: string;
  last: string;
  title: string;
  category: 'CEO' | 'CFO' | 'COO' | 'CTO' | 'CSO' | 'M&A';
  location: string;
  summary: string;
  include: boolean;
  avatarColor: string;
}

export interface Acquisition {
  date: string;
  target: string;
  acquisitionValue: number | null;
  enterpriseValue: number | null;
  bank: string;
  revenue: number;
  ebitda: number;
  employees: number;
  growth: number;
  ebitdaMargin: number;
  maType: 'Bolt-on' | 'Platform' | 'Tuck-in' | 'Carve-out' | 'Strategic';
}

export interface NewsEntry {
  date: string;
  source: string;
  headline: string;
  byline: string;
  bullets: string[];
}

export interface CrmInfo {
  accountName: string;
  accountType: string;
  owner: string;
  recentActivity: string;
}

export interface Buyer {
  id: string;
  name: string;
  source: Source;
  type: BuyerType;
  hq: HQ;
  score: number;
  contacts: number;
  isNew: boolean;
  desc: string;
  keywords: string[];
  revenue: number;
  employees: number;
  industry: string;
  ownership: string;
  yearFounded: number;
  fundingStage: string;
  totalFunding: number;
  businessModel: string;
  endCustomer: string;
  empGrowth: { '1mo': number; '3mo': number; '6mo': number; '1y': number };
  website: string;
  socials: { linkedin: string; twitter: string; crunchbase: string };
  scores: {
    strategicFit: number;
    acquisitionHistory: number;
    financialCapacity: number;
    relationshipSignals: number;
  };
  narrative: string;
  acquisitions: Acquisition[];
  contactsList: Contact[];
  news: NewsEntry[];
  crm: CrmInfo | null;
}

export const REGIONS: Record<string, Record<string, string[]>> = {
  Americas: {
    'North America': ['United States', 'Canada'],
    'Latin America': ['Mexico', 'Brazil'],
  },
  EMEA: {
    'UK & Ireland': ['United Kingdom', 'Ireland'],
    DACH: ['Germany', 'Austria', 'Switzerland'],
    Nordics: ['Sweden', 'Denmark', 'Norway', 'Finland'],
    'France & Benelux': ['France', 'Netherlands', 'Belgium'],
    'Southern Europe': ['Italy', 'Spain'],
    'Middle East & Africa': ['UAE', 'Israel'],
  },
  APAC: {
    ANZ: ['Australia'],
    'Greater China': ['Hong Kong'],
    'Japan & Korea': ['Japan', 'South Korea'],
    'India & South Asia': ['India', 'Singapore'],
  },
};

export function regionFor(country: string): { region: string; sub: string } {
  for (const region of Object.keys(REGIONS)) {
    for (const sub of Object.keys(REGIONS[region])) {
      if (REGIONS[region][sub].includes(country)) return { region, sub };
    }
  }
  return { region: 'Americas', sub: 'North America' };
}

export const SCORE_BUCKETS = [
  { key: '90-100', label: '90 – 100', min: 90, max: 100 },
  { key: '80-89', label: '80 – 89', min: 80, max: 89 },
  { key: '70-79', label: '70 – 79', min: 70, max: 79 },
  { key: '60-69', label: '60 – 69', min: 60, max: 69 },
  { key: '50-59', label: '50 – 59', min: 50, max: 59 },
  { key: 'under50', label: 'Under 50', min: 0, max: 49 },
] as const;

export const SOURCES: Source[] = ['CRM', 'Datasite', 'Grata'];
export const TYPES: BuyerType[] = ['Financial', 'Strategic'];

const FIRST = ['Alex', 'Sarah', 'Michael', 'Priya', 'David', 'Emma', 'James', 'Jennifer', 'Robert', 'Maria', 'Daniel', 'Anna', 'Christopher', 'Lisa', 'Matthew', 'Jessica', 'Andrew', 'Rachel', 'Thomas', 'Megan', 'Patrick', 'Rebecca', 'Stephen', 'Laura'];
const LAST = ['Chen', 'Williams', "O'Brien", 'Patel', 'Sutherland', 'Vasquez', 'Kim', 'Anderson', 'Thompson', 'Martinez', 'Singh', 'Müller', 'Rossi', 'Tanaka', 'Andersson', 'Davies', 'Kowalski', 'Nguyen', 'Brooks', 'Murphy'];

const HQ_OPTIONS: HQ[] = [
  { city: 'New York', state: 'NY', country: 'United States' },
  { city: 'San Francisco', state: 'CA', country: 'United States' },
  { city: 'Boston', state: 'MA', country: 'United States' },
  { city: 'Chicago', state: 'IL', country: 'United States' },
  { city: 'Houston', state: 'TX', country: 'United States' },
  { city: 'Atlanta', state: 'GA', country: 'United States' },
  { city: 'Seattle', state: 'WA', country: 'United States' },
  { city: 'Denver', state: 'CO', country: 'United States' },
  { city: 'Austin', state: 'TX', country: 'United States' },
  { city: 'Toronto', state: 'ON', country: 'Canada' },
  { city: 'Vancouver', state: 'BC', country: 'Canada' },
  { city: 'Mexico City', state: '', country: 'Mexico' },
  { city: 'São Paulo', state: '', country: 'Brazil' },
  { city: 'London', state: '', country: 'United Kingdom' },
  { city: 'Manchester', state: '', country: 'United Kingdom' },
  { city: 'Dublin', state: '', country: 'Ireland' },
  { city: 'Munich', state: '', country: 'Germany' },
  { city: 'Berlin', state: '', country: 'Germany' },
  { city: 'Frankfurt', state: '', country: 'Germany' },
  { city: 'Zurich', state: '', country: 'Switzerland' },
  { city: 'Stockholm', state: '', country: 'Sweden' },
  { city: 'Copenhagen', state: '', country: 'Denmark' },
  { city: 'Paris', state: '', country: 'France' },
  { city: 'Amsterdam', state: '', country: 'Netherlands' },
  { city: 'Brussels', state: '', country: 'Belgium' },
  { city: 'Milan', state: '', country: 'Italy' },
  { city: 'Madrid', state: '', country: 'Spain' },
  { city: 'Dubai', state: '', country: 'UAE' },
  { city: 'Tel Aviv', state: '', country: 'Israel' },
  { city: 'Sydney', state: 'NSW', country: 'Australia' },
  { city: 'Melbourne', state: 'VIC', country: 'Australia' },
  { city: 'Tokyo', state: '', country: 'Japan' },
  { city: 'Seoul', state: '', country: 'South Korea' },
  { city: 'Singapore', state: '', country: 'Singapore' },
  { city: 'Hong Kong', state: '', country: 'Hong Kong' },
  { city: 'Bangalore', state: '', country: 'India' },
];

export function hqLabel(h: HQ): string {
  return h.state ? `${h.city}, ${h.state}` : `${h.city}, ${h.country}`;
}

const COMPANY_BANK: Array<[string, BuyerType, string, string]> = [
  ['Aspire Building Solutions', 'Strategic', 'HVAC controls and building automation provider with a 30-year history serving commercial real estate. Has been actively acquiring smaller IoT players to round out its software stack.', 'Building automation, HVAC controls, BMS hardware'],
  ['Vanguard Capital Partners', 'Financial', 'Mid-market private equity firm with $4.2B AUM focused on B2B software, climate tech, and industrial automation. Has executed 14 platform acquisitions in the last 5 years.', 'Mid-market PE, B2B SaaS, climate tech'],
  ['Stratford Equity', 'Financial', 'Growth-stage PE firm specialising in vertical SaaS and infrastructure software. Currently raising Fund VI with a target of $2.8B.', 'Vertical SaaS, growth equity, B2B'],
  ['Meridian Industrial', 'Strategic', 'Diversified industrial conglomerate with divisions across HVAC, energy management, and facility services. Active acquirer of digital-first operating systems.', 'Industrial, HVAC, energy services'],
  ['Cobalt Climate Technologies', 'Strategic', 'Pure-play climate-tech operator providing emissions monitoring and reporting software to enterprise customers across EMEA.', 'Carbon accounting, ESG software, climate tech'],
  ['Northwind Software Group', 'Strategic', 'Acquisitive vertical software platform with 22 brands across real estate, facilities and energy. Backed by Hellman & Friedman.', 'Vertical SaaS, real estate, FM software'],
  ['Catalyst Growth Partners', 'Financial', 'Lower mid-market PE firm focused on bootstrapped B2B SaaS founders. Typical check size $25-150M.', 'Lower mid-market PE, founder-led SaaS'],
  ['Helia Energy Networks', 'Strategic', 'UK-headquartered grid services company exploring vertical integration with software-led optimisation tools.', 'Grid services, energy networks, utilities'],
  ['Pacific Real Assets', 'Financial', 'Large-cap real estate-focused PE with $11B in commercial property assets. Building a tech-enablement thesis around its portfolio.', 'Real estate PE, infrastructure'],
  ['Optera Industrial Group', 'Strategic', 'Listed industrial holding company with three divisions and active M&A team focused on bolt-on technology assets.', 'Industrial holdings, smart infrastructure'],
  ['Element Buildings', 'Strategic', 'Commercial property operator running 240M sq ft globally. Building an in-house platform; would consider a build-vs-buy on energy intelligence.', 'CRE, commercial buildings, owner-operator'],
  ['Sundial Ventures', 'Financial', 'Tier-1 venture growth fund with a dedicated climate-tech vertical. Recent acquisitions include Verdantix and Switchee.', 'VC growth, climate tech'],
  ['Bedrock Equity', 'Financial', 'PE firm targeting carve-outs and special situations in industrial software. $3.4B in dry powder.', 'Carve-outs, industrial software, special sits'],
  ['Halcyon Property Tech', 'Strategic', 'PropTech roll-up sponsored by Insight Partners. Buys profitable point solutions in the building operations space.', 'PropTech, roll-up, building operations'],
  ['Crestmont Industrial Holdings', 'Strategic', 'Family-owned diversified industrial group with a green-tech investment mandate set up in 2022.', 'Industrial, family office, green tech'],
  ['Lumin Buildings', 'Strategic', 'Smart-buildings infrastructure provider focused on access control and IoT. Public on NYSE.', 'Smart buildings, access control, IoT'],
  ['Greenline Capital', 'Financial', 'Climate-focused infrastructure fund with ~$5B AUM. Mandate covers asset-heavy and software exposure.', 'Climate infra, growth equity'],
  ['Atlas Industrial Software', 'Strategic', 'Vertical software platform owned by Thoma Bravo. Acquires established profitable assets in the industrial vertical.', 'Thoma Bravo, vertical SaaS, industrial'],
  ['Quantum Real Estate', 'Strategic', 'Commercial REIT operating across logistics and offices. Investing in tech to manage 8B sq ft globally.', 'REIT, logistics, commercial'],
  ['Beacon Energy Holdings', 'Strategic', 'Multi-utility energy company in EMEA. Seeking software acquisitions to extend B2B services.', 'Utilities, multi-energy, EMEA'],
  ['Polaris Infrastructure', 'Financial', 'PE-backed infrastructure platform with $9B AUM. Targets digital infra and smart city assets.', 'Infrastructure PE, smart city, digital infra'],
  ['Apex Building Group', 'Strategic', 'Diversified commercial property services group with 18 acquisitions in the last 7 years.', 'Property services, FM, commercial'],
  ['Riverbank Capital', 'Financial', 'Sector-agnostic mid-market PE firm with a recent climate-tech focus. $6.1B AUM.', 'Mid-market PE, generalist'],
  ['Vector Industrial', 'Strategic', 'Listed industrial group with HVAC, fire safety, and digital divisions. Recent acquirer of Switchee competitor.', 'Industrial, HVAC, fire safety'],
  ['Summit Climate Capital', 'Financial', 'Climate-tech VC turned growth investor. Anchor LP in $2.1B Climate Action Fund III.', 'Climate VC, growth, decarb'],
  ['Tempest Holdings', 'Strategic', 'UK-listed building products group exploring expansion into intelligence and analytics.', 'Building products, UK, listed'],
  ['Ridgeline Energy', 'Strategic', 'Decarbonisation specialist serving Fortune 500 customers. Has signalled M&A appetite in operating systems.', 'Decarb services, F500'],
  ['Cornerstone Partners', 'Financial', 'Boutique PE firm with a portfolio of 6 vertical SaaS platforms. Active fundraising for Fund IV.', 'Boutique PE, vertical SaaS'],
  ['Arborway Industrial', 'Strategic', 'Toronto-based diversified industrial. Software-of-the-business strategy underway.', 'Diversified industrial, Canada'],
  ['Hyperion Real Assets', 'Financial', 'Real estate PE with growing tech investment thesis. $7.5B AUM.', 'RE PE, tech-enabled RE'],
  ['Beacon Tech Partners', 'Financial', 'Technology-focused PE firm targeting buyouts $50-300M EV. Specialised in vertical software.', 'PE, vertical SaaS, mid-market'],
  ['Enright Buildings', 'Strategic', 'Australian commercial property owner-operator with a focus on net-zero portfolio operations.', 'Australia, CRE, net-zero'],
  ['Skyline Operating Group', 'Strategic', 'Diversified building services holding co with a recent buy-and-build strategy in BMS-adjacent software.', 'Building services, BMS-adjacent'],
  ['Kestrel Capital Partners', 'Financial', 'EMEA-focused mid-market PE firm with €3.2B AUM. Specialism in industrial and energy transitions.', 'EMEA PE, industrial, energy transition'],
  ['Northstar Industries', 'Strategic', 'Strategic acquirer of climate-related software with $24B in industrial revenue.', 'Industrial, climate, large-cap'],
  ['Veridian Climate', 'Strategic', 'Climate-tech operator with strong M&A track record. Focused on adjacent platforms in measurement and verification.', 'Climate tech, MRV'],
  ['Capstone Industrial', 'Strategic', 'Public industrial group expanding through software bolt-ons. NYSE listed.', 'Industrial, public, software bolt-ons'],
  ['Prism Property Services', 'Strategic', 'Facility management operator looking to add software differentiation through acquisition.', 'FM, facility services'],
  ['Tundra Holdings', 'Financial', 'Nordic PE house with ESG mandate; €1.8B AUM, currently deploying Fund III.', 'Nordic PE, ESG'],
  ['Pinewood Partners', 'Financial', 'Lower mid-market PE firm targeting profitable bootstrapped SaaS in industrial verticals.', 'Lower mid-market PE, SaaS, industrial'],
];

function makeSeededBuyers(): Buyer[] {
  // Seeded RNG so the prototype is stable across loads.
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const rint = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min;
  const rpick = <T>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];

  const banks = ['Goldman Sachs', 'Lazard', 'Houlihan Lokey', 'Jefferies', 'Evercore', 'Raymond James', 'William Blair', '—', 'Datasite-advised'];
  const targets = ['Switchee Operations', 'Verdantix Analytics', 'Carbon Trust Software', 'BMS Connect', 'Smart Spaces Ltd', 'EcoStruxure Buildings', 'Optimal Property', 'Hark Systems', 'Mereo Analytics', 'NetThing IoT', 'BluePillar', 'PassivLogic', 'Amber Connect', 'Acuity Smart'];
  const summaries = [
    '15+ years in B2B SaaS leadership. Previously led integration at Trimble after the e-Builder acquisition; Wharton MBA.',
    'Joined from Carlyle in 2021. Prior career at Goldman Sachs M&A and Bain Capital. CFA charterholder.',
    'Built three acquisitive platforms in vertical SaaS. Consistent track record on integration KPIs.',
    'Career operator in industrial software. Promoted from VP of Engineering after the legacy hardware divestiture.',
    'Recent hire from Bain & Co. Co-led the climate-tech advisory practice. INSEAD background.',
    '20-year industrial finance veteran. Heavy involvement in green-bond financings.',
    'Closed 14 platform M&A deals in the last decade across industrial software and PropTech.',
  ];
  const titles: Array<[string, Contact['category']]> = [
    ['Chief Executive Officer', 'CEO'],
    ['Chief Financial Officer', 'CFO'],
    ['Chief Operating Officer', 'COO'],
    ['Head of Corporate Development', 'M&A'],
    ['SVP, M&A and Strategy', 'M&A'],
    ['Managing Director, Investments', 'M&A'],
    ['VP, Strategic Partnerships', 'M&A'],
    ['Chief Technology Officer', 'CTO'],
    ['Chief Strategy Officer', 'CSO'],
  ];
  const contactLocs = ['New York, NY', 'London, UK', 'San Francisco, CA', 'Boston, MA', 'Munich, Germany', 'Stockholm, Sweden', 'Singapore'];

  function buildContacts(): Contact[] {
    const n = rint(3, 6);
    const used = new Set<string>();
    const out: Contact[] = [];
    for (let i = 0; i < n; i++) {
      let t = rpick(titles);
      let tries = 0;
      while (used.has(t[0]) && tries < 12) {
        t = rpick(titles);
        tries++;
      }
      used.add(t[0]);
      out.push({
        first: rpick(FIRST),
        last: rpick(LAST),
        title: t[0],
        category: t[1],
        location: rpick(contactLocs),
        summary: rpick(summaries),
        include: true,
        avatarColor: rpick(['#2F4E7F', '#872962', '#286648', '#6C6E1C', '#5C78A6']),
      });
    }
    const order: Record<Contact['category'], number> = { 'M&A': 0, CEO: 1, CFO: 2, CSO: 3, COO: 4, CTO: 5 };
    return out.sort((a, b) => order[a.category] - order[b.category]);
  }

  function buildAcquisitions(): Acquisition[] {
    const n = rint(2, 5);
    const out: Acquisition[] = [];
    let year = 2024;
    for (let i = 0; i < n; i++) {
      const month = rint(1, 12);
      year -= rnd() < 0.5 ? 0 : 1;
      if (year < 2020) year = 2020;
      const ev = rint(40, 1200);
      const rev = rint(5, 240);
      const ebitda = rint(1, 60);
      const empCount = rint(40, 2400);
      out.push({
        date: `${year}-${month.toString().padStart(2, '0')}-${rint(1, 28).toString().padStart(2, '0')}`,
        target: rpick(targets),
        acquisitionValue: rnd() < 0.7 ? ev * 1_000_000 : null,
        enterpriseValue: rnd() < 0.55 ? Math.round(ev * (1 + (rnd() * 0.4 - 0.1))) * 1_000_000 : null,
        bank: rpick(banks),
        revenue: rev * 1_000_000,
        ebitda: ebitda * 1_000_000,
        employees: empCount,
        growth: Math.round(rnd() * 38 + 6),
        ebitdaMargin: Math.round(rnd() * 30 + 8),
        maType: rpick(['Bolt-on', 'Platform', 'Tuck-in', 'Carve-out', 'Strategic']),
      });
    }
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }

  function buildNews(name: string): NewsEntry[] {
    const templates: Array<[string, string, string[], string]> = [
      [`${name} closes $${rint(120, 800)}M acquisition of climate intelligence specialist`, 'Reuters', ['Adds 90+ enterprise customers and ~30M sq ft under management', 'Aligned with stated platform thesis announced in Q1 earnings', 'Bank-led process; advisor was Jefferies'], 'M&A team'],
      [`Earnings call: management signals appetite for tech-led acquisitions`, 'Financial Times', ['CEO said the company is "actively evaluating" three platform targets', 'Software now represents ~22% of group EBITDA', 'Net leverage at 2.1x — within target range for further bolt-ons'], 'Investor relations'],
      [`${name} appoints new Head of Corporate Development`, 'Business Wire', ['Hire from Carlyle climate-tech vertical', 'Mandate to triple software platform M&A throughput', 'Reports directly to CEO'], 'Press release'],
      [`Company files for $${rint(400, 2400)}M sustainability-linked refinancing`, 'Bloomberg', ['Senior facility upsized; underwriters JPM and BNP Paribas', 'Pricing 75bps under prior facility', 'Margins step down on emissions-intensity targets'], 'Capital markets'],
    ];
    const n = rint(3, 4);
    const out: NewsEntry[] = [];
    for (let i = 0; i < n; i++) {
      const h = templates[i % templates.length];
      const daysAgo = rint(1, 170);
      const dt = new Date();
      dt.setDate(dt.getDate() - daysAgo);
      out.push({
        date: dt.toISOString().slice(0, 10),
        source: h[1],
        headline: h[0],
        byline: h[3],
        bullets: h[2],
      });
    }
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }

  const owners = ['Sarah Chen', 'Michael Williams', 'Priya Patel', 'David Sutherland', 'Anna Müller'];
  const crmActivities = [
    'Discovery call with deal team — interested in BMS abstraction layer thesis.',
    'Forwarded teaser to head of corporate development; awaiting response.',
    'Attended GreenTech Summit panel; in-person follow-up at booth.',
    'Connected at JPMorgan Real Estate Conference — warm intro requested.',
    'Has signed NDA on adjacent deal in our pipeline.',
  ];
  const industries = ['Building Intelligence', 'Industrial Software', 'PropTech', 'Climate Tech', 'Smart Infrastructure', 'Energy Management'];

  const out: Buyer[] = [];
  COMPANY_BANK.forEach((row, i) => {
    const [name, type, longDesc, kw] = row;
    const source: Source = i % 7 === 0 ? 'CRM' : i % 3 === 0 ? 'Grata' : 'Datasite';
    const hq = HQ_OPTIONS[i % HQ_OPTIONS.length];
    const score = Math.max(50, Math.floor(99 - i * 1.6 + (rnd() * 8 - 4)));
    const contacts = rint(2, 18);
    const isNew = i < 6;
    const employees = rint(60, 28000);
    const revM = rint(20, 4500);
    const founded = rint(1962, 2018);
    const ownership = type === 'Financial' ? 'Private (LP-backed)' : rnd() < 0.4 ? 'Public' : 'Private (PE-backed)';

    out.push({
      id: 'c' + i,
      name,
      source,
      type,
      hq,
      score,
      contacts,
      isNew,
      desc: longDesc,
      keywords: kw.split(',').map((k) => k.trim()),
      revenue: revM * 1_000_000,
      employees,
      industry: rpick(industries),
      ownership,
      yearFounded: founded,
      fundingStage: type === 'Financial' ? 'PE-controlled' : rnd() < 0.5 ? 'Series E+' : 'Public',
      totalFunding: rint(40, 1200) * 1_000_000,
      businessModel: type === 'Financial' ? 'Investment vehicle' : 'Subscription SaaS',
      endCustomer: 'B2B (Enterprise)',
      empGrowth: {
        '1mo': +(rnd() * 4 - 0.4).toFixed(1),
        '3mo': +(rnd() * 8 - 1.0).toFixed(1),
        '6mo': +(rnd() * 14 - 1.5).toFixed(1),
        '1y': +(rnd() * 32 - 4).toFixed(1),
      },
      website: name.toLowerCase().replace(/[^a-z]/g, '') + '.example',
      socials: {
        linkedin: 'linkedin.com/company/' + name.toLowerCase().replace(/[^a-z]/g, '-'),
        twitter: 'twitter.com/' + name.toLowerCase().replace(/[^a-z]/g, '').slice(0, 15),
        crunchbase: 'crunchbase.com/organization/' + name.toLowerCase().replace(/[^a-z]/g, '-'),
      },
      scores: {
        strategicFit: Math.min(100, score + rint(-8, 6)),
        acquisitionHistory: Math.min(100, score + rint(-15, 8)),
        financialCapacity: Math.min(100, score + rint(-10, 12)),
        relationshipSignals: Math.min(100, Math.max(20, score + rint(-20, 5))),
      },
      narrative:
        type === 'Financial'
          ? `${name} fits the financial buyer profile based on a documented thesis in B2B vertical software with climate exposure. Their recent platform acquisitions and current dry powder position them as a credible high-conviction bidder. We identified two relationship pathways through the partner directory at the firm level — both with a recent track record of operating-system-led platform plays.\n\nDeal team alignment: their head of value creation has previously cited "energy intelligence as the next vertical" in a public interview. Anchor diligence priorities likely centre on net retention durability and ARR efficiency rather than market sizing.`
          : `${name} is a strong strategic fit given direct overlap with the target's core ICP and a credible distribution synergy across their installed base. Recent M&A signals and an explicit "platform expansion" narrative in their last earnings call indicate active acquisition appetite in this category.\n\nKey synergy thesis: combining the target's BMS abstraction layer with ${name}'s field operations footprint would unlock both a cross-sell opportunity into existing accounts and a defensible moat against pure-play software entrants. Anticipated deal structure: equity rollover for management with earn-out tied to integration KPIs.`,
      acquisitions: buildAcquisitions(),
      contactsList: buildContacts(),
      news: buildNews(name),
      crm:
        source === 'CRM'
          ? {
              accountName: name,
              accountType: type === 'Strategic' ? 'Strategic Account' : 'Investment Partner',
              owner: rpick(owners),
              recentActivity: `Last touchpoint: ${rint(2, 90)} days ago. ${rpick(crmActivities)}`,
            }
          : null,
    });
  });
  return out;
}

export const ALL_BUYERS: Buyer[] = makeSeededBuyers();

// ── Formatters ──────────────────────────────────────────────────────────

export function fmtMoney(n: number | null): string {
  if (n == null) return '—';
  if (n >= 1_000_000_000) return '$' + (n / 1_000_000_000).toFixed(n >= 10_000_000_000 ? 0 : 1) + 'B';
  if (n >= 1_000_000) return '$' + Math.round(n / 1_000_000) + 'M';
  if (n >= 1_000) return '$' + Math.round(n / 1_000) + 'K';
  return '$' + n;
}

export function fmtNum(n: number | null): string {
  if (n == null) return '—';
  return n.toLocaleString('en-US');
}

export function fmtPct(n: number): string {
  return (n > 0 ? '+' : '') + n + '%';
}

export function fmtDate(s: string): string {
  const [y, m, d] = s.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function relativeDate(s: string): string {
  const dt = new Date(s);
  const days = Math.floor((Date.now() - dt.getTime()) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return days + ' days ago';
  if (days < 60) return '1 month ago';
  return Math.floor(days / 30) + ' months ago';
}
