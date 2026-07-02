import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  InputAdornment,
  ListItemIcon,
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
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAlignLeft,
  faArrowDownToLine,
  faArrowRightArrowLeft,
  faChevronDown,
  faChevronLeft,
  faChevronUp,
  faForwardFast,
  faCircleCheck,
  faClockRotateLeft,
  faComments,
  faEllipsisVertical,
  faEnvelope,
  faEye,
  faEyeSlash,
  faFileLines,
  faFolder,
  faFolderOpen,
  faFolderTree,
  faGear,
  faList,
  faMagnifyingGlass,
  faPencil,
  faPlus,
  faShieldHalved,
  faTableColumns,
  faTrash,
  faUser,
  faUserCheck,
  faUserPlus,
  faUsers,
  faUserSlash,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { DatasitePrototypeShell } from '~/shared';
import { moondust, topaz, amber, ruby } from '~/theme/halo/theme';

// ── Types ──────────────────────────────────────────────────────────────────────

type RoleId =
  | 'administrator'
  | 'limited-admin'
  | 'doc-processing'
  | 'upload-only'
  | 'view-only'
  | 'download'
  | 'reviewer';

type MemberStatus = 'active' | 'invited' | 'deactivated';

interface Member {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  status: MemberStatus;
  isCurrentUser?: boolean;
  teamId: string;
  teamName: string;
}

interface Team {
  id: string;
  name: string;
  defaultJob: RoleId;
  members: Member[];
  folderCount: number;
  qaDisplayName?: string; // anonymized name shown to sell-side in Q&A; buy teams only
}

// ── Team data ──────────────────────────────────────────────────────────────────

const SELL_TEAMS: Team[] = [
  {
    id: 'admins', name: 'Full administrators', defaultJob: 'administrator', folderCount: 0,
    members: [
      { id: 'sean', name: 'Sean Kwon', email: 'sean.kwon@northsidepartners.com', role: 'administrator', status: 'active', isCurrentUser: true, teamId: 'admins', teamName: 'Full administrators' },
      { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator', status: 'active', teamId: 'admins', teamName: 'Full administrators' },
    ],
  },
  {
    id: 'ma-advisory', name: 'M&A Advisory', defaultJob: 'limited-admin', folderCount: 8,
    members: [
      { id: 'pat', name: 'Pat Riley', email: 'pat.riley@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
      { id: 'rose', name: 'Rose Chen', email: 'rose.chen@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
      { id: 'bree', name: "Bree O'Sullivan", email: 'bree.osullivan@northsidepartners.com', role: 'limited-admin', status: 'invited', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
    ],
  },
  {
    id: 'legal', name: 'Legal & Compliance', defaultJob: 'doc-processing', folderCount: 5,
    members: [
      { id: 'sandra', name: 'Sandra Mills', email: 's.mills@northsidepartners.com', role: 'doc-processing', status: 'active', teamId: 'legal', teamName: 'Legal & Compliance' },
      { id: 'felix', name: 'Felix Wagner', email: 'f.wagner@northsidepartners.com', role: 'doc-processing', status: 'active', teamId: 'legal', teamName: 'Legal & Compliance' },
    ],
  },
];

const BUY_TEAMS: Team[] = [
  {
    id: 'acme', name: 'Acme Capital Partners', defaultJob: 'reviewer', folderCount: 6, qaDisplayName: 'Party A',
    members: [
      { id: 'michael', name: 'Michael Torres', email: 'mtorres@acmecapital.com', role: 'reviewer', status: 'active', teamId: 'acme', teamName: 'Acme Capital Partners' },
      { id: 'sarah', name: 'Sarah Chen', email: 's.chen@acmecapital.com', role: 'reviewer', status: 'active', teamId: 'acme', teamName: 'Acme Capital Partners' },
      { id: 'james', name: 'James Park', email: 'j.park@acmecapital.com', role: 'reviewer', status: 'invited', teamId: 'acme', teamName: 'Acme Capital Partners' },
    ],
  },
  {
    id: 'vertex', name: 'Vertex Equity Group', defaultJob: 'reviewer', folderCount: 4, qaDisplayName: 'Party B',
    members: [
      { id: 'leo', name: 'Leo Dubois', email: 'l.dubois@vertexequity.com', role: 'reviewer', status: 'active', teamId: 'vertex', teamName: 'Vertex Equity Group' },
      { id: 'mia', name: 'Mia Hoffman', email: 'm.hoffman@vertexequity.com', role: 'reviewer', status: 'active', teamId: 'vertex', teamName: 'Vertex Equity Group' },
    ],
  },
  {
    id: 'meridian', name: 'Meridian Growth Fund', defaultJob: 'reviewer', folderCount: 3,
    members: [
      { id: 'claire', name: 'Claire Beaumont', email: 'c.beaumont@meridiangrowth.com', role: 'reviewer', status: 'active', teamId: 'meridian', teamName: 'Meridian Growth Fund' },
      { id: 'ethan', name: 'Ethan Brooks', email: 'e.brooks@meridiangrowth.com', role: 'reviewer', status: 'invited', teamId: 'meridian', teamName: 'Meridian Growth Fund' },
    ],
  },
];


// ── Walkthrough scenes ─────────────────────────────────────────────────────────

type Scenario = 'empty' | 'demo' | 'full';
type WalkthroughDialogScene = 'invite-sell-admin' | 'invite-sell-team' | 'invite-buy' | null;

interface SceneState {
  sellTeams: Team[];
  buyTeams: Team[];
}

const SEAN_MEMBER: Member = {
  id: 'sean', name: 'Sean Kwon', email: 'sean.kwon@northsidepartners.com',
  role: 'administrator', status: 'active', isCurrentUser: true,
  teamId: 'admins', teamName: 'Full administrators',
};

const SCENE_EMPTY: SceneState = {
  sellTeams: [{ id: 'admins', name: 'Full administrators', defaultJob: 'administrator', folderCount: 0, members: [SEAN_MEMBER] }],
  buyTeams: [],
};

const SCENE_SELL_ADMIN: SceneState = {
  sellTeams: [{
    id: 'admins', name: 'Full administrators', defaultJob: 'administrator', folderCount: 0,
    members: [
      SEAN_MEMBER,
      { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator', status: 'invited', teamId: 'admins', teamName: 'Full administrators' },
    ],
  }],
  buyTeams: [],
};

const SCENE_SELL_TEAM: SceneState = {
  sellTeams: [
    SCENE_SELL_ADMIN.sellTeams[0],
    {
      id: 'ma-advisory', name: 'M&A Advisory', defaultJob: 'limited-admin', folderCount: 0,
      members: [
        { id: 'pat', name: 'Pat Riley', email: 'pat.riley@northsidepartners.com', role: 'limited-admin', status: 'invited', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
        { id: 'rose', name: 'Rose Chen', email: 'rose.chen@northsidepartners.com', role: 'limited-admin', status: 'invited', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
        { id: 'bree', name: "Bree O'Sullivan", email: 'bree.osullivan@northsidepartners.com', role: 'limited-admin', status: 'invited', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
      ],
    },
  ],
  buyTeams: [],
};

const SCENE_BUY_READY: SceneState = {
  sellTeams: SCENE_SELL_TEAM.sellTeams,
  // Only Acme — the one we just invited via the dialog. Vertex/Meridian live in SCENE_FULL_DEAL.
  buyTeams: [
    { id: 'acme', name: 'Acme Capital Partners', defaultJob: 'reviewer', folderCount: 0, qaDisplayName: 'Party A',
      members: [
        { id: 'michael', name: 'Michael Torres', email: 'mtorres@acmecapital.com', role: 'reviewer', status: 'invited', teamId: 'acme', teamName: 'Acme Capital Partners' },
        { id: 'sarah', name: 'Sarah Chen', email: 's.chen@acmecapital.com', role: 'reviewer', status: 'invited', teamId: 'acme', teamName: 'Acme Capital Partners' },
      ],
    },
  ],
};

const SCENE_FULL_DEAL: SceneState = {
  sellTeams: [
    { id: 'admins', name: 'Full administrators', defaultJob: 'administrator', folderCount: 0,
      members: [
        SEAN_MEMBER,
        { id: 'todd', name: 'Todd Marcus', email: 'todd.marcus@northsidepartners.com', role: 'administrator', status: 'active', teamId: 'admins', teamName: 'Full administrators' },
        { id: 'elena', name: 'Elena Vasquez', email: 'e.vasquez@northsidepartners.com', role: 'administrator', status: 'active', teamId: 'admins', teamName: 'Full administrators' },
      ],
    },
    { id: 'ma-advisory', name: 'M&A Advisory', defaultJob: 'limited-admin', folderCount: 8,
      members: [
        { id: 'pat', name: 'Pat Riley', email: 'pat.riley@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
        { id: 'rose', name: 'Rose Chen', email: 'rose.chen@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
        { id: 'bree', name: "Bree O'Sullivan", email: 'bree.osullivan@northsidepartners.com', role: 'limited-admin', status: 'invited', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
        { id: 'derek', name: 'Derek Huang', email: 'd.huang@northsidepartners.com', role: 'doc-processing', status: 'deactivated', teamId: 'ma-advisory', teamName: 'M&A Advisory' },
      ],
    },
    { id: 'legal', name: 'Legal & Compliance', defaultJob: 'doc-processing', folderCount: 5,
      members: [
        { id: 'sandra', name: 'Sandra Mills', email: 's.mills@northsidepartners.com', role: 'doc-processing', status: 'active', teamId: 'legal', teamName: 'Legal & Compliance' },
        { id: 'felix', name: 'Felix Wagner', email: 'f.wagner@northsidepartners.com', role: 'doc-processing', status: 'active', teamId: 'legal', teamName: 'Legal & Compliance' },
        { id: 'nadia', name: 'Nadia Petrov', email: 'n.petrov@northsidepartners.com', role: 'upload-only', status: 'invited', teamId: 'legal', teamName: 'Legal & Compliance' },
      ],
    },
    { id: 'finance', name: 'Finance & Accounting', defaultJob: 'limited-admin', folderCount: 6,
      members: [
        { id: 'cam', name: 'Cameron Lee', email: 'c.lee@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'finance', teamName: 'Finance & Accounting' },
        { id: 'priya', name: 'Priya Nair', email: 'p.nair@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'finance', teamName: 'Finance & Accounting' },
        { id: 'oliver', name: 'Oliver Braun', email: 'o.braun@northsidepartners.com', role: 'doc-processing', status: 'deactivated', teamId: 'finance', teamName: 'Finance & Accounting' },
      ],
    },
    { id: 'exec', name: 'Executive Leadership', defaultJob: 'limited-admin', folderCount: 12,
      members: [
        { id: 'diana', name: 'Diana Cross', email: 'd.cross@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'exec', teamName: 'Executive Leadership' },
        { id: 'raj', name: 'Raj Sharma', email: 'r.sharma@northsidepartners.com', role: 'limited-admin', status: 'active', teamId: 'exec', teamName: 'Executive Leadership' },
      ],
    },
  ],
  buyTeams: [
    { id: 'acme', name: 'Acme Capital Partners', defaultJob: 'reviewer', folderCount: 6, qaDisplayName: 'Party A',
      members: [
        { id: 'michael', name: 'Michael Torres', email: 'mtorres@acmecapital.com', role: 'reviewer', status: 'active', teamId: 'acme', teamName: 'Acme Capital Partners' },
        { id: 'sarah', name: 'Sarah Chen', email: 's.chen@acmecapital.com', role: 'reviewer', status: 'active', teamId: 'acme', teamName: 'Acme Capital Partners' },
        { id: 'james', name: 'James Park', email: 'j.park@acmecapital.com', role: 'reviewer', status: 'invited', teamId: 'acme', teamName: 'Acme Capital Partners' },
        { id: 'nina', name: 'Nina Patel', email: 'n.patel@acmecapital.com', role: 'reviewer', status: 'invited', teamId: 'acme', teamName: 'Acme Capital Partners' },
      ],
    },
    { id: 'vertex', name: 'Vertex Equity Group', defaultJob: 'reviewer', folderCount: 4, qaDisplayName: 'Party B',
      members: [
        { id: 'leo', name: 'Leo Dubois', email: 'l.dubois@vertexequity.com', role: 'reviewer', status: 'active', teamId: 'vertex', teamName: 'Vertex Equity Group' },
        { id: 'mia', name: 'Mia Hoffman', email: 'm.hoffman@vertexequity.com', role: 'reviewer', status: 'active', teamId: 'vertex', teamName: 'Vertex Equity Group' },
        { id: 'hugo', name: 'Hugo Fischer', email: 'h.fischer@vertexequity.com', role: 'reviewer', status: 'deactivated', teamId: 'vertex', teamName: 'Vertex Equity Group' },
      ],
    },
    { id: 'meridian', name: 'Meridian Growth Fund', defaultJob: 'reviewer', folderCount: 3,
      members: [
        { id: 'claire', name: 'Claire Beaumont', email: 'c.beaumont@meridiangrowth.com', role: 'reviewer', status: 'active', teamId: 'meridian', teamName: 'Meridian Growth Fund' },
        { id: 'ethan', name: 'Ethan Brooks', email: 'e.brooks@meridiangrowth.com', role: 'reviewer', status: 'invited', teamId: 'meridian', teamName: 'Meridian Growth Fund' },
      ],
    },
    { id: 'blackstone', name: 'Blackstone M&A Advisory', defaultJob: 'reviewer', folderCount: 8, qaDisplayName: 'Party C',
      members: [
        { id: 'victor', name: 'Victor Stone', email: 'v.stone@blackstoneadv.com', role: 'reviewer', status: 'active', teamId: 'blackstone', teamName: 'Blackstone M&A Advisory' },
        { id: 'anna', name: 'Anna Kozlov', email: 'a.kozlov@blackstoneadv.com', role: 'reviewer', status: 'active', teamId: 'blackstone', teamName: 'Blackstone M&A Advisory' },
        { id: 'dan', name: 'Daniel Osei', email: 'd.osei@blackstoneadv.com', role: 'reviewer', status: 'invited', teamId: 'blackstone', teamName: 'Blackstone M&A Advisory' },
      ],
    },
    { id: 'sequoia', name: 'Sequoia Growth Partners', defaultJob: 'reviewer', folderCount: 4, qaDisplayName: 'Party D',
      members: [
        { id: 'grace', name: 'Grace Liu', email: 'g.liu@sequoiagrowth.com', role: 'reviewer', status: 'active', teamId: 'sequoia', teamName: 'Sequoia Growth Partners' },
        { id: 'tom', name: 'Tom Warwick', email: 't.warwick@sequoiagrowth.com', role: 'reviewer', status: 'invited', teamId: 'sequoia', teamName: 'Sequoia Growth Partners' },
      ],
    },
    { id: 'apollo', name: 'Apollo Global Management', defaultJob: 'reviewer', folderCount: 2, qaDisplayName: 'Party E',
      members: [
        { id: 'marco', name: 'Marco Rossi', email: 'm.rossi@apollo.com', role: 'reviewer', status: 'invited', teamId: 'apollo', teamName: 'Apollo Global Management' },
        { id: 'hana', name: 'Hana Yamamoto', email: 'h.yamamoto@apollo.com', role: 'reviewer', status: 'invited', teamId: 'apollo', teamName: 'Apollo Global Management' },
      ],
    },
  ],
};

const ALL_POSSIBLE_TEAMS: Team[] = [
  ...BUY_TEAMS,
  ...SELL_TEAMS.filter((t) => t.id !== 'admins'),
];

type ColumnMode = 'buy' | 'sell' | 'custom';

// ── File tree ──────────────────────────────────────────────────────────────────

interface FileNode {
  id: string;
  name: string;
  docCount: number;
  children?: FileNode[];
}

const FILE_TREE: FileNode = {
  id: 'root', name: 'File room', docCount: 74,
  children: [
    {
      id: 'financials', name: '01. Financials', docCount: 22,
      children: [
        { id: 'hist-fin', name: '01.01 Historical financials', docCount: 8 },
        {
          id: 'projections', name: '01.02 Financial projections', docCount: 6,
          children: [
            { id: 'proj-base', name: '01.02.01 Base case', docCount: 3 },
            { id: 'proj-scenarios', name: '01.02.02 Scenario analysis', docCount: 3 },
          ],
        },
        { id: 'tax', name: '01.03 Tax documents', docCount: 8 },
      ],
    },
    {
      id: 'legal-folder', name: '02. Legal', docCount: 20,
      children: [
        { id: 'corp-docs', name: '02.01 Corporate documents', docCount: 4 },
        {
          id: 'contracts', name: '02.02 Material contracts', docCount: 12,
          children: [
            {
              id: 'cust-contracts', name: '02.02.01 Customer contracts', docCount: 8,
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
      id: 'operations', name: '03. Operations', docCount: 16,
      children: [
        {
          id: 'manufacturing', name: '03.01 Manufacturing', docCount: 9,
          children: [
            { id: 'mfg-processes', name: '03.01.01 Processes', docCount: 4 },
            { id: 'mfg-qc', name: '03.01.02 Quality control', docCount: 5 },
          ],
        },
        { id: 'supply-chain', name: '03.02 Supply chain', docCount: 7 },
      ],
    },
    {
      id: 'technology', name: '04. Technology', docCount: 9,
      children: [
        { id: 'product-specs', name: '04.01 Product specifications', docCount: 5 },
        { id: 'rd-pipeline', name: '04.02 R&D pipeline', docCount: 4 },
      ],
    },
    {
      id: 'hr', name: '05. HR & people', docCount: 5,
      children: [
        { id: 'org-charts', name: '05.01 Org charts', docCount: 2 },
        { id: 'key-employees', name: '05.02 Key employee agreements', docCount: 3 },
      ],
    },
    {
      id: 'esg', name: '06. ESG', docCount: 2,
      children: [
        { id: 'carbon', name: '06.01 Carbon reporting', docCount: 1 },
        { id: 'esg-compliance', name: '06.02 Compliance', docCount: 1 },
      ],
    },
  ],
}

// ── Tree helpers ───────────────────────────────────────────────────────────────

type CellState = { access: boolean; download: boolean };
type GridState = Record<string, Record<string, CellState>>;

function getAllIds(node: FileNode): string[] {
  return [node.id, ...(node.children ?? []).flatMap(getAllIds)];
}


function findNode(node: FileNode, id: string): FileNode | null {
  if (node.id === id) return node;
  for (const child of node.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function getAccessState(node: FileNode, teamId: string, grid: GridState): 'checked' | 'indeterminate' | 'unchecked' {
  const ids = getAllIds(node);
  const count = ids.filter((id) => grid[id]?.[teamId]?.access).length;
  if (count === 0) return 'unchecked';
  if (count === ids.length) return 'checked';
  return 'indeterminate';
}



// ── Helpers ────────────────────────────────────────────────────────────────────

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

const ROLE_LABEL: Record<string, string> = {
  'administrator': 'Administrator',
  'limited-admin': 'Limited admin',
  'doc-processing': 'Doc processing',
  'upload-only': 'Upload only',
  'view-only': 'View only',
  'download': 'Download',
  'reviewer': 'Reviewer',
};

const ROLES: { id: RoleId; label: string; description: string }[] = [
  { id: 'administrator', label: 'Administrator', description: 'Full access to all features and all folders.' },
  { id: 'limited-admin', label: 'Limited admin', description: 'Same capabilities as admin, scoped to assigned folders only.' },
  { id: 'doc-processing', label: 'Document processing', description: 'Can organize, index, and redact documents in assigned folders.' },
  { id: 'upload-only', label: 'Upload only', description: 'Can upload files; cannot view, edit, or manage content.' },
  { id: 'reviewer', label: 'Reviewer', description: 'Can view assigned folders and documents. Standard buy-side access.' },
];

const SELL_ROLES = ROLES.filter((r) => r.id !== 'reviewer');

function roleLabel(id: RoleId) {
  return ROLE_LABEL[id] ?? id;
}

function nameFromEmail(email: string) {
  return email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const FIELD_LABEL_SX = {
  fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.66,
  letterSpacing: '0.15px', color: 'text.secondary', mb: '4px', display: 'block',
} as const;

// ── Folder selection helpers (for AssignFoldersDialog) ─────────────────────────

function getFolderCheckState(node: FileNode, selected: Set<string>): 'checked' | 'indeterminate' | 'unchecked' {
  const ids = getAllIds(node);
  const count = ids.filter((id) => selected.has(id)).length;
  if (count === 0) return 'unchecked';
  if (count === ids.length) return 'checked';
  return 'indeterminate';
}

function toggleFolderSelection(node: FileNode, selected: Set<string>): Set<string> {
  const next = new Set(selected);
  const ids = getAllIds(node);
  const state = getFolderCheckState(node, selected);
  if (state === 'checked') ids.forEach((id) => next.delete(id));
  else ids.forEach((id) => next.add(id));
  return next;
}

interface InviteResult {
  emails: string[];
  side: 'sell' | 'buy';
  teamId?: string;
  newTeamName?: string;
  newTeamJob?: RoleId;
  qaDisplayName?: string;
}

function StatusChip({ status }: { status: MemberStatus }) {
  if (status === 'active') return null;
  if (status === 'deactivated') {
    return <Chip label="Deactivated" size="small"
      sx={{ bgcolor: moondust[100], color: moondust[500], border: `1px solid ${moondust[200]}`, fontWeight: 500, fontSize: 11, height: 20 }} />;
  }
  return <Chip label="Invitation sent" size="small"
    sx={{ bgcolor: amber[50], color: amber[700], border: `1px solid ${amber[200]}`, fontWeight: 500, fontSize: 11, height: 20 }} />;
}

// ── Member menu ────────────────────────────────────────────────────────────────

function MemberMenu({ member, onActivity, onMoveToTeam }: {
  member: Member;
  onActivity: () => void;
  onMoveToTeam: () => void;
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);
  return (
    <>
      <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchor(e.currentTarget); }}
        sx={{ color: moondust[400], '&:hover': { color: moondust[700] }, p: 0.25 }}>
        <FontAwesomeIcon icon={faEllipsisVertical} fontSize={12} />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}
        PaperProps={{ elevation: 2, sx: { minWidth: 180, borderRadius: 1.5 } }}>
        <MenuItem onClick={() => { close(); onActivity(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faClockRotateLeft} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Activity" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={() => { close(); onMoveToTeam(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faArrowRightArrowLeft} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Move to team…" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={close}>
          <ListItemIcon><FontAwesomeIcon icon={faEye} fontSize={13} /></ListItemIcon>
          <ListItemText primary="View as" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <Divider />
        <MenuItem onClick={close} sx={{ color: ruby[600] }} disabled={member.isCurrentUser}>
          <ListItemIcon sx={{ color: ruby[600] }}><FontAwesomeIcon icon={faUserSlash} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Deactivate" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
      </Menu>
    </>
  );
}

// ── Member row ─────────────────────────────────────────────────────────────────

function MemberRow({ member, showTeam = false, onActivity, onMoveToTeam,
  bulkMode = false, isSelected = false, onToggleSelect }: {
  member: Member;
  showTeam?: boolean;
  onActivity?: () => void;
  onMoveToTeam?: () => void;
  bulkMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: () => void;
}) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}
      sx={{
        py: 1,
        pl: onToggleSelect ? 0.5 : (showTeam ? 2 : 4),
        pr: 2,
        '&:hover': { bgcolor: isSelected ? moondust[100] : moondust[50] },
        bgcolor: isSelected ? moondust[50] : 'transparent',
        borderRadius: 1,
        opacity: member.status === 'deactivated' ? 0.5 : 1,
        '& .member-checkbox': { opacity: bulkMode ? 1 : 0 },
        '&:hover .member-checkbox': { opacity: 1 },
        transition: 'background-color 0.1s',
      }}>
      {onToggleSelect && (
        <Checkbox
          className="member-checkbox"
          size="small"
          checked={isSelected}
          onChange={onToggleSelect}
          onClick={(e) => e.stopPropagation()}
          sx={{ p: 0.375, flexShrink: 0, transition: 'opacity 0.1s' }}
        />
      )}
      <Avatar sx={{ width: 28, height: 28, bgcolor: moondust[200], color: moondust[700], fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
        {initials(member.name)}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.5}>
          <Typography variant="body2" fontWeight={500}>{member.name}</Typography>
          {member.isCurrentUser && <Typography variant="caption" sx={{ color: moondust[400] }}>(you)</Typography>}
          <StatusChip status={member.status} />
        </Stack>
        <Typography variant="caption" sx={{ color: moondust[500] }}>{member.email}</Typography>
      </Box>
      {showTeam && (
        <Chip label={member.teamName} size="small" variant="outlined"
          sx={{ fontSize: 10, height: 18, color: moondust[500], borderColor: moondust[200],
            '& .MuiChip-label': { px: 0.75 }, flexShrink: 0 }} />
      )}
      <MemberMenu
        member={member}
        onActivity={onActivity ?? (() => {})}
        onMoveToTeam={onMoveToTeam ?? (() => {})}
      />
    </Stack>
  );
}

// ── Team menu (3-dot) ──────────────────────────────────────────────────────────

function TeamMenu({ isAdmin = false, isBuy = false, onAssignFolders, onEditTeam, onAddPeople, onActivity, onRemove, onConfigureDownloads }: {
  isAdmin?: boolean;
  isBuy?: boolean;
  onAssignFolders?: () => void;
  onEditTeam?: () => void;
  onAddPeople?: () => void;
  onActivity?: () => void;
  onRemove?: () => void;
  onConfigureDownloads?: () => void;
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);
  return (
    <>
      <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchor(e.currentTarget); }}
        sx={{ color: moondust[400], '&:hover': { color: moondust[700] }, p: 0.25 }}>
        <FontAwesomeIcon icon={faEllipsisVertical} fontSize={13} />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}
        PaperProps={{ elevation: 2, sx: { minWidth: 200, borderRadius: 1.5 } }}>
        <MenuItem onClick={() => { close(); onActivity?.(); }}>
          <ListItemIcon><FontAwesomeIcon icon={faClockRotateLeft} fontSize={13} /></ListItemIcon>
          <ListItemText primary="Activity" primaryTypographyProps={{ variant: 'body2' }} />
        </MenuItem>
        <MenuItem onClick={close}>
          <ListItemIcon><FontAwesomeIcon icon={faEye} fontSize={13} /></ListItemIcon>
          <ListItemText primary="View as" secondary="See what this team can see"
            primaryTypographyProps={{ variant: 'body2' }} secondaryTypographyProps={{ variant: 'caption' }} />
        </MenuItem>
        {!isAdmin && [
          <MenuItem key="add" onClick={() => { close(); onAddPeople?.(); }}>
            <ListItemIcon><FontAwesomeIcon icon={faUserPlus} fontSize={13} /></ListItemIcon>
            <ListItemText primary="Add people…" primaryTypographyProps={{ variant: 'body2' }} />
          </MenuItem>,
          <MenuItem key="folders" onClick={() => { close(); onAssignFolders?.(); }}>
            <ListItemIcon><FontAwesomeIcon icon={faFolderOpen} fontSize={13} /></ListItemIcon>
            <ListItemText primary="Assign folders" primaryTypographyProps={{ variant: 'body2' }} />
          </MenuItem>,
          ...(isBuy ? [
            <MenuItem key="downloads" onClick={() => { close(); onConfigureDownloads?.(); }}>
              <ListItemIcon><FontAwesomeIcon icon={faArrowDownToLine} fontSize={13} /></ListItemIcon>
              <ListItemText primary="Configure downloads…" primaryTypographyProps={{ variant: 'body2' }} />
            </MenuItem>,
          ] : []),
          <MenuItem key="edit" onClick={() => { close(); onEditTeam?.(); }}>
            <ListItemIcon><FontAwesomeIcon icon={faPencil} fontSize={13} /></ListItemIcon>
            <ListItemText primary="Edit team" primaryTypographyProps={{ variant: 'body2' }} />
          </MenuItem>,
          <Divider key="div" />,
          <MenuItem key="remove" onClick={() => { close(); onRemove?.(); }} sx={{ color: ruby[600] }}>
            <ListItemIcon sx={{ color: ruby[600] }}><FontAwesomeIcon icon={faTrash} fontSize={13} /></ListItemIcon>
            <ListItemText primary="Remove team" primaryTypographyProps={{ variant: 'body2' }} />
          </MenuItem>,
        ]}
      </Menu>
    </>
  );
}

// ── Team card ──────────────────────────────────────────────────────────────────

// ── Q&A badge ──────────────────────────────────────────────────────────────────

const QA_CONFIG = {
  manager: {
    label: 'Q&A Manager',
    tooltip: 'Full administrators manage Q&A workflows — they route questions between teams, oversee the process, and have full visibility across all Q&A activity. They are not direct Q or A participants.',
    bgcolor: topaz[50],
    color: topaz[700],
    border: topaz[200],
  },
  question: {
    tooltip: 'Buy-side teams can submit questions to the sell side through the Q&A module.',
    bgcolor: topaz[50],
    color: topaz[700],
    border: topaz[100],
  },
} as const;

function QaBadge({ type, qaDisplayName }: {
  type: 'manager' | 'answer' | 'question';
  qaDisplayName?: string;
}) {
  // Sell-side non-admin teams — no badge
  if (type === 'answer') return null;

  if (type === 'question') {
    const cfg = QA_CONFIG.question;
    const tooltip = qaDisplayName
      ? `${cfg.tooltip} Shown as "${qaDisplayName}" to your sell-side team.`
      : cfg.tooltip;

    if (!qaDisplayName) {
      // Icon-only pill — just the chat bubble, no label
      return (
        <Tooltip title={tooltip} placement="top">
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 20, height: 20, borderRadius: '4px',
            bgcolor: cfg.bgcolor, border: `1px solid ${cfg.border}`,
            color: cfg.color, cursor: 'default', flexShrink: 0,
          }}>
            <FontAwesomeIcon icon={faComments} style={{ fontSize: 10 }} />
          </Box>
        </Tooltip>
      );
    }

    // Icon + ": name" chip
    return (
      <Tooltip title={tooltip} placement="top">
        <Chip
          size="small"
          icon={<FontAwesomeIcon icon={faComments} style={{ fontSize: 9 }} />}
          label={`: ${qaDisplayName}`}
          sx={{
            height: 18, fontSize: 10,
            bgcolor: cfg.bgcolor, color: cfg.color,
            border: `1px solid ${cfg.border}`,
            '& .MuiChip-label': { px: 0.625 },
            '& .MuiChip-icon': { ml: 0.625, color: 'inherit' },
            cursor: 'default',
          }}
        />
      </Tooltip>
    );
  }

  // manager
  const cfg = QA_CONFIG.manager;
  return (
    <Tooltip title={cfg.tooltip} placement="top">
      <Chip
        size="small"
        icon={<FontAwesomeIcon icon={faComments} style={{ fontSize: 9 }} />}
        label={cfg.label}
        sx={{
          height: 18, fontSize: 10,
          bgcolor: cfg.bgcolor, color: cfg.color,
          border: `1px solid ${cfg.border}`,
          '& .MuiChip-label': { px: 0.625 },
          '& .MuiChip-icon': { ml: 0.625, color: 'inherit' },
          cursor: 'default',
        }}
      />
    </Tooltip>
  );
}

// ── Team card ──────────────────────────────────────────────────────────────────

function TeamCard({ team, isAdmin = false, side = 'sell', onAssignFolders, onEditTeam, onAddPeople, onRemove, onMemberActivity, onMemberMove, onConfigureDownloads }: {
  team: Team;
  isAdmin?: boolean;
  side?: 'sell' | 'buy';
  onAssignFolders?: () => void;
  onEditTeam?: () => void;
  onAddPeople?: () => void;
  onRemove?: () => void;
  onMemberActivity?: (m: Member) => void;
  onMemberMove?: (m: Member) => void;
  onConfigureDownloads?: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const qaType: 'manager' | 'answer' | 'question' = isAdmin ? 'manager' : side === 'buy' ? 'question' : 'answer';

  return (
    <Paper variant="outlined" sx={{ borderColor: moondust[200], overflow: 'hidden', mb: 1.5 }}>
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 1.5, pt: 1.25, pb: 0.75 }}>
        {!isAdmin && (
          <IconButton size="small" onClick={() => setCollapsed((c) => !c)}
            sx={{ color: moondust[400], p: 0.25, transition: 'transform 0.15s',
              transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
            <FontAwesomeIcon icon={faChevronDown} fontSize={11} />
          </IconButton>
        )}
        <FontAwesomeIcon icon={isAdmin ? faShieldHalved : faUsers} style={{ color: moondust[500], fontSize: 13 }} />
        <Typography variant="caption" fontWeight={600}
          sx={{ color: moondust[600], textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {team.name}
        </Typography>
        <Typography variant="caption" sx={{ color: moondust[400] }}>· {team.members.length}</Typography>
        {!isAdmin && (
          <Chip label={ROLE_LABEL[team.defaultJob] ?? team.defaultJob} size="small" variant="outlined"
            sx={{ fontSize: 10, height: 18, color: moondust[600], borderColor: moondust[200],
              '& .MuiChip-label': { px: 0.75 } }} />
        )}
        <QaBadge type={qaType} qaDisplayName={side === 'buy' ? team.qaDisplayName : undefined} />
        <Box sx={{ flex: 1 }} />
        {isAdmin
          ? <Typography variant="caption" sx={{ color: moondust[400] }}>Full access</Typography>
          : (
            <Tooltip title={team.folderCount > 0 ? 'Edit folder access' : 'Assign folders'}>
              <Stack component="button" direction="row" alignItems="center" spacing={0.5}
                onClick={onAssignFolders}
                sx={{ border: 'none', background: 'none', cursor: 'pointer', px: 1, py: 0.375,
                  borderRadius: 1, '&:hover': { bgcolor: team.folderCount > 0 ? moondust[100] : amber[50] } }}>
                <FontAwesomeIcon icon={faFolderOpen}
                  style={{ color: team.folderCount > 0 ? moondust[500] : amber[500], fontSize: 11 }} />
                <Typography variant="caption"
                  sx={{ color: team.folderCount > 0 ? moondust[500] : amber[600], fontWeight: team.folderCount > 0 ? 400 : 500 }}>
                  {team.folderCount > 0 ? `${team.folderCount} folder${team.folderCount !== 1 ? 's' : ''}` : 'Assign folders'}
                </Typography>
              </Stack>
            </Tooltip>
          )
        }
        <TeamMenu
          isAdmin={isAdmin}
          isBuy={side === 'buy'}
          onAssignFolders={onAssignFolders}
          onEditTeam={onEditTeam}
          onAddPeople={onAddPeople}
          onRemove={onRemove}
          onActivity={() => {}}
          onConfigureDownloads={onConfigureDownloads}
        />
      </Stack>
      <Collapse in={!collapsed}>
        {team.members.map((m) => (
          <MemberRow
            key={m.id}
            member={m}
            onActivity={() => onMemberActivity?.(m)}
            onMoveToTeam={() => onMemberMove?.(m)}
          />
        ))}
        <Box sx={{ pb: 1 }} />
      </Collapse>
    </Paper>
  );
}

// ── People view ────────────────────────────────────────────────────────────────

function PeopleView({ teams, query }: { teams: Team[]; query: string }) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const all = teams.flatMap((t) => t.members);
  const filtered = query.trim()
    ? all.filter((m) =>
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.email.toLowerCase().includes(query.toLowerCase()))
    : all;

  const hasSelection = selectedIds.size > 0;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearAll = () => setSelectedIds(new Set());

  return (
    <Box sx={{ position: 'relative' }}>
      <Paper variant="outlined" sx={{ borderColor: moondust[200], overflow: 'hidden', mb: hasSelection ? 8 : 0 }}>
        {filtered.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: moondust[400] }}>
              {query.trim() ? `No people match "${query}"` : 'No people yet'}
            </Typography>
          </Box>
        ) : (
          filtered.map((m, i) => (
            <Box key={m.id} sx={{ borderBottom: i < filtered.length - 1 ? `1px solid ${moondust[100]}` : 'none' }}>
              <MemberRow
                member={m}
                showTeam
                bulkMode={hasSelection}
                isSelected={selectedIds.has(m.id)}
                onToggleSelect={() => toggleSelect(m.id)}
              />
            </Box>
          ))
        )}
      </Paper>
      <Typography variant="caption" sx={{ color: moondust[400], mt: 1, display: 'block' }}>
        {filtered.length} {filtered.length === 1 ? 'person' : 'people'}
      </Typography>

      {/* Bulk action bar */}
      {hasSelection && (
        <Paper
          elevation={6}
          sx={{
            position: 'sticky',
            bottom: 20,
            mx: 'auto',
            borderRadius: 2,
            border: `1px solid ${moondust[300]}`,
            overflow: 'hidden',
            zIndex: 10,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2" fontWeight={600} sx={{ color: moondust[700], minWidth: 80 }}>
              {selectedIds.size} selected
            </Typography>
            <Box sx={{ flex: 1 }} />
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faArrowRightArrowLeft} fontSize={11} />}
              sx={{ borderColor: moondust[300], color: moondust[700], textTransform: 'none', fontSize: 12 }}
            >
              Move to team
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faEnvelope} fontSize={11} />}
              sx={{ borderColor: moondust[300], color: moondust[700], textTransform: 'none', fontSize: 12 }}
            >
              Send reminder
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faUserSlash} fontSize={11} />}
              sx={{ borderColor: ruby[300], color: ruby[600], textTransform: 'none', fontSize: 12 }}
            >
              Deactivate
            </Button>
            <Tooltip title="Clear selection">
              <IconButton size="small" onClick={clearAll} sx={{ color: moondust[400], ml: 0.5 }}>
                <FontAwesomeIcon icon={faXmark} fontSize={12} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Paper>
      )}
    </Box>
  );
}

// ── Content matrix ─────────────────────────────────────────────────────────────

// ── Permission level ─────────────────────────────────────────────────────────

type PermLevel = 'hidden' | 'view' | 'download';

function getCellPerm(id: string, teamId: string, grid: GridState): PermLevel {
  const cell = grid[id]?.[teamId];
  if (!cell?.access) return 'hidden';
  return cell.download ? 'download' : 'view';
}

function getAllDocIds(): string[] {
  const ids: string[] = [];
  function traverse(node: FileNode) {
    for (let i = 0; i < node.docCount; i++) ids.push(`doc-${node.id}-${i}`);
    node.children?.forEach(traverse);
  }
  traverse(FILE_TREE);
  return ids;
}

const DOC_NAMES: Record<string, string[]> = {
  'hist-fin': ['Annual Report FY2023.pdf', 'Q3 Mgmt Accounts.xlsx', 'Q4 Mgmt Accounts.xlsx', 'P&L Summary FY2022.pdf', 'Balance Sheet FY2023.pdf', 'Cash Flow Statement.xlsx', 'Audit Report FY2023.pdf', 'EBITDA Bridge.xlsx'],
  'proj-base': ['Base Case Model.xlsx', 'Revenue Build.xlsx', 'Cost Bridge.xlsx'],
  'proj-scenarios': ['Scenario Matrix.xlsx', 'Sensitivity Analysis.xlsx', 'Downside Case.xlsx'],
  'tax': ['Tax Returns FY2021.pdf', 'Tax Returns FY2022.pdf', 'Tax Returns FY2023.pdf', 'R&D Credits Summary.pdf', 'Transfer Pricing Policy.pdf', 'VAT Reconciliation.pdf', 'Deferred Tax Schedule.xlsx', 'Tax Forecast FY2024.xlsx'],
  'corp-docs': ['Certificate of Incorporation.pdf', 'Articles of Association.pdf', 'Board Minutes FY2023.pdf', 'Shareholder Register.pdf'],
  'tier1': ['Customer Agreement — Alpha Corp.pdf', 'Customer Agreement — Beta Inc.pdf', 'Amendment No.2 — Alpha Corp.pdf', 'Renewal Notice — Beta Inc.pdf'],
  'tier2': ['Customer Agreement — Gamma Ltd.pdf', 'Customer Agreement — Delta Co.pdf', 'Customer Agreement — Epsilon.pdf', 'Customer Agreement — Zeta LLC.pdf'],
  'supplier-contracts': ['Supplier Agreement — Manufacturer A.pdf', 'Supplier Agreement — Logistics Co.pdf', 'Framework Agreement.pdf', 'Supply Chain SLA.pdf'],
  'ip': ['Patent Portfolio Overview.pdf', 'Trademark Registrations.pdf', 'IP Assignment Agreement.pdf', 'Trade Secret Policy.pdf'],
  'mfg-processes': ['Process Manual v4.pdf', 'SOP — Assembly Line.pdf', 'Quality Procedures.docx', 'Process Improvement Log.xlsx'],
  'mfg-qc': ['QC Framework.pdf', 'Defect Rate Report FY2023.xlsx', 'ISO 9001 Certificate.pdf', 'Audit Findings Q3.pdf', 'Corrective Actions Log.xlsx'],
  'supply-chain': ['Supplier List.xlsx', 'Lead Times Summary.pdf', 'Logistics Partners.pdf', 'Inventory Policy.pdf', 'Risk Assessment.pdf', 'Contingency Plan.docx', 'Cost Analysis.xlsx'],
  'product-specs': ['Product Specification Sheet.pdf', 'Technical Architecture.pdf', 'API Documentation.pdf', 'Release Notes FY2023.pdf', 'Roadmap FY2024.pdf'],
  'rd-pipeline': ['R&D Pipeline Overview.pdf', 'Patent Filings FY2023.pdf', 'Research Grant Applications.pdf', 'Technology Assessment.pdf'],
  'org-charts': ['Org Chart — Current.pdf', 'Org Chart — Proposed.pdf'],
  'key-employees': ['Employment Agreement — CEO.pdf', 'Employment Agreement — CFO.pdf', 'Employment Agreement — CTO.pdf'],
  'carbon': ['Carbon Footprint Report FY2023.pdf'],
  'esg-compliance': ['ESG Policy.pdf'],
};

function getNodeDocuments(nodeId: string, count: number): { id: string; name: string }[] {
  const names = DOC_NAMES[nodeId] ?? [];
  return Array.from({ length: count }, (_, i) => ({
    id: `doc-${nodeId}-${i}`,
    name: names[i] ?? `Document ${i + 1}.pdf`,
  }));
}

function getAllDocsWithPath(
  node: FileNode,
  path: FileNode[] = []
): { doc: { id: string; name: string }; path: FileNode[] }[] {
  const results: { doc: { id: string; name: string }; path: FileNode[] }[] = [];
  if (!node.children || node.children.length === 0) {
    // Leaf node: emit its documents
    const docs = getNodeDocuments(node.id, node.docCount);
    docs.forEach((doc) => results.push({ doc, path: [...path, node] }));
  } else {
    // Parent node: recurse
    node.children.forEach((child) => {
      results.push(...getAllDocsWithPath(child, [...path, node]));
    });
  }
  return results;
}

const FOLDER_COL_W = 232;
const TEAM_COL_W_SIMPLE = 72;
const TEAM_COL_W_ADV = 108;

function initGrid(): GridState {
  const grid: GridState = {};
  [...getAllIds(FILE_TREE), ...getAllDocIds()].forEach((id) => {
    grid[id] = {};
    ALL_POSSIBLE_TEAMS.forEach((t) => {
      grid[id][t.id] = { access: false, download: false };
    });
  });
  return grid;
}

function PermCell({ nodeId, node, teamId, grid, advancedMode, onToggleAccess, onSetPerm }: {
  nodeId: string;
  node?: FileNode;
  teamId: string;
  grid: GridState;
  advancedMode: boolean;
  onToggleAccess: (nodeId: string, teamId: string) => void;
  onSetPerm: (nodeId: string, teamId: string, perm: PermLevel) => void;
}) {
  const perm = getCellPerm(nodeId, teamId, grid);
  if (!advancedMode) {
    const accessState = node
      ? getAccessState(node, teamId, grid)
      : perm !== 'hidden' ? 'checked' : 'unchecked';
    return (
      <Checkbox size="small"
        checked={accessState === 'checked'}
        indeterminate={accessState === 'indeterminate'}
        onChange={() => onToggleAccess(nodeId, teamId)}
        sx={{ p: 0.375 }}
      />
    );
  }
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <Stack direction="row" spacing={0.125} sx={{ py: 0.25 }}>
        <Tooltip title="Hidden" placement="top">
          <IconButton size="small" onClick={() => onSetPerm(nodeId, teamId, 'hidden')}
            sx={{ p: 0.375, borderRadius: 0.75,
              color: perm === 'hidden' ? moondust[700] : moondust[300],
              bgcolor: perm === 'hidden' ? moondust[100] : 'transparent',
              '&:hover': { bgcolor: moondust[100], color: moondust[700] } }}>
            <FontAwesomeIcon icon={faEyeSlash} fontSize={10} />
          </IconButton>
        </Tooltip>
        <Tooltip title="View" placement="top">
          <IconButton size="small" onClick={() => onSetPerm(nodeId, teamId, 'view')}
            sx={{ p: 0.375, borderRadius: 0.75,
              color: perm === 'view' ? topaz[600] : moondust[300],
              bgcolor: perm === 'view' ? topaz[50] : 'transparent',
              '&:hover': { bgcolor: topaz[50], color: topaz[600] } }}>
            <FontAwesomeIcon icon={faEye} fontSize={10} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Download" placement="top">
          <IconButton size="small" onClick={() => onSetPerm(nodeId, teamId, 'download')}
            sx={{ p: 0.375, borderRadius: 0.75,
              color: perm === 'download' ? amber[600] : moondust[300],
              bgcolor: perm === 'download' ? amber[50] : 'transparent',
              '&:hover': { bgcolor: amber[50], color: amber[600] } }}>
            <FontAwesomeIcon icon={faArrowDownToLine} fontSize={10} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}

interface FolderRowProps {
  node: FileNode;
  depth: number;
  visibleTeams: Team[];
  grid: GridState;
  advancedMode: boolean;
  expanded: Set<string>;
  onToggleExpand: (id: string) => void;
  onToggleAccess: (nodeId: string, teamId: string) => void;
  onSetPerm: (nodeId: string, teamId: string, perm: PermLevel) => void;
  onDrillIn: (node: FileNode) => void;
}

function FolderRow({ node, depth, visibleTeams, grid, advancedMode, expanded, onToggleExpand, onToggleAccess, onSetPerm, onDrillIn }: FolderRowProps) {
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isExpanded = expanded.has(node.id);
  const teamColW = advancedMode ? TEAM_COL_W_ADV : TEAM_COL_W_SIMPLE;
  return (
    <>
      <Stack direction="row" alignItems="center"
        sx={{
          py: 0.625, borderBottom: `1px solid ${moondust[100]}`,
          '&:hover': { bgcolor: moondust[50] }, minWidth: 'fit-content',
          '&:hover .folder-name': { color: topaz[600] },
          '&:hover .folder-icon': { color: topaz[500] },
        }}>
        <Box sx={{ width: FOLDER_COL_W, flexShrink: 0, display: 'flex', alignItems: 'center',
          pl: depth * 2 + 0.5, pr: 0.5 }}>
          {hasChildren ? (
            <IconButton size="small" onClick={() => onToggleExpand(node.id)}
              sx={{ p: 0.25, color: moondust[400], mr: 0.25, flexShrink: 0,
                transition: 'transform 0.15s', transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
              <FontAwesomeIcon icon={faChevronDown} fontSize={10} />
            </IconButton>
          ) : (
            <Box sx={{ width: 20, flexShrink: 0 }} />
          )}
          <Box onClick={() => onDrillIn(node)}
            sx={{ display: 'flex', alignItems: 'center', flex: 1, cursor: 'pointer',
              minWidth: 0, borderRadius: 0.5, px: 0.25,
              '&:hover': { bgcolor: moondust[100] } }}>
            <FontAwesomeIcon
              className="folder-icon"
              icon={hasChildren ? faFolder : faFolderOpen}
              style={{ color: moondust[400], fontSize: 12, marginRight: 6, flexShrink: 0 }}
            />
            <Typography variant="body2" className="folder-name" title={node.name}
              sx={{ fontSize: 13, color: moondust[700], overflow: 'hidden',
                textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
              {node.name}
            </Typography>
            <Typography variant="caption" sx={{ color: moondust[300], ml: 0.5, flexShrink: 0, fontSize: 11 }}>
              {node.docCount}
            </Typography>
          </Box>
        </Box>
        {visibleTeams.map((team) => {
          const teamHasAccess = getAccessState(node, team.id, grid) !== 'unchecked';
          return (
            <Box key={team.id}
              sx={{ width: teamColW, flexShrink: 0, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                borderLeft: `1px solid ${moondust[100]}`,
                bgcolor: teamHasAccess ? amber[50] : 'transparent',
                transition: 'background-color 0.15s',
              }}>
              <PermCell
                nodeId={node.id}
                node={node}
                teamId={team.id}
                grid={grid}
                advancedMode={advancedMode}
                onToggleAccess={onToggleAccess}
                onSetPerm={onSetPerm}
              />
            </Box>
          );
        })}
      </Stack>
      {/* Doc rows — shown in advanced mode for leaf nodes */}
      {advancedMode && !hasChildren && node.docCount > 0 && getNodeDocuments(node.id, node.docCount).map((doc) => {
        return (
          <Stack key={doc.id} direction="row" alignItems="center"
            sx={{ py: 0.5, borderBottom: `1px solid ${moondust[100]}`,
              '&:hover': { bgcolor: moondust[50] }, minWidth: 'fit-content' }}>
            <Box sx={{ width: FOLDER_COL_W, flexShrink: 0, display: 'flex', alignItems: 'center',
              pl: depth * 2 + 3.5, pr: 0.5 }}>
              <FontAwesomeIcon icon={faFileLines}
                style={{ color: moondust[300], fontSize: 11, marginRight: 6, flexShrink: 0 }} />
              <Typography variant="caption" title={doc.name}
                sx={{ fontSize: 12, color: moondust[500], overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                {doc.name}
              </Typography>
            </Box>
            {visibleTeams.map((team) => {
              const docHasAccess = getCellPerm(doc.id, team.id, grid) !== 'hidden';
              return (
                <Box key={team.id}
                  sx={{ width: teamColW, flexShrink: 0, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    borderLeft: `1px solid ${moondust[100]}`,
                    bgcolor: docHasAccess ? amber[50] : 'transparent',
                    transition: 'background-color 0.15s' }}>
                  <PermCell
                    nodeId={doc.id}
                    teamId={team.id}
                    grid={grid}
                    advancedMode={true}
                    onToggleAccess={onToggleAccess}
                    onSetPerm={onSetPerm}
                  />
                </Box>
              );
            })}
          </Stack>
        );
      })}
      {hasChildren && (
        <Collapse in={isExpanded}>
          {node.children!.map((child) => (
            <FolderRow key={child.id} node={child} depth={depth + 1}
              visibleTeams={visibleTeams} grid={grid} advancedMode={advancedMode}
              expanded={expanded} onToggleExpand={onToggleExpand}
              onToggleAccess={onToggleAccess} onSetPerm={onSetPerm}
              onDrillIn={onDrillIn} />
          ))}
        </Collapse>
      )}
    </>
  );
}

function ContentBreadcrumb({ path, onNavigate }: {
  path: FileNode[];
  onNavigate: (index: number) => void;
}) {
  return (
    <Stack direction="row" alignItems="center" flexWrap="nowrap" gap={0} sx={{ px: 0.5, overflow: 'hidden', width: '100%' }}>
      <IconButton size="small" onClick={() => onNavigate(-1)}
        sx={{ p: 0.375, color: topaz[500], flexShrink: 0 }}>
        <FontAwesomeIcon icon={faFolderTree} fontSize={10} />
      </IconButton>
      {path.map((node, i) => (
        <Fragment key={node.id}>
          <Typography variant="caption" sx={{ color: moondust[300], lineHeight: 1, flexShrink: 0 }}>›</Typography>
          {i < path.length - 1 ? (
            <Button size="small" variant="text" onClick={() => onNavigate(i)}
              sx={{ color: topaz[600], textTransform: 'none', fontSize: 11, py: 0.125, px: 0.5,
                minWidth: 0, fontWeight: 400, flexShrink: 0 }}>
              {node.name}
            </Button>
          ) : (
            <Typography variant="caption" fontWeight={600}
              sx={{ color: moondust[700], fontSize: 11, px: 0.5, overflow: 'hidden',
                textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {node.name}
            </Typography>
          )}
        </Fragment>
      ))}
    </Stack>
  );
}

function FocusedView({ node, visibleTeams, grid, advancedMode, expanded, onToggleExpand, onToggleAccess, onSetPerm, onDrillIn }: {
  node: FileNode;
  visibleTeams: Team[];
  grid: GridState;
  advancedMode: boolean;
  expanded: Set<string>;
  onToggleExpand: (id: string) => void;
  onToggleAccess: (nodeId: string, teamId: string) => void;
  onSetPerm: (nodeId: string, teamId: string, perm: PermLevel) => void;
  onDrillIn: (node: FileNode) => void;
}) {
  const hasSubfolders = (node.children?.length ?? 0) > 0;
  const docs = advancedMode ? getNodeDocuments(node.id, node.docCount) : [];
  const teamColW = advancedMode ? TEAM_COL_W_ADV : TEAM_COL_W_SIMPLE;

  const SectionHeader = ({ label }: { label: string }) => (
    <Box sx={{ px: 1.5, py: 0.625, bgcolor: moondust[50],
      borderBottom: `1px solid ${moondust[200]}`, borderTop: `1px solid ${moondust[100]}` }}>
      <Typography variant="caption" fontWeight={600}
        sx={{ color: moondust[500], textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>
        {label}
      </Typography>
    </Box>
  );

  return (
    <Box>
      {hasSubfolders && (
        <>
          <SectionHeader label={`Subfolders · ${node.children!.length}`} />
          {node.children!.map((child) => (
            <FolderRow key={child.id} node={child} depth={0}
              visibleTeams={visibleTeams} grid={grid} advancedMode={advancedMode}
              expanded={expanded} onToggleExpand={onToggleExpand}
              onToggleAccess={onToggleAccess} onSetPerm={onSetPerm}
              onDrillIn={onDrillIn} />
          ))}
        </>
      )}
      {advancedMode && docs.length > 0 && (
        <>
          <SectionHeader label={`Documents · ${docs.length}`} />
          {docs.map((doc) => (
            <Stack key={doc.id} direction="row" alignItems="center"
              sx={{ py: 0.625, borderBottom: `1px solid ${moondust[100]}`,
                '&:hover': { bgcolor: moondust[50] }, minWidth: 'fit-content' }}>
              <Box sx={{ width: FOLDER_COL_W, flexShrink: 0, display: 'flex', alignItems: 'center',
                pl: 2.5, pr: 0.5 }}>
                <FontAwesomeIcon icon={faFileLines}
                  style={{ color: moondust[400], fontSize: 12, marginRight: 6, flexShrink: 0 }} />
                <Typography variant="body2" title={doc.name}
                  sx={{ fontSize: 13, color: moondust[600], overflow: 'hidden',
                    textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.name}
                </Typography>
              </Box>
              {visibleTeams.map((team) => (
                <Box key={team.id}
                  sx={{ width: teamColW, flexShrink: 0, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    borderLeft: `1px solid ${moondust[100]}` }}>
                  <PermCell
                    nodeId={doc.id}
                    teamId={team.id}
                    grid={grid}
                    advancedMode={true}
                    onToggleAccess={(id, tid) => onSetPerm(id, tid, getCellPerm(id, tid, grid) !== 'hidden' ? 'hidden' : 'view')}
                    onSetPerm={onSetPerm}
                  />
                </Box>
              ))}
            </Stack>
          ))}
        </>
      )}
      {!hasSubfolders && !docs.length && (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: moondust[400] }}>
            {advancedMode ? 'No subfolders or documents in this folder' : 'No subfolders in this folder'}
          </Typography>
        </Box>
      )}
    </Box>
  );
}

// ── ContentView ────────────────────────────────────────────────────────────────

function ContentView({ visibleTeams, advancedMode, contentQuery }: { visibleTeams: Team[]; advancedMode: boolean; contentQuery: string }) {
  const [grid, setGrid] = useState<GridState>(initGrid);
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    // Open root's direct children (depth 0) and their children (depth 1) by default
    const ids = new Set<string>();
    FILE_TREE.children?.forEach((section) => {
      ids.add(section.id);
      section.children?.forEach((sub) => ids.add(sub.id));
    });
    return ids;
  });
  const [focusedPath, setFocusedPath] = useState<FileNode[]>([]);

  const focusedNode = focusedPath.length > 0 ? focusedPath[focusedPath.length - 1] : null;
  const teamColW = advancedMode ? TEAM_COL_W_ADV : TEAM_COL_W_SIMPLE;

  const handleToggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleToggleAccess = (nodeId: string, teamId: string) => {
    setGrid((prev) => {
      const next: GridState = JSON.parse(JSON.stringify(prev));
      const node = findNode(FILE_TREE, nodeId);
      const ids = node ? getAllIds(node) : [nodeId];
      const currentState = node
        ? getAccessState(node, teamId, prev)
        : (prev[nodeId]?.[teamId]?.access ? 'checked' : 'unchecked');
      const newAccess = currentState !== 'checked';
      ids.forEach((id) => {
        if (!next[id]) next[id] = {};
        if (!next[id][teamId]) next[id][teamId] = { access: false, download: false };
        next[id][teamId].access = newAccess;
        if (!newAccess) next[id][teamId].download = false;
      });
      return next;
    });
  };

  const handleSetPerm = (nodeId: string, teamId: string, perm: PermLevel) => {
    setGrid((prev) => {
      const next: GridState = JSON.parse(JSON.stringify(prev));
      const node = findNode(FILE_TREE, nodeId);
      const ids = node ? getAllIds(node) : [nodeId];
      ids.forEach((id) => {
        if (!next[id]) next[id] = {};
        if (!next[id][teamId]) next[id][teamId] = { access: false, download: false };
        next[id][teamId].access = perm !== 'hidden';
        next[id][teamId].download = perm === 'download';
      });
      return next;
    });
  };

  const handleDrillIn = (node: FileNode) => {
    setFocusedPath((prev) => [...prev, node]);
  };

  const handleBreadcrumbNav = (index: number) => {
    if (index < 0) {
      setFocusedPath([]);
    } else {
      setFocusedPath((prev) => prev.slice(0, index + 1));
    }
  };

  const allDocs = useMemo(() => getAllDocsWithPath(FILE_TREE), []);

  const searchResults = useMemo(() => {
    const q = contentQuery.trim().toLowerCase();
    if (!q) return null;
    const matched = allDocs.filter((d) => d.doc.name.toLowerCase().includes(q));
    // Sort: starts-with first, then contains
    matched.sort((a, b) => {
      const aStart = a.doc.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStart = b.doc.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStart - bStart;
    });
    return matched;
  }, [contentQuery, allDocs]);

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ minWidth: FOLDER_COL_W + visibleTeams.length * teamColW }}>
        {/* Column headers — breadcrumb lives in the folder column */}
        <Stack direction="row" alignItems="stretch"
          sx={{ borderBottom: `2px solid ${moondust[200]}`, pb: 1, mb: 0, position: 'sticky',
            top: 0, bgcolor: 'background.paper', zIndex: 1 }}>
          {/* Folder column: shows breadcrumb path when drilled in, else label */}
          <Box sx={{ width: FOLDER_COL_W, flexShrink: 0, display: 'flex', alignItems: 'flex-end', pb: 0.25 }}>
            {focusedPath.length > 0 ? (
              <ContentBreadcrumb path={focusedPath} onNavigate={handleBreadcrumbNav} />
            ) : (
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ px: 1, pb: 0.25 }}>
                <FontAwesomeIcon icon={faFolderTree} style={{ fontSize: 11, color: moondust[400] }} />
                <Typography variant="caption" fontWeight={600} sx={{ color: moondust[500], fontSize: 11 }}>
                  Folders
                </Typography>
              </Stack>
            )}
          </Box>
          {visibleTeams.map((team) => (
            <Box key={team.id} sx={{ width: teamColW, flexShrink: 0, px: 0.75,
              borderLeft: `1px solid ${moondust[100]}` }}>
              <Stack alignItems="center" spacing={0.375}>
                <Typography variant="caption" fontWeight={600} textAlign="center"
                  sx={{ color: moondust[700], lineHeight: 1.3, fontSize: 11 }}>
                  {team.name.split(' ').slice(0, 2).join(' ')}
                </Typography>
                <Chip label="Reviewer" size="small"
                  sx={{ height: 16, fontSize: 10, bgcolor: topaz[50], color: topaz[700],
                    border: `1px solid ${topaz[100]}`, '& .MuiChip-label': { px: 0.625 } }} />
                <Typography variant="caption" sx={{ color: moondust[400], fontSize: 10 }}>
                  {team.members.length} member{team.members.length !== 1 ? 's' : ''}
                </Typography>
              </Stack>
            </Box>
          ))}
        </Stack>

        {/* Folder rows, focused view, or search results */}
        {searchResults ? (
          searchResults.length === 0 ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <FontAwesomeIcon icon={faFileLines} style={{ fontSize: 22, color: moondust[300], marginBottom: 8 }} />
              <Typography variant="body2" sx={{ color: moondust[500] }}>No documents match that search</Typography>
            </Box>
          ) : (
            searchResults.map(({ doc, path }) => {
              return (
                <Stack key={doc.id} direction="row" alignItems="center"
                  sx={{ borderBottom: `1px solid ${moondust[100]}`,
                    '&:hover': { bgcolor: moondust[50] }, minWidth: 'fit-content' }}>
                  <Box sx={{ width: FOLDER_COL_W, flexShrink: 0, px: 1.25, py: 0.625 }}>
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.25 }}>
                      <FontAwesomeIcon icon={faFileLines}
                        style={{ color: moondust[400], fontSize: 12, flexShrink: 0 }} />
                      <Typography variant="caption" title={doc.name} fontWeight={500}
                        sx={{ fontSize: 12, color: moondust[700], overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.name}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={0.375} sx={{ flexWrap: 'wrap' }}>
                      {path.slice(1).map((seg, i) => (
                        <Fragment key={seg.id}>
                          {i > 0 && (
                            <FontAwesomeIcon icon={faChevronDown}
                              style={{ fontSize: 8, color: moondust[300],
                                transform: 'rotate(-90deg)', flexShrink: 0 }} />
                          )}
                          <Typography variant="caption"
                            sx={{ fontSize: 10, color: moondust[400], whiteSpace: 'nowrap' }}>
                            {seg.name}
                          </Typography>
                        </Fragment>
                      ))}
                    </Stack>
                  </Box>
                  {visibleTeams.map((team) => {
                    const docHasAccess = getCellPerm(doc.id, team.id, grid) !== 'hidden';
                    return (
                      <Box key={team.id}
                        sx={{ width: teamColW, flexShrink: 0, display: 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          borderLeft: `1px solid ${moondust[100]}`,
                          bgcolor: docHasAccess ? amber[50] : 'transparent',
                          transition: 'background-color 0.15s' }}>
                        <PermCell
                          nodeId={doc.id}
                          teamId={team.id}
                          grid={grid}
                          advancedMode={advancedMode}
                          onToggleAccess={handleToggleAccess}
                          onSetPerm={handleSetPerm}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              );
            })
          )
        ) : focusedNode ? (
          <FocusedView
            node={focusedNode}
            visibleTeams={visibleTeams}
            grid={grid}
            advancedMode={advancedMode}
            expanded={expanded}
            onToggleExpand={handleToggleExpand}
            onToggleAccess={handleToggleAccess}
            onSetPerm={handleSetPerm}
            onDrillIn={handleDrillIn}
          />
        ) : (
          FILE_TREE.children!.map((node) => (
            <FolderRow
              key={node.id}
              node={node}
              depth={0}
              visibleTeams={visibleTeams}
              grid={grid}
              advancedMode={advancedMode}
              expanded={expanded}
              onToggleExpand={handleToggleExpand}
              onToggleAccess={handleToggleAccess}
              onSetPerm={handleSetPerm}
              onDrillIn={handleDrillIn}
            />
          ))
        )}

        {/* Legend */}
        {advancedMode ? (
          <Stack direction="row" alignItems="center" spacing={2.5}
            sx={{ mt: 2, pt: 1.5, borderTop: `1px solid ${moondust[100]}` }}>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <FontAwesomeIcon icon={faEyeSlash} style={{ color: moondust[400], fontSize: 13 }} />
              <Typography variant="caption" sx={{ color: moondust[500] }}>Hidden</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <FontAwesomeIcon icon={faEye} style={{ color: topaz[600], fontSize: 13 }} />
              <Typography variant="caption" sx={{ color: moondust[500] }}>View only</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <FontAwesomeIcon icon={faArrowDownToLine} style={{ color: amber[600], fontSize: 13 }} />
              <Typography variant="caption" sx={{ color: moondust[500] }}>Download</Typography>
            </Stack>
          </Stack>
        ) : (
          <Stack direction="row" alignItems="center" spacing={2.5}
            sx={{ mt: 2, pt: 1.5, borderTop: `1px solid ${moondust[100]}` }}>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <Checkbox size="small" checked sx={{ p: 0.25 }} />
              <Typography variant="caption" sx={{ color: moondust[500] }}>Folder access granted</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <Checkbox size="small" sx={{ p: 0.25 }} />
              <Typography variant="caption" sx={{ color: moondust[500] }}>No access</Typography>
            </Stack>
          </Stack>
        )}
      </Box>
    </Box>
  );
}

// ── Download config dialog ─────────────────────────────────────────────────────

const DOWNLOAD_FILE_TYPES = [
  { id: 'pdf', label: 'PDF documents' },
  { id: 'excel', label: 'Excel & CSV' },
  { id: 'word', label: 'Word documents' },
  { id: 'ppt', label: 'PowerPoint' },
  { id: 'images', label: 'Images' },
  { id: 'archives', label: 'Archives (ZIP, etc.)' },
] as const;

type FileTypeId = typeof DOWNLOAD_FILE_TYPES[number]['id'];

function DownloadConfigDialog({ open, teamName, onClose }: {
  open: boolean;
  teamName?: string;
  onClose: () => void;
}) {
  const [enabled, setEnabled] = useState<Record<FileTypeId, boolean>>(() =>
    Object.fromEntries(DOWNLOAD_FILE_TYPES.map((ft) => [ft.id, true])) as Record<FileTypeId, boolean>
  );

  const allOn = DOWNLOAD_FILE_TYPES.every((ft) => enabled[ft.id]);
  const allOff = DOWNLOAD_FILE_TYPES.every((ft) => !enabled[ft.id]);
  const indeterminate = !allOn && !allOff;

  const toggleAll = () => {
    const next = !allOn;
    setEnabled(Object.fromEntries(DOWNLOAD_FILE_TYPES.map((ft) => [ft.id, next])) as Record<FileTypeId, boolean>);
  };

  const toggle = (id: FileTypeId) => {
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
      PaperProps={{ sx: { borderRadius: 2 } }}>
      <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography variant="subtitle1" fontWeight={600} sx={{ color: moondust[800] }}>
              Configure downloads
            </Typography>
            {teamName && (
              <Typography variant="caption" sx={{ color: moondust[500] }}>
                {teamName}
              </Typography>
            )}
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: moondust[400], mt: -0.5, mr: -1 }}>
            <FontAwesomeIcon icon={faXmark} fontSize={14} />
          </IconButton>
        </Stack>
        <Typography variant="body2" sx={{ color: moondust[500], mt: 1.5, mb: 0.5 }}>
          Choose which file types members of this team are allowed to download from the data room.
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ px: 2, py: 0.5 }}>
        {/* Master toggle */}
        <Stack direction="row" alignItems="center" sx={{ py: 0.75, px: 1 }}>
          <Checkbox
            size="small"
            checked={allOn}
            indeterminate={indeterminate}
            onChange={toggleAll}
            sx={{ p: 0.25, mr: 1 }}
          />
          <Typography variant="body2" fontWeight={600} sx={{ color: moondust[700] }}>
            All file types
          </Typography>
        </Stack>
        <Divider sx={{ mx: 1, mb: 0.5 }} />
        {/* Per-type toggles */}
        {DOWNLOAD_FILE_TYPES.map((ft) => (
          <Stack key={ft.id} direction="row" alignItems="center" sx={{ py: 0.5, px: 1,
            borderRadius: 1, '&:hover': { bgcolor: moondust[50] } }}>
            <Checkbox
              size="small"
              checked={enabled[ft.id]}
              onChange={() => toggle(ft.id)}
              sx={{ p: 0.25, mr: 1 }}
            />
            <Typography variant="body2" sx={{ color: moondust[700] }}>
              {ft.label}
            </Typography>
          </Stack>
        ))}
      </Box>
      <Divider />
      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: 3, py: 1.5 }}>
        <Button size="small" variant="text" onClick={onClose}
          sx={{ color: moondust[600], textTransform: 'none' }}>
          Cancel
        </Button>
        <Button size="small" variant="contained" onClick={onClose}
          sx={{ textTransform: 'none', bgcolor: moondust[900], '&:hover': { bgcolor: moondust[800] } }}>
          Save
        </Button>
      </Stack>
    </Dialog>
  );
}

// ── Invite dialog ──────────────────────────────────────────────────────────────

function InviteDialog({ open, defaultSide = 'sell', sellTeams = [], buyTeams = [], onClose, onSubmit, prefill, animated = false }: {
  open: boolean;
  defaultSide?: 'sell' | 'buy';
  sellTeams?: Team[];
  buyTeams?: Team[];
  onClose: () => void;
  onSubmit: (result: InviteResult) => void;
  prefill?: WalkthroughDialogPrefill;
  animated?: boolean;
}) {
  const isBuyMode = defaultSide === 'buy';
  const [emails, setEmails] = useState(['']);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamJob, setNewTeamJob] = useState<RoleId>(isBuyMode ? 'reviewer' : 'limited-admin');
  const [qaDisplayName, setQaDisplayName] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const animTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // Cancel any running animation
    animTimers.current.forEach(clearTimeout);
    animTimers.current = [];

    if (!open) return;

    // Non-animated: set values immediately
    if (!animated || !prefill) {
      setEmails(prefill?.emails?.length ? [...prefill.emails, ''] : ['']);
      setBulkMode(false);
      setBulkText('');
      setSelectedTeamId(prefill?.teamId ?? '');
      setNewTeamName(prefill?.newTeamName ?? '');
      setNewTeamJob(isBuyMode ? 'reviewer' : 'limited-admin');
      setQaDisplayName(prefill?.qaDisplayName ?? '');
      return;
    }

    // Animated walkthrough: start fresh, then type character by character
    setEmails(['']);
    setBulkMode(false);
    setBulkText('');
    setSelectedTeamId('');
    setNewTeamName('');
    setNewTeamJob(isBuyMode ? 'reviewer' : 'limited-admin');
    setQaDisplayName('');

    const at = (ms: number, fn: () => void) => {
      animTimers.current.push(setTimeout(fn, ms));
    };

    let t = 380;

    const targetTeamId = prefill.teamId ?? '';
    const targetTeamName = prefill.newTeamName ?? '';
    const targetEmails = prefill.emails ?? [];
    const targetQaName = prefill.qaDisplayName ?? '';

    if (targetTeamId === '__admin__') {
      // Snap to admin immediately
      at(t, () => setSelectedTeamId('__admin__'));
      t += 320;
    } else if (targetTeamId === '__new__' && targetTeamName) {
      // Select "create new team" then type team name
      at(t, () => setSelectedTeamId('__new__'));
      t += 280;
      for (let c = 1; c <= targetTeamName.length; c++) {
        const slice = targetTeamName.slice(0, c);
        at(t, () => setNewTeamName(slice));
        t += 38;
      }
      t += 320;
      // Type Q&A display name if present
      if (targetQaName) {
        for (let c = 1; c <= targetQaName.length; c++) {
          const slice = targetQaName.slice(0, c);
          at(t, () => setQaDisplayName(slice));
          t += 38;
        }
        t += 280;
      }
    } else if (targetTeamId) {
      at(t, () => setSelectedTeamId(targetTeamId));
      t += 320;
    }

    // Type emails one by one
    targetEmails.forEach((email, ei) => {
      for (let c = 1; c <= email.length; c++) {
        const slice = email.slice(0, c);
        const idx = ei;
        at(t, () => setEmails((prev) => { const n = [...prev]; n[idx] = slice; return n; }));
        t += 38;
      }
      t += 220;
      if (ei < targetEmails.length - 1) {
        const capturedEi = ei;
        at(t, () => setEmails((prev) => {
          const n = [...prev];
          if (n.length <= capturedEi + 1) n.push('');
          return n;
        }));
        t += 80;
      }
    });

    return () => { animTimers.current.forEach(clearTimeout); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, animated]);

  const currentTeams = isBuyMode ? buyTeams : sellTeams.filter((t) => t.id !== 'admins');
  const selectedTeam = currentTeams.find((t) => t.id === selectedTeamId);
  const isAdmin = selectedTeamId === '__admin__';

  const handleEmailBlur = (index: number) => {
    if (emails[index].trim() && index === emails.length - 1) {
      setEmails((prev) => [...prev, '']);
    }
  };

  const handleEmailKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (emails[index].trim()) {
        setEmails((prev) => { const n = [...prev]; n.splice(index + 1, 0, ''); return n; });
        setTimeout(() => inputRefs.current[index + 1]?.focus(), 0);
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

  const validEmails = bulkMode
    ? bulkText.split(/[\n,;]+/).map((e) => e.trim()).filter(Boolean)
    : emails.filter((e) => e.trim());

  const handleSend = () => {
    if (!validEmails.length) { onClose(); return; }
    onSubmit({
      emails: validEmails,
      side: defaultSide,
      teamId: isAdmin ? '__admin__' : (selectedTeamId === '__new__' ? undefined : selectedTeamId || undefined),
      newTeamName: selectedTeamId === '__new__' ? newTeamName.trim() : undefined,
      newTeamJob: selectedTeamId === '__new__' ? newTeamJob : undefined,
      qaDisplayName: (selectedTeamId === '__new__' && isBuyMode && qaDisplayName.trim())
        ? qaDisplayName.trim() : undefined,
    });
    onClose();
  };

  const dialogTitle = isAdmin ? 'Invite administrator' : isBuyMode ? 'Buy side invite' : 'Sell side invite';
  const teamHelperText = selectedTeamId === '__new__'
    ? (isBuyMode ? 'You can set download preferences and folder assignments after the team is created.' : newTeamName.trim() ? `"${newTeamName}" will be created with 0 folders — assign folders after invitation.` : 'You can assign folders after the invitation is sent.')
    : selectedTeam
    ? (selectedTeam.folderCount > 0 ? `This team has access to ${selectedTeam.folderCount} folder${selectedTeam.folderCount !== 1 ? 's' : ''}.` : 'This team has no folders assigned — you can assign folders after.')
    : null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <FontAwesomeIcon icon={faUserPlus} style={{ color: moondust[500] }} />
            <Typography variant="h6" fontSize={16} fontWeight={600}>{dialogTitle}</Typography>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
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
              <Tooltip title={bulkMode ? 'Switch to individual fields' : 'Paste multiple emails at once'}>
                <IconButton size="small" onClick={toggleBulkMode}
                  sx={{ color: bulkMode ? topaz[600] : moondust[400], p: 0.25, '&:hover': { color: topaz[600] } }}>
                  <FontAwesomeIcon icon={bulkMode ? faList : faAlignLeft} fontSize={12} />
                </IconButton>
              </Tooltip>
            </Stack>
            {bulkMode ? (
              <TextField multiline minRows={3} maxRows={8} size="small" fullWidth value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'One email per line, or comma-separated:\nmtorres@acmecapital.com\ns.chen@acmecapital.com'} />
            ) : (
              <Stack spacing={1}>
                {emails.map((email, i) => (
                  <Stack key={i} direction="row" alignItems="center" spacing={0.5}>
                    <TextField size="small" fullWidth value={email}
                      inputRef={(el) => { inputRefs.current[i] = el; }}
                      onChange={(e) => { const n = [...emails]; n[i] = e.target.value; setEmails(n); }}
                      onBlur={() => handleEmailBlur(i)}
                      onKeyDown={(e) => handleEmailKeyDown(e, i)}
                      InputProps={{ startAdornment: <Box sx={{ mr: 1, color: moondust[400] }}><FontAwesomeIcon icon={faEnvelope} fontSize={13} /></Box> }}
                    />
                    {emails.length > 1 && (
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
          <Box>
              <Typography sx={FIELD_LABEL_SX}>Team</Typography>
              <FormControl size="small" fullWidth>
                <Select notched={false} value={selectedTeamId} displayEmpty
                  onChange={(e) => { const v = e.target.value as string; setSelectedTeamId(v); if (v !== '__new__') setNewTeamName(''); }}
                  renderValue={(val) => {
                    if (!val) return <Box component="span" sx={{ color: 'text.disabled' }}>Select a team…</Box>;
                    if (val === '__new__') return 'Create new team…';
                    if (val === '__admin__') return 'Full administrators';
                    return currentTeams.find((t) => t.id === val)?.name ?? val;
                  }}
                  sx={{ borderRadius: 2 }}>
                  {!isBuyMode && <MenuItem value="__admin__">Full administrators</MenuItem>}
                  {currentTeams.map((t) => <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>)}
                  <Divider />
                  <MenuItem value="__new__" sx={{ color: topaz[600] }}>
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      <FontAwesomeIcon icon={faPlus} fontSize={11} />
                      <span>Create new team…</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>

              {/* Full admins — Q&A Manager context */}
              {isAdmin && (
                <Stack direction="row" alignItems="flex-start" spacing={1}
                  sx={{ mt: 1, px: 1.25, py: 1, bgcolor: topaz[50], borderRadius: 1,
                    border: `1px solid ${topaz[100]}` }}>
                  <FontAwesomeIcon icon={faComments}
                    style={{ fontSize: 12, color: topaz[600], marginTop: 2, flexShrink: 0 }} />
                  <Box>
                    <Typography variant="caption" fontWeight={600} sx={{ color: topaz[700], display: 'block' }}>
                      Q&A Manager
                    </Typography>
                    <Typography variant="caption" sx={{ color: topaz[600] }}>
                      Administrators manage Q&A workflows — they route questions, oversee the process, and have full visibility. They are not direct Q or A participants.
                    </Typography>
                  </Box>
                </Stack>
              )}

              {/* Existing team role banner — with description */}
              {selectedTeam && (() => {
                const roleInfo = ROLES.find((r) => r.id === selectedTeam.defaultJob);
                return (
                  <Stack direction="row" alignItems="flex-start" spacing={0.75}
                    sx={{ mt: 1, px: 1.25, py: 0.875, bgcolor: moondust[50], borderRadius: 1 }}>
                    <FontAwesomeIcon icon={faShieldHalved}
                      style={{ fontSize: 11, color: moondust[400], marginTop: 2, flexShrink: 0 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: moondust[700] }}>
                        Members of this team get{' '}
                        <strong>{roleLabel(selectedTeam.defaultJob)}</strong> access.
                      </Typography>
                      {roleInfo && (
                        <Typography variant="caption" sx={{ color: moondust[500], display: 'block', mt: 0.25 }}>
                          {roleInfo.description}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                );
              })()}

              {/* New team inline form */}
              {selectedTeamId === '__new__' && (
                <>
                  <Box sx={{ mt: 1.5 }}>
                    <Typography sx={FIELD_LABEL_SX}>Team name</Typography>
                    <TextField size="small" fullWidth value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="e.g. M&A Advisory"
                      autoFocus
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                  </Box>
                  <Box sx={{ mt: 1.5 }}>
                    <Typography sx={FIELD_LABEL_SX}>Job for this team</Typography>
                    {isBuyMode ? (
                      <Stack direction="row" alignItems="center" spacing={1}
                        sx={{ px: 1.25, py: 0.875, border: `1px solid ${moondust[200]}`, borderRadius: 2,
                          bgcolor: moondust[50] }}>
                        <Chip label="Reviewer" size="small"
                          sx={{ height: 18, fontSize: 10, bgcolor: topaz[50], color: topaz[700],
                            border: `1px solid ${topaz[100]}`, '& .MuiChip-label': { px: 0.75 } }} />
                        <Typography variant="caption" sx={{ color: moondust[500] }}>
                          Buy-side teams are always Reviewers
                        </Typography>
                      </Stack>
                    ) : (
                      <FormControl size="small" fullWidth>
                        <Select notched={false} value={newTeamJob}
                          onChange={(e) => setNewTeamJob(e.target.value as RoleId)}
                          renderValue={(val) => roleLabel(val as RoleId)}
                          sx={{ borderRadius: 2 }}>
                          {SELL_ROLES.map((r) => (
                            <MenuItem key={r.id} value={r.id} sx={{ display: 'block', py: 1 }}>
                              <Typography variant="body2" fontWeight={500}>{r.label}</Typography>
                              <Typography variant="caption" sx={{ color: moondust[500] }}>{r.description}</Typography>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  </Box>
                  {/* Q&A context */}
                  <Stack direction="row" alignItems="flex-start" spacing={1}
                    sx={{ mt: 1.5, px: 1.25, py: 1, bgcolor: topaz[50], borderRadius: 1,
                      border: `1px solid ${topaz[100]}` }}>
                    <FontAwesomeIcon icon={faComments}
                      style={{ fontSize: 12, color: topaz[600], marginTop: 2, flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="caption" fontWeight={600} sx={{ color: topaz[700], display: 'block' }}>
                        {isBuyMode ? 'Question team' : 'Answer team'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: topaz[600] }}>
                        {isBuyMode
                          ? 'Buy-side teams are automatically part of the Q&A question track. Members can submit questions to the sell side through the Q&A module.'
                          : 'Sell-side teams are automatically part of the Q&A answer track. Members are responsible for responding to buyer questions.'}
                      </Typography>
                      {isBuyMode && (
                        <Box sx={{ mt: 1 }}>
                          <Typography sx={{ ...FIELD_LABEL_SX, color: topaz[700] }}>
                            Display name in Q&A
                          </Typography>
                          <TextField
                            size="small"
                            fullWidth
                            value={qaDisplayName}
                            onChange={(e) => setQaDisplayName(e.target.value)}
                            placeholder={newTeamName || 'Same as team name'}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 1.5,
                                bgcolor: 'white',
                                fontSize: 13,
                              },
                            }}
                          />
                          <Typography variant="caption" sx={{ color: topaz[600], mt: 0.5, display: 'block' }}>
                            Shown to your sell-side team instead of the real name — keeps the buyer's identity confidential. Leave blank to use the team name.
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Stack>
                </>
              )}

              {teamHelperText && (
                <Typography sx={{ fontSize: '0.75rem', lineHeight: 1.66, letterSpacing: '0.4px', mt: '4px',
                  color: (selectedTeamId === '__new__' || (selectedTeam && selectedTeam.folderCount === 0)) ? amber[700] : 'text.secondary' }}>
                  {teamHelperText}
                </Typography>
              )}
            </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" onClick={handleSend} disabled={validEmails.length === 0}
          startIcon={<FontAwesomeIcon icon={faEnvelope} />}>
          Send invitation{validEmails.length !== 1 ? 's' : ''}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Assign folders dialog ──────────────────────────────────────────────────────

function FolderTreeNode({ node, depth, selected, onToggle, expandedDocs, onToggleDocs, expandedNodes, onToggleExpand }: {
  node: FileNode; depth: number; selected: Set<string>;
  onToggle: (node: FileNode) => void;
  expandedDocs: Set<string>; onToggleDocs: (id: string) => void;
  expandedNodes: Set<string>; onToggleExpand: (id: string) => void;
}) {
  const checkState = getFolderCheckState(node, selected);
  const hasChildren = (node.children?.length ?? 0) > 0;
  const docsExpanded = expandedDocs.has(node.id);

  return (
    <>
      <Stack direction="row" alignItems="center" className="folder-tree-row"
        sx={{ pl: depth * 2.5 + 0.5, pr: 0.5, py: 0.5, borderRadius: 0.75, '&:hover': { bgcolor: moondust[50] } }}>
        {hasChildren ? (
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); onToggleExpand(node.id); }}
            sx={{ p: 0.25, color: moondust[400], transition: 'transform 0.15s',
              transform: expandedNodes.has(node.id) ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <FontAwesomeIcon icon={faChevronDown} fontSize={10} />
          </IconButton>
        ) : <Box sx={{ width: 22 }} />}
        <Checkbox size="small"
          checked={checkState === 'checked'}
          indeterminate={checkState === 'indeterminate'}
          onChange={() => onToggle(node)}
          sx={{ p: 0.375, mr: 0.25 }} />
        <FontAwesomeIcon
          icon={depth === 0 ? faFolderTree : hasChildren ? faFolder : faFolderOpen}
          style={{ fontSize: 13, color: depth === 0 ? topaz[500] : moondust[500], marginRight: 6, flexShrink: 0 }} />
        <Typography variant="body2" sx={{ flex: 1, fontWeight: depth === 0 ? 600 : 400, fontSize: 13 }}>
          {node.name}
        </Typography>
        <Chip label={node.docCount} size="small"
          sx={{ height: 18, fontSize: 11, bgcolor: moondust[100], color: moondust[600], mr: 0.5,
            '& .MuiChip-label': { px: 0.75 } }} />
        <Tooltip title={docsExpanded ? 'Hide documents' : 'Show documents'}>
          <IconButton size="small" onClick={() => onToggleDocs(node.id)}
            sx={{ p: 0.25, color: docsExpanded ? topaz[500] : moondust[300], opacity: docsExpanded ? 1 : 0,
              transition: 'opacity 0.15s',
              '.folder-tree-row:hover &': { opacity: 0.6 },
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

function AssignFoldersDialog({ open, team, onClose, onSave }: {
  open: boolean; team: Team | null; onClose: () => void;
  onSave: (teamId: string, folderCount: number) => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expandedDocs, setExpandedDocs] = useState<Set<string>>(new Set());
  const [showAllDocs, setShowAllDocs] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(() => new Set(getAllIds(FILE_TREE)));

  useEffect(() => {
    if (open) {
      setSelected(new Set());
      setExpandedDocs(new Set());
      setShowAllDocs(false);
      setExpandedNodes(new Set(getAllIds(FILE_TREE)));
    }
  }, [open]);

  const handleToggleShowAllDocs = () => {
    const next = !showAllDocs;
    setShowAllDocs(next);
    setExpandedDocs(next ? new Set(getAllIds(FILE_TREE)) : new Set());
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
              {team && <Typography variant="caption" sx={{ color: moondust[500] }}>{team.name}</Typography>}
            </Box>
          </Stack>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0.5, pb: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="caption" sx={{ color: moondust[400] }}>Checking a folder includes all its subfolders.</Typography>
          <FormControlLabel
            control={<Switch size="small" checked={showAllDocs} onChange={handleToggleShowAllDocs} />}
            label={<Typography variant="caption" sx={{ color: moondust[500], whiteSpace: 'nowrap' }}>Show documents</Typography>}
            sx={{ ml: 2, mr: 0, flexShrink: 0 }} />
        </Stack>
        <Box sx={{ maxHeight: 380, overflowY: 'auto', border: `1px solid ${moondust[200]}`, borderRadius: 1, p: 0.5 }}>
          <FolderTreeNode
            node={FILE_TREE}
            depth={0}
            selected={selected}
            onToggle={(node) => setSelected((prev) => toggleFolderSelection(node, prev))}
            expandedDocs={expandedDocs}
            onToggleDocs={(id) => setExpandedDocs((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; })}
            expandedNodes={expandedNodes}
            onToggleExpand={(id) => setExpandedNodes((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; })}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, justifyContent: 'space-between' }}>
        <Typography variant="caption" sx={{ color: moondust[500] }}>
          {selectedFolderCount === 0 ? 'No folders selected' : `${selectedFolderCount} folder${selectedFolderCount !== 1 ? 's' : ''} selected`}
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

// ── Move to team dialog ────────────────────────────────────────────────────────

function MoveToTeamDialog({ open, member, teams, onClose }: {
  open: boolean; member: Member | null; teams: Team[]; onClose: () => void;
}) {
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
        {member && <Typography variant="caption" sx={{ color: moondust[500] }}>{member.name}</Typography>}
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <RadioGroup value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
          {teams.filter((t) => t.id !== member?.teamId).map((t) => (
            <FormControlLabel key={t.id} value={t.id} control={<Radio size="small" />}
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="body2">{t.name}</Typography>
                  <Typography variant="caption" sx={{ color: moondust[400] }}>
                    · {t.members.length} member{t.members.length !== 1 ? 's' : ''}
                  </Typography>
                </Stack>
              } />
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

// ── Activity dialog ────────────────────────────────────────────────────────────

const ACTIVITY_ENTRIES = [
  { id: 'a1', action: 'Opened document', target: 'Annual Report FY2023.pdf', time: '2 hours ago', icon: faFileLines },
  { id: 'a2', action: 'Browsed folder', target: '01.02 Financial projections', time: '2 hours ago', icon: faFolder },
  { id: 'a3', action: 'Downloaded document', target: 'Q3 Management Accounts.xlsx', time: '5 hours ago', icon: faFileLines },
  { id: 'a4', action: 'Opened document', target: 'IP Portfolio Summary.pdf', time: 'Yesterday', icon: faFileLines },
  { id: 'a5', action: 'Browsed folder', target: '02.03 IP & patents', time: 'Yesterday', icon: faFolder },
  { id: 'a6', action: 'Session started', target: 'Data room access', time: '3 days ago', icon: faUserCheck },
];

function ActivityDialog({ open, name, onClose }: { open: boolean; name: string; onClose: () => void }) {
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
        {ACTIVITY_ENTRIES.map((entry, i) => (
          <Stack key={entry.id} direction="row" spacing={1.5} alignItems="flex-start"
            sx={{ py: 1.25, borderBottom: i < ACTIVITY_ENTRIES.length - 1 ? `1px solid ${moondust[100]}` : 'none' }}>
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
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Edit team dialog ───────────────────────────────────────────────────────────

function EditTeamDialog({ open, team, side = 'sell', onClose, onSave }: {
  open: boolean; team: Team | null; side?: 'sell' | 'buy'; onClose: () => void;
  onSave: (teamId: string, name: string, qaDisplayName?: string) => void;
}) {
  const [name, setName] = useState('');
  const [qaDisplayName, setQaDisplayName] = useState('');
  useEffect(() => {
    if (open && team) {
      setName(team.name);
      setQaDisplayName(team.qaDisplayName ?? '');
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
          {side === 'buy' && (
            <Stack direction="row" alignItems="flex-start" spacing={1}
              sx={{ px: 1.25, py: 1, bgcolor: topaz[50], borderRadius: 1, border: `1px solid ${topaz[100]}` }}>
              <FontAwesomeIcon icon={faComments}
                style={{ fontSize: 12, color: topaz[600], marginTop: 4, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" fontWeight={600} sx={{ color: topaz[700], display: 'block', mb: 0.75 }}>
                  Q&A display name
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  value={qaDisplayName}
                  onChange={(e) => setQaDisplayName(e.target.value)}
                  placeholder={name || 'Same as team name'}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, bgcolor: 'white', fontSize: 13 } }}
                />
                <Typography variant="caption" sx={{ color: topaz[600], mt: 0.5, display: 'block' }}>
                  Shown to sell-side members in Q&A instead of the real name. Leave blank to use the team name.
                </Typography>
              </Box>
            </Stack>
          )}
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
          onClick={() => {
            if (team) onSave(team.id, name.trim(), qaDisplayName.trim() || undefined);
            onClose();
          }}>
          Save changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Custom columns dialog ──────────────────────────────────────────────────────

function CustomColumnsDialog({ open, selectedIds, onClose, onSave }: {
  open: boolean; selectedIds: string[]; onClose: () => void; onSave: (ids: string[]) => void;
}) {
  const [checked, setChecked] = useState<Set<string>>(new Set(selectedIds));

  useEffect(() => {
    if (open) setChecked(new Set(selectedIds));
  }, [open, selectedIds]);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const section = (label: string, teams: Team[]) => (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="caption" fontWeight={600}
        sx={{ color: moondust[500], textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      {teams.map((t) => (
        <FormControlLabel key={t.id}
          control={<Checkbox size="small" checked={checked.has(t.id)} onChange={() => toggle(t.id)} sx={{ py: 0.375 }} />}
          label={
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2">{t.name}</Typography>
              <Typography variant="caption" sx={{ color: moondust[400] }}>
                · {t.members.length} member{t.members.length !== 1 ? 's' : ''}
              </Typography>
            </Stack>
          }
          sx={{ display: 'flex', mx: 0, my: 0 }}
        />
      ))}
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6" fontSize={15} fontWeight={600}>Choose columns</Typography>
          <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        {section('Buyer teams', BUY_TEAMS)}
        <Divider sx={{ my: 1.5 }} />
        {section('Seller teams', SELL_TEAMS.filter((t) => t.id !== 'admins'))}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="text" onClick={onClose} sx={{ color: moondust[600] }}>Cancel</Button>
        <Button variant="contained" disabled={checked.size === 0}
          onClick={() => { onSave([...checked]); onClose(); }}>
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

// ── Walkthrough controller ─────────────────────────────────────────────────────

interface WalkthroughDialogPrefill {
  side: 'sell' | 'buy';
  teamId?: string;
  emails?: string[];
  newTeamName?: string;
  qaDisplayName?: string;
}

interface WalkthroughStep {
  label: string;
  hint: string;
  tab: number;
  scene: SceneState;
  dialog: WalkthroughDialogScene;
  prefill?: WalkthroughDialogPrefill;
}

const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    label: 'Deal room created',
    hint: 'A new deal room — only you as administrator.',
    tab: 0, scene: SCENE_EMPTY, dialog: null,
  },
  {
    label: 'Invite a co-admin',
    hint: 'Adding Todd Marcus as a second administrator.',
    tab: 0, scene: SCENE_EMPTY, dialog: 'invite-sell-admin',
    prefill: { side: 'sell', teamId: '__admin__', emails: ['todd.marcus@northsidepartners.com'] },
  },
  {
    label: 'Co-admin invited',
    hint: 'Todd appears in Administrators with an invitation pending.',
    tab: 0, scene: SCENE_SELL_ADMIN, dialog: null,
  },
  {
    label: 'Invite the deal team',
    hint: 'Creating M&A Advisory and inviting Pat, Rose, and Bree.',
    tab: 0, scene: SCENE_SELL_ADMIN, dialog: 'invite-sell-team',
    prefill: {
      side: 'sell', teamId: '__new__', newTeamName: 'M&A Advisory',
      emails: ['pat.riley@northsidepartners.com', 'rose.chen@northsidepartners.com', 'bree.osullivan@northsidepartners.com'],
    },
  },
  {
    label: 'Sell side ready',
    hint: 'Two admins and M&A Advisory in place. Now the buy side.',
    tab: 0, scene: SCENE_SELL_TEAM, dialog: null,
  },
  {
    label: 'Invite the first buyer',
    hint: 'Creating Acme Capital Partners as Interested Party A.',
    tab: 1, scene: SCENE_SELL_TEAM, dialog: 'invite-buy',
    prefill: {
      side: 'buy', teamId: '__new__', newTeamName: 'Acme Capital Partners',
      emails: ['mtorres@acmecapital.com', 's.chen@acmecapital.com'],
      qaDisplayName: 'Party A',
    },
  },
  {
    label: 'First buyer invited',
    hint: "Acme Capital Partners is pending. Invite more buyers or explore access settings — it's all live.",
    tab: 1, scene: SCENE_BUY_READY, dialog: null,
  },
];

function WalkthroughController({ stepIndex, onStepChange, scenario, onScenarioChange }: {
  stepIndex: number;
  onStepChange: (i: number) => void;
  scenario: Scenario;
  onScenarioChange: (s: Scenario) => void;
}) {
  const total = WALKTHROUGH_STEPS.length;
  const step = WALKTHROUGH_STEPS[stepIndex];
  const isLast = stepIndex === total - 1;
  const [minimized, setMinimized] = useState(false);

  if (minimized) {
    return (
      <Box sx={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        zIndex: 1400,
        bgcolor: isLast ? 'rgba(10,55,30,0.88)' : 'rgba(18,18,24,0.88)',
        backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
        borderRadius: 3, px: 1.5, py: 0.625, color: 'white',
        display: 'flex', alignItems: 'center', gap: 1.5,
        boxShadow: '0 4px 28px rgba(0,0,0,0.35)',
        userSelect: 'none', cursor: 'default',
        transition: 'background-color 0.4s ease',
      }}>
        {/* Dot indicators (compact) */}
        <Stack direction="row" spacing={0.5} alignItems="center">
          {Array.from({ length: total }).map((_, i) => (
            <Box key={i} onClick={() => { onStepChange(i); setMinimized(false); }} sx={{
              width: i === stepIndex ? 14 : 5, height: 5, borderRadius: 3, cursor: 'pointer',
              bgcolor: i === stepIndex ? 'white' : 'rgba(255,255,255,0.28)',
              transition: 'all 0.22s ease',
            }} />
          ))}
        </Stack>
        <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', flexShrink: 0 }}>
          {step.label}
        </Typography>
        <Tooltip title="Expand controller">
          <IconButton size="small" onClick={() => setMinimized(false)}
            sx={{ color: 'rgba(255,255,255,0.55)', p: 0.375,
              '&:hover': { color: 'white' }, flexShrink: 0 }}>
            <FontAwesomeIcon icon={faChevronUp} fontSize={10} />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Box sx={{
      position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
      zIndex: 1400,
      bgcolor: isLast ? 'rgba(10,55,30,0.82)' : 'rgba(18,18,24,0.82)',
      backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      borderRadius: 3, px: 2, pt: isLast ? 1.5 : 1.25, pb: 1.25, color: 'white',
      display: 'flex', flexDirection: 'column', gap: 0.75,
      boxShadow: '0 4px 28px rgba(0,0,0,0.35)',
      minWidth: 420, maxWidth: 560, userSelect: 'none',
      transition: 'background-color 0.4s ease',
    }}>
      {/* Scenario switcher — only at last step */}
      {isLast && (
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', flexShrink: 0 }}>
            Scenario
          </Typography>
          <ToggleButtonGroup value={scenario} exclusive size="small"
            onChange={(_, v) => v && onScenarioChange(v as Scenario)}
            sx={{
              flex: 1,
              '& .MuiToggleButton-root': {
                flex: 1, color: 'rgba(255,255,255,0.5)',
                borderColor: 'rgba(255,255,255,0.18)',
                textTransform: 'none', fontSize: 11, py: 0.4, px: 1,
                '&.Mui-selected': {
                  bgcolor: 'rgba(255,255,255,0.16)', color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
              },
            }}>
            <ToggleButton value="empty">Empty</ToggleButton>
            <ToggleButton value="demo">Demo</ToggleButton>
            <ToggleButton value="full">Full deal</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      )}

      {/* Nav row */}
      <Stack direction="row" alignItems="center" gap={1.5}>
        <IconButton size="small" onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
          disabled={stepIndex === 0}
          sx={{ color: 'white', '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' }, p: 0.5, flexShrink: 0 }}>
          <FontAwesomeIcon icon={faChevronLeft} fontSize={11} />
        </IconButton>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" fontWeight={600}
            sx={{ display: 'block', color: 'rgba(255,255,255,0.92)', lineHeight: 1.3, fontSize: 12 }}>
            {step.label}
          </Typography>
          <Typography variant="caption"
            sx={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, lineHeight: 1.3 }}>
            {step.hint}
          </Typography>
        </Box>

        {/* Dot indicators */}
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
          {Array.from({ length: total }).map((_, i) => (
            <Box key={i} onClick={() => onStepChange(i)} sx={{
              width: i === stepIndex ? 16 : 6, height: 6, borderRadius: 3, cursor: 'pointer',
              bgcolor: i === stepIndex ? 'white' : 'rgba(255,255,255,0.28)',
              transition: 'all 0.22s ease',
            }} />
          ))}
        </Stack>

        {!isLast ? (
          <>
            <IconButton size="small" onClick={() => onStepChange(stepIndex + 1)}
              sx={{ color: 'white', p: 0.5, flexShrink: 0 }}>
              <FontAwesomeIcon icon={faChevronDown} style={{ transform: 'rotate(-90deg)' }} fontSize={11} />
            </IconButton>
            <Tooltip title="Skip to end">
              <IconButton size="small" onClick={() => onStepChange(total - 1)}
                sx={{ color: 'rgba(255,255,255,0.5)', p: 0.5, flexShrink: 0,
                  '&:hover': { color: 'white' } }}>
                <FontAwesomeIcon icon={faForwardFast} fontSize={11} />
              </IconButton>
            </Tooltip>
          </>
        ) : (
          <Tooltip title="Restart walkthrough">
            <IconButton size="small" onClick={() => onStepChange(0)}
              sx={{ color: 'rgba(255,255,255,0.55)', p: 0.5, flexShrink: 0,
                '&:hover': { color: 'white' } }}>
              <FontAwesomeIcon icon={faChevronLeft} style={{ transform: 'rotate(180deg)' }} fontSize={11} />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title="Minimize">
          <IconButton size="small" onClick={() => setMinimized(true)}
            sx={{ color: 'rgba(255,255,255,0.4)', p: 0.5, flexShrink: 0, ml: 0.25,
              '&:hover': { color: 'white' } }}>
            <FontAwesomeIcon icon={faChevronDown} fontSize={10} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}

export default function PeopleTabV2() {
  // ── Tab / view state ───────────────────────────────────────────────────────
  const [mainTab, setMainTab] = useState(0);
  const [viewMode, setViewMode] = useState<'team' | 'people'>('team');
  const [peopleQuery, setPeopleQuery] = useState('');
  const [columnMode, setColumnMode] = useState<ColumnMode>('buy');
  const [customTeamIds, setCustomTeamIds] = useState<string[]>(BUY_TEAMS.map((t) => t.id));
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [contentQuery, setContentQuery] = useState('');
  const [downloadConfigTeamId, setDownloadConfigTeamId] = useState<string | null>(null);

  // ── Walkthrough state ──────────────────────────────────────────────────────
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [scenario, setScenario] = useState<Scenario>('demo');
  const [liveState, setLiveState] = useState<SceneState | null>(null);

  const currentStep = WALKTHROUGH_STEPS[walkthroughStep];
  const isInteractive = walkthroughStep === WALKTHROUGH_STEPS.length - 1;

  // Initialize live state when entering interactive mode
  useEffect(() => {
    if (isInteractive && !liveState) {
      setLiveState(JSON.parse(JSON.stringify(SCENE_BUY_READY)));
    }
  }, [isInteractive, liveState]);

  const effectiveScene: SceneState = (isInteractive && liveState) ? liveState : currentStep.scene;
  const sellTeams = effectiveScene.sellTeams;
  const buyTeams = effectiveScene.buyTeams;

  // ── Dialog state ───────────────────────────────────────────────────────────
  const [manualInviteOpen, setManualInviteOpen] = useState(false);
  const [assignFoldersTeamId, setAssignFoldersTeamId] = useState<string | null>(null);
  const [editTeamId, setEditTeamId] = useState<string | null>(null);
  const [moveToTeamMember, setMoveToTeamMember] = useState<Member | null>(null);
  const [activityName, setActivityName] = useState<string | null>(null);

  // Dialog open if step specifies one OR user manually opened it
  const inviteOpen = Boolean(currentStep.dialog) || manualInviteOpen;
  const inviteSide: 'sell' | 'buy' = currentStep.dialog === 'invite-buy' ? 'buy' : mainTab === 1 ? 'buy' : 'sell';

  const isSell = mainTab === 0;
  const isContent = mainTab === 2;
  const teams = isSell ? sellTeams : buyTeams;
  const allTeams = [...sellTeams, ...buyTeams];

  const visibleContentTeams: Team[] =
    columnMode === 'buy' ? effectiveScene.buyTeams
    : columnMode === 'sell' ? effectiveScene.sellTeams.filter((t) => t.id !== 'admins')
    : ALL_POSSIBLE_TEAMS.filter((t) => customTeamIds.includes(t.id));

  const assignFoldersTeam = assignFoldersTeamId
    ? allTeams.find((t) => t.id === assignFoldersTeamId) ?? null
    : null;
  const editTeam = editTeamId ? allTeams.find((t) => t.id === editTeamId) ?? null : null;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const updateLive = (updater: (s: SceneState) => SceneState) => {
    setLiveState((prev) => updater(JSON.parse(JSON.stringify(prev ?? SCENE_BUY_READY))));
  };

  const handleInviteSubmit = useCallback((result: InviteResult) => {
    // Don't mutate liveState during walkthrough-controlled steps — the scene transition
    // is handled by advancing walkthroughStep, not by live state updates.
    if (!isInteractive) { setManualInviteOpen(false); return; }

    const makeMembers = (teamId: string, teamName: string, role: RoleId): Member[] =>
      result.emails.map((email, i) => ({
        id: `m-${Date.now()}-${i}`,
        name: nameFromEmail(email),
        email, role,
        status: 'invited' as MemberStatus,
        teamId, teamName,
      }));

    updateLive((scene) => {
      if (result.side === 'sell') {
        if (result.teamId === '__admin__') {
          scene.sellTeams = scene.sellTeams.map((t) =>
            t.id === 'admins' ? { ...t, members: [...t.members, ...makeMembers('admins', 'Full administrators', 'administrator')] } : t
          );
        } else if (result.teamId) {
          scene.sellTeams = scene.sellTeams.map((t) =>
            t.id === result.teamId ? { ...t, members: [...t.members, ...makeMembers(t.id, t.name, t.defaultJob)] } : t
          );
        } else if (result.newTeamName) {
          const newId = `sell-${Date.now()}`;
          const job = result.newTeamJob ?? 'limited-admin';
          scene.sellTeams = [...scene.sellTeams, {
            id: newId, name: result.newTeamName, defaultJob: job, folderCount: 0,
            members: makeMembers(newId, result.newTeamName, job),
          }];
        }
      } else {
        if (result.teamId) {
          scene.buyTeams = scene.buyTeams.map((t) =>
            t.id === result.teamId ? { ...t, members: [...t.members, ...makeMembers(t.id, t.name, t.defaultJob)] } : t
          );
        } else if (result.newTeamName) {
          const newId = `buy-${Date.now()}`;
          scene.buyTeams = [...scene.buyTeams, {
            id: newId, name: result.newTeamName, defaultJob: 'reviewer', folderCount: 0,
            qaDisplayName: result.qaDisplayName,
            members: makeMembers(newId, result.newTeamName, 'reviewer'),
          }];
        }
      }
      return scene;
    });
    setManualInviteOpen(false);
  }, [isInteractive]);

  const handleAssignFolders = useCallback((teamId: string, folderCount: number) => {
    updateLive((scene) => {
      scene.sellTeams = scene.sellTeams.map((t) => t.id === teamId ? { ...t, folderCount } : t);
      scene.buyTeams = scene.buyTeams.map((t) => t.id === teamId ? { ...t, folderCount } : t);
      return scene;
    });
    setAssignFoldersTeamId(null);
  }, []);

  const handleEditTeam = useCallback((teamId: string, name: string, qaDisplayName?: string) => {
    updateLive((scene) => {
      scene.sellTeams = scene.sellTeams.map((t) => t.id === teamId ? { ...t, name, qaDisplayName } : t);
      scene.buyTeams = scene.buyTeams.map((t) => t.id === teamId ? { ...t, name, qaDisplayName } : t);
      return scene;
    });
  }, []);

  const handleRemoveTeam = useCallback((teamId: string) => {
    updateLive((scene) => {
      scene.sellTeams = scene.sellTeams.filter((t) => t.id !== teamId);
      scene.buyTeams = scene.buyTeams.filter((t) => t.id !== teamId);
      return scene;
    });
  }, []);

  const handleScenarioChange = useCallback((s: Scenario) => {
    setScenario(s);
    if (s === 'empty') {
      setLiveState(JSON.parse(JSON.stringify(SCENE_EMPTY)));
      setMainTab(0);
    } else if (s === 'demo') {
      setLiveState(JSON.parse(JSON.stringify(SCENE_BUY_READY)));
      setMainTab(0);
    } else {
      setLiveState(JSON.parse(JSON.stringify(SCENE_FULL_DEAL)));
      setMainTab(0);
    }
  }, []);

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      projectName="Helios Climate Systems"
      user={{ name: 'Sean Kwon', initials: 'SK' }}
    >
      <Box sx={{ px: 3, pt: 3, pb: 0 }}>
        {/* Page header */}
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography variant="h5" fontWeight={700} sx={{ color: moondust[900] }}>People</Typography>
              <Chip size="small"
                icon={<FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 10, color: topaz[600] }} />}
                label="Live"
                sx={{ bgcolor: topaz[50], color: topaz[700], border: `1px solid ${topaz[200]}`,
                  fontWeight: 500, fontSize: 12, height: 22, '& .MuiChip-icon': { ml: 0.75 } }} />
            </Stack>
            <Typography variant="body2" sx={{ color: moondust[500], mt: 0.25 }}>
              Manage who has access to Helios Climate Systems and what they can do.
            </Typography>
          </Box>
          <Tooltip title="Settings">
            <IconButton size="small"
              sx={{ color: moondust[500], border: `1px solid ${moondust[200]}`, borderRadius: 1 }}>
              <FontAwesomeIcon icon={faGear} fontSize={14} />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Main tabs */}
        <Tabs value={mainTab} onChange={(_, v) => setMainTab(v)}
          sx={{ mt: 2, borderBottom: `1px solid ${moondust[200]}` }}>
          <Tab label="Sell side" sx={{ textTransform: 'none', fontWeight: 500, fontSize: 14 }} />
          <Tab label="Buy side" sx={{ textTransform: 'none', fontWeight: 500, fontSize: 14 }} />
          <Tab label="Content" sx={{ textTransform: 'none', fontWeight: 500, fontSize: 14 }}
            icon={<FontAwesomeIcon icon={faTableColumns} fontSize={12} />}
            iconPosition="start" />
        </Tabs>

        {/* Sub-bar */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 1.25 }}>
          {!isContent ? (
            <Button variant="contained" size="small"
              startIcon={<FontAwesomeIcon icon={faUserPlus} fontSize={12} />}
              onClick={() => setManualInviteOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600 }}>
              Invite people
            </Button>
          ) : (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="caption" sx={{ color: moondust[500] }}>Teams</Typography>
              <Select size="small" value={columnMode} notched={false}
                onChange={(e) => {
                  const v = e.target.value as string;
                  if (v === 'custom') setCustomDialogOpen(true);
                  else setColumnMode(v as ColumnMode);
                }}
                sx={{ minWidth: 140, borderRadius: 1.5, fontSize: 13,
                  '& .MuiSelect-select': { py: 0.6, px: 1.25 } }}>
                <MenuItem value="buy">Buy teams</MenuItem>
                <MenuItem value="sell">Sell teams</MenuItem>
                <MenuItem value="custom">
                  {columnMode === 'custom' ? `Custom (${customTeamIds.length})` : 'Custom…'}
                </MenuItem>
              </Select>
            </Stack>
          )}

          {!isContent ? (
            <Stack direction="row" alignItems="center" spacing={1.5}>
              {viewMode === 'people' && (
                <TextField
                  size="small"
                  value={peopleQuery}
                  onChange={(e) => setPeopleQuery(e.target.value)}
                  placeholder="Filter people…"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FontAwesomeIcon icon={faMagnifyingGlass} fontSize={12} style={{ color: moondust[400] }} />
                      </InputAdornment>
                    ),
                    endAdornment: peopleQuery ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setPeopleQuery('')} sx={{ p: 0.25 }}>
                          <FontAwesomeIcon icon={faXmark} fontSize={11} style={{ color: moondust[400] }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{ width: 196, '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: 13 } }}
                />
              )}
              <ToggleButtonGroup value={viewMode} exclusive size="small"
                onChange={(_, v) => { if (v) { setViewMode(v); if (v === 'team') setPeopleQuery(''); } }}
                sx={{
                  '& .MuiToggleButton-root': {
                    border: `1px solid ${moondust[200]}`,
                    textTransform: 'none', fontSize: 12, py: 0.4, px: 1.5,
                    color: moondust[600], gap: 0.625,
                    '&.Mui-selected': { bgcolor: moondust[900], color: 'white', '&:hover': { bgcolor: moondust[800] } },
                  },
                }}>
                <ToggleButton value="team">
                  <FontAwesomeIcon icon={faUsers} fontSize={11} />Teams
                </ToggleButton>
                <ToggleButton value="people">
                  <FontAwesomeIcon icon={faUser} fontSize={11} />People
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          ) : (
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <TextField
                size="small"
                placeholder="Search documents…"
                value={contentQuery}
                onChange={(e) => setContentQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 11, color: moondust[400] }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 200, '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: 12 },
                  '& .MuiOutlinedInput-input': { py: 0.625, px: 1 } }}
              />
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Typography variant="caption" sx={{ color: advancedMode ? moondust[700] : moondust[400] }}>
                  Advanced editing
                </Typography>
                <Switch size="small" checked={advancedMode} onChange={(e) => setAdvancedMode(e.target.checked)} />
              </Stack>
            </Stack>
          )}
        </Stack>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 1, pb: 6 }}>
        {!isContent && viewMode === 'team' && (
          <Box>
            {teams.map((t) => (
              <TeamCard
                key={t.id}
                team={t}
                isAdmin={t.id === 'admins'}
                side={isSell ? 'sell' : 'buy'}
                onAssignFolders={t.id !== 'admins' ? () => setAssignFoldersTeamId(t.id) : undefined}
                onEditTeam={t.id !== 'admins' ? () => setEditTeamId(t.id) : undefined}
                onAddPeople={t.id !== 'admins' ? () => setManualInviteOpen(true) : undefined}
                onRemove={t.id !== 'admins' ? () => handleRemoveTeam(t.id) : undefined}
                onMemberActivity={(m) => setActivityName(m.name)}
                onMemberMove={(m) => setMoveToTeamMember(m)}
                onConfigureDownloads={!isSell && t.id !== 'admins' ? () => setDownloadConfigTeamId(t.id) : undefined}
              />
            ))}
            {teams.filter((t) => t.id !== 'admins').length === 0 && (
              <Paper variant="outlined" sx={{ borderColor: moondust[200], py: 5, px: 3, textAlign: 'center' }}>
                <FontAwesomeIcon icon={faUsers} style={{ fontSize: 24, color: moondust[300], marginBottom: 10 }} />
                <Typography variant="body2" fontWeight={500} sx={{ color: moondust[600], mb: 0.5 }}>
                  No {isSell ? 'sell' : 'buy'}-side teams yet
                </Typography>
                <Typography variant="caption" sx={{ color: moondust[400], display: 'block', mb: 2 }}>
                  {isSell
                    ? 'Invite your internal deal team and assign them roles and folder access.'
                    : 'Invite prospective buyers to review your materials.'}
                </Typography>
                <Button size="small" variant="outlined"
                  startIcon={<FontAwesomeIcon icon={faPlus} fontSize={11} />}
                  onClick={() => setManualInviteOpen(true)}
                  sx={{ borderColor: moondust[300], color: moondust[700] }}>
                  Invite people
                </Button>
              </Paper>
            )}
          </Box>
        )}
        {!isContent && viewMode === 'people' && <PeopleView teams={teams} query={peopleQuery} />}
        {isContent && <ContentView visibleTeams={visibleContentTeams} advancedMode={advancedMode} contentQuery={contentQuery} />}
      </Box>

      {/* Dialogs */}
      <DownloadConfigDialog
        open={Boolean(downloadConfigTeamId)}
        teamName={downloadConfigTeamId
          ? buyTeams.find((t) => t.id === downloadConfigTeamId)?.name
          : undefined}
        onClose={() => setDownloadConfigTeamId(null)}
      />

      <InviteDialog
        open={inviteOpen}
        defaultSide={inviteSide}
        sellTeams={sellTeams}
        buyTeams={buyTeams}
        onClose={() => { setManualInviteOpen(false); if (currentStep.dialog) setWalkthroughStep((s) => s + 1); }}
        onSubmit={handleInviteSubmit}
        prefill={currentStep.prefill}
        animated={!manualInviteOpen && Boolean(currentStep.prefill)}
      />

      <AssignFoldersDialog
        open={Boolean(assignFoldersTeamId)}
        team={assignFoldersTeam}
        onClose={() => setAssignFoldersTeamId(null)}
        onSave={handleAssignFolders}
      />

      <EditTeamDialog
        open={Boolean(editTeamId)}
        team={editTeam}
        side={editTeam ? (buyTeams.some((t) => t.id === editTeam.id) ? 'buy' : 'sell') : 'sell'}
        onClose={() => setEditTeamId(null)}
        onSave={handleEditTeam}
      />

      <MoveToTeamDialog
        open={Boolean(moveToTeamMember)}
        member={moveToTeamMember}
        teams={allTeams.filter((t) => t.id !== 'admins')}
        onClose={() => setMoveToTeamMember(null)}
      />

      <ActivityDialog
        open={Boolean(activityName)}
        name={activityName ?? ''}
        onClose={() => setActivityName(null)}
      />

      <CustomColumnsDialog
        open={customDialogOpen}
        selectedIds={customTeamIds}
        onClose={() => setCustomDialogOpen(false)}
        onSave={(ids) => { setCustomTeamIds(ids); setColumnMode('custom'); }}
      />

      <WalkthroughController
        stepIndex={walkthroughStep}
        scenario={scenario}
        onScenarioChange={handleScenarioChange}
        onStepChange={(i) => {
          setManualInviteOpen(false);
          setWalkthroughStep(i);
          const step = WALKTHROUGH_STEPS[i];
          setMainTab(step.tab);
        }}
      />
    </DatasitePrototypeShell>
  );
}
