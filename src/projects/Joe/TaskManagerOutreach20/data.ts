// Static data for Task Manager: Outreach 2.0 prototype.
// Seeded so the prototype renders deterministically.

export interface User {
  id: string;
  first: string;
  last: string;
  avatarColor: string;
}

export interface BuyerOption {
  id: string;
  name: string;
}

export type TaskStatus = 'Open' | 'Done';

export interface Task {
  id: string;
  description: string;
  priority: boolean;
  buyerId: string | null;
  dueDate: string | null;
  status: TaskStatus;
  assigneeId: string | null;
  reporterId: string;
  isNew: boolean;
  createdAt: string;
}

export const CURRENT_USER_ID = 'u-joe';

// Avatars are monochrome — grey shades within the Halo moondust ramp.
// Each user gets a distinct shade so multiple assignees on screen remain
// visually differentiable without introducing accent colours.
export const USERS: User[] = [
  { id: 'u-joe',      first: 'Joe',      last: 'Machin',     avatarColor: '#191919' },
  { id: 'u-sarah',    first: 'Sarah',    last: 'Chen',       avatarColor: '#3A3A3A' },
  { id: 'u-michael',  first: 'Michael',  last: 'Williams',   avatarColor: '#4E4E4D' },
  { id: 'u-priya',    first: 'Priya',    last: 'Patel',      avatarColor: '#5C5C5B' },
  { id: 'u-david',    first: 'David',    last: 'Sutherland', avatarColor: '#6A6A69' },
  { id: 'u-anna',     first: 'Anna',     last: 'Müller',     avatarColor: '#7A7A78' },
  { id: 'u-jennifer', first: 'Jennifer', last: 'Brooks',     avatarColor: '#878684' },
];

export const BUYERS: BuyerOption[] = [
  { id: 'b-aspire',     name: 'Aspire Building Solutions' },
  { id: 'b-vanguard',   name: 'Vanguard Capital Partners' },
  { id: 'b-stratford',  name: 'Stratford Equity' },
  { id: 'b-meridian',   name: 'Meridian Industrial' },
  { id: 'b-cobalt',     name: 'Cobalt Climate Technologies' },
  { id: 'b-northwind',  name: 'Northwind Software Group' },
  { id: 'b-catalyst',   name: 'Catalyst Growth Partners' },
  { id: 'b-helia',      name: 'Helia Energy Networks' },
  { id: 'b-pacific',    name: 'Pacific Real Assets' },
  { id: 'b-optera',     name: 'Optera Industrial Group' },
  { id: 'b-element',    name: 'Element Buildings' },
  { id: 'b-sundial',    name: 'Sundial Ventures' },
  { id: 'b-bedrock',    name: 'Bedrock Equity' },
  { id: 'b-halcyon',    name: 'Halcyon Property Tech' },
  { id: 'b-greenline',  name: 'Greenline Capital' },
];

export const PROJECT_NAME = 'Helios Climate Systems';

// ── Date helpers (today = a fixed anchor so prototype is deterministic) ────
// Today is 2026-05-13 per the conversation context. We construct relative
// dates from that anchor so the prototype's "Today / Overdue / This week"
// buckets stay stable regardless of when it's loaded.
export const TODAY = new Date(2026, 4, 13); // May 13 2026 (month is 0-indexed)

function offsetDate(days: number): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ── Task seeds ─────────────────────────────────────────────────────────────
// Mix of priorities, assignees, statuses, due dates so the default filter
// (Status = Open; Assignee = current user OR Unassigned) shows ~10 tasks
// out of the full set, and the filter chips & sorts all produce visible
// state changes.
const TASK_SEEDS: Array<Omit<Task, 'id' | 'createdAt'>> = [
  // Overdue, current user, high priority
  { description: 'Confirm NDA executed with Aspire Building Solutions',                    priority: true,  buyerId: 'b-aspire',    dueDate: offsetDate(-6),  status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-sarah',    isNew: false },
  { description: 'Send teaser to Vanguard Capital Partners corp dev team',                 priority: true,  buyerId: 'b-vanguard',  dueDate: offsetDate(-3),  status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-michael',  isNew: false },
  // Overdue, unassigned, high priority — should surface to current user
  { description: 'Review CIM redlines from legal counsel',                                  priority: true,  buyerId: null,          dueDate: offsetDate(-2),  status: 'Open',   assigneeId: null,        reporterId: 'u-anna',     isNew: true  },
  // Overdue, other assignee — hidden by default filter
  { description: 'Process bid letter from Stratford Equity',                                priority: false, buyerId: 'b-stratford', dueDate: offsetDate(-5),  status: 'Open',   assigneeId: 'u-sarah',   reporterId: 'u-joe',      isNew: false },
  // Today, current user
  { description: 'Follow up with Meridian Industrial on management presentation slot',     priority: true,  buyerId: 'b-meridian',  dueDate: offsetDate(0),   status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-priya',    isNew: false },
  { description: 'Send buyer outreach summary to deal team',                                priority: false, buyerId: null,          dueDate: offsetDate(0),   status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-david',    isNew: false },
  // Today, unassigned — high priority, NEW
  { description: 'Schedule introductory call with Cobalt Climate Technologies',            priority: true,  buyerId: 'b-cobalt',    dueDate: offsetDate(0),   status: 'Open',   assigneeId: null,        reporterId: 'u-sarah',    isNew: true  },
  // This week, current user
  { description: 'Prepare buyer-specific outreach copy for Northwind Software Group',     priority: false, buyerId: 'b-northwind', dueDate: offsetDate(2),   status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-michael',  isNew: false },
  { description: 'Verify contact data for Catalyst Growth Partners',                       priority: false, buyerId: 'b-catalyst',  dueDate: offsetDate(3),   status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-anna',     isNew: false },
  // This week, unassigned
  { description: 'Confirm meeting logistics with Helia Energy Networks',                   priority: false, buyerId: 'b-helia',     dueDate: offsetDate(4),   status: 'Open',   assigneeId: null,        reporterId: 'u-jennifer', isNew: true  },
  // This week, other assignee
  { description: 'Compile Q2 outreach metrics for steering committee',                     priority: true,  buyerId: null,          dueDate: offsetDate(1),   status: 'Open',   assigneeId: 'u-priya',   reporterId: 'u-sarah',    isNew: false },
  { description: 'Draft management bios for data room',                                    priority: false, buyerId: null,          dueDate: offsetDate(5),   status: 'Open',   assigneeId: 'u-david',   reporterId: 'u-joe',      isNew: false },
  // Next week, current user
  { description: 'Send IOI feedback to Pacific Real Assets',                               priority: true,  buyerId: 'b-pacific',   dueDate: offsetDate(8),   status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-sarah',    isNew: false },
  { description: 'Update Optera Industrial Group on diligence timeline',                   priority: false, buyerId: 'b-optera',    dueDate: offsetDate(10),  status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-priya',    isNew: false },
  // Next week, unassigned
  { description: 'Distribute updated process letter to active bidders',                    priority: true,  buyerId: null,          dueDate: offsetDate(9),   status: 'Open',   assigneeId: null,        reporterId: 'u-anna',     isNew: false },
  // Scheduled (>= 2 weeks out), current user
  { description: 'Prepare Round 2 bid instructions for Element Buildings',                 priority: false, buyerId: 'b-element',   dueDate: offsetDate(18),  status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-michael',  isNew: false },
  { description: 'Quarterly buyer engagement review',                                       priority: false, buyerId: null,          dueDate: offsetDate(24),  status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-david',    isNew: false },
  // Scheduled, unassigned
  { description: 'Onboard new buyer: Sundial Ventures',                                    priority: false, buyerId: 'b-sundial',   dueDate: offsetDate(20),  status: 'Open',   assigneeId: null,        reporterId: 'u-jennifer', isNew: false },
  // Unscheduled, current user
  { description: 'Refresh outreach narrative deck — incorporate Q1 financials',            priority: false, buyerId: null,          dueDate: null,            status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-sarah',    isNew: false },
  { description: 'Validate Bedrock Equity ownership structure with counsel',               priority: true,  buyerId: 'b-bedrock',   dueDate: null,            status: 'Open',   assigneeId: 'u-joe',     reporterId: 'u-anna',     isNew: false },
  // Unscheduled, unassigned
  { description: 'Source intro to Halcyon Property Tech head of corp dev',                 priority: false, buyerId: 'b-halcyon',   dueDate: null,            status: 'Open',   assigneeId: null,        reporterId: 'u-michael',  isNew: false },
  // Closed tasks (hidden by default)
  { description: 'Send initial teaser to top 20 strategic buyers',                          priority: true,  buyerId: null,          dueDate: offsetDate(-12), status: 'Done', assigneeId: 'u-joe',     reporterId: 'u-sarah',    isNew: false },
  { description: 'Finalise outreach tracker setup',                                         priority: false, buyerId: null,          dueDate: offsetDate(-15), status: 'Done', assigneeId: 'u-joe',     reporterId: 'u-michael',  isNew: false },
  { description: 'Brief deal team on outreach cadence',                                     priority: false, buyerId: null,          dueDate: offsetDate(-20), status: 'Done', assigneeId: 'u-priya',   reporterId: 'u-joe',      isNew: false },
  { description: 'Confirm Datasite room is staged for outreach',                            priority: true,  buyerId: null,          dueDate: offsetDate(-25), status: 'Done', assigneeId: 'u-joe',     reporterId: 'u-anna',     isNew: false },
  { description: 'Validate NDA template with legal',                                        priority: true,  buyerId: null,          dueDate: offsetDate(-30), status: 'Done', assigneeId: 'u-sarah',   reporterId: 'u-joe',      isNew: false },
  // Extra open tasks for other assignees
  { description: 'Track Greenline Capital follow-up commitments',                            priority: false, buyerId: 'b-greenline', dueDate: offsetDate(6),   status: 'Open',   assigneeId: 'u-sarah',   reporterId: 'u-joe',      isNew: false },
  { description: 'Refresh outreach segmentation for Tier 2 list',                            priority: false, buyerId: null,          dueDate: offsetDate(11),  status: 'Open',   assigneeId: 'u-michael', reporterId: 'u-david',    isNew: false },
  { description: 'Prepare weekly update for managing director',                              priority: true,  buyerId: null,          dueDate: offsetDate(1),   status: 'Open',   assigneeId: 'u-david',   reporterId: 'u-joe',      isNew: false },
  { description: 'Resolve duplicate buyer records flagged by CRM sync',                      priority: false, buyerId: null,          dueDate: offsetDate(7),   status: 'Open',   assigneeId: 'u-anna',    reporterId: 'u-priya',    isNew: false },
];

export const SEED_TASKS: Task[] = TASK_SEEDS.map((t, i) => ({
  ...t,
  id: `t-${i + 1}`,
  createdAt: offsetDate(-40 + i),
}));

// ── Formatters / helpers ───────────────────────────────────────────────────

export function userById(id: string | null | undefined, users: User[]): User | null {
  if (!id) return null;
  return users.find((u) => u.id === id) ?? null;
}

export function userFullName(u: User): string {
  return `${u.first} ${u.last}`;
}

export function userInitials(u: User): string {
  return (u.first[0] ?? '') + (u.last[0] ?? '');
}

export function buyerName(id: string | null | undefined, buyers: BuyerOption[]): string {
  if (!id) return 'Unassigned';
  return buyers.find((b) => b.id === id)?.name ?? 'Unassigned';
}

export type DueBucket =
  | 'Overdue'
  | 'Today'
  | 'This week'
  | 'Next week'
  | 'Scheduled'
  | 'Unscheduled';

export const DUE_BUCKETS: DueBucket[] = [
  'Overdue',
  'Today',
  'This week',
  'Next week',
  'Scheduled',
  'Unscheduled',
];

export function dueBucketFor(dueDate: string | null, today: Date = TODAY): DueBucket {
  if (!dueDate) return 'Unscheduled';
  const due = new Date(dueDate);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return 'Today';
  // End of "this week" = end of the current ISO week (Sunday). We use a
  // simpler rolling-7 here: 1..6 days out = this week, 7..13 = next week,
  // 14+ = scheduled. Matches how IB users say "this week / next week".
  if (diffDays <= 6) return 'This week';
  if (diffDays <= 13) return 'Next week';
  return 'Scheduled';
}

export function relativeDueLabel(dueDate: string | null, today: Date = TODAY): string {
  if (!dueDate) return 'No due date';
  const due = new Date(dueDate);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 0 && diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 0 && diffDays > -7) return `${Math.abs(diffDays)} days ago`;
  if (diffDays >= 7 && diffDays < 14) return 'Next week';
  if (diffDays <= -7 && diffDays > -14) return '1 week ago';
  if (diffDays >= 14 && diffDays < 30) return `In ${Math.round(diffDays / 7)} weeks`;
  if (diffDays <= -14 && diffDays > -30) return `${Math.round(Math.abs(diffDays) / 7)} weeks ago`;
  if (diffDays >= 30) return due.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const months = Math.round(Math.abs(diffDays) / 30);
  return `${months} ${months === 1 ? 'month' : 'months'} ago`;
}

export function isOverdue(dueDate: string | null, today: Date = TODAY): boolean {
  if (!dueDate) return false;
  return new Date(dueDate).getTime() < today.getTime() - 86400000 * 0.5;
}

export function fmtDateLong(s: string | null): string {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
