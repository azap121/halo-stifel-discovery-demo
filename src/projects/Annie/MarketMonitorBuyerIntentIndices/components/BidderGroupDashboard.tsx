import {
  faBuildingColumns,
  faCircleCheck,
  faGavel,
  faLightbulb,
  faShield,
  faTrophy,
  faTriangleExclamation,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { DatasitePageHeader } from '~/shared';
import { accessibleColors } from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Firm {
  name: string;
  role: string;
  users: number;
  views: number;
  downloads: number;
  activeDays: number;
  detail: string;
  dotColor: string;
}

interface BidderGroup {
  id: number;
  label: string;
  name: string;
  status: 'winner' | 'eliminated' | 'strategic' | 'early';
  confidence: 'high' | 'medium';
  firms: Firm[];
}

interface TimelineFirm {
  name: string;
  startPct: number;
  widthPct: number;
  fillColor: string;
  status: string;
  statusColor: 'success' | 'error' | 'warning' | 'info' | 'default';
}

interface IntelNote {
  label: string;
  body: string;
  accent: 'success' | 'warning' | 'error' | 'info';
  icon: typeof faTrophy;
}

// ── Static data ───────────────────────────────────────────────────────────────

const TIMELINE_FIRMS: TimelineFirm[] = [
  { name: 'DigiCert, Inc.',            startPct:  3, widthPct: 96, fillColor: accessibleColors.darkGreen,  status: 'Winner → Close',  statusColor: 'success' },
  { name: 'Sidley Austin LLP',          startPct: 70, widthPct: 29, fillColor: accessibleColors.darkBlue,   status: 'Final Phase',     statusColor: 'info'    },
  { name: 'Alvarez & Marsal',           startPct: 70, widthPct: 29, fillColor: accessibleColors.darkOrange, status: 'Final Phase',     statusColor: 'warning' },
  { name: 'HPS Investment Partners',    startPct: 70, widthPct: 28, fillColor: accessibleColors.darkTeal,   status: 'Financing',       statusColor: 'info'    },
  { name: 'LLR Partners',               startPct:  0, widthPct: 53, fillColor: accessibleColors.darkRed,    status: 'Eliminated',      statusColor: 'error'   },
  { name: 'Kiteworks (Strategic)',       startPct:  1, widthPct: 12, fillColor: accessibleColors.darkOrange, status: 'Early Exit',      statusColor: 'warning' },
  { name: 'Piper Sandler (Sell-Side)',  startPct:  0, widthPct: 98, fillColor: 'divider',                   status: 'Sell-Side',       statusColor: 'default' },
];

const BIDDER_GROUPS: BidderGroup[] = [
  {
    id: 1,
    label: 'Group 1 — Confirmed Winner',
    name: 'DigiCert Acquisition Group',
    status: 'winner',
    confidence: 'high',
    firms: [
      { name: 'DigiCert, Inc.',             role: 'Principal — PE-Backed Strategic Acquirer',   users: 9,  views: 1285,  downloads: 14919, activeDays: 40, detail: 'Pre-existing equity investor in Valimail. Full-stack digital trust thesis. PE-owned by Crosspoint, Clearlake, Thoma Bravo.',                                 dotColor: 'success.main' },
      { name: 'Sidley Austin LLP',           role: 'Buy-Side Legal Counsel',                      users: 14, views: 11702, downloads: 9118,  activeDays: 31, detail: 'Activated Aug 9. Partner Eric Kauffman + 13 attorneys. 11,702 views — highest view count of any firm. Active through Sep 11 close.',               dotColor: 'secondary.main' },
      { name: 'Alvarez & Marsal',            role: 'Financial Due Diligence Advisor',              users: 5,  views: 386,   downloads: 45957, activeDays: 17, detail: '45,957 lifetime downloads — largest in the room. 34,954 bulk downloads in single Aug bi-weekly period. Classic buy-side QoE extraction.',           dotColor: 'warning.main' },
      { name: 'HPS Investment Partners',     role: 'Acquisition Financing (Alternative Credit)',   users: 3,  views: 51,    downloads: 10446, activeDays: 8,  detail: 'Minimal views, heavy downloads — credit provider validating collateral. HPS acquired by BlackRock Dec 2024. VP Colton Ransom activated Aug 9.',     dotColor: 'info.main' },
      { name: 'Crosspoint Capital Partners', role: 'PE Co-Sponsor (DigiCert owner, monitoring)',   users: 1,  views: 0,     downloads: 220,   activeDays: 1,  detail: 'Connor O\'Brien (Associate) — single-day bulk download Jul 21. Sponsor reviewing proposed acquisition by portfolio company.',                        dotColor: 'text.disabled' },
      { name: 'Clearlake Capital Group',     role: 'PE Co-Sponsor (DigiCert owner, monitoring)',   users: 1,  views: 77,    downloads: 3414,  activeDays: 10, detail: 'Rylan Pade activated Jul 18. Mirrors Crosspoint timing — both PE sponsors reviewing Valimail acquisition for board approval.',                       dotColor: 'text.disabled' },
      { name: 'WTW (Willis Towers Watson)',  role: 'M&A R&W Insurance / Deal Risk Advisory',       users: 3,  views: 62,    downloads: 5600,  activeDays: 4,  detail: 'R&W insurance underwriting. First active Jun 16 — 60–90 days before close. Confirms deal was on track to close from mid-June.',                    dotColor: 'text.secondary' },
    ],
  },
  {
    id: 2,
    label: 'Group 2 — Eliminated (≈ Jul 2025)',
    name: 'LLR Partners Bid Group',
    status: 'eliminated',
    confidence: 'high',
    firms: [
      { name: 'LLR Partners',             role: 'PE Bidder — Growth Equity (Lower Mid-Market Software)', users: 4, views: 230, downloads: 20831, activeDays: 50, detail: 'Most active in Rounds 1–2. Adam Aribi first active Mar 3. Activity collapsed after Jun 25. Likely submitted binding offer — lost to DigiCert\'s strategic premium.', dotColor: 'error.main' },
      { name: 'Goodwin Procter LLP',       role: 'Buy-Side Legal Counsel',                                users: 2, views: 39,  downloads: 6,     activeDays: 7,  detail: 'Rob Powers + Kevin Foley active Jun 5–9, exactly overlapping LLR\'s Round 2 diligence. LLR\'s known legal counsel. Silent after Jun 2025.',                     dotColor: 'error.light' },
      { name: 'Baker Tilly US, LLP.',      role: 'Financial DD — Accounting & Tax',                       users: 3, views: 113, downloads: 4493,  activeDays: 17, detail: 'Alex Park + Jake Crudo + Derek Parrish — all 3 invited May 4, same day. Classic simultaneous activation = PE sponsor deploying formal DD team.',          dotColor: 'warning.light' },
      { name: 'SVB + Western Alliance',    role: 'Dual-Bank Acquisition Debt Financing',                  users: 4, views: 38,  downloads: 6281,  activeDays: 2,  detail: 'Both activated Jun 22–23, downloaded near-identical document sets same day — signature of two-bank club deal for LLR\'s acquisition. Silent after June.',  dotColor: 'info.light' },
    ],
  },
];

const INTEL_NOTES: IntelNote[] = [
  {
    label: 'Strategic Acquirer Premium',
    body: 'DigiCert held equity in Valimail before the process — an information advantage unavailable to PE bidders. Combined with a full-stack digital trust thesis, PE bidders (including LLR) would have needed to offer a higher financial premium to compete. That disadvantage likely drove LLR\'s elimination despite reaching binding offer stage.',
    accent: 'success',
    icon: faTrophy,
  },
  {
    label: 'Process Integrity Observation',
    body: 'Piper Sandler ran 199 days of competitive process with 30+ firms. LLR Partners progressed to binding offer with dedicated legal, financial DD, and two debt lenders — indicating a genuinely competitive process, not a pre-arranged sale. The sell-side created real competitive tension despite DigiCert\'s insider position.',
    accent: 'warning',
    icon: faShield,
  },
  {
    label: 'Elimination Signal — Precision Timing',
    body: 'LLR last active Jun 25. Baker Tilly last active Jun 11. Goodwin Procter Jun 9. SVB + Western Alliance Jun 22–23. The tight cluster of "last active" dates around Jun 9–25 points to a single process event — likely a final round bid deadline after which Piper Sandler eliminated LLR and formally engaged DigiCert as preferred bidder.',
    accent: 'error',
    icon: faTriangleExclamation,
  },
  {
    label: 'HPS / BlackRock Financing Signal',
    body: 'HPS provided acquisition financing for DigiCert\'s bid. HPS was acquired by BlackRock in December 2024, making this one of BlackRock\'s first significant mid-market credit deployments under the combined platform. The structure (private credit for a PE-backed corporate acquirer) is exactly HPS\'s core strategy.',
    accent: 'info',
    icon: faLightbulb,
  },
];

const INVENTORY_ROWS = [
  { firm: 'DigiCert, Inc.',           type: 'PE-Backed Corporate',   group: 'Group 1 — Principal',          views: 1285,  dl: 14919, days: 40, traj: 'ACTIVE → CLOSE', trajColor: 'success.main' },
  { firm: 'Sidley Austin LLP',         type: 'Legal Counsel',          group: 'Group 1 — Buy-side Legal',     views: 11702, dl: 9118,  days: 31, traj: 'ACTIVE → CLOSE', trajColor: 'success.main' },
  { firm: 'Alvarez & Marsal',          type: 'Advisory / DD',          group: 'Group 1 — Financial DD',       views: 386,   dl: 45957, days: 17, traj: 'ACTIVE → CLOSE', trajColor: 'success.main' },
  { firm: 'HPS Investment Partners',   type: 'Alternative Credit',     group: 'Group 1 — Financing',          views: 51,    dl: 10446, days: 8,  traj: 'ACTIVE → CLOSE', trajColor: 'success.main' },
  { firm: 'Crosspoint Capital',        type: 'Private Equity',         group: 'Group 1 — PE Sponsor',         views: 0,     dl: 220,   days: 1,  traj: 'MONITOR',        trajColor: 'text.secondary' },
  { firm: 'Clearlake Capital',         type: 'Private Equity',         group: 'Group 1 — PE Sponsor',         views: 77,    dl: 3414,  days: 10, traj: 'MONITOR',        trajColor: 'text.secondary' },
  { firm: 'WTW',                       type: 'Risk Advisory',          group: 'Group 1 — R&W Insurance',      views: 62,    dl: 5600,  days: 4,  traj: 'COMPLETED',      trajColor: 'text.secondary' },
  { firm: 'LLR Partners',              type: 'Private Equity',         group: 'Group 2 — PE Bidder',          views: 230,   dl: 20831, days: 50, traj: 'ELIMINATED',     trajColor: 'error.main', highlight: 'error' },
  { firm: 'Goodwin Procter LLP',       type: 'Legal Counsel',          group: 'Group 2 — Legal Counsel',      views: 39,    dl: 6,     days: 7,  traj: 'ELIMINATED',     trajColor: 'error.main', highlight: 'error' },
  { firm: 'Baker Tilly US, LLP.',      type: 'Accounting / DD',        group: 'Group 2 — Financial DD',       views: 113,   dl: 4493,  days: 17, traj: 'ELIMINATED',     trajColor: 'error.main', highlight: 'error' },
  { firm: 'SVB + Western Alliance',    type: 'Banking',                group: 'Group 2 — Debt Financing',     views: 38,    dl: 6281,  days: 2,  traj: 'ELIMINATED',     trajColor: 'error.main', highlight: 'error' },
  { firm: 'Kiteworks',                 type: 'Corporate (Competitor)', group: 'Strategic — Early Exit',        views: 89,    dl: 31,    days: 5,  traj: 'EARLY EXIT',     trajColor: 'warning.main', highlight: 'warning' },
  { firm: 'GoDaddy',                   type: 'Corporate (Public)',     group: 'Strategic — Early Exit',        views: 81,    dl: 1,     days: 4,  traj: 'EARLY EXIT',     trajColor: 'warning.main', highlight: 'warning' },
  { firm: 'Piper Sandler',             type: 'Investment Bank',        group: 'SELL-SIDE — Advisor',           views: 2629,  dl: 7104,  days: 88, traj: 'SELL-SIDE',      trajColor: 'text.secondary' },
  { firm: 'Fenwick & West LLP',        type: 'Legal Counsel',          group: 'SELL-SIDE — Legal',             views: 9383,  dl: 517,   days: 52, traj: 'SELL-SIDE',      trajColor: 'text.secondary' },
  { firm: 'Valimail',                  type: 'Target Company',         group: 'SELL-SIDE — Target',            views: 821,   dl: 39,    days: 51, traj: 'SELL-SIDE',      trajColor: 'text.secondary' },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function TimelineBar({ firm }: { firm: TimelineFirm }) {
  const isSellSide = firm.fillColor === 'divider';
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
      <Typography variant="caption" sx={{ width: 200, flexShrink: 0, color: 'text.secondary', fontSize: 11 }}>
        {firm.name}
      </Typography>
      <Box sx={{ flex: 1, height: 10, bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
        <Box
          sx={{
            position: 'absolute',
            left: `${firm.startPct}%`,
            width: `${firm.widthPct}%`,
            height: '100%',
            bgcolor: isSellSide ? 'divider' : firm.fillColor,
            borderRadius: 1,
            border: isSellSide ? '1px dashed' : 'none',
            borderColor: isSellSide ? 'divider' : 'transparent',
            opacity: isSellSide ? 0.6 : 1,
          }}
        />
      </Box>
      <Chip
        size="small"
        label={firm.status}
        color={firm.statusColor}
        variant="outlined"
        sx={{ fontSize: 9, height: 18, minWidth: 90, flexShrink: 0 }}
      />
    </Stack>
  );
}

function FirmRow({ firm }: { firm: Firm }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none', pb: 0 } }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, mt: 0.75, bgcolor: firm.dotColor }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: 12 }}>{firm.name}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>{firm.role}</Typography>
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10, display: 'block', mt: 0.25 }}>
          {firm.users} users · {firm.views.toLocaleString()} views · {firm.downloads.toLocaleString()} downloads · {firm.activeDays} active days
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10, fontStyle: 'italic', display: 'block', mt: 0.25 }}>
          {firm.detail}
        </Typography>
      </Box>
    </Stack>
  );
}

function GroupCard({ group }: { group: BidderGroup }) {
  const statusColors = {
    winner:     { border: 'success.main',  label: 'success.main'  },
    eliminated: { border: 'error.main',    label: 'error.main'    },
    strategic:  { border: 'warning.main',  label: 'warning.main'  },
    early:      { border: 'warning.light', label: 'warning.main'  },
  };
  const sc = statusColors[group.status];

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden', borderColor: sc.border, borderWidth: group.status === 'winner' ? 1.5 : 1 }}>
      <Box sx={{ px: 2, py: 1.5, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="overline" sx={{ color: sc.label, display: 'block', lineHeight: 1.2, mb: 0.25 }}>
              {group.label}
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{group.name}</Typography>
          </Box>
          <Chip
            size="small"
            label={group.confidence === 'high' ? 'High Confidence' : 'Medium'}
            color={group.confidence === 'high' ? 'success' : 'warning'}
            variant="outlined"
            sx={{ fontSize: 10, height: 22 }}
          />
        </Stack>
      </Box>
      <Box sx={{ px: 2, py: 1.5 }}>
        {group.firms.map(f => <FirmRow key={f.name} firm={f} />)}
      </Box>
    </Paper>
  );
}

function IntelCard({ note }: { note: IntelNote }) {
  const accentMap = {
    success: 'success.main',
    warning: 'warning.main',
    error:   'error.main',
    info:    'info.main',
  };
  return (
    <Paper
      variant="outlined"
      sx={{
        px: 2, py: 1.5,
        borderLeft: '4px solid',
        borderColor: accentMap[note.accent],
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
        <Box sx={{ color: accentMap[note.accent], fontSize: 12 }}>
          <FontAwesomeIcon icon={note.icon} style={{ fontSize: 12 }} />
        </Box>
        <Typography variant="overline" sx={{ color: accentMap[note.accent], lineHeight: 1 }}>
          {note.label}
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.6 }}>
        {note.body}
      </Typography>
    </Paper>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function BidderGroupDashboard() {
  return (
    <>
      <DatasitePageHeader
        title="Bidder Group Intelligence Map"
        description={`Vanquish (Valimail) · PROJECT_DIM_ID 149643085 · Process window Mar 3 – Sep 18, 2025 · Generated ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
        actions={
          <Chip
            size="small"
            label="Transaction Complete"
            color="success"
            variant="outlined"
            icon={<FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 10 }} />}
          />
        }
      />

      <Box sx={{ p: 3 }}>

        {/* Deal overview KPIs */}
        <Paper variant="outlined" sx={{ px: 3, py: 2, mb: 2 }}>
          <Stack direction="row" spacing={0} sx={{ overflowX: 'auto' }}>
            {[
              { label: 'Target Company',   value: 'Valimail',       sub: 'Email security / DMARC SaaS · $19M ARR · 101 employees',       color: 'info.main',    icon: faBuildingColumns },
              { label: 'Process Advisor',  value: 'Piper Sandler',  sub: 'Sell-side M&A advisor · 88 active days',                        color: undefined,      icon: faGavel          },
              { label: 'Process Stats',    value: '49 Firms · 122 Users', sub: 'Mar 3 → Sep 18, 2025 · 199-day process',                  color: undefined,      icon: faUsers          },
              { label: 'Confirmed Acquirer', value: 'DigiCert, Inc.', sub: 'PE-backed strategic · Crosspoint + Clearlake + Thoma Bravo',  color: 'success.main', icon: faTrophy         },
            ].map(({ label, value, sub, color, icon }) => (
              <Box
                key={label}
                sx={{ flex: 1, minWidth: 160, pr: 2.5, pl: 1, borderRight: '1px solid', borderColor: 'divider', '&:first-of-type': { pl: 0 }, '&:last-child': { borderRight: 'none', pr: 0 } }}
              >
                <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5 }}>
                  <Box sx={{ color: 'text.disabled', fontSize: 11 }}>
                    <FontAwesomeIcon icon={icon} style={{ fontSize: 11 }} />
                  </Box>
                  <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1 }}>{label}</Typography>
                </Stack>
                <Typography sx={{ fontSize: value.length > 12 ? 13 : 16, fontWeight: 800, letterSpacing: '-0.2px', color: color ?? 'text.primary', lineHeight: 1.2 }}>
                  {value}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, lineHeight: 1.4 }}>
                  {sub}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Paper>

        {/* Process Timeline */}
        <Paper variant="outlined" sx={{ px: 3, py: 2, mb: 2 }}>
          <Stack direction="row" alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="overline" color="text.secondary">Process Timeline</Typography>
            <Divider sx={{ flex: 1, mx: 2 }} />
            <Typography variant="caption" color="text.disabled">199-day window · Mar 3 → Sep 18, 2025</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
            {['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep 18'].map(m => (
              <Typography key={m} variant="caption" color="text.disabled" sx={{ fontSize: 10 }}>{m}</Typography>
            ))}
          </Stack>
          {TIMELINE_FIRMS.map(f => <TimelineBar key={f.name} firm={f} />)}
          <Stack direction="row" spacing={2} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 0.5 }}>
            {[
              { label: 'Round 1 — Wide IOI (Mar–Apr)',             color: 'info'    },
              { label: 'Round 2 — Management Presentations (May–Jun)', color: 'warning' },
              { label: 'Final — Confirmatory DD (Aug–Sep)',        color: 'success' },
            ].map(r => (
              <Chip key={r.label} size="small" label={r.label} color={r.color as 'info' | 'warning' | 'success'} variant="outlined" sx={{ fontSize: 10, height: 20 }} />
            ))}
          </Stack>
        </Paper>

        {/* Bidder Groups */}
        <Stack direction="row" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary">Identified Bidder Groups</Typography>
          <Divider sx={{ flex: 1, mx: 2 }} />
          <Typography variant="caption" color="text.disabled">3 groups · 1 confirmed winner</Typography>
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 2 }}>
          {BIDDER_GROUPS.map(g => <GroupCard key={g.id} group={g} />)}
        </Box>

        {/* Strategic bidders — compact */}
        <Paper variant="outlined" sx={{ px: 2.5, py: 1.5, mb: 2, borderColor: 'warning.main' }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <Typography variant="overline" sx={{ color: 'warning.main' }}>Strategic Bidders — Early Exit</Typography>
            <Chip size="small" label="Medium Confidence" color="warning" variant="outlined" sx={{ fontSize: 10, height: 20 }} />
          </Stack>
          <Stack direction="row" spacing={3}>
            {[
              { name: 'Kiteworks', detail: 'Digital trust / secure file transfer. 2 users (Corp Dev + Analyst). 89 views, Mar–Apr only. Likely reviewed CIM, did not advance.' },
              { name: 'GoDaddy', detail: '3 users incl. Director + Finance VP. 81 views, Mar–Apr only. Email-adjacent tuck-in interest — opted out, possibly given DigiCert\'s strategic edge.' },
              { name: '30+ PE Firms — Round 1 IOI', detail: 'Battery Ventures, Turn/River, STG, K1, FTV Capital, GI Partners, GTCR, TPG, Francisco Partners, Riverwood, Audax, PSG Equity, Marlin Equity, and others. 1–3 users, < 250 total events. Did not submit qualifying bids.' },
            ].map(s => (
              <Box key={s.name} sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: 12 }}>{s.name}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, lineHeight: 1.5, display: 'block', mt: 0.25 }}>{s.detail}</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>

        {/* Firm Inventory */}
        <Stack direction="row" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary">Full Firm Inventory</Typography>
          <Divider sx={{ flex: 1, mx: 2 }} />
          <Typography variant="caption" color="text.disabled">16 identified firms · 49 total · 122 users</Typography>
        </Stack>
        <Paper variant="outlined" sx={{ mb: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                {['Firm', 'Classification', 'Group / Role', 'Views', 'Downloads', 'Days', 'Trajectory'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary', py: 1 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {INVENTORY_ROWS.map((row) => (
                <TableRow
                  key={row.firm}
                  sx={{
                    bgcolor: row.highlight === 'error'   ? 'rgba(211,47,47,0.04)'
                           : row.highlight === 'warning' ? 'rgba(237,108,2,0.04)'
                           : undefined,
                    '&:last-child td': { border: 0 },
                  }}
                >
                  <TableCell sx={{ fontWeight: 600, fontSize: 11 }}>{row.firm}</TableCell>
                  <TableCell sx={{ fontSize: 11, color: 'text.secondary' }}>{row.type}</TableCell>
                  <TableCell sx={{ fontSize: 11, color: 'text.secondary' }}>{row.group}</TableCell>
                  <TableCell sx={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{row.views.toLocaleString()}</TableCell>
                  <TableCell sx={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{row.dl.toLocaleString()}</TableCell>
                  <TableCell sx={{ fontSize: 11 }}>{row.days}</TableCell>
                  <TableCell sx={{ fontSize: 11, fontWeight: 700, color: row.trajColor }}>{row.traj}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={7} sx={{ fontSize: 10, color: 'text.disabled', py: 1 }}>
                  + 31 additional PE firms reviewed initial materials Mar–Apr 2025 and did not advance (Battery Ventures, Turn/River, Carrick Capital, STG Partners, K1, FTV Capital, GI Partners, Sunstone, Brighton Park, GTCR, TPG, TCV, Great Hill, Francisco Partners, Riverwood, Audax, PSG Equity, Marlin Equity, Rothschild & Co., and others)
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>

        {/* Intelligence Notes */}
        <Stack direction="row" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary">Key Intelligence Notes</Typography>
          <Divider sx={{ flex: 1, mx: 2 }} />
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 3 }}>
          {INTEL_NOTES.map(n => <IntelCard key={n.label} note={n} />)}
        </Box>

        {/* Footer */}
        <Box sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.disabled" sx={{ lineHeight: 1.6 }}>
            <strong>Methodology:</strong> Four-expert panel + red team analysis. Analysis period: Full project window Mar 3 – Sep 18, 2025 (199 days). Sell-side identification via OPP_END_CLIENT_NAME + OPP_ACCT_NAME. Role classification via COMPANY_DIM ORGANIZATION_TYPE + JOB_TITLE patterns. Bidder group attribution corroborated by invitation timing, activity window overlap, INVESTORS field cross-referencing, and known industry relationships. &nbsp;|&nbsp; This report is generated by AI analysis of data room engagement patterns and is for informational purposes only.
          </Typography>
        </Box>

      </Box>
    </>
  );
}
