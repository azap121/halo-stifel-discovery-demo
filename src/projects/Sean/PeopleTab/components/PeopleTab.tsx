import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  ListItemIcon,
  ToggleButton,
  ToggleButtonGroup,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGear,
  faPlus,
  faUserPlus,
  faUsers,
  faXmark,
  faShieldHalved,
  faEnvelope,
  faEllipsisVertical,
  faFolderOpen,
  faFolder,
  faFolderTree,
  faPencil,
  faTrash,
  faForwardFast,
  faChevronLeft,
  faChevronRight,
  faChevronDown,
  faArrowRotateLeft,
  faAlignLeft,
  faList,
  faFileLines,
  faEye,
  faUserSlash,
  faClockRotateLeft,
  faUserCheck,
  faArrowRightArrowLeft,
  faRocketLaunch,
  faCircleCheck,
} from '@fortawesome/pro-light-svg-icons';
import { DatasitePrototypeShell } from '~/shared';
import { moondust, topaz, amber, ruby } from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type MemberStatus = 'active' | 'invited' | 'deactivated';
type RoleId = 'administrator' | 'limited-admin' | 'doc-processing' | 'upload-only' | 'view-only' | 'download';

interface Member {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  status: MemberStatus;
  isCurrentUser?: boolean;
}

interface Team {
  id: string;
  name: string;
  description?: string;
  defaultJob: RoleId;
  members: Member[];
  folderCount: number;
  qaRole?: 'question' | 'answer' | 'none';
}

interface PeopleState {
  administrators: Member[];
  sellTeams: Team[];
  buyTeams: Team[];
}

interface InviteResult {
  members: Member[];
  side: 'sell' | 'buy';
  teamId?: string;
  newTeamName?: string;
  newTeamJob?: RoleId;
}

// ── Role definitions ───────────────────────────────────────────────────────────

const ROLES: { id: RoleId; label: string; description: string; buyOnly?: boolean }[] = [
  { id: 'administrator', label: 'Administrator', description: 'Full access to all features and all folders.' },
  { id: 'limited-admin', label: 'Limited administrator', description: 'Same capabilities as admin, scoped to assigned folders only.' },
  { id: 'doc-processing', label: 'Document processing', description: 'Can organize, index, and redact documents in assigned folders.' },
  { id: 'upload-only', label: 'Upload only', description: 'Can upload files; cannot view, edit, or manage content.' },
  { id: 'view-only', label: 'View only', description: 'Can open and read documents. Cannot download, print, or save files.' },
  { id: 'download', label: 'Download', description: 'Can view and download documents in assigned folders.' },
];

const BUY_ROLES = ROLES.filter((r) => r.id === 'view-only' || r.id === 'download');
const SELL_ROLES = ROLES.filter((r) => r.id !== 'view-only' && r.id !== 'download');

// ── People states per journey step ────────────────────────────────────────────

const CURRENT_USER: Member = {
  id: 'sean', name: 'Sean Kwon', email: 'sean.kwon@northsidepartners.com',
  role: 'administrator', status: 'active', isCurrentUser: true,
};

const STATE_EMPTY: PeopleState = {
  administrators: [CURRENT_USER],
  sellTeams: [],
  buyTeams: [],
};

const STATE_TODD: PeopleState = {
  administrators: [
    CURRENT_USER,
    { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator', status: 'invited' },
  ],
  sellTeams: [],
  buyTeams: [],
};

const SELL_ADMINS = [
  CURRENT_USER,
  { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator' as RoleId, status: 'invited' as MemberStatus },
];

const SELL_TEAMS_RESULT = [
  {
    id: 'ma-advisory',
    name: 'M&A Advisory',
    description: 'Limited administrator',
    defaultJob: 'limited-admin' as RoleId,
    folderCount: 0,
    members: [
      { id: 'pat', name: 'Pat Riley', email: 'pat.riley@northsidepartners.com', role: 'limited-admin' as RoleId, status: 'invited' as MemberStatus },
      { id: 'rose', name: 'Rose Chen', email: 'rose.chen@northsidepartners.com', role: 'limited-admin' as RoleId, status: 'invited' as MemberStatus },
      { id: 'bree', name: "Bree O'Sullivan", email: 'bree.osullivan@northsidepartners.com', role: 'limited-admin' as RoleId, status: 'invited' as MemberStatus },
    ],
  },
];

const STATE_RESULT: PeopleState = {
  administrators: SELL_ADMINS,
  sellTeams: SELL_TEAMS_RESULT,
  buyTeams: [],
};

const STATE_BUY_RESULT: PeopleState = {
  administrators: SELL_ADMINS,
  sellTeams: SELL_TEAMS_RESULT,
  buyTeams: [
    {
      id: 'acme',
      name: 'Acme Capital Partners',
      defaultJob: 'view-only' as RoleId,
      folderCount: 3,
      members: [
        { id: 'michael', name: 'Michael Torres', email: 'mtorres@acmecapital.com', role: 'download' as RoleId, status: 'invited' as MemberStatus },
        { id: 'sarah', name: 'Sarah Chen', email: 's.chen@acmecapital.com', role: 'view-only' as RoleId, status: 'invited' as MemberStatus },
        { id: 'james', name: 'James Park', email: 'j.park@acmecapital.com', role: 'view-only' as RoleId, status: 'invited' as MemberStatus },
      ],
    },
  ],
};

const STATE_FULL_DEAL: PeopleState = {
  administrators: [
    CURRENT_USER,
    { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator', status: 'active' },
    { id: 'elena', name: 'Elena Vasquez', email: 'e.vasquez@northsidepartners.com', role: 'administrator', status: 'active' },
  ],
  sellTeams: [
    {
      id: 'ma-advisory', name: 'M&A Advisory', defaultJob: 'limited-admin' as RoleId, folderCount: 8, qaRole: 'answer',
      members: [
        { id: 'pat', name: 'Pat Riley', email: 'pat.riley@northsidepartners.com', role: 'limited-admin', status: 'active' },
        { id: 'rose', name: 'Rose Chen', email: 'rose.chen@northsidepartners.com', role: 'limited-admin', status: 'active' },
        { id: 'bree', name: "Bree O'Sullivan", email: 'bree.osullivan@northsidepartners.com', role: 'limited-admin', status: 'invited' },
        { id: 'derek', name: 'Derek Huang', email: 'd.huang@northsidepartners.com', role: 'doc-processing', status: 'deactivated' },
      ],
    },
    {
      id: 'legal', name: 'Legal & Compliance', defaultJob: 'doc-processing' as RoleId, folderCount: 5, qaRole: 'answer',
      members: [
        { id: 'sandra', name: 'Sandra Mills', email: 's.mills@northsidepartners.com', role: 'doc-processing', status: 'active' },
        { id: 'felix', name: 'Felix Wagner', email: 'f.wagner@northsidepartners.com', role: 'doc-processing', status: 'active' },
        { id: 'nadia', name: 'Nadia Petrov', email: 'n.petrov@northsidepartners.com', role: 'upload-only', status: 'invited' },
      ],
    },
    {
      id: 'finance', name: 'Finance & Accounting', defaultJob: 'limited-admin' as RoleId, folderCount: 6, qaRole: 'none',
      members: [
        { id: 'cam', name: 'Cameron Lee', email: 'c.lee@northsidepartners.com', role: 'limited-admin', status: 'active' },
        { id: 'priya', name: 'Priya Nair', email: 'p.nair@northsidepartners.com', role: 'limited-admin', status: 'active' },
        { id: 'oliver', name: 'Oliver Braun', email: 'o.braun@northsidepartners.com', role: 'doc-processing', status: 'deactivated' },
        { id: 'anya', name: 'Anya Singh', email: 'a.singh@northsidepartners.com', role: 'doc-processing', status: 'invited' },
      ],
    },
    {
      id: 'tech-dd', name: 'Tech Due Diligence', defaultJob: 'doc-processing' as RoleId, folderCount: 4, qaRole: 'none',
      members: [
        { id: 'marcus-t', name: 'Marcus Tran', email: 'm.tran@northsidepartners.com', role: 'doc-processing', status: 'active' },
        { id: 'yuki', name: 'Yuki Tanaka', email: 'y.tanaka@northsidepartners.com', role: 'upload-only', status: 'invited' },
      ],
    },
    {
      id: 'ops-review', name: 'Operations Review', defaultJob: 'upload-only' as RoleId, folderCount: 3, qaRole: 'none',
      members: [
        { id: 'beth', name: 'Beth Carver', email: 'b.carver@northsidepartners.com', role: 'upload-only', status: 'active' },
        { id: 'luca', name: 'Luca Romano', email: 'l.romano@northsidepartners.com', role: 'upload-only', status: 'active' },
        { id: 'finn', name: 'Finn Larsen', email: 'f.larsen@northsidepartners.com', role: 'upload-only', status: 'deactivated' },
      ],
    },
    {
      id: 'exec', name: 'Executive Leadership', defaultJob: 'limited-admin' as RoleId, folderCount: 12, qaRole: 'none',
      members: [
        { id: 'diana', name: 'Diana Cross', email: 'd.cross@northsidepartners.com', role: 'limited-admin', status: 'active' },
        { id: 'raj', name: 'Raj Sharma', email: 'r.sharma@northsidepartners.com', role: 'limited-admin', status: 'active' },
      ],
    },
  ],
  buyTeams: [
    {
      id: 'acme', name: 'Acme Capital Partners', defaultJob: 'download' as RoleId, folderCount: 6,
      members: [
        { id: 'michael', name: 'Michael Torres', email: 'mtorres@acmecapital.com', role: 'download', status: 'active' },
        { id: 'sarah', name: 'Sarah Chen', email: 's.chen@acmecapital.com', role: 'view-only', status: 'active' },
        { id: 'james', name: 'James Park', email: 'j.park@acmecapital.com', role: 'view-only', status: 'invited' },
        { id: 'nina', name: 'Nina Patel', email: 'n.patel@acmecapital.com', role: 'download', status: 'invited' },
      ],
    },
    {
      id: 'vertex', name: 'Vertex Equity Group', defaultJob: 'view-only' as RoleId, folderCount: 4,
      members: [
        { id: 'leo', name: 'Leo Dubois', email: 'l.dubois@vertexequity.com', role: 'download', status: 'active' },
        { id: 'mia', name: 'Mia Hoffman', email: 'm.hoffman@vertexequity.com', role: 'view-only', status: 'active' },
        { id: 'hugo', name: 'Hugo Fischer', email: 'h.fischer@vertexequity.com', role: 'view-only', status: 'deactivated' },
      ],
    },
    {
      id: 'meridian', name: 'Meridian Growth Fund', defaultJob: 'view-only' as RoleId, folderCount: 3,
      members: [
        { id: 'claire', name: 'Claire Beaumont', email: 'c.beaumont@meridiangrowth.com', role: 'view-only', status: 'active' },
        { id: 'ethan', name: 'Ethan Brooks', email: 'e.brooks@meridiangrowth.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'blackstone', name: 'Blackstone M&A Advisory', defaultJob: 'download' as RoleId, folderCount: 8,
      members: [
        { id: 'victor', name: 'Victor Stone', email: 'v.stone@blackstoneadv.com', role: 'download', status: 'active' },
        { id: 'anna', name: 'Anna Kozlov', email: 'a.kozlov@blackstoneadv.com', role: 'download', status: 'active' },
        { id: 'dan', name: 'Daniel Osei', email: 'd.osei@blackstoneadv.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'sequoia', name: 'Sequoia Growth Partners', defaultJob: 'view-only' as RoleId, folderCount: 4,
      members: [
        { id: 'grace', name: 'Grace Liu', email: 'g.liu@sequoiagrowth.com', role: 'view-only', status: 'active' },
        { id: 'tom', name: 'Tom Warwick', email: 't.warwick@sequoiagrowth.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'kkr', name: 'KKR Due Diligence', defaultJob: 'download' as RoleId, folderCount: 6,
      members: [
        { id: 'rachel', name: 'Rachel Kim', email: 'r.kim@kkr.com', role: 'download', status: 'active' },
        { id: 'ian', name: 'Ian McAllister', email: 'i.mcallister@kkr.com', role: 'download', status: 'active' },
        { id: 'zoe', name: 'Zoe Laurent', email: 'z.laurent@kkr.com', role: 'view-only', status: 'deactivated' },
      ],
    },
    {
      id: 'apollo', name: 'Apollo Global Management', defaultJob: 'view-only' as RoleId, folderCount: 2,
      members: [
        { id: 'marco', name: 'Marco Rossi', email: 'm.rossi@apollo.com', role: 'view-only', status: 'invited' },
        { id: 'hana', name: 'Hana Yamamoto', email: 'h.yamamoto@apollo.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'brookfield', name: 'Brookfield Asset Management', defaultJob: 'download' as RoleId, folderCount: 5,
      members: [
        { id: 'charles', name: 'Charles Dupont', email: 'c.dupont@brookfield.com', role: 'download', status: 'active' },
        { id: 'ines', name: 'Inés Morales', email: 'i.morales@brookfield.com', role: 'download', status: 'active' },
        { id: 'peter', name: 'Peter Vang', email: 'p.vang@brookfield.com', role: 'view-only', status: 'invited' },
        { id: 'sasha', name: 'Sasha Petrov', email: 's.petrov@brookfield.com', role: 'view-only', status: 'deactivated' },
      ],
    },
    {
      id: 'carlyle', name: 'Carlyle Strategic Partners', defaultJob: 'view-only' as RoleId, folderCount: 3,
      members: [
        { id: 'jake', name: 'Jake Thornton', email: 'j.thornton@carlyle.com', role: 'view-only', status: 'active' },
        { id: 'mei', name: 'Mei Zheng', email: 'm.zheng@carlyle.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'tpg', name: 'TPG Capital Partners', defaultJob: 'download' as RoleId, folderCount: 4,
      members: [
        { id: 'alex-r', name: 'Alex Rivera', email: 'a.rivera@tpg.com', role: 'download', status: 'active' },
        { id: 'kate', name: 'Kate Lindqvist', email: 'k.lindqvist@tpg.com', role: 'view-only', status: 'active' },
        { id: 'sam', name: 'Sam Okafor', email: 's.okafor@tpg.com', role: 'view-only', status: 'invited' },
      ],
    },
    {
      id: 'silverlake', name: 'Silver Lake Technology', defaultJob: 'download' as RoleId, folderCount: 4,
      members: [
        { id: 'luna', name: 'Luna Torres', email: 'l.torres@silverlake.com', role: 'download', status: 'active' },
        { id: 'ben', name: 'Ben Nakamura', email: 'b.nakamura@silverlake.com', role: 'view-only', status: 'active' },
      ],
    },
  ],
};

// ── Journey definition ────────────────────────────────────────────────────────

type DialogScene = 'invite-todd' | 'invite-team' | 'invite-buyers' | null;

interface Step {
  id: string;
  label: string;
  hint: string;
  state: PeopleState;
  dialog: DialogScene;
  tab: number;
}

const STEPS: Step[] = [
  { id: 'empty', label: 'Project created', hint: 'A new deal room — only you as administrator.', state: STATE_EMPTY, dialog: null, tab: 0 },
  { id: 'invite-todd', label: 'Invite a second admin', hint: 'Adding Todd Marcus as a co-administrator.', state: STATE_EMPTY, dialog: 'invite-todd', tab: 0 },
  { id: 'todd-joined', label: 'Todd invited', hint: 'Todd appears in Administrators with invitation pending.', state: STATE_TODD, dialog: null, tab: 0 },
  { id: 'invite-team', label: 'Invite the deal team', hint: 'Creating M&A Advisory and inviting Pat, Rose, and Bree.', state: STATE_TODD, dialog: 'invite-team', tab: 0 },
  { id: 'sell-done', label: 'Sell side ready', hint: 'Two admins and M&A Advisory are in place. Now the buy side.', state: STATE_RESULT, dialog: null, tab: 0 },
  { id: 'switch-buy', label: 'Opening Buy teams', hint: 'Switching to the buy-side tab to invite prospective buyers.', state: STATE_RESULT, dialog: null, tab: 1 },
  { id: 'invite-buyers', label: 'Invite buyers', hint: 'Buy-side participants get View only or Download access.', state: STATE_RESULT, dialog: 'invite-buyers', tab: 1 },
  { id: 'all-done', label: 'All done — explore freely', hint: 'Invite people and create teams to keep building.', state: STATE_BUY_RESULT, dialog: null, tab: 1 },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

function roleLabel(id: RoleId) {
  return ROLES.find((r) => r.id === id)?.label ?? id;
}

function nameFromEmail(email: string) {
  return email
    .split('@')[0]
    .replace(/[._-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function folderHelperText(count: number) {
  if (count === 0) return 'This team has no folders assigned — you can assign folders after the invitation is sent.';
  return `This team has access to ${count} folder${count !== 1 ? 's' : ''}.`;
}

type Scenario = 'empty' | 'demo' | 'full';

const FIELD_LABEL_SX = {
  fontSize: '0.75rem',
  fontWeight: 400,
  lineHeight: 1.66,
  letterSpacing: '0.15px',
  color: 'text.secondary',
  mb: '4px',
  display: 'block',
} as const;

// ── Status chip ───────────────────────────────────────────────────────────────

function StatusChip({ status, isBuySide = false, isLaunched = true }: {
  status: MemberStatus;
  isBuySide?: boolean;
  isLaunched?: boolean;
}) {
  if (status === 'active') return null;
  if (status === 'deactivated') {
    return (
      <Chip label="Deactivated" size="small"
        sx={{ bgcolor: moondust[100], color: moondust[500], border: `1px solid ${moondust[200]}`, fontWeight: 500, fontSize: 11, height: 20 }} />
    );
  }
  if (isBuySide && !isLaunched) {
    return (
      <Chip label="Sends on launch" size="small"
        sx={{ bgcolor: topaz[50], color: topaz[700], border: `1px solid ${topaz[200]}`, fontWeight: 500, fontSize: 11, height: 20 }} />
    );
  }
  return (
    <Chip label="Invitation sent" size="small"
      sx={{ bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}`, fontWeight: 500, fontSize: 11, height: 20 }} />
  );
}

// ── Member 3-dot menu ─────────────────────────────────────────────────────────

interface MemberMenuProps {
  member: Member;
  teams: Team[];
  onMoveToTeam: () => void;
  onActivity: () => void;
}

function MemberMenu({ member, onMoveToTeam, onActivity }: MemberMenuProps) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  return (
    <>
      <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchor(e.currentTarget); }}
        sx={{ color: moondust[400], '&:hover': { color: moondust[700] }, p: 0.25 }}>
        <FontAwesomeIcon icon={faEllipsisVertical} fontSize={12} />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
        PaperProps={{ elevation: 2, sx: { minWidth: 200, borderRadius: 1.5 } }}>
        <MenuItem onClick={() => { setAnchor(null); onActivity(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faClockRotateLeft} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Activity" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); onMoveToTeam(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faArrowRightArrowLeft} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Move to team…" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={() => setAnchor(null)}>
          <ListItemIcon><FontAwesomeIcon icon={faEye} fontSize={13} /></ListItemIcon>
          <ListItemText primary="View as" secondary="Simulate their data room view"
            primaryTypographyProps={{ variant: 'body2' }} secondaryTypographyProps={{ variant: 'caption' }} />
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setAnchor(null)} sx={{ color: ruby[600] }}
          disabled={member.isCurrentUser}>
          <ListItemIcon sx={{ color: ruby[600] }}><FontAwesomeIcon icon={faUserSlash} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Deactivate" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
      </Menu>
    </>
  );
}

// ── Member row ────────────────────────────────────────────────────────────────

function MemberRow({ member, teams, onMoveToTeam, onActivity, isBuySide = false, isLaunched = true }: {
  member: Member; teams: Team[];
  onMoveToTeam: () => void; onActivity: () => void;
  isBuySide?: boolean;
  isLaunched?: boolean;
}) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}
      sx={{ py: 1, pl: 4, pr: 2, '&:hover': { bgcolor: moondust[50] }, borderRadius: 1,
            opacity: member.status === 'deactivated' ? 0.5 : 1 }}>
      <Avatar sx={{ width: 28, height: 28, bgcolor: moondust[200], color: moondust[700], fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
        {initials(member.name)}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.5}>
          <Typography variant="body2" fontWeight={500}>{member.name}</Typography>
          {member.isCurrentUser && (
            <Typography variant="caption" sx={{ color: moondust[400] }}>(you)</Typography>
          )}
          <StatusChip status={member.status} isBuySide={isBuySide} isLaunched={isLaunched} />
        </Stack>
        <Typography variant="caption" sx={{ color: moondust[500] }}>{member.email}</Typography>
      </Box>
      <MemberMenu member={member} teams={teams} onMoveToTeam={onMoveToTeam} onActivity={onActivity} />
    </Stack>
  );
}

// ── Team 3-dot menu ───────────────────────────────────────────────────────────

function TeamMenu({ onAssignFolders, onEditTeam, onActivity }: {
  onAssignFolders?: () => void;
  onEditTeam?: () => void;
  onActivity?: () => void;
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ color: moondust[400], '&:hover': { color: moondust[700] } }}>
        <FontAwesomeIcon icon={faEllipsisVertical} fontSize={13} />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
        PaperProps={{ elevation: 2, sx: { minWidth: 200, borderRadius: 1.5 } }}>
        <MenuItem onClick={() => { setAnchor(null); onActivity?.(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faClockRotateLeft} fontSize={14} /></ListItemIcon>
          <ListItemText primary="Activity" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={() => setAnchor(null)}>
          <ListItemIcon><FontAwesomeIcon icon={faEye} fontSize={14} /></ListItemIcon>
          <ListItemText primary="View as" secondary="See what this team can see"
            primaryTypographyProps={{ variant: 'body2' }} secondaryTypographyProps={{ variant: 'caption' }} />
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); onAssignFolders?.(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faFolderOpen} fontSize={14} /></ListItemIcon>
          <ListItemText primary="Assign folders" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); onEditTeam?.(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faPencil} fontSize={14} /></ListItemIcon>
          <ListItemText primary="Edit team" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setAnchor(null)} sx={{ color: ruby[600] }}>
          <ListItemIcon sx={{ color: ruby[600] }}><FontAwesomeIcon icon={faTrash} fontSize={14} /></ListItemIcon>
          <ListItemText primary="Remove team" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
      </Menu>
    </>
  );
}

// ── Administrators group ──────────────────────────────────────────────────────

function AdminsGroup({ members, allTeams }: { members: Member[]; allTeams: Team[] }) {
  return (
    <Paper variant="outlined" sx={{ borderColor: moondust[200], overflow: 'hidden', mb: 1.5 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
        <FontAwesomeIcon icon={faShieldHalved} style={{ color: moondust[500], fontSize: 13 }} />
        <Typography variant="caption" fontWeight={600}
          sx={{ color: moondust[600], textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Full administrators
        </Typography>
        <Typography variant="caption" sx={{ color: moondust[400] }}>· {members.length}</Typography>
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" sx={{ color: moondust[400] }}>Full access</Typography>
      </Stack>
      {members.map((m) => (
        <MemberRow key={m.id} member={m} teams={allTeams}
          onMoveToTeam={() => {}}
          onActivity={() => {}} />
      ))}
      <Box sx={{ px: 2, pb: 1.5 }} />
    </Paper>
  );
}

// ── Team group ────────────────────────────────────────────────────────────────

function TeamGroup({ team, onAssignFolders, onEditTeam, onAddPeople, onMemberMove, onMemberActivity, allTeams, side = 'sell', isLaunched = true }: {
  team: Team;
  onAssignFolders?: () => void;
  onEditTeam?: () => void;
  onAddPeople?: () => void;
  onMemberMove?: (member: Member) => void;
  onMemberActivity?: (member: Member) => void;
  allTeams: Team[];
  side?: 'sell' | 'buy';
  isLaunched?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const hasFolders = team.folderCount > 0;
  return (
    <Paper variant="outlined" sx={{ borderColor: moondust[200], overflow: 'hidden', mb: 1.5 }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 1.5, pt: 1.25, pb: 0.75 }}>
        {/* Collapse caret on the left */}
        <IconButton size="small" onClick={() => setCollapsed((c) => !c)}
          sx={{ color: moondust[400], '&:hover': { color: moondust[700] }, p: 0.25, transition: 'transform 0.15s',
                transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
          <FontAwesomeIcon icon={faChevronDown} fontSize={11} />
        </IconButton>

        <FontAwesomeIcon icon={faUsers} style={{ color: moondust[500], fontSize: 13 }} />
        <Typography variant="caption" fontWeight={600}
          sx={{ color: moondust[600], textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {team.name}
        </Typography>
        {/* Member count + add people button */}
        <Stack direction="row" alignItems="center" spacing={0.25}>
          <Typography variant="caption" sx={{ color: moondust[400] }}>· {team.members.length}</Typography>
          {onAddPeople && (
            <Tooltip title="Add people to this team">
              <IconButton size="small" onClick={onAddPeople}
                sx={{ color: moondust[400], '&:hover': { color: topaz[600] }, p: 0.25 }}>
                <FontAwesomeIcon icon={faUserPlus} fontSize={10} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
        <Chip
          label={roleLabel(team.defaultJob)}
          size="small"
          variant="outlined"
          sx={{ fontSize: 10, height: 18, color: moondust[600], borderColor: moondust[200],
            '& .MuiChip-label': { px: 0.75 } }}
        />

        <Box sx={{ flex: 1 }} />

        {/* Folder assign CTA */}
        <Tooltip title={hasFolders ? 'Edit folder access' : 'Assign folder access to this team'}>
          <Stack component="button" direction="row" alignItems="center" spacing={0.5}
            onClick={onAssignFolders}
            sx={{
              border: 'none', background: 'none', cursor: onAssignFolders ? 'pointer' : 'default',
              px: 1, py: 0.375, borderRadius: 1, transition: 'background 0.15s',
              '&:hover': onAssignFolders ? { bgcolor: hasFolders ? moondust[100] : amber[50] } : {},
            }}>
            <FontAwesomeIcon icon={faFolderOpen} style={{ color: hasFolders ? moondust[500] : amber[500], fontSize: 11 }} />
            <Typography variant="caption"
              sx={{ color: hasFolders ? moondust[500] : amber[600], fontWeight: hasFolders ? 400 : 500 }}>
              {hasFolders ? `${team.folderCount} folder${team.folderCount !== 1 ? 's' : ''}` : 'Assign folders'}
            </Typography>
            {!hasFolders && onAssignFolders && (
              <FontAwesomeIcon icon={faPlus} style={{ color: amber[500], fontSize: 10 }} />
            )}
          </Stack>
        </Tooltip>

        {/* Q&A badge if set */}
        {team.qaRole && team.qaRole !== 'none' && (
          <Chip label={team.qaRole === 'question' ? 'Q Team' : 'A Team'} size="small"
            sx={{ height: 18, fontSize: 10, bgcolor: topaz[50], color: topaz[700], border: `1px solid ${topaz[200]}`,
              '& .MuiChip-label': { px: 0.75 } }} />
        )}

        <TeamMenu onAssignFolders={onAssignFolders} onEditTeam={onEditTeam} onActivity={() => {}} />
      </Stack>

      <Collapse in={!collapsed}>
        {team.members.map((m) => (
          <MemberRow key={m.id} member={m} teams={allTeams}
            onMoveToTeam={() => onMemberMove?.(m)}
            onActivity={() => onMemberActivity?.(m)}
            isBuySide={side === 'buy'}
            isLaunched={isLaunched} />
        ))}
        <Box sx={{ pb: 1 }} />
      </Collapse>
    </Paper>
  );
}

// ── Empty sell-teams state ────────────────────────────────────────────────────

function SellTeamsEmpty({ onInvite }: { onInvite: () => void }) {
  return (
    <Paper variant="outlined" sx={{ borderColor: moondust[200], py: 5, px: 3, textAlign: 'center' }}>
      <FontAwesomeIcon icon={faUsers} style={{ fontSize: 24, color: moondust[300], marginBottom: 10 }} />
      <Typography variant="body2" fontWeight={500} sx={{ color: moondust[600], mb: 0.5 }}>
        No sell-side teams yet
      </Typography>
      <Typography variant="caption" sx={{ color: moondust[400], display: 'block', mb: 2 }}>
        Invite your internal deal team members and assign them roles and folder access.
      </Typography>
      <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faPlus} fontSize={11} />}
        onClick={onInvite} sx={{ borderColor: moondust[300], color: moondust[700] }}>
        Invite people
      </Button>
    </Paper>
  );
}

// ── Invite dialog ─────────────────────────────────────────────────────────────

interface InviteDialogProps {
  open: boolean;
  scene: DialogScene;
  interactive?: boolean;
  defaultSide?: 'sell' | 'buy';
  sellTeams?: Team[];
  buyTeams?: Team[];
  onClose: () => void;
  onSubmit?: (result: InviteResult) => void;
}

function InviteDialog({ open, scene, interactive = false, defaultSide = 'sell', sellTeams = [], buyTeams = [], onClose, onSubmit }: InviteDialogProps) {
  const isTodd = !interactive && scene === 'invite-todd';
  const isBuyersScene = !interactive && scene === 'invite-buyers';
  const isBuyMode = defaultSide === 'buy';

  // Final target values for story-step animations
  const targetEmails = isTodd
    ? ['todd.marcus@northsidepartners.com']
    : isBuyersScene
    ? ['mtorres@acmecapital.com', 's.chen@acmecapital.com', 'j.park@acmecapital.com']
    : ['pat.riley@northsidepartners.com', 'rose.chen@northsidepartners.com', 'bree.osullivan@northsidepartners.com'];

  // Target team name for story-step animations (empty for todd — he goes to admin team)
  const targetTeamName = isTodd ? '' : isBuyersScene ? 'Acme Capital Partners' : 'M&A Advisory';

  const [emails, setEmails] = useState(['']);
  const [newTeamJob, setNewTeamJob] = useState<RoleId>(isBuyMode ? 'view-only' : 'limited-admin');
  // For todd story: start with admin selected. Interactive: start empty.
  const [selectedTeamId, setSelectedTeamId] = useState(isTodd ? '__admin__' : '');
  const [newTeamName, setNewTeamName] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const animTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const currentTeams = isBuyMode ? buyTeams : sellTeams;
  const selectedTeam = currentTeams.find((t) => t.id === selectedTeamId);
  const isAdmin = selectedTeamId === '__admin__';

  // Story-step animation: type team name → snap job → type emails
  useEffect(() => {
    animTimers.current.forEach(clearTimeout);
    animTimers.current = [];
    if (!open || interactive) return;

    setEmails(['']);
    setSelectedTeamId(isTodd ? '__admin__' : '');
    setNewTeamName('');
    setNewTeamJob(isBuyMode ? 'view-only' : 'limited-admin');

    const at = (ms: number, fn: () => void) => {
      animTimers.current.push(setTimeout(fn, ms));
    };

    let t = 480;

    if (!isTodd && targetTeamName) {
      // Step 1: select "Create new team…" in the dropdown
      at(t, () => setSelectedTeamId('__new__'));
      t += 220;

      // Step 2: type team name character by character
      for (let c = 1; c <= targetTeamName.length; c++) {
        const slice = targetTeamName.slice(0, c);
        at(t, () => setNewTeamName(slice));
        t += 36;
      }
      t += 380;

      // Step 3: snap job to appropriate role
      const targetJob: RoleId = isBuyersScene ? 'view-only' : 'limited-admin';
      at(t, () => setNewTeamJob(targetJob));
      t += 480;
    }

    // Step 4: type emails
    targetEmails.forEach((email, ei) => {
      for (let c = 1; c <= email.length; c++) {
        const slice = email.slice(0, c);
        const idx = ei;
        at(t, () => setEmails((prev) => { const n = [...prev]; n[idx] = slice; return n; }));
        t += 36;
      }
      t += 260;
      if (ei < targetEmails.length - 1) {
        const capturedEi = ei;
        at(t, () => setEmails((prev) => { const n = [...prev]; if (n.length <= capturedEi + 1) n.push(''); return n; }));
      }
    });

    return () => { animTimers.current.forEach(clearTimeout); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, interactive]);

  const teamHelperText: string | null = selectedTeamId === '__new__'
    ? (newTeamName.trim()
      ? `"${newTeamName}" will be created with 0 folders — you can assign folders after the invitation is sent.`
      : 'You can assign folders after the invitation is sent.')
    : selectedTeam
    ? folderHelperText(selectedTeam.folderCount)
    : null;

  // Auto-add a new row when user fills in an email and blurs or presses Enter
  const handleEmailBlur = (index: number) => {
    if (!interactive) return;
    const val = emails[index].trim();
    if (val && index === emails.length - 1) {
      setEmails((prev) => [...prev, '']);
    }
  };

  const handleEmailKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (!interactive) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = emails[index].trim();
      if (val) {
        setEmails((prev) => {
          const next = [...prev];
          next.splice(index + 1, 0, '');
          return next;
        });
        setTimeout(() => {
          inputRefs.current[index + 1]?.focus();
        }, 0);
      }
    }
  };

  const toggleBulkMode = () => {
    if (bulkMode) {
      const parsed = bulkText.split(/[\n,;]+/).map((e) => e.trim()).filter(Boolean);
      setEmails(parsed.length ? [...parsed, ''] : ['']);
    } else {
      setBulkText(emails.filter((e) => e.trim()).join('\n'));
    }
    setBulkMode((m) => !m);
  };

  const handleSend = () => {
    if (interactive && onSubmit) {
      let validEmails: string[];
      if (bulkMode) {
        validEmails = bulkText.split(/[\n,;]+/).map((e) => e.trim()).filter(Boolean);
      } else {
        validEmails = emails.filter((e) => e.trim());
      }
      if (!validEmails.length) { onClose(); return; }

      const members: Member[] = validEmails.map((email, i) => ({
        id: `m-${Date.now()}-${i}`,
        name: nameFromEmail(email),
        email: email.trim(),
        role: (selectedTeamId === '__new__' ? newTeamJob : (isAdmin ? 'administrator' : (selectedTeam?.defaultJob ?? (isBuyMode ? 'view-only' : 'limited-admin')))) as RoleId,
        status: 'invited' as MemberStatus,
      }));

      onSubmit({
        members,
        side: defaultSide,
        teamId: isAdmin ? '__admin__' : (selectedTeamId === '__new__' ? undefined : (selectedTeamId || undefined)),
        newTeamName: selectedTeamId === '__new__' ? newTeamName.trim() : undefined,
        newTeamJob: selectedTeamId === '__new__' ? newTeamJob : undefined,
      });
    } else {
      onClose();
    }
  };

  const validEmailCount = interactive
    ? (bulkMode
      ? bulkText.split(/[\n,;]+/).filter((e) => e.trim()).length
      : emails.filter((e) => e.trim()).length)
    : emails.length;

  const dialogTitle = isAdmin
    ? (interactive ? 'Invite administrator' : 'Invite co-administrator')
    : isBuyMode ? 'Invite buyer team' : 'Invite seller team';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faUserPlus} style={{ color: moondust[500] }} />
            <Typography variant="h6" fontSize={16} fontWeight={600}>{dialogTitle}</Typography>
          </Stack>
          <IconButton size="small" onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        <Stack spacing={2.5}>
          {/* Email section */}
          <Box>
            <Stack direction="row" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="caption" fontWeight={600} sx={{ color: moondust[600], flex: 1 }}>
                Email addresses
              </Typography>
              {interactive && (
                <Tooltip title={bulkMode ? 'Switch to individual fields' : 'Paste multiple emails at once'}>
                  <IconButton size="small" onClick={toggleBulkMode}
                    sx={{ color: bulkMode ? topaz[600] : moondust[400], p: 0.25, '&:hover': { color: topaz[600] } }}>
                    <FontAwesomeIcon icon={bulkMode ? faList : faAlignLeft} fontSize={12} />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>

            {bulkMode ? (
              <TextField
                multiline
                minRows={3}
                maxRows={8}
                size="small"
                fullWidth
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'One email per line, or comma-separated:\nmtorres@acmecapital.com\ns.chen@acmecapital.com'}
                sx={{ fontFamily: 'monospace', fontSize: 13 }}
              />
            ) : (
              <Stack spacing={1}>
                {emails.map((email, i) => (
                  <Stack key={i} direction="row" alignItems="center" spacing={0.5}>
                    <TextField size="small" fullWidth value={email}
                      inputRef={(el) => { inputRefs.current[i] = el; }}
                      onChange={interactive ? (e) => {
                        const next = [...emails];
                        next[i] = e.target.value;
                        setEmails(next);
                      } : undefined}
                      onBlur={interactive ? () => handleEmailBlur(i) : undefined}
                      onKeyDown={interactive ? (e) => handleEmailKeyDown(e, i) : undefined}
                      InputProps={{
                        readOnly: !interactive,
                        startAdornment: (
                          <Box sx={{ mr: 1, color: moondust[400] }}>
                            <FontAwesomeIcon icon={faEnvelope} fontSize={13} />
                          </Box>
                        ),
                      }}
                    />
                    {interactive && emails.length > 1 && (
                      <IconButton size="small" onClick={() => setEmails(emails.filter((_, j) => j !== i))}
                        sx={{ color: moondust[400], flexShrink: 0 }}>
                        <FontAwesomeIcon icon={faXmark} fontSize={12} />
                      </IconButton>
                    )}
                  </Stack>
                ))}
              </Stack>
            )}
          </Box>

          {/* Team + job */}
          {isAdmin ? (
            <Box>
              <Typography sx={FIELD_LABEL_SX}>Team</Typography>
              <FormControl size="small" fullWidth disabled>
                <Select notched={false} value="full-admin" renderValue={() => 'Full administrators'}
                  sx={{ borderRadius: 2 }}>
                  <MenuItem value="full-admin">Full administrators</MenuItem>
                </Select>
              </FormControl>
              <Typography sx={{ fontSize: '0.75rem', lineHeight: 1.66, letterSpacing: '0.4px', mt: '4px', color: 'text.secondary' }}>
                Administrators have full access to all features and folders.
              </Typography>
            </Box>
          ) : (
            <Box>
              <Typography sx={FIELD_LABEL_SX}>Team</Typography>
              <FormControl size="small" fullWidth>
                <Select
                  notched={false}
                  value={selectedTeamId}
                  displayEmpty
                  onChange={(e) => {
                    if (!interactive) return;
                    const val = e.target.value as string;
                    setSelectedTeamId(val);
                    if (val !== '__new__') setNewTeamName('');
                  }}
                  renderValue={(val) => {
                    if (!val) return <Box component="span" sx={{ color: 'text.disabled' }}>Select a team…</Box>;
                    if (val === '__new__') return 'Create new team…';
                    const team = currentTeams.find((t) => t.id === val);
                    return team?.name ?? val;
                  }}
                  sx={{ borderRadius: 2,
                    '& .MuiSelect-select': { color: selectedTeamId ? 'text.primary' : 'text.disabled' } }}
                >
                  {!isBuyMode && <MenuItem value="__admin__">Full administrators</MenuItem>}
                  {currentTeams.map((t) => (
                    <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
                  ))}
                  <Divider />
                  <MenuItem value="__new__" sx={{ color: topaz[600] }}>
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      <FontAwesomeIcon icon={faPlus} fontSize={11} />
                      <span>Create new team…</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>

              {/* Existing team: job context banner */}
              {selectedTeam && (
                <Stack direction="row" alignItems="center" spacing={0.75}
                  sx={{ mt: 1, px: 1.25, py: 0.75, bgcolor: moondust[50], borderRadius: 1 }}>
                  <FontAwesomeIcon icon={faShieldHalved} style={{ fontSize: 11, color: moondust[400] }} />
                  <Typography variant="caption" sx={{ color: moondust[600] }}>
                    Members of this team get <strong>{roleLabel(selectedTeam.defaultJob)}</strong> access.
                  </Typography>
                </Stack>
              )}

              {/* New team: inline name + job picker */}
              {selectedTeamId === '__new__' && (
                <>
                  <Box sx={{ mt: 1.5 }}>
                    <Typography sx={FIELD_LABEL_SX}>Team name</Typography>
                    <TextField size="small" fullWidth value={newTeamName}
                      onChange={(e) => { if (interactive) setNewTeamName(e.target.value); }}
                      inputProps={{ readOnly: !interactive }}
                      placeholder="e.g. M&A Advisory"
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                  </Box>
                  {newTeamName.trim() && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography sx={FIELD_LABEL_SX}>Job for this team</Typography>
                      <FormControl size="small" fullWidth>
                        <Select notched={false} value={newTeamJob}
                          onChange={(e) => { if (interactive) setNewTeamJob(e.target.value as RoleId); }}
                          renderValue={(val) => roleLabel(val as RoleId)}
                          sx={{ borderRadius: 2 }}>
                          {(isBuyMode ? BUY_ROLES : SELL_ROLES).map((r) => (
                            <MenuItem key={r.id} value={r.id} sx={{ display: 'block', py: 1 }}>
                              <Typography variant="body2" fontWeight={500}>{r.label}</Typography>
                              <Typography variant="caption" sx={{ color: moondust[500] }}>{r.description}</Typography>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  )}
                </>
              )}

              {/* Folder helper text */}
              {teamHelperText && (
                <Typography sx={{ fontSize: '0.75rem', lineHeight: 1.66, letterSpacing: '0.4px', mt: '4px',
                  color: (selectedTeamId === '__new__' || (selectedTeam && selectedTeam.folderCount === 0)) ? amber[700] : 'text.secondary' }}>
                  {teamHelperText}
                </Typography>
              )}
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" onClick={handleSend}
          disabled={interactive && validEmailCount === 0}
          startIcon={<FontAwesomeIcon icon={faEnvelope} />}>
          Send invitation{validEmailCount !== 1 ? 's' : ''}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Story controller (bottom overlay) ─────────────────────────────────────────

interface StoryControllerProps {
  stepIndex: number;
  total: number;
  label: string;
  hint: string;
  isInteractive: boolean;
  onPrev: () => void;
  onNext: () => void;
  onRestart: () => void;
  onSkipToEnd: () => void;
  scenario?: Scenario;
  onScenarioChange?: (s: Scenario) => void;
}

function StoryController({ stepIndex, total, label, hint, isInteractive, onPrev, onNext, onRestart, onSkipToEnd, scenario, onScenarioChange }: StoryControllerProps) {
  const isLast = stepIndex === total - 1;
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1400,
        bgcolor: isInteractive ? 'rgba(20, 80, 20, 0.72)' : 'rgba(20, 20, 20, 0.72)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: 3,
        px: 2,
        pt: isLast && scenario ? 1.5 : 1.25,
        pb: 1.25,
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        minWidth: 420,
        maxWidth: 580,
        userSelect: 'none',
        transition: 'background-color 0.4s ease',
      }}
    >
      {isLast && scenario !== undefined && onScenarioChange && (
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', flexShrink: 0 }}>Scenario</Typography>
          <ToggleButtonGroup
            value={scenario}
            exclusive
            size="small"
            onChange={(_, v) => v && onScenarioChange(v as Scenario)}
            sx={{
              flex: 1,
              '& .MuiToggleButton-root': {
                flex: 1,
                color: 'rgba(255,255,255,0.55)',
                borderColor: 'rgba(255,255,255,0.2)',
                textTransform: 'none',
                fontSize: 11,
                py: 0.4,
                px: 1,
                '&.Mui-selected': {
                  bgcolor: 'rgba(255,255,255,0.18)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
              },
            }}
          >
            <ToggleButton value="empty">Empty state</ToggleButton>
            <ToggleButton value="demo">Demo end</ToggleButton>
            <ToggleButton value="full">Full deal</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      )}
      <Stack direction="row" alignItems="center" gap={1.5}>
      <IconButton size="small" onClick={onPrev} disabled={stepIndex === 0}
        sx={{ color: 'white', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' }, p: 0.5 }}>
        <FontAwesomeIcon icon={faChevronLeft} fontSize={11} />
      </IconButton>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" fontWeight={600} sx={{ display: 'block', color: 'rgba(255,255,255,0.9)', lineHeight: 1.3 }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, lineHeight: 1.3 }}>
          {hint}
        </Typography>
      </Box>

      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
        {Array.from({ length: total }).map((_, i) => (
          <Box key={i} sx={{
            width: i === stepIndex ? 16 : 6,
            height: 6,
            borderRadius: 3,
            bgcolor: i === stepIndex ? 'white' : 'rgba(255,255,255,0.3)',
            transition: 'all 0.25s ease',
          }} />
        ))}
      </Stack>

      {!isLast && (
        <Tooltip title="Skip to end">
          <IconButton size="small" onClick={onSkipToEnd}
            sx={{ color: 'rgba(255,255,255,0.55)', p: 0.5, '&:hover': { color: 'white' } }}>
            <FontAwesomeIcon icon={faForwardFast} fontSize={11} />
          </IconButton>
        </Tooltip>
      )}

      <Tooltip title={isLast ? 'Restart story' : ''}>
        <IconButton size="small" onClick={isLast ? onRestart : onNext}
          sx={{ color: isLast ? 'rgba(255,255,255,0.5)' : 'white', p: 0.5 }}>
          <FontAwesomeIcon icon={isLast ? faArrowRotateLeft : faChevronRight} fontSize={11} />
        </IconButton>
      </Tooltip>
      </Stack>
    </Box>
  );
}

// ── Assign Folders dialog ─────────────────────────────────────────────────────

interface FileNode {
  id: string;
  name: string;
  docCount: number;
  children?: FileNode[];
}

const HELIOS_FILE_TREE: FileNode = {
  id: 'root',
  name: 'File room',
  docCount: 74,
  children: [
    {
      id: 'financials',
      name: '01. Financials',
      docCount: 22,
      children: [
        { id: 'hist-fin', name: '01.01 Historical financials', docCount: 8 },
        {
          id: 'projections',
          name: '01.02 Financial projections',
          docCount: 6,
          children: [
            { id: 'proj-base', name: '01.02.01 Base case', docCount: 3 },
            { id: 'proj-scenarios', name: '01.02.02 Scenario analysis', docCount: 3 },
          ],
        },
        { id: 'tax', name: '01.03 Tax documents', docCount: 8 },
      ],
    },
    {
      id: 'legal',
      name: '02. Legal',
      docCount: 20,
      children: [
        { id: 'corp-docs', name: '02.01 Corporate documents', docCount: 4 },
        {
          id: 'contracts',
          name: '02.02 Material contracts',
          docCount: 12,
          children: [
            {
              id: 'cust-contracts',
              name: '02.02.01 Customer contracts',
              docCount: 8,
              children: [
                { id: 'tier1', name: '02.02.01a Tier 1 accounts', docCount: 4 },
                { id: 'tier2', name: '02.02.01b Tier 2 accounts', docCount: 4 },
              ],
            },
            { id: 'supplier-contracts', name: '02.02.02 Supplier contracts', docCount: 4 },
          ],
        },
        { id: 'ip', name: '02.03 IP & patents', docCount: 4 },
      ],
    },
    {
      id: 'operations',
      name: '03. Operations',
      docCount: 16,
      children: [
        {
          id: 'manufacturing',
          name: '03.01 Manufacturing',
          docCount: 9,
          children: [
            { id: 'mfg-processes', name: '03.01.01 Processes', docCount: 4 },
            { id: 'mfg-qc', name: '03.01.02 Quality control', docCount: 5 },
          ],
        },
        { id: 'supply-chain', name: '03.02 Supply chain', docCount: 7 },
      ],
    },
    {
      id: 'technology',
      name: '04. Technology',
      docCount: 9,
      children: [
        { id: 'product-specs', name: '04.01 Product specifications', docCount: 5 },
        { id: 'rd-pipeline', name: '04.02 R&D pipeline', docCount: 4 },
      ],
    },
    {
      id: 'hr',
      name: '05. HR & people',
      docCount: 5,
      children: [
        { id: 'org-charts', name: '05.01 Org charts', docCount: 2 },
        { id: 'key-employees', name: '05.02 Key employee agreements', docCount: 3 },
      ],
    },
    {
      id: 'esg',
      name: '06. ESG',
      docCount: 2,
      children: [
        { id: 'carbon', name: '06.01 Carbon reporting', docCount: 1 },
        { id: 'esg-compliance', name: '06.02 Compliance', docCount: 1 },
      ],
    },
  ],
};

function getAllNodeIds(node: FileNode): string[] {
  const ids = [node.id];
  if (node.children) {
    for (const child of node.children) ids.push(...getAllNodeIds(child));
  }
  return ids;
}

function getNodeCheckState(node: FileNode, selected: Set<string>): 'checked' | 'indeterminate' | 'unchecked' {
  const allIds = getAllNodeIds(node);
  const count = allIds.filter((id) => selected.has(id)).length;
  if (count === 0) return 'unchecked';
  if (count === allIds.length) return 'checked';
  return 'indeterminate';
}

function toggleNodeSelection(node: FileNode, selected: Set<string>): Set<string> {
  const next = new Set(selected);
  const allIds = getAllNodeIds(node);
  const state = getNodeCheckState(node, selected);
  if (state === 'checked') {
    allIds.forEach((id) => next.delete(id));
  } else {
    allIds.forEach((id) => next.add(id));
  }
  return next;
}

function FolderTreeNode({ node, depth, selected, onToggle, expandedDocs, onToggleDocs, expandedNodes, onToggleExpand }: {
  node: FileNode;
  depth: number;
  selected: Set<string>;
  onToggle: (node: FileNode) => void;
  expandedDocs: Set<string>;
  onToggleDocs: (id: string) => void;
  expandedNodes: Set<string>;
  onToggleExpand: (id: string) => void;
}) {
  const checkState = getNodeCheckState(node, selected);
  const isRoot = depth === 0;
  const hasChildren = (node.children?.length ?? 0) > 0;
  const docsExpanded = expandedDocs.has(node.id);

  return (
    <>
      <Stack direction="row" alignItems="center" className="folder-row"
        sx={{ pl: depth * 2.5 + 0.5, pr: 0.5, py: 0.5, borderRadius: 0.75, '&:hover': { bgcolor: moondust[50] } }}>
        {hasChildren && (
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); onToggleExpand(node.id); }}
            sx={{ p: 0.25, color: moondust[400], '&:hover': { color: moondust[700] },
                  transition: 'transform 0.15s',
                  transform: expandedNodes.has(node.id) ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <FontAwesomeIcon icon={faChevronDown} fontSize={10} />
          </IconButton>
        )}
        {!hasChildren && <Box sx={{ width: 22 }} />}
        <Tooltip title={checkState === 'indeterminate' ? 'Partial access' : ''} placement="top">
          <span>
            <Checkbox
              size="small"
              checked={checkState === 'checked'}
              indeterminate={checkState === 'indeterminate'}
              onChange={() => onToggle(node)}
              sx={{ p: 0.375, mr: 0.25 }}
            />
          </span>
        </Tooltip>
        <FontAwesomeIcon
          icon={isRoot ? faFolderTree : hasChildren ? faFolder : faFolderOpen}
          style={{ fontSize: 13, color: isRoot ? topaz[500] : moondust[500], marginRight: 6, flexShrink: 0 }}
        />
        <Typography variant="body2" sx={{ flex: 1, fontWeight: isRoot ? 600 : 400, fontSize: 13 }}>
          {node.name}
        </Typography>
        <Chip label={node.docCount} size="small"
          sx={{ height: 18, fontSize: 11, bgcolor: moondust[100], color: moondust[600], mr: 0.5,
            '& .MuiChip-label': { px: 0.75 } }} />
        <Tooltip title={docsExpanded ? 'Hide documents' : 'Show documents'}>
          <IconButton size="small" onClick={() => onToggleDocs(node.id)}
            sx={{ p: 0.25, color: docsExpanded ? topaz[500] : moondust[300],
              opacity: docsExpanded ? 1 : 0,
              transition: 'opacity 0.15s',
              '.folder-row:hover &': { opacity: 0.6 },
              '&:hover': { opacity: '1 !important', color: topaz[600] } }}>
            <FontAwesomeIcon icon={faFileLines} fontSize={11} />
          </IconButton>
        </Tooltip>
      </Stack>
      {docsExpanded && node.docCount > 0 && (
        <Box sx={{ pl: depth * 2.5 + 5.5, pr: 1, pb: 0.5 }}>
          {Array.from({ length: node.docCount }).map((_, i) => (
            <Typography key={i} variant="caption"
              sx={{ color: moondust[400], display: 'block', py: 0.125, lineHeight: 1.6 }}>
              {node.name.replace(/^\d+[\d.]*\s+/, '')} — document {i + 1}.pdf
            </Typography>
          ))}
        </Box>
      )}
      {expandedNodes.has(node.id) && node.children?.map((child) => (
        <FolderTreeNode key={child.id} node={child} depth={depth + 1}
          selected={selected} onToggle={onToggle}
          expandedDocs={expandedDocs} onToggleDocs={onToggleDocs}
          expandedNodes={expandedNodes} onToggleExpand={onToggleExpand} />
      ))}
    </>
  );
}

interface AssignFoldersDialogProps {
  open: boolean;
  team: Team | null;
  onClose: () => void;
  onSave: (teamId: string, folderCount: number) => void;
}

function AssignFoldersDialog({ open, team, onClose, onSave }: AssignFoldersDialogProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expandedDocs, setExpandedDocs] = useState<Set<string>>(new Set());
  const [showAllDocs, setShowAllDocs] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(() => {
    return new Set(getAllNodeIds(HELIOS_FILE_TREE));
  });

  useEffect(() => {
    if (open) {
      setSelected(new Set());
      setExpandedDocs(new Set());
      setShowAllDocs(false);
      setExpandedNodes(new Set(getAllNodeIds(HELIOS_FILE_TREE)));
    }
  }, [open]);

  const handleToggleShowAllDocs = () => {
    const next = !showAllDocs;
    setShowAllDocs(next);
    setExpandedDocs(next ? new Set(getAllNodeIds(HELIOS_FILE_TREE)) : new Set());
  };

  const handleToggle = (node: FileNode) => {
    setSelected((prev) => toggleNodeSelection(node, prev));
  };

  const handleToggleDocs = (id: string) => {
    setExpandedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleToggleExpand = (id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectedFolderCount = [...selected].filter((id) => id !== 'root').length;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faFolderTree} style={{ color: moondust[500] }} />
            <Box>
              <Typography variant="h6" fontSize={15} fontWeight={600}>Assign folder access</Typography>
              {team && (
                <Typography variant="caption" sx={{ color: moondust[500] }}>{team.name}</Typography>
              )}
            </Box>
          </Stack>
          <IconButton size="small" onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0.5, pb: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="caption" sx={{ color: moondust[400] }}>
            Checking a folder includes all its subfolders.
          </Typography>
          <FormControlLabel
            control={<Switch size="small" checked={showAllDocs} onChange={handleToggleShowAllDocs} />}
            label={<Typography variant="caption" sx={{ color: moondust[500], whiteSpace: 'nowrap' }}>Show documents</Typography>}
            sx={{ ml: 2, mr: 0, flexShrink: 0 }}
          />
        </Stack>
        <Box sx={{ maxHeight: 380, overflowY: 'auto', border: `1px solid ${moondust[200]}`, borderRadius: 1, p: 0.5 }}>
          <FolderTreeNode
            node={HELIOS_FILE_TREE}
            depth={0}
            selected={selected}
            onToggle={handleToggle}
            expandedDocs={expandedDocs}
            onToggleDocs={handleToggleDocs}
            expandedNodes={expandedNodes}
            onToggleExpand={handleToggleExpand}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, justifyContent: 'space-between' }}>
        <Typography variant="caption" sx={{ color: moondust[500] }}>
          {selectedFolderCount === 0
            ? 'No folders selected'
            : `${selectedFolderCount} folder${selectedFolderCount !== 1 ? 's' : ''} selected`}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
          <Button variant="contained" onClick={() => { if (team) onSave(team.id, selectedFolderCount); }}>
            Save access
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

// ── Move to team dialog ───────────────────────────────────────────────────────

interface MoveToTeamDialogProps {
  open: boolean;
  member: Member | null;
  teams: Team[];
  onClose: () => void;
}

function MoveToTeamDialog({ open, member, teams, onClose }: MoveToTeamDialogProps) {
  const [selectedTeamId, setSelectedTeamId] = useState('');
  useEffect(() => { if (open) setSelectedTeamId(''); }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faArrowRightArrowLeft} style={{ color: moondust[500] }} />
            <Typography variant="h6" fontSize={15} fontWeight={600}>Move to team</Typography>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
        {member && (
          <Typography variant="caption" sx={{ color: moondust[500] }}>{member.name}</Typography>
        )}
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <RadioGroup value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
          {teams.map((t) => (
            <FormControlLabel key={t.id} value={t.id} control={<Radio size="small" />}
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="body2">{t.name}</Typography>
                  <Typography variant="caption" sx={{ color: moondust[400] }}>
                    · {t.members.length} member{t.members.length !== 1 ? 's' : ''}
                  </Typography>
                </Stack>
              }
            />
          ))}
        </RadioGroup>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" disabled={!selectedTeamId} onClick={onClose}>Move</Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Activity dialog ───────────────────────────────────────────────────────────

interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  time: string;
  icon: typeof faFileLines;
}

interface ActivityDialogProps {
  open: boolean;
  name: string;
  isTeam?: boolean;
  onClose: () => void;
}

const MEMBER_ACTIVITIES: ActivityEntry[] = [
  { id: 'a1', action: 'Opened document', target: 'Annual Report FY2023.pdf', time: '2 hours ago', icon: faFileLines },
  { id: 'a2', action: 'Browsed folder', target: '01.02 Financial projections', time: '2 hours ago', icon: faFolder },
  { id: 'a3', action: 'Downloaded document', target: 'Q3 Management Accounts.xlsx', time: '5 hours ago', icon: faFileLines },
  { id: 'a4', action: 'Opened document', target: 'IP Portfolio Summary.pdf', time: 'Yesterday', icon: faFileLines },
  { id: 'a5', action: 'Browsed folder', target: '02.03 IP & patents', time: 'Yesterday', icon: faFolder },
  { id: 'a6', action: 'Opened document', target: 'Customer Contract — Tier 1.pdf', time: '2 days ago', icon: faFileLines },
  { id: 'a7', action: 'Browsed folder', target: '02.02.01 Customer contracts', time: '2 days ago', icon: faFolder },
  { id: 'a8', action: 'Session started', target: 'Data room access', time: '3 days ago', icon: faUserCheck },
];

function ActivityDialog({ open, name, onClose }: ActivityDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faClockRotateLeft} style={{ color: moondust[500] }} />
            <Box>
              <Typography variant="h6" fontSize={15} fontWeight={600}>Activity</Typography>
              <Typography variant="caption" sx={{ color: moondust[500] }}>{name}</Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0, pb: 0 }}>
        <Stack spacing={0}>
          {MEMBER_ACTIVITIES.map((entry, i) => (
            <Stack key={entry.id} direction="row" spacing={1.5} alignItems="flex-start"
              sx={{ py: 1.25, borderBottom: i < MEMBER_ACTIVITIES.length - 1 ? `1px solid ${moondust[100]}` : 'none' }}>
              <Box sx={{ width: 28, height: 28, bgcolor: moondust[100], borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: 0.125 }}>
                <FontAwesomeIcon icon={entry.icon} style={{ fontSize: 12, color: moondust[500] }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500}>{entry.action}</Typography>
                <Typography variant="caption" sx={{ color: moondust[500] }}>{entry.target}</Typography>
              </Box>
              <Typography variant="caption" sx={{ color: moondust[400], flexShrink: 0 }}>{entry.time}</Typography>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Edit team dialog ──────────────────────────────────────────────────────────

interface EditTeamDialogProps {
  open: boolean;
  team: Team | null;
  onClose: () => void;
  onSave: (teamId: string, name: string, qaRole: 'question' | 'answer' | 'none') => void;
}

function EditTeamDialog({ open, team, onClose, onSave }: EditTeamDialogProps) {
  const [name, setName] = useState('');
  const [qaRole, setQaRole] = useState<'question' | 'answer' | 'none'>('none');

  useEffect(() => {
    if (open && team) {
      setName(team.name);
      setQaRole(team.qaRole ?? 'none');
    }
  }, [open, team]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faPencil} style={{ color: moondust[500] }} />
            <Typography variant="h6" fontSize={15} fontWeight={600}>Edit team</Typography>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Stack spacing={2.5}>
          <TextField label="Team name" size="small" fullWidth value={name} onChange={(e) => setName(e.target.value)} />

          <Box>
            <Typography variant="caption" fontWeight={600} sx={{ color: moondust[600], display: 'block', mb: 1 }}>
              Q&A role
            </Typography>
            <RadioGroup value={qaRole} onChange={(e) => setQaRole(e.target.value as typeof qaRole)}>
              <FormControlLabel value="none" control={<Radio size="small" />}
                label={<Stack><Typography variant="body2">No Q&A role</Typography><Typography variant="caption" sx={{ color: moondust[500] }}>Team cannot submit or answer questions</Typography></Stack>} />
              <FormControlLabel value="question" control={<Radio size="small" />}
                label={<Stack><Typography variant="body2">Question team</Typography><Typography variant="caption" sx={{ color: moondust[500] }}>Can submit questions to the sell side</Typography></Stack>} />
              <FormControlLabel value="answer" control={<Radio size="small" />}
                label={<Stack><Typography variant="body2">Answer team</Typography><Typography variant="caption" sx={{ color: moondust[500] }}>Responsible for responding to buyer questions</Typography></Stack>} />
            </RadioGroup>
          </Box>

          {team && team.members.length > 0 && (
            <Box>
              <Typography variant="caption" fontWeight={600} sx={{ color: moondust[600], display: 'block', mb: 0.5 }}>
                Roster · {team.members.length}
              </Typography>
              <Paper variant="outlined" sx={{ borderColor: moondust[200], maxHeight: 200, overflowY: 'auto' }}>
                {team.members.map((m, i) => (
                  <Stack key={m.id} direction="row" alignItems="center" spacing={1.5}
                    sx={{ px: 2, py: 1, borderBottom: i < team.members.length - 1 ? `1px solid ${moondust[100]}` : 'none',
                          opacity: m.status === 'deactivated' ? 0.5 : 1 }}>
                    <Avatar sx={{ width: 24, height: 24, bgcolor: moondust[200], color: moondust[700], fontSize: 10, fontWeight: 600 }}>
                      {initials(m.name)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontSize={12}>{m.name}</Typography>
                      <Typography variant="caption" sx={{ color: moondust[500] }}>{m.email}</Typography>
                    </Box>
                    <Chip label={roleLabel(m.role)} size="small" variant="outlined"
                      sx={{ fontSize: 10, height: 18, color: moondust[600], borderColor: moondust[300] }} />
                    <StatusChip status={m.status} />
                  </Stack>
                ))}
              </Paper>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" disabled={!name.trim()}
          onClick={() => { if (team) onSave(team.id, name.trim(), qaRole); onClose(); }}>
          Save changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Launch confirm dialog ─────────────────────────────────────────────────────

function LaunchConfirmDialog({ open, onClose, onConfirm }: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faRocketLaunch} style={{ color: topaz[600] }} />
            <Typography variant="h6" fontSize={15} fontWeight={600}>Launch project</Typography>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Typography variant="body2" sx={{ color: moondust[700], mb: 1.5 }}>
          Launching Helios Climate Systems will make the data room live and immediately send invitations to all buy-side participants.
        </Typography>
        <Typography variant="body2" sx={{ color: moondust[500] }}>
          This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" onClick={() => { onConfirm(); onClose(); }}
          startIcon={<FontAwesomeIcon icon={faRocketLaunch} fontSize={12} />}
          sx={{ bgcolor: topaz[600], '&:hover': { bgcolor: topaz[700] } }}>
          Launch
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function PeopleTab() {
  const [stepIndex, setStepIndex] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [manualDialogOpen, setManualDialogOpen] = useState(false);
  const [assignFoldersTeamId, setAssignFoldersTeamId] = useState<string | null>(null);
  const [liveState, setLiveState] = useState<PeopleState | null>(null);
  const [scenario, setScenario] = useState<Scenario>('demo');
  const [moveToTeamMember, setMoveToTeamMember] = useState<Member | null>(null);
  const [activityTarget, setActivityTarget] = useState<{ name: string; isTeam: boolean } | null>(null);
  const [editTeamId, setEditTeamId] = useState<string | null>(null);
  const [launchConfirmOpen, setLaunchConfirmOpen] = useState(false);

  const step = STEPS[stepIndex];
  const isInteractive = stepIndex === STEPS.length - 1;
  const isLaunched = isInteractive && scenario === 'full';

  useEffect(() => {
    if (isInteractive && !liveState) {
      setLiveState(JSON.parse(JSON.stringify(STATE_BUY_RESULT)));
    }
  }, [isInteractive, liveState]);

  useEffect(() => {
    setSubTab(step.tab);
  }, [step.tab]);

  const effectivePeople: PeopleState = (isInteractive && liveState) ? liveState : step.state;

  const goNext = useCallback(() => {
    setManualDialogOpen(false);
    setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
  }, []);

  const goPrev = useCallback(() => {
    setManualDialogOpen(false);
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  const skipToEnd = useCallback(() => {
    setManualDialogOpen(false);
    setStepIndex(STEPS.length - 1);
    setScenario('demo');
    setLiveState(JSON.parse(JSON.stringify(STATE_BUY_RESULT)));
  }, []);

  const handleInviteSubmit = useCallback((result: InviteResult) => {
    setLiveState((prev) => {
      if (!prev) return prev;
      const next: PeopleState = JSON.parse(JSON.stringify(prev));

      if (result.side === 'sell') {
        if (result.teamId === '__admin__') {
          const admins = result.members.map((m) => ({ ...m, role: 'administrator' as RoleId }));
          next.administrators.push(...admins);
        } else if (!result.teamId && result.newTeamName) {
          const job = result.newTeamJob ?? 'limited-admin';
          next.sellTeams.push({
            id: `team-${Date.now()}`,
            name: result.newTeamName,
            defaultJob: job,
            members: result.members.map((m) => ({ ...m, role: job })),
            folderCount: 0,
          });
        } else if (result.teamId) {
          const team = next.sellTeams.find((t) => t.id === result.teamId);
          if (team) team.members.push(...result.members.map((m) => ({ ...m, role: team.defaultJob })));
        }
      } else {
        if (!result.teamId && result.newTeamName) {
          const job = result.newTeamJob ?? 'view-only';
          next.buyTeams.push({
            id: `team-${Date.now()}`,
            name: result.newTeamName,
            defaultJob: job,
            members: result.members.map((m) => ({ ...m, role: job })),
            folderCount: 0,
          });
        } else if (result.teamId) {
          const team = next.buyTeams.find((t) => t.id === result.teamId);
          if (team) team.members.push(...result.members.map((m) => ({ ...m, role: team.defaultJob })));
        }
      }

      return next;
    });
    setManualDialogOpen(false);
  }, []);

  const handleAssignFolders = useCallback((teamId: string, folderCount: number) => {
    setLiveState((prev) => {
      if (!prev) return prev;
      const next: PeopleState = JSON.parse(JSON.stringify(prev));
      const sellTeam = next.sellTeams.find((t) => t.id === teamId);
      if (sellTeam) { sellTeam.folderCount = folderCount; return next; }
      const buyTeam = next.buyTeams.find((t) => t.id === teamId);
      if (buyTeam) buyTeam.folderCount = folderCount;
      return next;
    });
    setAssignFoldersTeamId(null);
  }, []);

  const handleEditTeam = useCallback((teamId: string, name: string, qaRole: 'question' | 'answer' | 'none') => {
    setLiveState((prev) => {
      if (!prev) return prev;
      const next: PeopleState = JSON.parse(JSON.stringify(prev));
      const sellTeam = next.sellTeams.find((t) => t.id === teamId);
      if (sellTeam) { sellTeam.name = name; sellTeam.qaRole = qaRole; return next; }
      const buyTeam = next.buyTeams.find((t) => t.id === teamId);
      if (buyTeam) { buyTeam.name = name; buyTeam.qaRole = qaRole; }
      return next;
    });
    setEditTeamId(null);
  }, []);

  const handleScenarioChange = useCallback((s: Scenario) => {
    setScenario(s);
    if (s === 'empty') {
      setLiveState(JSON.parse(JSON.stringify(STATE_EMPTY)));
      setSubTab(0);
    } else if (s === 'demo') {
      setLiveState(JSON.parse(JSON.stringify(STATE_BUY_RESULT)));
      setSubTab(0);
    } else {
      setLiveState(JSON.parse(JSON.stringify(STATE_FULL_DEAL)));
      setSubTab(0);
    }
  }, []);

  const dialogScene: DialogScene = manualDialogOpen
    ? (subTab === 1 ? 'invite-buyers' : 'invite-team')
    : step.dialog;
  const dialogOpen = Boolean(dialogScene);

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      projectName="Helios Climate Systems"
      user={{ name: 'Sean Kwon', initials: 'SK' }}
    >
      <Box sx={{ px: 3, pt: 3, pb: 0 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography variant="h5" fontWeight={700} sx={{ color: moondust[900] }}>People</Typography>
              {isLaunched ? (
                <Chip
                  size="small"
                  icon={<FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 10, color: topaz[600] }} />}
                  label="Live"
                  sx={{ bgcolor: topaz[50], color: topaz[700], border: `1px solid ${topaz[200]}`, fontWeight: 500, fontSize: 12, height: 22,
                    '& .MuiChip-icon': { ml: 0.75 } }}
                />
              ) : (
                <Chip
                  size="small"
                  label="Pre-launch"
                  onClick={isInteractive ? () => setLaunchConfirmOpen(true) : undefined}
                  sx={{ bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}`, fontWeight: 500, fontSize: 12, height: 22,
                    cursor: isInteractive ? 'pointer' : 'default',
                    '&:hover': isInteractive ? { bgcolor: amber[100] } : {} }}
                />
              )}
            </Stack>
            <Typography variant="body2" sx={{ color: moondust[500], mt: 0.25 }}>
              Manage who has access to Helios Climate Systems and what they can do.
            </Typography>
          </Box>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ flexShrink: 0 }}>
            <Tooltip title="Job settings">
              <IconButton size="small"
                sx={{ color: moondust[500], border: `1px solid ${moondust[200]}`, borderRadius: 1 }}>
                <FontAwesomeIcon icon={faGear} fontSize={14} />
              </IconButton>
            </Tooltip>
            <Button variant="contained" size="small"
              startIcon={<FontAwesomeIcon icon={faUserPlus} fontSize={12} />}
              sx={{ textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
              onClick={() => setManualDialogOpen(true)}>
              Invite people
            </Button>
          </Stack>
        </Stack>

        <Tabs value={subTab} onChange={(_, v) => setSubTab(v)}
          sx={{ mt: 2, borderBottom: `1px solid ${moondust[200]}` }}>
          <Tab label="Seller teams" sx={{ textTransform: 'none', fontWeight: 500, fontSize: 14 }} />
          <Tab label="Buyer teams" sx={{ textTransform: 'none', fontWeight: 500, fontSize: 14 }} />
        </Tabs>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2, pb: 10 }}>
        {subTab === 0 && (
          <Box>
            <AdminsGroup
              members={effectivePeople.administrators}
              allTeams={[...effectivePeople.sellTeams, ...effectivePeople.buyTeams]}
            />
            {effectivePeople.sellTeams.length > 0
              ? effectivePeople.sellTeams.map((t) => (
                  <TeamGroup key={t.id} team={t}
                    allTeams={[...effectivePeople.sellTeams, ...effectivePeople.buyTeams]}
                    onAssignFolders={isInteractive ? () => setAssignFoldersTeamId(t.id) : undefined}
                    onEditTeam={isInteractive ? () => setEditTeamId(t.id) : undefined}
                    onAddPeople={isInteractive ? () => setManualDialogOpen(true) : undefined}
                    onMemberMove={isInteractive ? (m) => setMoveToTeamMember(m) : undefined}
                    onMemberActivity={isInteractive ? (m) => setActivityTarget({ name: m.name, isTeam: false }) : undefined}
                    side="sell"
                    isLaunched={isLaunched}
                  />
                ))
              : <SellTeamsEmpty onInvite={() => setManualDialogOpen(true)} />
            }
          </Box>
        )}
        {subTab === 1 && (
          <Box>
            {effectivePeople.buyTeams.length > 0
              ? effectivePeople.buyTeams.map((t) => (
                  <TeamGroup key={t.id} team={t}
                    allTeams={[...effectivePeople.sellTeams, ...effectivePeople.buyTeams]}
                    onAssignFolders={isInteractive ? () => setAssignFoldersTeamId(t.id) : undefined}
                    onEditTeam={isInteractive ? () => setEditTeamId(t.id) : undefined}
                    onAddPeople={isInteractive ? () => setManualDialogOpen(true) : undefined}
                    onMemberMove={isInteractive ? (m) => setMoveToTeamMember(m) : undefined}
                    onMemberActivity={isInteractive ? (m) => setActivityTarget({ name: m.name, isTeam: false }) : undefined}
                    side="buy"
                    isLaunched={isLaunched}
                  />
                ))
              : (
                <Paper variant="outlined" sx={{ borderColor: moondust[200], py: 5, px: 3, textAlign: 'center' }}>
                  <FontAwesomeIcon icon={faUsers} style={{ fontSize: 24, color: moondust[300], marginBottom: 10 }} />
                  <Typography variant="body2" fontWeight={500} sx={{ color: moondust[600], mb: 0.5 }}>
                    No buy-side teams yet
                  </Typography>
                  <Typography variant="caption" sx={{ color: moondust[400], display: 'block', mb: 2 }}>
                    Invite prospective buyers to review your materials.
                  </Typography>
                  <Button size="small" variant="outlined"
                    startIcon={<FontAwesomeIcon icon={faPlus} fontSize={11} />}
                    onClick={() => setManualDialogOpen(true)}
                    sx={{ borderColor: moondust[300], color: moondust[700] }}>
                    Invite people
                  </Button>
                </Paper>
              )
            }
          </Box>
        )}
      </Box>

      <InviteDialog
        key={dialogScene ?? (manualDialogOpen ? 'manual' : 'closed')}
        open={dialogOpen}
        scene={dialogScene}
        interactive={isInteractive && manualDialogOpen}
        defaultSide={subTab === 0 ? 'sell' : 'buy'}
        sellTeams={effectivePeople.sellTeams}
        buyTeams={effectivePeople.buyTeams}
        onClose={() => {
          if (manualDialogOpen) {
            setManualDialogOpen(false);
          } else {
            goNext();
          }
        }}
        onSubmit={isInteractive ? handleInviteSubmit : undefined}
      />

      <AssignFoldersDialog
        open={Boolean(assignFoldersTeamId)}
        team={assignFoldersTeamId ? [...effectivePeople.sellTeams, ...effectivePeople.buyTeams].find((t) => t.id === assignFoldersTeamId) ?? null : null}
        onClose={() => setAssignFoldersTeamId(null)}
        onSave={handleAssignFolders}
      />

      <MoveToTeamDialog
        open={Boolean(moveToTeamMember)}
        member={moveToTeamMember}
        teams={[...effectivePeople.sellTeams, ...effectivePeople.buyTeams]}
        onClose={() => setMoveToTeamMember(null)}
      />

      <LaunchConfirmDialog
        open={launchConfirmOpen}
        onClose={() => setLaunchConfirmOpen(false)}
        onConfirm={() => handleScenarioChange('full')}
      />

      <ActivityDialog
        open={Boolean(activityTarget)}
        name={activityTarget?.name ?? ''}
        isTeam={activityTarget?.isTeam}
        onClose={() => setActivityTarget(null)}
      />

      <EditTeamDialog
        open={Boolean(editTeamId)}
        team={editTeamId ? [...effectivePeople.sellTeams, ...effectivePeople.buyTeams].find((t) => t.id === editTeamId) ?? null : null}
        onClose={() => setEditTeamId(null)}
        onSave={handleEditTeam}
      />

      <StoryController
        stepIndex={stepIndex}
        total={STEPS.length}
        label={step.label}
        hint={step.hint}
        isInteractive={isInteractive}
        onPrev={goPrev}
        onNext={goNext}
        onRestart={() => {
          setManualDialogOpen(false);
          setAssignFoldersTeamId(null);
          setMoveToTeamMember(null);
          setActivityTarget(null);
          setEditTeamId(null);
          setLiveState(null);
          setScenario('demo');
          setStepIndex(0);
        }}
        onSkipToEnd={skipToEnd}
        scenario={isInteractive ? scenario : undefined}
        onScenarioChange={isInteractive ? handleScenarioChange : undefined}
      />
    </DatasitePrototypeShell>
  );
}
