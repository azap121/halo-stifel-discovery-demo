import { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faAngleRight,
  faArrowDownToLine,
  faArrowTrendUp,
  faCirclePlay,
  faComments,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faFileLines,
  faFolder,
  faFolderOpen,
  faGear,
  faPrint,
  faShieldHalved,
  faUserPlus,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { faChartBar } from '@fortawesome/pro-solid-svg-icons';
import { HaloDialog } from '~/theme/halo/components';
import { DatasitePrototypeShell } from '~/shared';
import {
  moondust,
  tanzanite,
  jade,
  topaz,
  ruby,
  amber,
  citrine,
  emerald,
  amethyst,
} from '~/theme/halo/theme';
import type { NavItem } from '~/shared/types';

// ── Types ─────────────────────────────────────────────────────────────────────

type PermLevel = 'hidden' | 'view' | 'print' | 'download';
type RoleType = 'Administrator' | 'Manager' | 'Publisher' | 'Viewer';
type ViewMode = 'people' | 'roles';
type VIFilter = 'sell' | 'buy' | 'other' | 'custom';

interface SellUser {
  id: string;
  name: string;
  email: string;
  role: RoleType;
}

interface Subteam {
  id: string;
  label: string;
  users: SellUser[];
}

interface SellCompany {
  id: string;
  label: string;
  color: string;
  users: SellUser[];
  subteams: Subteam[];
}

interface BuyUser {
  id: string;
  name: string;
  email: string;
  docCount: number;
}

interface BuyGroup {
  id: string;
  label: string;
  color: string;
  defaultPerm: PermLevel;
  users: BuyUser[];
}

interface Folder {
  id: string;
  name: string;
  children?: Folder[];
}

// ── Nav ───────────────────────────────────────────────────────────────────────

const accessNavItems: NavItem[] = [
  { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartBar} /> },
  { label: 'Files', icon: <FontAwesomeIcon icon={faFileLines} /> },
  { label: 'Q&A', icon: <FontAwesomeIcon icon={faComments} /> },
  { label: 'Access', icon: <FontAwesomeIcon icon={faUsers} />, active: true },
  { label: 'Analytics', icon: <FontAwesomeIcon icon={faArrowTrendUp} /> },
  { label: 'Settings', icon: <FontAwesomeIcon icon={faGear} /> },
];

// ── Data ──────────────────────────────────────────────────────────────────────

const SELL_COMPANIES: SellCompany[] = [
  {
    id: 'dm', label: 'Dunder Mifflin', color: topaz[600], users: [],
    subteams: [
      {
        id: 'dm-ldr', label: 'Leadership',
        users: [
          { id: 's1', name: 'Michael Scott', email: 'm.scott@dundermifflin.com', role: 'Administrator' },
          { id: 's2', name: 'Dwight Schrute', email: 'd.schrute@dundermifflin.com', role: 'Manager' },
          { id: 's3', name: 'Jim Halpert', email: 'j.halpert@dundermifflin.com', role: 'Manager' },
        ],
      },
      {
        id: 'dm-acc', label: 'Accounting',
        users: [
          { id: 's8', name: 'Angela Martin', email: 'a.martin@dundermifflin.com', role: 'Publisher' },
          { id: 's9', name: 'Kevin Malone', email: 'k.malone@dundermifflin.com', role: 'Viewer' },
          { id: 's10', name: 'Oscar Martinez', email: 'o.martinez@dundermifflin.com', role: 'Publisher' },
        ],
      },
      {
        id: 'dm-hr', label: 'HR',
        users: [
          { id: 's11', name: 'Pam Beesly', email: 'p.beesly@dundermifflin.com', role: 'Publisher' },
          { id: 's12', name: 'Toby Flenderson', email: 't.flenderson@dundermifflin.com', role: 'Viewer' },
          { id: 's13', name: 'Kelly Kapoor', email: 'k.kapoor@dundermifflin.com', role: 'Viewer' },
        ],
      },
    ],
  },
  {
    id: 'ax', label: 'Axe Capital', color: jade[600],
    users: [
      { id: 's20', name: 'Bobby Axelrod', email: 'b.axelrod@axecapital.com', role: 'Administrator' },
      { id: 's21', name: 'Wendy Rhoades', email: 'w.rhoades@axecapital.com', role: 'Manager' },
      { id: 's22', name: 'Mike Wagner', email: 'm.wagner@axecapital.com', role: 'Publisher' },
    ],
    subteams: [],
  },
  {
    id: 'gb', label: 'McBride & Associates', color: emerald[600],
    users: [
      { id: 's30', name: 'Billy McBride', email: 'b.mcbride@mcbride-law.com', role: 'Administrator' },
      { id: 's31', name: 'Patty Solis-Papagian', email: 'p.solis@mcbride-law.com', role: 'Manager' },
      { id: 's32', name: 'Brittany Gold', email: 'b.gold@mcbride-law.com', role: 'Publisher' },
    ],
    subteams: [],
  },
];

const BUY_GROUPS: BuyGroup[] = [
  {
    id: 'ts', label: 'Pearson Hardman', color: tanzanite[600], defaultPerm: 'view',
    users: [
      { id: 'u20', name: 'Harvey Specter', email: 'h.specter@pearsonhardman.com', docCount: 42 },
      { id: 'u21', name: 'Mike Ross', email: 'm.ross@pearsonhardman.com', docCount: 38 },
      { id: 'u22', name: 'Jessica Pearson', email: 'j.pearson@pearsonhardman.com', docCount: 42 },
      { id: 'u23', name: 'Louis Litt', email: 'l.litt@pearsonhardman.com', docCount: 15 },
      { id: 'u24', name: 'Rachel Zane', email: 'r.zane@pearsonhardman.com', docCount: 28 },
    ],
  },
  {
    id: 'tb', label: 'Crane Poole & Schmidt', color: amber[600], defaultPerm: 'download',
    users: [
      { id: 'u26', name: 'Alan Shore', email: 'a.shore@crane-poole.com', docCount: 67 },
      { id: 'u27', name: 'Denny Crane', email: 'd.crane@crane-poole.com', docCount: 67 },
      { id: 'u28', name: 'Shirley Schmidt', email: 's.schmidt@crane-poole.com', docCount: 52 },
      { id: 'u29', name: 'Brad Chase', email: 'b.chase@crane-poole.com', docCount: 44 },
    ],
  },
  {
    id: 'tl', label: 'McKenzie Brackman', color: ruby[600], defaultPerm: 'view',
    users: [
      { id: 'u32', name: 'Michael Kuzak', email: 'm.kuzak@mckenzie-brackman.com', docCount: 31 },
      { id: 'u33', name: 'Grace Van Owen', email: 'g.vanOwen@mckenzie-brackman.com', docCount: 31 },
      { id: 'u34', name: 'Arnie Becker', email: 'a.becker@mckenzie-brackman.com', docCount: 20 },
    ],
  },
  {
    id: 'tg', label: 'Lockhart & Gardner', color: moondust[500], defaultPerm: 'hidden',
    users: [
      { id: 'u38', name: 'Alicia Florrick', email: 'a.florrick@lockhart-gardner.com', docCount: 0 },
      { id: 'u39', name: 'Diane Lockhart', email: 'd.lockhart@lockhart-gardner.com', docCount: 0 },
      { id: 'u40', name: 'Will Gardner', email: 'w.gardner@lockhart-gardner.com', docCount: 0 },
      { id: 'u41', name: 'Kalinda Sharma', email: 'k.sharma@lockhart-gardner.com', docCount: 0 },
    ],
  },
  {
    id: 'tp', label: 'Donnell Young & Frutt', color: jade[500], defaultPerm: 'print',
    users: [
      { id: 'u44', name: 'Bobby Donnell', email: 'b.donnell@donnell-young.com', docCount: 55 },
      { id: 'u45', name: 'Eugene Young', email: 'e.young@donnell-young.com', docCount: 55 },
      { id: 'u46', name: 'Ellenor Frutt', email: 'e.frutt@donnell-young.com', docCount: 41 },
    ],
  },
];

const OTHER_ORGS: SellCompany[] = [
  {
    id: 'ke', label: 'Kirkland & Ellis', color: amethyst[600], users: [],
    subteams: [
      {
        id: 'ke-corp', label: 'Corporate',
        users: [
          { id: 'o1', name: 'Thomas Kirkland', email: 't.kirkland@kirkland.com', role: 'Administrator' },
          { id: 'o2', name: 'Sarah Ellis', email: 's.ellis@kirkland.com', role: 'Manager' },
          { id: 'o3', name: 'David Chen', email: 'd.chen@kirkland.com', role: 'Publisher' },
        ],
      },
      {
        id: 'ke-ma', label: 'M&A Advisory',
        users: [
          { id: 'o4', name: 'Rachel Bloom', email: 'r.bloom@kirkland.com', role: 'Publisher' },
          { id: 'o5', name: 'James Okafor', email: 'j.okafor@kirkland.com', role: 'Viewer' },
        ],
      },
    ],
  },
  {
    id: 'gs', label: 'Goldman Sachs Advisory', color: topaz[500],
    users: [
      { id: 'o10', name: 'Marcus Goldman', email: 'm.goldman@gs.com', role: 'Administrator' },
      { id: 'o11', name: 'Samuel Sachs', email: 's.sachs@gs.com', role: 'Manager' },
      { id: 'o12', name: 'Priya Nair', email: 'p.nair@gs.com', role: 'Publisher' },
      { id: 'o13', name: 'Tyler Brooks', email: 't.brooks@gs.com', role: 'Viewer' },
    ],
    subteams: [],
  },
  {
    id: 'df', label: 'Deloitte Financial Advisory', color: citrine[600],
    users: [
      { id: 'o20', name: 'Aria Deloitte', email: 'a.deloitte@deloitte.com', role: 'Administrator' },
      { id: 'o21', name: 'Nathan Cross', email: 'n.cross@deloitte.com', role: 'Manager' },
      { id: 'o22', name: 'Mei Zhang', email: 'm.zhang@deloitte.com', role: 'Publisher' },
    ],
    subteams: [],
  },
];

const UNASSIGNED_USERS: SellUser[] = [
  { id: 'ua1', name: 'Jordan Lee', email: 'j.lee@external.com', role: 'Viewer' },
  { id: 'ua2', name: 'Alex Morgan', email: 'a.morgan@external.com', role: 'Publisher' },
  { id: 'ua3', name: 'Sam Winters', email: 's.winters@external.com', role: 'Viewer' },
  { id: 'ua4', name: 'Casey Rivera', email: 'c.rivera@external.com', role: 'Viewer' },
];

const FOLDER_TREE: Folder[] = [
  {
    id: 'f1', name: '01 — Financial Statements',
    children: [
      { id: 'f1a', name: 'Annual Reports' },
      { id: 'f1b', name: 'Quarterly Reports' },
      { id: 'f1c', name: 'Projections & Forecasts' },
    ],
  },
  {
    id: 'f2', name: '02 — Legal',
    children: [
      { id: 'f2a', name: 'Corporate Agreements' },
      { id: 'f2b', name: 'Intellectual Property' },
      { id: 'f2c', name: 'Litigation' },
    ],
  },
  {
    id: 'f3', name: '03 — Operations',
    children: [
      { id: 'f3a', name: 'HR & Compensation' },
      { id: 'f3b', name: 'Technology & Systems' },
    ],
  },
  { id: 'f4', name: '04 — Market Analysis' },
  { id: 'f5', name: '05 — Management Bios' },
  { id: 'f6', name: '06 — Transaction History' },
];

// All groups available for the View Index matrix
interface MatrixColumn { id: string; label: string; color: string; type: 'sell' | 'buy' | 'other' }
const ALL_MATRIX_COLUMNS: MatrixColumn[] = [
  ...SELL_COMPANIES.map((c) => ({ id: c.id, label: c.label, color: c.color, type: 'sell' as const })),
  ...BUY_GROUPS.map((g) => ({ id: g.id, label: g.label, color: g.color, type: 'buy' as const })),
  ...OTHER_ORGS.map((o) => ({ id: o.id, label: o.label, color: o.color, type: 'other' as const })),
];

// ── Perm level config ─────────────────────────────────────────────────────────

const PERM_LEVELS: Array<{ id: PermLevel; icon: typeof faEye; label: string; activeBg: string }> = [
  { id: 'hidden', icon: faEyeSlash, label: 'Hidden', activeBg: ruby[600] },
  { id: 'view', icon: faEye, label: 'View', activeBg: moondust[800] },
  { id: 'print', icon: faPrint, label: 'Print', activeBg: jade[600] },
  { id: 'download', icon: faArrowDownToLine, label: 'Download', activeBg: topaz[600] },
];

// ── PermBar (icon buttons — View Index only) ──────────────────────────────────

function PermBar({
  value,
  onChange,
}: {
  value: PermLevel;
  onChange?: (v: PermLevel) => void;
}) {
  return (
    <Stack direction="row" sx={{ gap: '2px' }} onClick={(e) => e.stopPropagation()}>
      {PERM_LEVELS.map(({ id, icon, label, activeBg }) => {
        const active = value === id;
        return (
          <Tooltip key={id} title={label} placement="top" disableInteractive>
            <Box
              role="button"
              tabIndex={onChange ? 0 : -1}
              onClick={() => onChange?.(id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onChange?.(id); }}
              sx={{
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid',
                borderColor: active ? 'transparent' : alpha(moondust[700], 0.2),
                borderRadius: '4px',
                bgcolor: active ? activeBg : 'background.paper',
                color: active ? '#fff' : 'text.secondary',
                cursor: onChange ? 'pointer' : 'default',
                flexShrink: 0,
                userSelect: 'none',
                transition: 'all 0.12s',
                '&:hover': onChange
                  ? { bgcolor: active ? activeBg : alpha(moondust[700], 0.06), borderColor: active ? 'transparent' : alpha(moondust[700], 0.4) }
                  : {},
              }}
            >
              <FontAwesomeIcon icon={icon} style={{ fontSize: 11 }} />
            </Box>
          </Tooltip>
        );
      })}
    </Stack>
  );
}

// ── Role chip ─────────────────────────────────────────────────────────────────

const ROLE_STYLES: Record<RoleType, { bg: string; color: string; border: string }> = {
  Administrator: { bg: tanzanite[50], color: tanzanite[700], border: alpha(tanzanite[600], 0.3) },
  Manager: { bg: emerald[50], color: emerald[700], border: alpha(emerald[600], 0.3) },
  Publisher: { bg: citrine[100], color: amber[700], border: alpha(amber[600], 0.3) },
  Viewer: { bg: moondust[100], color: moondust[600], border: moondust[300] },
};

function RoleChip({ role }: { role: RoleType }) {
  const s = ROLE_STYLES[role];
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: '7px',
        py: '1px',
        borderRadius: '12px',
        border: '1px solid',
        borderColor: s.border,
        bgcolor: s.bg,
        color: s.color,
        fontSize: 11,
        fontWeight: 400,
        letterSpacing: '0.3px',
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      {role}
    </Box>
  );
}

// ── Sell user row (accordion view) ────────────────────────────────────────────

function SellUserRow({ user }: { user: SellUser }) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: '9px',
        borderTop: '1px solid',
        borderColor: 'divider',
        '&:hover': { bgcolor: alpha(moondust[700], 0.03) },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ lineHeight: 1.4 }}>{user.name}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ letterSpacing: '0.3px' }}>{user.email}</Typography>
      </Box>
      <RoleChip role={user.role} />
      <IconButton size="small" sx={{ color: 'text.secondary', flexShrink: 0 }} onClick={(e) => setAnchorEl(e.currentTarget)}>
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} slotProps={{ paper: { elevation: 2, sx: { minWidth: 180 } } }}>
        <MenuItem dense onClick={() => setAnchorEl(null)}>Change role</MenuItem>
        <MenuItem dense onClick={() => setAnchorEl(null)}>Send invitation</MenuItem>
        <Divider />
        <MenuItem dense onClick={() => setAnchorEl(null)} sx={{ color: 'error.main' }}>Remove from deal</MenuItem>
      </Menu>
    </Box>
  );
}

// ── Subteam section ────────────────────────────────────────────────────────────

function SubteamSection({ subteam, companyColor }: { subteam: Subteam; companyColor: string }) {
  const [open, setOpen] = useState(true);
  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
      <Box
        onClick={() => setOpen((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pl: '20px',
          pr: 2,
          py: '8px',
          cursor: 'pointer',
          bgcolor: alpha(moondust[700], 0.02),
          '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
        }}
      >
        <FontAwesomeIcon icon={open ? faAngleDown : faAngleRight} style={{ fontSize: 11, color: moondust[400], flexShrink: 0 }} />
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: companyColor, flexShrink: 0 }} />
        <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }} noWrap>{subteam.label}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
          {subteam.users.length} {subteam.users.length === 1 ? 'person' : 'people'}
        </Typography>
      </Box>
      <Collapse in={open}>
        {subteam.users.map((u) => <SellUserRow key={u.id} user={u} />)}
      </Collapse>
    </Box>
  );
}

// ── Sell/Other company card ────────────────────────────────────────────────────

function SellCompanyCard({
  company, expanded, onToggle,
}: {
  company: SellCompany; expanded: boolean; onToggle: () => void;
}) {
  const totalUsers = company.users.length + company.subteams.reduce((s, t) => s + t.users.length, 0);
  return (
    <Accordion
      expanded={expanded} onChange={onToggle} disableGutters elevation={0}
      sx={{
        border: '1px solid',
        borderColor: expanded ? alpha(moondust[700], 0.3) : alpha(moondust[700], 0.15),
        borderRadius: '8px !important',
        mb: '8px',
        '&::before': { display: 'none' },
        '&.Mui-expanded': { borderColor: alpha(moondust[700], 0.3) },
      }}
    >
      <AccordionSummary
        expandIcon={<FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 13, color: moondust[500] }} />}
        sx={{
          px: 2, py: 0, minHeight: 52,
          bgcolor: alpha(moondust[700], 0.03),
          borderRadius: expanded ? '8px 8px 0 0' : '8px',
          '&.Mui-expanded': { minHeight: 52, borderRadius: '8px 8px 0 0' },
          '& .MuiAccordionSummary-content': { display: 'flex', alignItems: 'center', gap: 1, my: '12px' },
        }}
      >
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: company.color, flexShrink: 0 }} />
        <Typography variant="body1" sx={{ fontWeight: 500, flex: 1 }}>{company.label}</Typography>
        <Chip
          label={`${totalUsers} ${totalUsers === 1 ? 'person' : 'people'}`}
          size="small"
          sx={{ height: 20, fontSize: 11, bgcolor: moondust[100], color: moondust[600], border: 'none' }}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {company.subteams.length > 0
          ? company.subteams.map((st) => (
              <SubteamSection key={st.id} subteam={st} companyColor={company.color} />
            ))
          : company.users.map((u) => <SellUserRow key={u.id} user={u} />)}
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            size="small"
            startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}
            sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 400 }}
          >
            Add people
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

// ── Unassigned card (Other tab) ────────────────────────────────────────────────

function UnassignedCard({ users, expanded, onToggle }: { users: SellUser[]; expanded: boolean; onToggle: () => void }) {
  return (
    <Accordion
      expanded={expanded} onChange={onToggle} disableGutters elevation={0}
      sx={{
        border: '1px solid',
        borderColor: expanded ? alpha(moondust[700], 0.3) : alpha(moondust[700], 0.15),
        borderRadius: '8px !important',
        mb: '8px',
        '&::before': { display: 'none' },
        '&.Mui-expanded': { borderColor: alpha(moondust[700], 0.3) },
      }}
    >
      <AccordionSummary
        expandIcon={<FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 13, color: moondust[500] }} />}
        sx={{
          px: 2, py: 0, minHeight: 52,
          bgcolor: alpha(moondust[700], 0.02),
          borderRadius: expanded ? '8px 8px 0 0' : '8px',
          '&.Mui-expanded': { minHeight: 52, borderRadius: '8px 8px 0 0' },
          '& .MuiAccordionSummary-content': { display: 'flex', alignItems: 'center', gap: 1, my: '12px' },
        }}
      >
        <Box
          sx={{
            width: 10, height: 10, borderRadius: '50%',
            border: '1.5px dashed', borderColor: moondust[400],
            bgcolor: 'transparent', flexShrink: 0,
          }}
        />
        <Typography variant="body1" sx={{ fontWeight: 500, flex: 1, color: 'text.secondary' }}>
          Unassigned
        </Typography>
        <Chip
          label={`${users.length} ${users.length === 1 ? 'person' : 'people'}`}
          size="small"
          sx={{ height: 20, fontSize: 11, bgcolor: moondust[100], color: moondust[500], border: 'none' }}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {users.map((u) => <SellUserRow key={u.id} user={u} />)}
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            size="small"
            startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}
            sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 400 }}
          >
            Add people
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

// ── Buy Side user row ──────────────────────────────────────────────────────────

function BuyUserRow({ user, groupPerm }: { user: BuyUser; groupPerm: PermLevel }) {
  const hasAccess = groupPerm !== 'hidden' && user.docCount > 0;
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: '9px',
        borderTop: '1px solid',
        borderColor: 'divider',
        '&:hover': { bgcolor: alpha(moondust[700], 0.03) },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ lineHeight: 1.4 }}>{user.name}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ letterSpacing: '0.3px' }}>{user.email}</Typography>
      </Box>
      {hasAccess ? (
        <Tooltip title={`Access to ${user.docCount} documents`}>
          <Box
            sx={{
              display: 'inline-flex', alignItems: 'center', px: '7px', py: '1px',
              borderRadius: '12px', border: '1px solid', borderColor: alpha(tanzanite[600], 0.3),
              bgcolor: tanzanite[50], color: tanzanite[700], fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0,
            }}
          >
            {user.docCount} docs
          </Box>
        </Tooltip>
      ) : (
        <Box
          sx={{
            display: 'inline-flex', alignItems: 'center', px: '7px', py: '1px',
            borderRadius: '12px', border: '1px solid', borderColor: 'divider',
            bgcolor: moondust[100], color: moondust[400], fontSize: 11, flexShrink: 0,
          }}
        >
          No access
        </Box>
      )}
      <IconButton size="small" sx={{ color: 'text.secondary', flexShrink: 0 }}>
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
      </IconButton>
    </Box>
  );
}

// ── Buy Side group card ────────────────────────────────────────────────────────

function BuyGroupCard({
  group, defaultPerm, expanded, onToggle,
}: {
  group: BuyGroup; defaultPerm: PermLevel; expanded: boolean; onToggle: () => void;
}) {
  return (
    <Accordion
      expanded={expanded} onChange={onToggle} disableGutters elevation={0}
      sx={{
        border: '1px solid',
        borderColor: expanded ? alpha(moondust[700], 0.3) : alpha(moondust[700], 0.15),
        borderRadius: '8px !important',
        mb: '8px',
        '&::before': { display: 'none' },
        '&.Mui-expanded': { borderColor: alpha(moondust[700], 0.3) },
      }}
    >
      <AccordionSummary
        expandIcon={<FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 13, color: moondust[500] }} />}
        sx={{
          px: 2, py: 0, minHeight: 52,
          bgcolor: alpha(moondust[700], 0.03),
          borderRadius: expanded ? '8px 8px 0 0' : '8px',
          '&.Mui-expanded': { minHeight: 52, borderRadius: '8px 8px 0 0' },
          '& .MuiAccordionSummary-content': { display: 'flex', alignItems: 'center', gap: 1, my: '12px' },
        }}
      >
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: group.color, flexShrink: 0 }} />
        <Typography variant="body1" sx={{ fontWeight: 500, flex: 1 }}>{group.label}</Typography>
        <Chip
          label={`${group.users.length} ${group.users.length === 1 ? 'person' : 'people'}`}
          size="small"
          sx={{ height: 20, fontSize: 11, bgcolor: moondust[100], color: moondust[600], border: 'none' }}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        {group.users.map((u) => <BuyUserRow key={u.id} user={u} groupPerm={defaultPerm} />)}
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            size="small"
            startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}
            sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 400 }}
          >
            Add people
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

// ── Sub-toolbar ────────────────────────────────────────────────────────────────

function SubToolbar({ viewMode, onViewModeChange }: { viewMode: ViewMode; onViewModeChange: (v: ViewMode) => void }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 3,
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        flexShrink: 0,
      }}
    >
      <Stack direction="row" spacing={1}>
        <Button
          variant="outlined" size="small"
          startIcon={<FontAwesomeIcon icon={faShieldHalved} style={{ fontSize: 11 }} />}
          sx={{ borderColor: alpha(moondust[700], 0.3), color: 'text.primary', fontSize: 13, fontWeight: 400, height: 32 }}
        >
          Add role
        </Button>
        <Button
          variant="outlined" size="small"
          startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 11 }} />}
          sx={{ borderColor: alpha(moondust[700], 0.3), color: 'text.primary', fontSize: 13, fontWeight: 400, height: 32 }}
        >
          Add people
        </Button>
      </Stack>
      <Box sx={{ flex: 1 }} />
      <ToggleButtonGroup
        value={viewMode} exclusive
        onChange={(_, v: ViewMode | null) => v && onViewModeChange(v)}
        size="small"
        sx={{
          height: 32,
          '& .MuiToggleButton-root': {
            px: '12px', py: 0, fontSize: 13, fontWeight: 400,
            borderColor: alpha(moondust[700], 0.3), color: 'text.secondary', textTransform: 'none',
            '&.Mui-selected': { bgcolor: moondust[100], color: 'text.primary', fontWeight: 500 },
          },
        }}
      >
        <ToggleButton value="people">People list</ToggleButton>
        <ToggleButton value="roles">Role</ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}

// ── People list view (flat, role as metadata) ─────────────────────────────────

type FlatPerson = SellUser & { groupLabel: string };

function PeopleListView({ companies, unassigned }: { companies: SellCompany[]; unassigned?: SellUser[] }) {
  const all: FlatPerson[] = [
    ...companies.flatMap((c) => [
      ...c.users.map((u) => ({ ...u, groupLabel: c.label })),
      ...c.subteams.flatMap((st) => st.users.map((u) => ({ ...u, groupLabel: `${c.label} · ${st.label}` }))),
    ]),
    ...(unassigned ?? []).map((u) => ({ ...u, groupLabel: 'Unassigned' })),
  ];

  return (
    <Box sx={{ maxWidth: 920 }}>
      <Box sx={{ border: '1px solid', borderColor: alpha(moondust[700], 0.15), borderRadius: '8px', overflow: 'hidden' }}>
        {all.map((person, i) => (
          <Box
            key={person.id}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: '9px',
              borderTop: i === 0 ? 'none' : '1px solid', borderColor: 'divider',
              '&:hover': { bgcolor: alpha(moondust[700], 0.03) },
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" noWrap sx={{ lineHeight: 1.4 }}>{person.name}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap>{person.groupLabel}</Typography>
            </Box>
            <RoleChip role={person.role} />
            <IconButton size="small" sx={{ color: 'text.secondary', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ── Buy people list view ───────────────────────────────────────────────────────

function BuyPeopleListView({ groups }: { groups: BuyGroup[] }) {
  const all = groups.flatMap((g) => g.users.map((u) => ({ ...u, groupLabel: g.label, groupPerm: g.defaultPerm })));
  return (
    <Box sx={{ maxWidth: 920 }}>
      <Box sx={{ border: '1px solid', borderColor: alpha(moondust[700], 0.15), borderRadius: '8px', overflow: 'hidden' }}>
        {all.map((person, i) => {
          const hasAccess = person.groupPerm !== 'hidden' && person.docCount > 0;
          return (
            <Box
              key={person.id}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: '9px',
                borderTop: i === 0 ? 'none' : '1px solid', borderColor: 'divider',
                '&:hover': { bgcolor: alpha(moondust[700], 0.03) },
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" noWrap sx={{ lineHeight: 1.4 }}>{person.name}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>{person.groupLabel}</Typography>
              </Box>
              {hasAccess ? (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', px: '7px', py: '1px', borderRadius: '12px', border: '1px solid', borderColor: alpha(tanzanite[600], 0.3), bgcolor: tanzanite[50], color: tanzanite[700], fontSize: 11, whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {person.docCount} docs
                </Box>
              ) : (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', px: '7px', py: '1px', borderRadius: '12px', border: '1px solid', borderColor: 'divider', bgcolor: moondust[100], color: moondust[400], fontSize: 11, flexShrink: 0 }}>
                  No access
                </Box>
              )}
              <IconButton size="small" sx={{ color: 'text.secondary', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ── View Index matrix ─────────────────────────────────────────────────────────

type FolderPerms = Record<string, Record<string, PermLevel>>;

function initFolderPerms(): FolderPerms {
  const result: FolderPerms = {};
  const walk = (folders: Folder[]) =>
    folders.forEach((f) => {
      result[f.id] = Object.fromEntries(ALL_MATRIX_COLUMNS.map((c) => [c.id, 'view']));
      if (f.children) walk(f.children);
    });
  walk(FOLDER_TREE);
  return result;
}

function getAllFolderIds(): string[] {
  const ids: string[] = [];
  const walk = (folders: Folder[]) => folders.forEach((f) => { ids.push(f.id); if (f.children) walk(f.children); });
  walk(FOLDER_TREE);
  return ids;
}

const ALL_FOLDER_IDS = getAllFolderIds();

const VI_FILTER_LABELS: Record<VIFilter, string> = {
  sell: 'Sell Side',
  buy: 'Buy Side',
  other: 'Other',
  custom: 'Custom',
};

function ViewIndexMatrix() {
  const [folderPerms, setFolderPerms] = useState<FolderPerms>(initFolderPerms);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [viFilter, setViFilter] = useState<VIFilter>('sell');
  const [customSelected, setCustomSelected] = useState<Set<string>>(
    () => new Set(SELL_COMPANIES.map((c) => c.id)),
  );

  const handleFolderPerm = (folderId: string, colId: string, v: PermLevel) =>
    setFolderPerms((p) => ({ ...p, [folderId]: { ...p[folderId], [colId]: v } }));

  const handleColumnBulk = (colId: string, v: PermLevel) =>
    setFolderPerms((p) => {
      const next = { ...p };
      ALL_FOLDER_IDS.forEach((fid) => { next[fid] = { ...next[fid], [colId]: v }; });
      return next;
    });

  const toggleCollapse = (id: string) =>
    setCollapsed((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const toggleCustom = (id: string) =>
    setCustomSelected((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const activeColumns = viFilter === 'custom'
    ? ALL_MATRIX_COLUMNS.filter((c) => customSelected.has(c.id))
    : ALL_MATRIX_COLUMNS.filter((c) => c.type === ({ sell: 'sell', buy: 'buy', other: 'other', custom: 'sell' } as Record<VIFilter, string>)[viFilter]);

  type FlatRow = { folder: Folder; depth: number };
  const flatRows: FlatRow[] = [];
  const flatten = (folders: Folder[], depth: number) =>
    folders.forEach((f) => {
      flatRows.push({ folder: f, depth });
      if (f.children && !collapsed.has(f.id)) flatten(f.children, depth + 1);
    });
  flatten(FOLDER_TREE, 0);

  const FOLDER_COL = 260;
  const COMPANY_COL = 148;

  return (
    <Box>
      {/* Filter strip */}
      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
        {(['sell', 'buy', 'other', 'custom'] as VIFilter[]).map((f) => (
          <Chip
            key={f}
            label={VI_FILTER_LABELS[f]}
            onClick={() => setViFilter(f)}
            variant={viFilter === f ? 'filled' : 'outlined'}
            sx={{
              height: 28,
              fontSize: 12,
              fontWeight: viFilter === f ? 600 : 400,
              bgcolor: viFilter === f ? moondust[800] : 'transparent',
              color: viFilter === f ? '#fff' : 'text.secondary',
              borderColor: viFilter === f ? 'transparent' : alpha(moondust[700], 0.3),
              cursor: 'pointer',
              '&:hover': { bgcolor: viFilter === f ? moondust[800] : alpha(moondust[700], 0.06) },
            }}
          />
        ))}
      </Stack>

      {/* Custom picker */}
      {viFilter === 'custom' && (
        <Box
          sx={{
            mb: 2, p: 2,
            border: '1px solid', borderColor: alpha(moondust[700], 0.15),
            borderRadius: '8px',
            bgcolor: alpha(moondust[700], 0.02),
          }}
        >
          {(['sell', 'buy', 'other'] as const).map((type) => {
            const cols = ALL_MATRIX_COLUMNS.filter((c) => c.type === type);
            return (
              <Box key={type} sx={{ mb: 1.5, '&:last-child': { mb: 0 } }}>
                <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: 10, color: 'text.disabled', display: 'block', mb: 0.75 }}>
                  {VI_FILTER_LABELS[type]}
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {cols.map((c) => {
                    const sel = customSelected.has(c.id);
                    return (
                      <Chip
                        key={c.id}
                        label={c.label}
                        onClick={() => toggleCustom(c.id)}
                        size="small"
                        icon={<Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: sel ? '#fff' : c.color, ml: '6px !important' }} />}
                        sx={{
                          height: 24, fontSize: 11,
                          bgcolor: sel ? c.color : alpha(c.color, 0.08),
                          color: sel ? '#fff' : c.color,
                          border: '1px solid', borderColor: sel ? 'transparent' : alpha(c.color, 0.3),
                          cursor: 'pointer',
                          '& .MuiChip-icon': { color: 'inherit' },
                        }}
                      />
                    );
                  })}
                </Stack>
              </Box>
            );
          })}
        </Box>
      )}

      {/* Matrix */}
      <Box sx={{ overflow: 'auto' }}>
        {/* Column headers */}
        <Box sx={{ display: 'flex', alignItems: 'stretch', borderBottom: '2px solid', borderColor: 'divider', position: 'sticky', top: 0, bgcolor: 'background.default', zIndex: 1 }}>
          <Box sx={{ width: FOLDER_COL, flexShrink: 0, pl: 1, pb: '10px', display: 'flex', alignItems: 'flex-end' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: '0.6px', textTransform: 'uppercase', fontSize: 10, color: 'text.disabled' }}>
              Folder
            </Typography>
          </Box>
          {activeColumns.map((c) => (
            <Box
              key={c.id}
              sx={{ width: COMPANY_COL, flexShrink: 0, pb: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: c.color, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: 12 }} noWrap>{c.label}</Typography>
              </Box>
              <PermBar
                value={folderPerms[FOLDER_TREE[0].id]?.[c.id] ?? 'view'}
                onChange={(v) => handleColumnBulk(c.id, v)}
              />
            </Box>
          ))}
        </Box>

        {/* Folder rows */}
        {flatRows.map(({ folder, depth }) => {
          const hasChildren = Boolean(folder.children?.length);
          const isCollapsed = collapsed.has(folder.id);
          return (
            <Box
              key={folder.id}
              sx={{
                display: 'flex', alignItems: 'center', py: '7px',
                borderBottom: '1px solid', borderColor: 'divider',
                bgcolor: depth === 0 ? alpha(moondust[700], 0.025) : 'transparent',
                '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
              }}
            >
              <Box sx={{ width: FOLDER_COL, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0.5, pl: 1 + depth * 2.5 }}>
                {hasChildren ? (
                  <IconButton size="small" sx={{ p: 0, width: 18, height: 18, color: 'text.secondary', flexShrink: 0 }} onClick={() => toggleCollapse(folder.id)}>
                    <FontAwesomeIcon icon={isCollapsed ? faAngleRight : faAngleDown} style={{ fontSize: 10 }} />
                  </IconButton>
                ) : (
                  <Box sx={{ width: 18, flexShrink: 0 }} />
                )}
                <FontAwesomeIcon
                  icon={hasChildren && !isCollapsed ? faFolderOpen : faFolder}
                  style={{ fontSize: 13, color: depth === 0 ? moondust[500] : moondust[400], flexShrink: 0 }}
                />
                <Typography variant="body2" noWrap sx={{ fontWeight: depth === 0 ? 500 : 400, fontSize: 13 }}>
                  {folder.name}
                </Typography>
              </Box>
              {activeColumns.map((c) => (
                <Box key={c.id} sx={{ width: COMPANY_COL, flexShrink: 0 }}>
                  <PermBar
                    value={folderPerms[folder.id]?.[c.id] ?? 'view'}
                    onChange={(v) => handleFolderPerm(folder.id, c.id, v)}
                  />
                </Box>
              ))}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PermissionsSubgroups() {
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('roles');

  const [expandedSell, setExpandedSell] = useState<Set<string>>(() => new Set(SELL_COMPANIES.map((c) => c.id)));
  const toggleSell = (id: string) => setExpandedSell((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const [expandedBuy, setExpandedBuy] = useState<Set<string>>(() => new Set(BUY_GROUPS.map((g) => g.id)));
  const toggleBuy = (id: string) => setExpandedBuy((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const [expandedOther, setExpandedOther] = useState<Set<string>>(() => new Set([...OTHER_ORGS.map((c) => c.id), 'unassigned']));
  const toggleOther = (id: string) => setExpandedOther((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const [goLiveOpen, setGoLiveOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);

  const sellTotal = SELL_COMPANIES.reduce((s, c) => s + c.users.length + c.subteams.reduce((ss, t) => ss + t.users.length, 0), 0);
  const buyTotal = BUY_GROUPS.reduce((s, g) => s + g.users.length, 0);
  const otherTotal = OTHER_ORGS.reduce((s, c) => s + c.users.length + c.subteams.reduce((ss, t) => ss + t.users.length, 0), 0) + UNASSIGNED_USERS.length;

  return (
    <DatasitePrototypeShell navItems={accessNavItems} projectName="Project Gandalf" defaultExpanded={false}>

      {/* Page header */}
      <Box
        sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          px: 3, py: '10px', borderBottom: '1px solid', borderColor: 'divider',
          bgcolor: 'background.paper', flexShrink: 0,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 500 }}>Access</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small" onClick={() => setRolesOpen(true)} sx={{ borderColor: alpha(moondust[700], 0.3), color: 'text.primary' }}>
            Manage Roles
          </Button>
          <Button
            variant="contained" size="small"
            startIcon={<FontAwesomeIcon icon={faCirclePlay} style={{ fontSize: 12 }} />}
            onClick={() => setGoLiveOpen(true)}
            sx={{ bgcolor: jade[600], '&:hover': { bgcolor: jade[700] }, boxShadow: 'none' }}
          >
            Go live
          </Button>
        </Stack>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0, px: 3 }}>
        <Tabs
          value={tab} onChange={(_, v) => setTab(v)}
          sx={{ minHeight: 48, '& .MuiTab-root': { minHeight: 48, py: 0, fontSize: 14, fontWeight: 500, letterSpacing: '0.4px' } }}
        >
          <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>Sell Side <Chip label={sellTotal} size="small" sx={{ height: 18, fontSize: 11, bgcolor: moondust[100], color: moondust[600] }} /></Box>} />
          <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>Buy Side <Chip label={buyTotal} size="small" sx={{ height: 18, fontSize: 11, bgcolor: moondust[100], color: moondust[600] }} /></Box>} />
          <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>Other <Chip label={otherTotal} size="small" sx={{ height: 18, fontSize: 11, bgcolor: moondust[100], color: moondust[600] }} /></Box>} />
          <Tab label="View Index" />
        </Tabs>
      </Box>

      {/* Sub-toolbar */}
      {tab < 3 && <SubToolbar viewMode={viewMode} onViewModeChange={setViewMode} />}

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>

        {/* Sell Side */}
        {tab === 0 && (
          viewMode === 'people'
            ? <PeopleListView companies={SELL_COMPANIES} />
            : <Box sx={{ maxWidth: 920 }}>
                {SELL_COMPANIES.map((c) => (
                  <SellCompanyCard key={c.id} company={c} expanded={expandedSell.has(c.id)} onToggle={() => toggleSell(c.id)} />
                ))}
              </Box>
        )}

        {/* Buy Side */}
        {tab === 1 && (
          viewMode === 'people'
            ? <BuyPeopleListView groups={BUY_GROUPS} />
            : <Box sx={{ maxWidth: 920 }}>
                {BUY_GROUPS.map((g) => (
                  <BuyGroupCard key={g.id} group={g} defaultPerm={g.defaultPerm} expanded={expandedBuy.has(g.id)} onToggle={() => toggleBuy(g.id)} />
                ))}
              </Box>
        )}

        {/* Other */}
        {tab === 2 && (
          viewMode === 'people'
            ? <PeopleListView companies={OTHER_ORGS} unassigned={UNASSIGNED_USERS} />
            : <Box sx={{ maxWidth: 920 }}>
                {OTHER_ORGS.map((c) => (
                  <SellCompanyCard key={c.id} company={c} expanded={expandedOther.has(c.id)} onToggle={() => toggleOther(c.id)} />
                ))}
                <UnassignedCard users={UNASSIGNED_USERS} expanded={expandedOther.has('unassigned')} onToggle={() => toggleOther('unassigned')} />
              </Box>
        )}

        {/* View Index */}
        {tab === 3 && <ViewIndexMatrix />}

      </Box>

      {/* Go Live dialog */}
      <HaloDialog
        open={goLiveOpen} onClose={() => setGoLiveOpen(false)} title="Go live"
        actions={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={() => setGoLiveOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={() => setGoLiveOpen(false)} sx={{ bgcolor: jade[600], '&:hover': { bgcolor: jade[700] }, boxShadow: 'none' }}>
              Confirm &amp; go live
            </Button>
          </Stack>
        }
      >
        <Typography variant="body2" color="text.secondary">
          Going live will make all content available to buyer groups according to their current access levels. This action cannot be undone without taking the room offline.
        </Typography>
      </HaloDialog>

      {/* Manage Roles dialog */}
      <HaloDialog
        open={rolesOpen} onClose={() => setRolesOpen(false)} title="Manage Roles"
        actions={<Button variant="outlined" onClick={() => setRolesOpen(false)}>Close</Button>}
      >
        <Typography variant="body2" color="text.secondary">
          Role management coming soon. Roles define what sell-side team members can do within the deal room (publish, manage, view, etc.).
        </Typography>
      </HaloDialog>

    </DatasitePrototypeShell>
  );
}
