// All static data for the Buyer Tracker: Outreach 2.0 prototype.
// Seeded RNG so the prototype renders deterministically.

import { moondust, tanzanite, purpurite, emerald, peridot, amber } from '~/theme/halo/theme';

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

export const ACTIVE_STAGES: Stage[] = STAGES.filter((s) => s !== 'Passed');

export type Source = 'CRM' | 'Datasite' | 'Grata' | 'Import';
export type BuyerType = 'Financial' | 'Strategic' | 'Unassigned';
export type Priority = 'High' | 'Medium' | 'Low' | 'Unassigned';

export const SOURCES: Source[] = ['CRM', 'Datasite', 'Grata', 'Import'];
export const TYPES: BuyerType[] = ['Financial', 'Strategic', 'Unassigned'];
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low', 'Unassigned'];

export const PRIORITY_ORDER: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
  Unassigned: 3,
};

export const STAGE_ORDER: Record<Stage, number> = STAGES.reduce(
  (acc, s, i) => ({ ...acc, [s]: i }),
  {} as Record<Stage, number>,
);

export const SCORE_BUCKETS = [
  { key: '90-100', label: '90 – 100', min: 90, max: 100 },
  { key: '80-89', label: '80 – 89', min: 80, max: 89 },
  { key: '70-79', label: '70 – 79', min: 70, max: 79 },
  { key: '60-69', label: '60 – 69', min: 60, max: 69 },
  { key: '50-59', label: '50 – 59', min: 50, max: 59 },
  { key: 'under50', label: 'Under 50', min: 0, max: 49 },
] as const;

export interface ProjectUser {
  id: string;
  first: string;
  last: string;
  color: string;
}

// Monochrome ramp matching the Task Manager + Q&A prototypes' assignee
// design — Halo MoonDust greys from near-black to mid-grey. No gemstones.
export const PROJECT_USERS: ProjectUser[] = [
  { id: 'u-sc', first: 'Sarah',   last: 'Chen',       color: moondust[900] },
  { id: 'u-mw', first: 'Michael', last: 'Williams',   color: moondust[800] },
  { id: 'u-pp', first: 'Priya',   last: 'Patel',      color: moondust[700] },
  { id: 'u-ds', first: 'David',   last: 'Sutherland', color: moondust[600] },
  { id: 'u-am', first: 'Anna',    last: 'Müller',     color: moondust[500] },
  { id: 'u-jr', first: 'James',   last: 'Reynolds',   color: moondust[400] },
];

export interface HQ {
  city: string;
  state: string;
  country: string;
}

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
  { city: 'London', state: '', country: 'UK' },
  { city: 'Manchester', state: '', country: 'UK' },
  { city: 'Munich', state: '', country: 'Germany' },
  { city: 'Berlin', state: '', country: 'Germany' },
  { city: 'Frankfurt', state: '', country: 'Germany' },
  { city: 'Zurich', state: '', country: 'Switzerland' },
  { city: 'Stockholm', state: '', country: 'Sweden' },
  { city: 'Copenhagen', state: '', country: 'Denmark' },
  { city: 'Paris', state: '', country: 'France' },
  { city: 'Amsterdam', state: '', country: 'Netherlands' },
  { city: 'Milan', state: '', country: 'Italy' },
  { city: 'Madrid', state: '', country: 'Spain' },
  { city: 'Dubai', state: '', country: 'UAE' },
  { city: 'Sydney', state: 'NSW', country: 'Australia' },
  { city: 'Singapore', state: '', country: 'Singapore' },
];

export function hqLabel(h: HQ): string {
  return h.state ? `${h.city}, ${h.state}` : `${h.city}, ${h.country}`;
}

export interface Contact {
  id: string;
  first: string;
  last: string;
  title: string;
  email: string;
  location: string;
  summary: string;
  linkedin: string;
  website: string;
  include: boolean;
  avatarColor: string;
}

export interface Note {
  id: string;
  authorId: string;
  text: string;
  priority: boolean;
  ts: string;
  syncToCrm: boolean;
}

export interface Task {
  id: string;
  assigneeId: string;
  reporterId: string;
  priority: boolean;
  description: string;
  due: string | null; // ISO date
  ts: string; // ISO ts created
  done: boolean;
}

export interface OpenQuestion {
  id: string;
  question: string;
  authorId: string;
  ts: string;
  status: 'Open' | 'Answered' | 'Pending review';
  threadCount: number; // 0 means new
}

export type HistoryCategory =
  | 'sent'
  | 'viewed'
  | 'submitted'
  | 'nda'
  | 'portal'
  | 'qa-asked'
  | 'qa-answered'
  | 'admin';

export interface HistoryEvent {
  id: string;
  category: HistoryCategory;
  title: string;
  artifact?: string;
  detail?: string;
  ts: string;
  userId?: string;
  type: 'engagement' | 'audit';
}

export interface NewsArticle {
  id: string;
  date: string;
  source: string;
  headline: string;
  byline: string;
  bullets: string[];
  seen: boolean;
}

export interface ScoreBreakdown {
  visits: number;
  timeOnPortal: number; // minutes
  qaBreadth: number;
  qaDepth: number;
  responseTime: number;
  /** Number of FAQ entries the buyer has viewed in the portal. */
  faqViews: number;
  aiSummary: string;
  trend: number[]; // last 8 weeks
}

export type WarningKind =
  | 'tasks-overdue'
  | 'engagement-drop'
  | 'nda-negotiation'
  | 'teaser-unread'
  | 'priority-qa-outstanding';

export interface Warning {
  id: string;
  kind: WarningKind;
  text: string;
  priority: number; // 0 highest
  suggestedTask?: { description: string; assigneeId: string };
}

export interface Buyer {
  id: string;
  name: string;
  website: string;
  description: string;
  source: Source;
  type: BuyerType;
  priority: Priority;
  stage: Stage;
  stageDays: number;
  passedReason?: string;
  ndaInNegotiation?: boolean;
  anchor: boolean;
  score: number;
  scoreDir: 1 | 0 | -1;
  scoreBreakdown: ScoreBreakdown;
  hq: HQ;
  ownerId: string | null;
  contacts: Contact[];
  notes: Note[];
  tasks: Task[];
  openQuestions: OpenQuestion[];
  history: HistoryEvent[];
  news: NewsArticle[];
  warnings: Warning[];
  lastActivity: string; // ISO date
  watching: boolean;
  isNew?: boolean;
}

const FIRST = ['Alex', 'Sarah', 'Michael', 'Priya', 'David', 'Emma', 'James', 'Jennifer', 'Robert', 'Maria', 'Daniel', 'Anna', 'Christopher', 'Lisa', 'Matthew', 'Jessica', 'Andrew', 'Rachel', 'Thomas', 'Megan', 'Patrick', 'Rebecca'];
const LAST = ['Chen', 'Williams', "O'Brien", 'Patel', 'Sutherland', 'Vasquez', 'Kim', 'Anderson', 'Thompson', 'Martinez', 'Singh', 'Müller', 'Rossi', 'Tanaka', 'Andersson', 'Davies', 'Kowalski', 'Nguyen', 'Brooks', 'Murphy'];

const TITLES = [
  'Chief Executive Officer',
  'Chief Financial Officer',
  'Chief Operating Officer',
  'Head of Corporate Development',
  'SVP, M&A and Strategy',
  'Managing Director, Investments',
  'VP, Strategic Partnerships',
  'Chief Strategy Officer',
];

const CONTACT_LOCS = ['New York, NY', 'London, UK', 'San Francisco, CA', 'Boston, MA', 'Munich, Germany', 'Stockholm, Sweden', 'Singapore'];
const CONTACT_SUMMARIES = [
  '15+ years in B2B SaaS leadership. Previously led integration at Trimble after the e-Builder acquisition; Wharton MBA.',
  'Joined from Carlyle in 2021. Prior career at Goldman Sachs M&A and Bain Capital. CFA charterholder.',
  'Built three acquisitive platforms in vertical SaaS. Consistent track record on integration KPIs.',
  'Career operator in industrial software. Promoted from VP of Engineering after the legacy hardware divestiture.',
  'Recent hire from Bain & Co. Co-led the climate-tech advisory practice. INSEAD background.',
];

const COMPANY_BANK: Array<[string, BuyerType, string]> = [
  ['Aspire Building Solutions', 'Strategic', 'HVAC controls and building automation provider with a 30-year history serving commercial real estate.'],
  ['Vanguard Capital Partners', 'Financial', 'Mid-market private equity firm with $4.2B AUM focused on B2B software, climate tech, and industrial automation.'],
  ['Stratford Equity', 'Financial', 'Growth-stage PE firm specialising in vertical SaaS and infrastructure software.'],
  ['Meridian Industrial', 'Strategic', 'Diversified industrial conglomerate with divisions across HVAC, energy management, and facility services.'],
  ['Cobalt Climate Technologies', 'Strategic', 'Pure-play climate-tech operator providing emissions monitoring and reporting software.'],
  ['Northwind Software Group', 'Strategic', 'Acquisitive vertical software platform with 22 brands across real estate, facilities and energy.'],
  ['Catalyst Growth Partners', 'Financial', 'Lower mid-market PE firm focused on bootstrapped B2B SaaS founders.'],
  ['Helia Energy Networks', 'Strategic', 'UK-headquartered grid services company exploring vertical integration with software-led optimisation tools.'],
  ['Pacific Real Assets', 'Financial', 'Large-cap real estate-focused PE with $11B in commercial property assets.'],
  ['Optera Industrial Group', 'Strategic', 'Listed industrial holding company with three divisions and active M&A team.'],
  ['Element Buildings', 'Strategic', 'Commercial property operator running 240M sq ft globally. Building an in-house platform; would consider build-vs-buy.'],
  ['Sundial Ventures', 'Financial', 'Tier-1 venture growth fund with a dedicated climate-tech vertical.'],
  ['Bedrock Equity', 'Financial', 'PE firm targeting carve-outs and special situations in industrial software.'],
  ['Halcyon Property Tech', 'Strategic', 'PropTech roll-up sponsored by Insight Partners.'],
  ['Crestmont Industrial Holdings', 'Strategic', 'Family-owned diversified industrial group with a green-tech investment mandate set up in 2022.'],
  ['Lumin Buildings', 'Strategic', 'Smart-buildings infrastructure provider focused on access control and IoT.'],
  ['Greenline Capital', 'Financial', 'Climate-focused infrastructure fund with ~$5B AUM.'],
  ['Atlas Industrial Software', 'Strategic', 'Vertical software platform owned by Thoma Bravo.'],
  ['Quantum Real Estate', 'Strategic', 'Commercial REIT operating across logistics and offices.'],
  ['Beacon Energy Holdings', 'Strategic', 'Multi-utility energy company in EMEA seeking software acquisitions.'],
  ['Polaris Infrastructure', 'Financial', 'PE-backed infrastructure platform with $9B AUM.'],
  ['Apex Building Group', 'Strategic', 'Diversified commercial property services group with 18 acquisitions in 7 years.'],
  ['Riverbank Capital', 'Financial', 'Sector-agnostic mid-market PE firm with a recent climate-tech focus.'],
  ['Vector Industrial', 'Strategic', 'Listed industrial group with HVAC, fire safety, and digital divisions.'],
  ['Summit Climate Capital', 'Financial', 'Climate-tech VC turned growth investor.'],
  ['Tempest Holdings', 'Strategic', 'UK-listed building products group exploring expansion into intelligence and analytics.'],
  ['Ridgeline Energy', 'Strategic', 'Decarbonisation specialist serving Fortune 500 customers.'],
  ['Cornerstone Partners', 'Financial', 'Boutique PE firm with a portfolio of 6 vertical SaaS platforms.'],
  ['Arborway Industrial', 'Strategic', 'Toronto-based diversified industrial. Software-of-the-business strategy underway.'],
  ['Hyperion Real Assets', 'Financial', 'Real estate PE with growing tech investment thesis.'],
  ['Beacon Tech Partners', 'Financial', 'Technology-focused PE firm targeting buyouts $50-300M EV.'],
  ['Enright Buildings', 'Strategic', 'Australian commercial property owner-operator with a focus on net-zero portfolio operations.'],
  ['Skyline Operating Group', 'Strategic', 'Diversified building services holding co with a recent buy-and-build strategy in BMS-adjacent software.'],
  ['Kestrel Capital Partners', 'Financial', 'EMEA-focused mid-market PE firm with €3.2B AUM.'],
  ['Northstar Industries', 'Strategic', 'Strategic acquirer of climate-related software with $24B in industrial revenue.'],
  ['Veridian Climate', 'Strategic', 'Climate-tech operator with strong M&A track record.'],
  ['Capstone Industrial', 'Strategic', 'Public industrial group expanding through software bolt-ons.'],
  ['Prism Property Services', 'Strategic', 'Facility management operator looking to add software differentiation.'],
  ['Tundra Holdings', 'Financial', 'Nordic PE house with ESG mandate; €1.8B AUM.'],
  ['Pinewood Partners', 'Financial', 'Lower mid-market PE firm targeting profitable bootstrapped SaaS in industrial verticals.'],
];

// ── Seeded RNG ─────────────────────────────────────────────────────────────
function makeRng(initial: number) {
  let seed = initial;
  return {
    rnd: () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    },
    rint(min: number, max: number) {
      return Math.floor(this.rnd() * (max - min + 1)) + min;
    },
    rpick<T>(arr: readonly T[]): T {
      return arr[Math.floor(this.rnd() * arr.length)];
    },
  };
}

function shiftDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function dateOnly(days: number): string {
  return shiftDate(days).slice(0, 10);
}

// ── Builders ───────────────────────────────────────────────────────────────

function makeBuyers(): Buyer[] {
  const r = makeRng(4242);
  const out: Buyer[] = [];

  // Distribute across stages. Roughly weighted towards the early stages.
  const stageDist: Stage[] = [
    'Identified', 'Identified', 'Identified', 'Identified', 'Identified', 'Identified',
    'Approved', 'Approved', 'Approved', 'Approved',
    'Contacted', 'Contacted', 'Contacted', 'Contacted',
    'NDA Out', 'NDA Out', 'NDA Out',
    'NDA Signed', 'NDA Signed', 'NDA Signed',
    'CIM Sent', 'CIM Sent', 'CIM Sent',
    'IOI Received', 'IOI Received',
    'Shortlisted', 'Shortlisted',
    'Management Presentation', 'Management Presentation',
    'Final Round', 'Final Round',
    'Passed', 'Passed', 'Passed', 'Passed', 'Passed', 'Passed', 'Passed', 'Passed', 'Passed',
  ];

  COMPANY_BANK.forEach(([name, type, description], i) => {
    const stage = stageDist[i] ?? 'Identified';
    const isPassed = stage === 'Passed';
    const hq = HQ_OPTIONS[i % HQ_OPTIONS.length];
    const ownerId = r.rnd() < 0.85 ? PROJECT_USERS[i % PROJECT_USERS.length].id : null;
    const baseScore = Math.max(45, Math.min(99, Math.floor(95 - i * 1.3 + (r.rnd() * 14 - 7))));
    const stageDays = isPassed ? r.rint(20, 90) : r.rint(1, 28);
    const priority: Priority = isPassed
      ? 'Unassigned'
      : i < 3 ? 'High'
      : i < 8 ? 'High'
      : i < 18 ? 'Medium'
      : i < 30 ? 'Low'
      : 'Unassigned';

    const anchor = !isPassed && (i < 4);

    // Last activity
    const lastActivityDays = isPassed ? r.rint(30, 120) : r.rint(0, 14);
    const lastActivity = dateOnly(lastActivityDays);

    // Contacts
    const contactCount = r.rint(2, 6);
    const contacts: Contact[] = [];
    const usedTitles = new Set<string>();
    for (let j = 0; j < contactCount; j++) {
      let t = r.rpick(TITLES);
      let tries = 0;
      while (usedTitles.has(t) && tries < 8) {
        t = r.rpick(TITLES);
        tries++;
      }
      usedTitles.add(t);
      const first = r.rpick(FIRST);
      const last = r.rpick(LAST);
      contacts.push({
        id: `c-${i}-${j}`,
        first,
        last,
        title: t,
        email: r.rnd() < 0.85 ? `${first.toLowerCase()}.${last.toLowerCase().replace(/'/g, '')}@${name.toLowerCase().replace(/[^a-z]/g, '')}.example` : '',
        location: r.rpick(CONTACT_LOCS),
        summary: r.rpick(CONTACT_SUMMARIES),
        linkedin: `linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase().replace(/'/g, '')}`,
        website: `${name.toLowerCase().replace(/[^a-z]/g, '')}.example`,
        include: j < 3, // first few are 'to be contacted'
        avatarColor: r.rpick([
          tanzanite[600],   // #2F4E7F
          purpurite[600],   // #872962
          emerald[600],     // #286648
          peridot[700],     // #6C6E1C
          tanzanite[500],   // mid-indigo
          amber[700],       // warm brown
        ]),
      });
    }

    // Notes
    const noteCount = stage === 'Identified' ? r.rint(0, 1) : r.rint(0, 3);
    const noteTexts = [
      'Met team at SXSW — interested in our IoT layer story.',
      'CIO of portfolio company asked us for warm intro.',
      'Their head of corp dev is the right entry point, not the CEO.',
      'Has signed NDA on adjacent target last month.',
      'Watch out — they walked away from a similar deal in Q4.',
      'Strong fit on strategic thesis; concern is cultural integration.',
      'Recent earnings call mentioned "platform expansion" three times.',
      'MD has known their CFO for 12 years — strong personal trust.',
    ];
    const notes: Note[] = [];
    for (let j = 0; j < noteCount; j++) {
      const author = r.rpick(PROJECT_USERS);
      notes.push({
        id: `n-${i}-${j}`,
        authorId: author.id,
        text: r.rpick(noteTexts),
        priority: r.rnd() < 0.25,
        ts: shiftDate(r.rint(1, 30)),
        syncToCrm: true,
      });
    }

    // Tasks
    const taskCount = isPassed ? 0 : r.rint(0, 4);
    const taskTexts = [
      'Confirm partner availability for management presentation',
      'Send updated process letter',
      'Follow up on outstanding redlines with counsel',
      'Schedule call with their head of corp dev',
      'Validate financial capacity assumption with internal IB team',
      'Send teaser deck and process timeline',
      'Verify NDA precedents from prior deals',
    ];
    const tasks: Task[] = [];
    for (let j = 0; j < taskCount; j++) {
      const dueOffset = r.rint(-7, 14); // negative = overdue
      const due = r.rnd() < 0.85 ? dateOnly(-dueOffset) : null;
      tasks.push({
        id: `t-${i}-${j}`,
        assigneeId: r.rpick(PROJECT_USERS).id,
        reporterId: r.rpick(PROJECT_USERS).id,
        priority: r.rnd() < 0.4,
        description: r.rpick(taskTexts),
        due,
        ts: shiftDate(r.rint(1, 20)),
        done: false,
      });
    }

    // Open questions
    const openQs: OpenQuestion[] = [];
    if (stage === 'CIM Sent' || stage === 'IOI Received' || stage === 'Shortlisted' || stage === 'Management Presentation') {
      const qCount = r.rint(1, 4);
      const questions = [
        'Can you walk us through the recent customer churn cohort? Anything systematic?',
        'What\'s the contribution margin profile by product line for the last 3 years?',
        'How quickly could we integrate the BMS abstraction layer with our existing platform?',
        'Who owns the ICP overlap with your largest customer base?',
        'What\'s the long-term contract structure for the top 10 customers?',
      ];
      for (let j = 0; j < qCount; j++) {
        openQs.push({
          id: `q-${i}-${j}`,
          question: r.rpick(questions),
          authorId: r.rpick(PROJECT_USERS).id,
          ts: shiftDate(r.rint(1, 12)),
          status: r.rnd() < 0.3 ? 'Answered' : r.rnd() < 0.5 ? 'Pending review' : 'Open',
          threadCount: r.rnd() < 0.3 ? 0 : r.rint(1, 3),
        });
      }
    }

    // History
    const history: HistoryEvent[] = makeHistory(stage, r, contacts[0]?.first ?? 'Alex');

    // News
    const news: NewsArticle[] = makeNews(name, r);

    // Warnings (only for non-passed)
    const warnings: Warning[] = [];
    if (!isPassed) {
      // Tasks overdue
      const overdueTasks = tasks.filter((t) => t.due && new Date(t.due) < new Date()).length;
      if (overdueTasks > 0) {
        warnings.push({
          id: `w-${i}-od`,
          kind: 'tasks-overdue',
          text: `${overdueTasks} task${overdueTasks === 1 ? '' : 's'} overdue for this buyer`,
          priority: 1,
        });
      }
      // Engagement drop
      if (lastActivityDays >= 6 && (stage === 'CIM Sent' || stage === 'NDA Signed' || stage === 'Contacted')) {
        warnings.push({
          id: `w-${i}-eng`,
          kind: 'engagement-drop',
          text: `Buyer engagement has dropped off in the last ${Math.min(lastActivityDays, 10)} days`,
          priority: 2,
          suggestedTask: { description: 'Ask MD to call CEO directly', assigneeId: ownerId ?? PROJECT_USERS[0].id },
        });
      }
      // NDA negotiation
      if (stage === 'NDA Out' && stageDays > 12) {
        warnings.push({
          id: `w-${i}-nda`,
          kind: 'nda-negotiation',
          text: `NDA has been in negotiation for ${stageDays} days`,
          priority: 0,
          suggestedTask: { description: 'Schedule meeting with Counsel', assigneeId: PROJECT_USERS[3].id },
        });
      }
      // Teaser unread
      if (stage === 'Contacted' && stageDays > 4) {
        warnings.push({
          id: `w-${i}-teas`,
          kind: 'teaser-unread',
          text: `Buyer hasn't accessed teaser in the ${stageDays} days it's been available`,
          priority: 2,
        });
      }
      // Priority Q&A outstanding
      const priorityQ = openQs.filter((q) => q.status === 'Open').length;
      if (priorityQ >= 2 && (stage === 'CIM Sent' || stage === 'IOI Received')) {
        warnings.push({
          id: `w-${i}-pq`,
          kind: 'priority-qa-outstanding',
          text: `Buyer has had ${priorityQ} priority questions outstanding for 3 days`,
          priority: 1,
        });
      }
    }

    // Score breakdown
    const trend: number[] = [];
    let cur = baseScore - r.rint(2, 10);
    for (let j = 0; j < 8; j++) {
      cur += r.rint(-2, 4);
      cur = Math.max(40, Math.min(100, cur));
      trend.push(cur);
    }
    trend[trend.length - 1] = baseScore;
    const prevScore = trend[trend.length - 2] ?? baseScore;
    const scoreDir: 1 | 0 | -1 = baseScore > prevScore ? 1 : baseScore < prevScore ? -1 : 0;

    out.push({
      id: `b-${i}`,
      name,
      website: `https://${name.toLowerCase().replace(/[^a-z]/g, '')}.example`,
      description,
      source: i % 7 === 0 ? 'CRM' : i % 5 === 0 ? 'Grata' : i % 9 === 0 ? 'Import' : 'Datasite',
      type: i === 12 ? 'Unassigned' : type,
      priority,
      stage,
      stageDays,
      passedReason: isPassed ? r.rpick([
        'Outside investment mandate',
        'Sponsor declined after IC review',
        'Strategic priorities shifted Q-on-Q',
        'Geographic fit too narrow',
        'Competing transaction in flight',
      ]) : undefined,
      ndaInNegotiation: stage === 'NDA Out' && r.rnd() < 0.4,
      anchor,
      score: baseScore,
      scoreDir,
      scoreBreakdown: {
        visits: r.rint(0, 14),
        timeOnPortal: r.rint(0, 240),
        qaBreadth: r.rint(0, 100),
        qaDepth: r.rint(0, 100),
        responseTime: r.rint(0, 100),
        faqViews: r.rint(0, 28),
        aiSummary: type === 'Financial'
          ? `${name} shows pattern characteristic of a measured financial sponsor: steady portal cadence, deep engagement with financial sections, and prioritisation of recurring revenue durability.`
          : `${name} displays engagement consistent with strategic intent: focus on ICP overlap, repeated visits to integration architecture, and active management presentation interest.`,
        trend,
      },
      hq,
      ownerId,
      contacts,
      notes,
      tasks,
      openQuestions: openQs,
      history,
      news,
      warnings,
      lastActivity,
      watching: r.rnd() < 0.25,
      isNew: i < 4,
    });
  });

  return out;
}

function makeHistory(stage: Stage, r: ReturnType<typeof makeRng>, contactFirst: string): HistoryEvent[] {
  const out: HistoryEvent[] = [];
  const stageIdx = STAGE_ORDER[stage];

  if (stageIdx >= 1) {
    out.push({
      id: `h-${out.length}`,
      category: 'admin',
      title: 'Buyer approved for outreach',
      detail: 'Status set to Approved',
      ts: shiftDate(r.rint(20, 35)),
      userId: PROJECT_USERS[0].id,
      type: 'audit',
    });
  }
  if (stageIdx >= 2) {
    out.push({
      id: `h-${out.length}`,
      category: 'sent',
      title: 'Teaser sent',
      artifact: 'Helios Climate Systems – Teaser v2.pdf',
      ts: shiftDate(r.rint(15, 22)),
      userId: PROJECT_USERS[1].id,
      type: 'audit',
    });
    out.push({
      id: `h-${out.length}`,
      category: 'viewed',
      title: 'Teaser viewed',
      artifact: 'Helios Climate Systems – Teaser v2.pdf',
      detail: `${contactFirst} – Initial review – 8 min spent`,
      ts: shiftDate(r.rint(13, 18)),
      type: 'engagement',
    });
  }
  if (stageIdx >= 3) {
    out.push({
      id: `h-${out.length}`,
      category: 'nda',
      title: 'NDA sent for signature',
      artifact: 'Mutual NDA – Helios v1.docx',
      ts: shiftDate(r.rint(10, 14)),
      userId: PROJECT_USERS[3].id,
      type: 'audit',
    });
  }
  if (stageIdx >= 4) {
    out.push({
      id: `h-${out.length}`,
      category: 'nda',
      title: 'Signed and accepted NDA',
      artifact: 'Mutual NDA – Helios v3 (executed).pdf',
      detail: 'Returned with 3 redlines, now agreed',
      ts: shiftDate(r.rint(8, 11)),
      type: 'engagement',
    });
  }
  if (stageIdx >= 5) {
    out.push({
      id: `h-${out.length}`,
      category: 'sent',
      title: 'CIM sent',
      artifact: 'Helios CIM 2026 v4.pdf',
      ts: shiftDate(r.rint(6, 9)),
      userId: PROJECT_USERS[0].id,
      type: 'audit',
    });
    out.push({
      id: `h-${out.length}`,
      category: 'viewed',
      title: 'CIM viewed',
      artifact: 'Helios CIM 2026 v4.pdf',
      detail: 'Initial review – 27 min spent',
      ts: shiftDate(r.rint(4, 7)),
      type: 'engagement',
    });
    out.push({
      id: `h-${out.length}`,
      category: 'viewed',
      title: 'CIM viewed',
      artifact: 'Helios CIM 2026 v4.pdf',
      detail: 'Return view – 12 min spent, focused on Section 4 – Financials',
      ts: shiftDate(r.rint(2, 4)),
      type: 'engagement',
    });
  }
  if (stageIdx >= 6) {
    out.push({
      id: `h-${out.length}`,
      category: 'submitted',
      title: 'Submitted IOI',
      artifact: 'IOI – $310M EV indicative, all-cash.pdf',
      detail: 'Anchored to revenue multiple; subject to confirmatory diligence',
      ts: shiftDate(r.rint(1, 3)),
      type: 'engagement',
    });
  }

  // Add some Q&A
  if (stageIdx >= 5) {
    out.push({
      id: `h-${out.length}`,
      category: 'qa-asked',
      title: 'Question submitted',
      artifact: 'How quickly could we integrate the BMS abstraction layer?',
      ts: shiftDate(r.rint(1, 5)),
      type: 'engagement',
    });
    out.push({
      id: `h-${out.length}`,
      category: 'qa-answered',
      title: 'Question answered',
      artifact: 'Q&A thread #14',
      ts: shiftDate(r.rint(1, 4)),
      userId: PROJECT_USERS[2].id,
      type: 'audit',
    });
  }

  // Admin
  if (r.rnd() < 0.7) {
    out.push({
      id: `h-${out.length}`,
      category: 'admin',
      title: 'Priority updated',
      detail: 'Priority updated from Medium to High',
      ts: shiftDate(r.rint(5, 12)),
      userId: PROJECT_USERS[1].id,
      type: 'audit',
    });
  }

  return out.sort((a, b) => (a.ts < b.ts ? 1 : -1));
}

function makeNews(name: string, r: ReturnType<typeof makeRng>): NewsArticle[] {
  const templates: Array<[string, string, string[], string]> = [
    [`${name} closes $${r.rint(120, 800)}M acquisition of climate intelligence specialist`, 'Reuters', ['Adds 90+ enterprise customers and ~30M sq ft under management', 'Aligned with stated platform thesis announced in Q1 earnings', 'Bank-led process; advisor was Jefferies'], 'M&A team'],
    [`Earnings call: management signals appetite for tech-led acquisitions`, 'Financial Times', ['CEO said the company is "actively evaluating" three platform targets', 'Software now represents ~22% of group EBITDA', 'Net leverage at 2.1x — within target range'], 'Investor relations'],
    [`${name} appoints new Head of Corporate Development`, 'Business Wire', ['Hire from Carlyle climate-tech vertical', 'Mandate to triple software platform M&A throughput', 'Reports directly to CEO'], 'Press release'],
    [`Sustainability-linked refinancing closes at $${r.rint(400, 2400)}M`, 'Bloomberg', ['Senior facility upsized; underwriters JPM and BNP Paribas', 'Pricing 75bps under prior facility', 'Margins step down on emissions-intensity targets'], 'Capital markets'],
  ];
  const n = r.rint(2, 4);
  const out: NewsArticle[] = [];
  for (let i = 0; i < n; i++) {
    const h = templates[i % templates.length];
    out.push({
      id: `news-${name}-${i}`,
      date: dateOnly(r.rint(2, 170)),
      source: h[1],
      headline: h[0],
      byline: h[3],
      bullets: h[2],
      seen: i > 0,
    });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

// ── Notifications ──────────────────────────────────────────────────────────

// Notifications are scoped to watched-buyer activity only. Admin-hygiene
// nags (unassigned owner / priority / type) belong elsewhere — they are
// firm-level CRM concerns, not deal-room signals.
export type NotificationKind =
  | 'question-submitted'
  | 'note-added'
  | 'priority-changed'
  | 'ioi-submitted'
  | 'task-completed'
  | 'news-released'
  | 'nda-redlines';

export interface Notification {
  id: string;
  kind: NotificationKind;
  text: string;
  buyerId?: string;
  ts: string;
  dismissed?: boolean;
}

export function makeNotifications(buyers: Buyer[]): Notification[] {
  const out: Notification[] = [];
  const watched = buyers.filter((b) => b.watching);
  watched.slice(0, 6).forEach((b, i) => {
    const kinds: NotificationKind[] = ['question-submitted', 'note-added', 'priority-changed', 'ioi-submitted', 'news-released', 'nda-redlines', 'task-completed'];
    const kind = kinds[i % kinds.length];
    let text = '';
    switch (kind) {
      case 'question-submitted':  text = `${b.name} submitted a question yesterday`; break;
      case 'note-added':          text = `Michael Williams added a note to ${b.name} 2 days ago`; break;
      case 'priority-changed':    text = `Sarah Chen updated priority of ${b.name} to High 2 hours ago`; break;
      case 'ioi-submitted':       text = `${b.name} submitted an IOI 3 days ago`; break;
      case 'news-released':       text = `A new news article was released for ${b.name} yesterday`; break;
      case 'nda-redlines':        text = `${b.name} submitted NDA redlines today`; break;
      case 'task-completed':      text = `Priya Patel completed a task for ${b.name} 5 mins ago`; break;
      default:                    text = `${b.name} activity update`;
    }
    out.push({ id: `n-w-${i}`, kind, text, buyerId: b.id, ts: shiftDate(i + 1) });
  });
  return out;
}

// ── Public datasets ────────────────────────────────────────────────────────

export const ALL_BUYERS: Buyer[] = makeBuyers();
export const ALL_NOTIFICATIONS: Notification[] = makeNotifications(ALL_BUYERS);

// ── Formatters ─────────────────────────────────────────────────────────────

export function fmtRelative(s: string): string {
  const dt = new Date(s);
  const days = Math.floor((Date.now() - dt.getTime()) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return '1 week ago';
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 60) return '1 month ago';
  return `${Math.floor(days / 30)} months ago`;
}

export function fmtAbsolute(s: string): string {
  return new Date(s).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function userById(id: string | null | undefined): ProjectUser | null {
  if (!id) return null;
  return PROJECT_USERS.find((u) => u.id === id) ?? null;
}

export function userInitials(u: ProjectUser): string {
  return (u.first[0] ?? '') + (u.last[0] ?? '');
}

export function scoreBucketKey(score: number): string {
  return SCORE_BUCKETS.find((b) => score >= b.min && score <= b.max)?.key ?? 'under50';
}

export function nextActionFor(stage: Stage): { label: string; intent: 'primary' | 'pass' | 'reactivate'; pass?: boolean } {
  switch (stage) {
    case 'Identified':                return { label: 'Approve buyer', intent: 'primary', pass: true };
    case 'Approved':                  return { label: 'Send teaser', intent: 'primary' };
    case 'Contacted':                 return { label: 'Chase buyer', intent: 'primary' };
    case 'NDA Out':                   return { label: 'Chase buyer', intent: 'primary' };
    case 'NDA Signed':                return { label: 'Send CIM', intent: 'primary' };
    case 'CIM Sent':                  return { label: 'Chase IOI', intent: 'primary' };
    case 'IOI Received':              return { label: 'Shortlist', intent: 'primary', pass: true };
    case 'Shortlisted':               return { label: 'Schedule mgmt. presentation', intent: 'primary' };
    case 'Management Presentation':   return { label: 'Move to final round', intent: 'primary', pass: true };
    case 'Final Round':               return { label: 'Port to Diligence', intent: 'primary' };
    case 'Passed':                    return { label: 'Reactivate', intent: 'reactivate' };
  }
}
