import type React from 'react';
import { useState, useEffect, useRef } from 'react';
import {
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
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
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
  faAngleDown,
  faAngleLeft,
  faAngleRight,
  faAngleUp,
  faArrowDownToLine,
  faArrowUpFromBracket,
  faArrowUpRightFromSquare,
  faCircleCheck,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faFile,
  faFolder,
  faFolderOpen,
  faGear,
  faGears,
  faKey,
  faLock,
  faLayerGroup,
  faList,
  faPlus,
  faScissors,
  faSearch,
  faUserPlus,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { DatasitePageHeader, DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';
import { HaloAvatar, HaloDialog, HaloEmptyState, HaloTextField, HaloSelect, HaloToggleButtonGroup } from '~/theme/halo/components';
import { amber } from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type RoleType = 'buyer' | 'primary-admin' | 'limited-site-admin' | 'internal' | 'other';

interface RoleUser {
  id: string;
  name: string;
  email: string;
  lastActivity: string;
  isCurrentUser?: boolean;
  status?: 'active' | 'deactivated' | 'expired' | 'invited';
}

interface Role {
  id: string;
  name: string;
  type: RoleType;
  users: RoleUser[];
  permanent?: boolean;
}

interface PendingInvite {
  id: string;
  email: string;
  roleId: string;
  sentAt: string;
}

// ── Mock data ──────────────────────────────────────────────────────────────────

const INITIAL_ROLES: Role[] = [
  {
    id: 'acme',
    name: 'Acme Capital Partners',
    type: 'buyer',
    users: [
      { id: '1',  name: 'Marcus Chen',      email: 'marcus.chen@acmecapital.com',      lastActivity: 'May 10, 2026', status: 'active' },
      { id: '2',  name: 'Sarah Okonkwo',    email: 's.okonkwo@acmecapital.com',        lastActivity: 'May 9, 2026',  status: 'active' },
      { id: '3',  name: 'James Hartley',    email: 'j.hartley@acmecapital.com',        lastActivity: 'May 7, 2026',  status: 'active' },
      { id: '4',  name: 'Priya Nair',       email: 'p.nair@acmecapital.com',           lastActivity: 'Apr 29, 2026', status: 'expired' },
      { id: '4b', name: 'Lucas Fernandez',  email: 'l.fernandez@acmecapital.com',      lastActivity: 'Apr 22, 2026', status: 'active' },
    ],
  },
  {
    id: 'blue-ridge',
    name: 'Blue Ridge Equity',
    type: 'buyer',
    users: [
      { id: '5',  name: 'Thomas Reyes',     email: 't.reyes@blueridgeequity.com',      lastActivity: 'May 11, 2026', status: 'active' },
      { id: '6',  name: 'Nicole Fischer',   email: 'n.fischer@blueridgeequity.com',    lastActivity: 'May 8, 2026',  status: 'active' },
      { id: '7',  name: 'David Park',       email: 'd.park@blueridgeequity.com',       lastActivity: 'Apr 22, 2026', status: 'deactivated' },
      { id: '7b', name: 'Samira Haddad',    email: 's.haddad@blueridgeequity.com',     lastActivity: 'May 6, 2026',  status: 'active' },
      { id: '7c', name: 'Kevin O\'Brien',   email: 'k.obrien@blueridgeequity.com',     lastActivity: 'May 1, 2026',  status: 'invited' },
    ],
  },
  {
    id: 'horizon',
    name: 'Horizon Ventures',
    type: 'buyer',
    users: [
      { id: '8',  name: 'Elena Vasquez',    email: 'e.vasquez@horizonvc.com',          lastActivity: 'May 5, 2026',  status: 'active' },
      { id: '9',  name: 'Raj Mehta',        email: 'r.mehta@horizonvc.com',            lastActivity: 'Apr 18, 2026', status: 'expired' },
      { id: '9b', name: 'Charlotte Kim',    email: 'c.kim@horizonvc.com',              lastActivity: 'May 3, 2026',  status: 'active' },
      { id: '9c', name: 'Omar Khalid',      email: 'o.khalid@horizonvc.com',           lastActivity: 'Apr 30, 2026', status: 'active' },
    ],
  },
  {
    id: 'deal-team',
    name: 'Project Admin',
    type: 'primary-admin',
    permanent: true,
    users: [
      { id: '10',  name: 'Sean Kwon',       email: 'sean.kwon@northsidepartners.com',   lastActivity: 'May 11, 2026', isCurrentUser: true, status: 'active' },
      { id: '11',  name: 'Ben Whitfield',   email: 'b.whitfield@northsidepartners.com', lastActivity: 'May 11, 2026', status: 'active' },
      { id: '12',  name: 'Chloe Zhang',     email: 'c.zhang@northsidepartners.com',     lastActivity: 'May 10, 2026', status: 'active' },
      { id: '13',  name: 'Daniel Torres',   email: 'd.torres@northsidepartners.com',    lastActivity: 'May 9, 2026',  status: 'invited' },
      { id: '13b', name: 'Amara Osei',      email: 'a.osei@northsidepartners.com',      lastActivity: 'May 8, 2026',  status: 'active' },
    ],
  },
  {
    id: 'legal',
    name: 'Legal',
    type: 'limited-site-admin',
    users: [
      { id: '14',  name: 'Frank Kessler',   email: 'f.kessler@northsidepartners.com',   lastActivity: 'May 6, 2026',  status: 'active' },
      { id: '15',  name: 'Gina Rossi',      email: 'g.rossi@northsidepartners.com',     lastActivity: 'Apr 30, 2026', status: 'active' },
      { id: '15b', name: 'Patrick Dunn',    email: 'p.dunn@northsidepartners.com',      lastActivity: 'May 5, 2026',  status: 'active' },
      { id: '15c', name: 'Yuki Tanaka',     email: 'y.tanaka@northsidepartners.com',    lastActivity: 'Apr 28, 2026', status: 'invited' },
    ],
  },
  {
    id: 'finance',
    name: 'Finance',
    type: 'limited-site-admin',
    users: [
      { id: '16',  name: 'Henry Liu',       email: 'h.liu@northsidepartners.com',       lastActivity: 'May 8, 2026',  status: 'active' },
      { id: '17',  name: 'Isabelle Nguyen', email: 'i.nguyen@northsidepartners.com',    lastActivity: 'May 3, 2026',  status: 'deactivated' },
      { id: '18',  name: 'Jonas Weber',     email: 'j.weber@northsidepartners.com',     lastActivity: 'Apr 14, 2026', status: 'invited' },
      { id: '18b', name: 'Sana Mirza',      email: 's.mirza@northsidepartners.com',     lastActivity: 'May 7, 2026',  status: 'active' },
      { id: '18c', name: 'Ethan Brooks',    email: 'e.brooks@northsidepartners.com',    lastActivity: 'Apr 20, 2026', status: 'active' },
    ],
  },
  {
    id: 'deal-advisors',
    name: 'Deal Advisors',
    type: 'other',
    users: [
      { id: '19',  name: 'Olivia Brennan',  email: 'o.brennan@advisorygroup.com',       lastActivity: 'May 9, 2026',  status: 'active' },
      { id: '20',  name: 'Marcus Webb',     email: 'm.webb@advisorygroup.com',          lastActivity: 'May 7, 2026',  status: 'active' },
      { id: '21',  name: 'Tanya Kowalski',  email: 't.kowalski@advisorygroup.com',      lastActivity: 'Apr 25, 2026', status: 'expired' },
      { id: '21b', name: 'Rafael Mendez',   email: 'r.mendez@advisorygroup.com',        lastActivity: 'May 4, 2026',  status: 'active' },
    ],
  },
  {
    id: 'integration-team',
    name: 'Integration Team',
    type: 'other',
    users: [
      { id: '22',  name: 'Aaron Sinclair',  email: 'a.sinclair@integrationco.com',      lastActivity: 'May 10, 2026', status: 'active' },
      { id: '23',  name: 'Mei Lin Zhang',   email: 'm.zhang@integrationco.com',         lastActivity: 'May 4, 2026',  status: 'invited' },
      { id: '24',  name: 'Raj Patel',       email: 'r.patel@integrationco.com',         lastActivity: 'Apr 30, 2026', status: 'active' },
      { id: '25',  name: 'Sophie Delacroix',email: 's.delacroix@integrationco.com',     lastActivity: 'Apr 20, 2026', status: 'deactivated' },
      { id: '25b', name: 'Nadia Popescu',   email: 'n.popescu@integrationco.com',       lastActivity: 'May 2, 2026',  status: 'active' },
    ],
  },
];

// ── Unassigned users (role was deleted) ───────────────────────────────────────

const UNASSIGNED_USERS: RoleUser[] = [
  { id: 'u1', name: 'Connor Marsh',    email: 'c.marsh@externalfirm.com',   lastActivity: 'Apr 15, 2026', status: 'expired' },
  { id: 'u2', name: 'Diana Reeves',    email: 'd.reeves@externalfirm.com',  lastActivity: 'Mar 28, 2026', status: 'deactivated' },
  { id: 'u3', name: 'Felix Hartmann',  email: 'f.hartmann@externalfirm.com',lastActivity: 'Apr 5, 2026',  status: 'active' },
];

// ── Activity mock data ─────────────────────────────────────────────────────────

type ActivityEntry = { id: string; type: 'view' | 'download' | 'redact' | 'upload' | 'invite'; label: string; document?: string; timestamp: string };

const USER_ACTIVITY: Record<string, ActivityEntry[]> = {
  '1': [
    { id: 'a1', type: 'download', label: 'Downloaded', document: 'Q1 2026 Income Statement.xlsx', timestamp: 'May 10, 2026 · 2:14 PM' },
    { id: 'a2', type: 'view', label: 'Viewed', document: 'FY2025 Balance Sheet.xlsx', timestamp: 'May 10, 2026 · 1:58 PM' },
    { id: 'a3', type: 'view', label: 'Viewed', document: '01. Financials', timestamp: 'May 10, 2026 · 1:50 PM' },
    { id: 'a4', type: 'download', label: 'Downloaded', document: 'Org Chart 2026.pdf', timestamp: 'May 8, 2026 · 10:22 AM' },
    { id: 'a5', type: 'view', label: 'Viewed', document: 'Corporate Documents', timestamp: 'May 8, 2026 · 10:18 AM' },
  ],
  '2': [
    { id: 'b1', type: 'view', label: 'Viewed', document: '02. Legal', timestamp: 'May 9, 2026 · 4:05 PM' },
    { id: 'b2', type: 'download', label: 'Downloaded', document: 'Contracts', timestamp: 'May 9, 2026 · 4:01 PM' },
    { id: 'b3', type: 'view', label: 'Viewed', document: 'Investor Materials', timestamp: 'May 7, 2026 · 9:30 AM' },
  ],
  '5': [
    { id: 'c1', type: 'download', label: 'Downloaded', document: 'Employee Handbook.pdf', timestamp: 'May 11, 2026 · 11:00 AM' },
    { id: 'c2', type: 'download', label: 'Downloaded', document: 'Q2 2026 Income Statement.xlsx', timestamp: 'May 11, 2026 · 10:45 AM' },
    { id: 'c3', type: 'view', label: 'Viewed', document: 'Strategic Plan 2026–2028.pdf', timestamp: 'May 11, 2026 · 10:30 AM' },
    { id: 'c4', type: 'view', label: 'Viewed', document: '04. Management', timestamp: 'May 11, 2026 · 10:28 AM' },
  ],
  '10': [
    { id: 'd1', type: 'invite', label: 'Invited user', document: 'isabella.jones@bayviewcapital.com', timestamp: 'May 11, 2026 · 3:15 PM' },
    { id: 'd2', type: 'upload', label: 'Uploaded', document: 'Q1 2026 Income Statement.xlsx', timestamp: 'May 11, 2026 · 2:00 PM' },
    { id: 'd3', type: 'redact', label: 'Redacted', document: 'Corporate Documents', timestamp: 'May 10, 2026 · 5:00 PM' },
    { id: 'd4', type: 'view', label: 'Viewed', document: '01. Financials', timestamp: 'May 10, 2026 · 4:50 PM' },
  ],
  '11': [
    { id: 'e1', type: 'redact', label: 'Applied redaction', document: 'Investor Materials', timestamp: 'May 11, 2026 · 1:20 PM' },
    { id: 'e2', type: 'upload', label: 'Uploaded', document: 'Employee Handbook.pdf', timestamp: 'May 10, 2026 · 9:00 AM' },
    { id: 'e3', type: 'view', label: 'Viewed', document: 'FY2025 Balance Sheet.xlsx', timestamp: 'May 9, 2026 · 3:40 PM' },
  ],
};

// Replace "Users" nav item with unified "Access" entry
const accessNavItems = diligenceNavItems.map((item) =>
  item.label === 'Users'
    ? { ...item, label: 'Access', icon: <FontAwesomeIcon icon={faKey} />, active: true }
    : { ...item, active: false }
);

// ── File tree + permissions ────────────────────────────────────────────────────

interface TreeNode {
  id: string;
  name: string;
  type: 'folder' | 'file';
  children?: TreeNode[];
}

type PermLevel = 'hidden' | 'view' | 'download' | 'manage';
type PermMap = Record<string, PermLevel>;

const FILE_TREE: TreeNode[] = [
  {
    id: 'f1', name: '01. Financials', type: 'folder', children: [
      {
        id: 'f1-1', name: 'Income Statements', type: 'folder', children: [
          { id: 'f1-1-1', name: 'Q1 2026 Income Statement.xlsx', type: 'file' },
          { id: 'f1-1-2', name: 'Q2 2026 Income Statement.xlsx', type: 'file' },
        ],
      },
      {
        id: 'f1-2', name: 'Balance Sheets', type: 'folder', children: [
          { id: 'f1-2-1', name: 'FY2025 Balance Sheet.xlsx', type: 'file' },
        ],
      },
      {
        id: 'f1-3', name: 'Cash Flow', type: 'folder', children: [
          { id: 'f1-3-1', name: 'Cash Flow Statement 2025.pdf', type: 'file' },
        ],
      },
    ],
  },
  {
    id: 'f2', name: '02. Legal', type: 'folder', children: [
      {
        id: 'f2-1', name: 'Contracts', type: 'folder', children: [
          { id: 'f2-1-1', name: 'Master Service Agreement.pdf', type: 'file' },
          { id: 'f2-1-2', name: 'Vendor NDA.pdf', type: 'file' },
        ],
      },
      {
        id: 'f2-2', name: 'Corporate Documents', type: 'folder', children: [
          { id: 'f2-2-1', name: 'Certificate of Incorporation.pdf', type: 'file' },
          { id: 'f2-2-2', name: 'Shareholder Agreement.pdf', type: 'file' },
        ],
      },
    ],
  },
  {
    id: 'f3', name: '03. Operations', type: 'folder', children: [
      { id: 'f3-1', name: 'Org Chart 2026.pdf', type: 'file' },
      { id: 'f3-2', name: 'Employee Handbook.pdf', type: 'file' },
      {
        id: 'f3-3', name: 'Processes', type: 'folder', children: [
          { id: 'f3-3-1', name: 'Q1 Operations Review.pdf', type: 'file' },
        ],
      },
    ],
  },
  {
    id: 'f4', name: '04. Management', type: 'folder', children: [
      { id: 'f4-1', name: 'Q1 2026 Board Deck.pdf', type: 'file' },
      { id: 'f4-2', name: 'Strategic Plan 2026–2028.pdf', type: 'file' },
      {
        id: 'f4-3', name: 'Investor Materials', type: 'folder', children: [
          { id: 'f4-3-1', name: 'Investor Presentation.pdf', type: 'file' },
          { id: 'f4-3-2', name: 'Teaser.pdf', type: 'file' },
        ],
      },
    ],
  },
];

// ── User status chip ───────────────────────────────────────────────────────────

type UserStatus = 'active' | 'deactivated' | 'expired' | 'invited';

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; bgColor: string }> = {
  active:      { label: 'Active',      color: '#2e7d32', bgColor: '#f1f8e9' },
  invited:     { label: 'Invited',     color: '#78909c', bgColor: '#f5f5f5' },
  expired:     { label: 'Expired',     color: '#78909c', bgColor: '#f5f5f5' },
  deactivated: { label: 'Deactivated', color: '#78909c', bgColor: '#f5f5f5' },
};

function UserStatusChip({ status }: { status: UserStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <Chip
      label={cfg.label}
      size="small"
      sx={{
        height: 20,
        fontSize: 11,
        fontWeight: 400,
        bgcolor: cfg.bgColor,
        color: cfg.color,
        border: '1px solid',
        borderColor: status === 'active' ? '#c8e6c9' : '#e0e0e0',
        '.MuiChip-label': { px: '7px' },
      }}
    />
  );
}

function buildDefaultPerms(nodes: TreeNode[], _roleType: RoleType): PermMap {
  const map: PermMap = {};
  const walk = (ns: TreeNode[]) => {
    for (const n of ns) {
      map[n.id] = 'hidden';
      if (n.children) walk(n.children);
    }
  };
  walk(nodes);
  return map;
}

// ── Feature access ────────────────────────────────────────────────────────────

type FeatureKey = 'trackers' | 'redaction' | 'managed-trackers' | 'analytics' | 'user-management' | 'publish';

interface FeatureDef {
  key: FeatureKey;
  label: string;
  description: string;
  defaultOn: boolean;
}

const BUYER_FEATURES: FeatureDef[] = [];

const INTERNAL_FEATURES: FeatureDef[] = [
  { key: 'trackers',         label: 'Trackers',            description: 'View and manage tracker requests',          defaultOn: false },
  { key: 'redaction',        label: 'Redaction',           description: 'Apply and review AI-detected redactions',   defaultOn: false },
  { key: 'managed-trackers', label: 'Managed Trackers',    description: 'Create and manage tracker templates',       defaultOn: false },
  { key: 'analytics',        label: 'Analytics',           description: 'Access deal room analytics and reporting',  defaultOn: false },
  { key: 'user-management',  label: 'User Management',     description: 'Manage users and roles in this deal room',  defaultOn: false },
  { key: 'publish',          label: 'Publish / Unpublish', description: 'Publish and unpublish documents',           defaultOn: false },
];

function defaultFeatureAccess(category: 'buyer' | 'internal' | 'other'): Set<FeatureKey> {
  const features = category === 'buyer' ? BUYER_FEATURES : INTERNAL_FEATURES;
  return new Set(features.filter((f) => f.defaultOn).map((f) => f.key));
}

// ── Tree helpers ───────────────────────────────────────────────────────────────

function getVisibleNodes(nodes: TreeNode[], expandedFolders: Set<string>, depth = 0): { node: TreeNode; depth: number }[] {
  const result: { node: TreeNode; depth: number }[] = [];
  for (const node of nodes) {
    result.push({ node, depth });
    if (node.type === 'folder' && expandedFolders.has(node.id) && node.children) {
      result.push(...getVisibleNodes(node.children, expandedFolders, depth + 1));
    }
  }
  return result;
}

// ── Role type chip ─────────────────────────────────────────────────────────────

const ROLE_TYPE_CONFIG: Record<RoleType, { label: string; color: 'primary' | 'default' | 'secondary'; variant: 'outlined' | 'filled' }> = {
  'buyer':              { label: 'Buy side',            color: 'primary',   variant: 'outlined' },
  'primary-admin':      { label: 'Primary admin',       color: 'default',   variant: 'filled'   },
  'limited-site-admin': { label: 'Limited site admin',  color: 'default',   variant: 'filled'   },
  'internal':           { label: 'Sell side',            color: 'default',   variant: 'filled'   },
  'other':              { label: 'Other',                color: 'secondary', variant: 'outlined' },
};

function RoleTypeChip({ type, label }: { type: RoleType; label?: string }) {
  const { label: defaultLabel, color, variant } = ROLE_TYPE_CONFIG[type];
  return (
    <Chip
      label={label ?? defaultLabel}
      size="small"
      color={color}
      variant={variant}
      sx={{ height: 22, fontSize: 12, fontWeight: 300, maxWidth: '100%' }}
    />
  );
}

// ── Floating iteration switcher ────────────────────────────────────────────────

function FloatingIterationSwitcher({ value, onChange }: { value: 'current' | 'iteration' | 'a' | 'b' | 'blank-state'; onChange: (v: 'current' | 'iteration' | 'a' | 'b' | 'blank-state') => void }) {
  return (
    <Paper
      elevation={4}
      sx={{
        position: 'fixed',
        bottom: 60,
        left: 16,
        zIndex: 1400,
        borderRadius: '12px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ToggleButtonGroup
        value={value}
        exclusive
        orientation="vertical"
        onChange={(_, v) => v && onChange(v)}
        size="small"
        sx={{
          '& .MuiToggleButton-root': {
            px: 2.5, py: 0.875,
            fontSize: 12,
            fontWeight: 500,
            textTransform: 'none',
            border: 'none',
            borderRadius: 0,
            justifyContent: 'flex-start',
            color: 'text.secondary',
            '&.Mui-selected': {
              bgcolor: 'primary.main',
              color: 'common.white',
              '&:hover': { bgcolor: 'primary.dark' },
            },
          },
        }}
      >
        <Tooltip title="Locked — reference only" arrow placement="right">
          <ToggleButton value="current" sx={{ gap: 0.75, opacity: 0.55 }}>
            <FontAwesomeIcon icon={faLock} style={{ fontSize: 10 }} />
            Current
          </ToggleButton>
        </Tooltip>
        <ToggleButton value="iteration">Iteration</ToggleButton>
        <ToggleButton value="a">A — Focused</ToggleButton>
        <ToggleButton value="b">B — Guided</ToggleButton>
        <ToggleButton value="blank-state">Blank state</ToggleButton>
      </ToggleButtonGroup>
    </Paper>
  );
}

// ── Iteration A — Focused layout ───────────────────────────────────────────────

interface IterationALayoutProps {
  roles: Role[];
  allPerms: Record<string, PermMap>;
  onSetPerm: (roleId: string, nodeId: string, level: PermLevel) => void;
  onEnsurePerms: (roleId: string) => void;
}

function IterationALayout({ roles, allPerms, onSetPerm, onEnsurePerms }: IterationALayoutProps) {
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startPct: 50 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(roles[0]?.id ?? null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set(roles.map((r) => r.id)));
  const [hideHidden, setHideHidden] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.active || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = Math.max(20, Math.min(80, ((e.clientX - rect.left) / rect.width) * 100));
      setSplitPct(pct);
    };
    const onUp = () => { if (dragRef.current.active) { dragRef.current.active = false; setIsDragging(false); } };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  const activeRole = roles.find((r) => r.id === activeRoleId);
  const activePerms = activeRoleId ? (allPerms[activeRoleId] ?? {}) : {};
  const isBuyer = activeRole?.type === 'buyer';

  const buyerRoles = roles.filter((r) => r.type === 'buyer');
  const internalRoles = roles.filter((r) => r.type !== 'buyer');

  const handleRoleSelect = (roleId: string) => { setActiveRoleId(roleId); onEnsurePerms(roleId); };
  const toggleRole = (id: string) => setExpandedRoles((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const toggleFolder = (id: string) => setExpandedFolders((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });

  const CompactSidebar = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 1.5, pb: 1, width: 64 }}>
      <Tooltip title="Expand roles list" arrow placement="right">
        <IconButton size="small" onClick={() => setSidebarCompact(false)}
          sx={{ borderRadius: '6px', color: 'text.disabled', mb: 1, '&:hover': { color: 'text.primary' } }}>
          <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 13 }} />
        </IconButton>
      </Tooltip>
      <Divider sx={{ width: '100%', mb: 1 }} />
      <Box sx={{ overflowY: 'auto', width: '100%' }}>
        {roles.map((role) => {
          const initials = role.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
          const isActive = role.id === activeRoleId;
          const cfg = ROLE_TYPE_CONFIG[role.type];
          return (
            <Tooltip key={role.id} title={role.name} arrow placement="right">
              <Box onClick={() => handleRoleSelect(role.id)} sx={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1, cursor: 'pointer',
                bgcolor: isActive ? 'action.selected' : 'transparent',
                borderLeft: '2px solid', borderColor: isActive ? 'primary.main' : 'transparent',
                transition: 'background-color 150ms ease-out', '&:hover': { bgcolor: isActive ? 'action.selected' : 'action.hover' },
              }}>
                <HaloAvatar size="sm" sx={{ fontSize: 11, bgcolor: isActive ? 'primary.main' : 'action.disabledBackground', color: isActive ? 'common.white' : 'text.secondary' }}>{initials}</HaloAvatar>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', mt: 0.5, bgcolor: cfg.color === 'primary' ? 'primary.main' : 'text.disabled' }} />
              </Box>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );

  return (
    <Box ref={containerRef} sx={{ display: 'flex', height: '100%', overflow: 'hidden', userSelect: isDragging ? 'none' : 'auto' }}>

      {/* Left: roles list — full ↔ compact icon sidebar */}
      <Box
        sx={{
          width: sidebarCompact ? 64 : `${splitPct}%`,
          flexShrink: 0,
          transition: isDragging ? 'none' : 'width 250ms ease-out',
          overflow: 'hidden',
          borderRight: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {sidebarCompact ? (
          <CompactSidebar />
        ) : (
          <>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>Roles</Typography>
              <Tooltip title="Collapse to icons" arrow placement="top">
                <IconButton size="small" onClick={() => setSidebarCompact(true)}
                  sx={{ borderRadius: '6px', color: 'text.disabled', '&:hover': { color: 'text.primary' } }}>
                  <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </Stack>
            <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 2 }}>
              <SectionHeader label="Buy side" count={buyerRoles.length} />
              <Box sx={{ mb: 2 }}>
                {buyerRoles.map((role) => (
                  <RoleRow key={role.id} role={role} expanded={expandedRoles.has(role.id)} onToggle={() => toggleRole(role.id)}
                    onInviteClick={() => {}} onPermissionsClick={() => handleRoleSelect(role.id)} pendingInvites={[]} onViewActivity={() => {}} />
                ))}
              </Box>
              <SectionHeader label="Sell side" count={internalRoles.length} />
              <Box>
                {internalRoles.map((role) => (
                  <RoleRow key={role.id} role={role} expanded={expandedRoles.has(role.id)} onToggle={() => toggleRole(role.id)}
                    onInviteClick={() => {}} onPermissionsClick={() => handleRoleSelect(role.id)} pendingInvites={[]} onViewActivity={() => {}} />
                ))}
              </Box>
            </Box>
          </>
        )}
      </Box>

      {/* Drag handle */}
      {!sidebarCompact && (
        <Box
          onMouseDown={(e) => { dragRef.current = { active: true, startX: e.clientX, startPct: splitPct }; setIsDragging(true); e.preventDefault(); }}
          sx={{
            width: 8, flexShrink: 0, cursor: 'col-resize', display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: isDragging ? 'action.selected' : 'transparent',
            borderLeft: '1px solid', borderColor: isDragging ? 'primary.main' : 'divider',
            '&:hover': { bgcolor: 'action.hover', '& > div': { bgcolor: 'text.disabled' } },
            transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
          }}
        >
          <Box sx={{ width: 3, height: 32, bgcolor: isDragging ? 'primary.main' : 'divider', borderRadius: 1.5, transition: 'background-color 150ms ease-out' }} />
        </Box>
      )}

      {/* Right: persistent permissions panel */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.paper' }}>
        <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ px: 3, py: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>Permissions</Typography>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{activeRole?.name ?? ''}</Typography>
              {activeRole && <RoleTypeChip type={activeRole.type} />}
            </Stack>
          </Box>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0, mt: 0.25 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>Role preview</Typography>
            <Switch size="small" checked={hideHidden} onChange={(e) => setHideHidden(e.target.checked)} />
          </Stack>
        </Stack>
        <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover', flexShrink: 0 }}>
          <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Name</Typography>
          <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Access</Typography>
        </Stack>
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1 }}>
          {FILE_TREE.map((node) => (
            <TreeNodeRow key={node.id} node={node} depth={0} perms={activePerms} expandedFolders={expandedFolders}
              onToggleFolder={toggleFolder} onSetPerm={(nodeId, level) => activeRoleId && onSetPerm(activeRoleId, nodeId, level)}
              isBuyer={isBuyer} hideHidden={hideHidden} />
          ))}
        </Box>
        <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0 }}>
          <Button variant="outlined" size="small">Cancel</Button>
          <Button variant="contained" size="small">Save changes</Button>
        </Stack>
      </Box>
    </Box>
  );
}

// ── Iteration B — Guided layout ────────────────────────────────────────────────

interface IterationBLayoutProps {
  roles: Role[];
  allPerms: Record<string, PermMap>;
  onSetPerm: (roleId: string, nodeId: string, level: PermLevel) => void;
  onEnsurePerms: (roleId: string) => void;
}

function IterationBLayout({ roles, allPerms, onSetPerm, onEnsurePerms }: IterationBLayoutProps) {
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startPct: 50 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set(roles.map((r) => r.id)));
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [hideHidden, setHideHidden] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));
  const [dirtyRoleId, setDirtyRoleId] = useState<string | null>(null);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [pendingRoleSwitch, setPendingRoleSwitch] = useState<string | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.active || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = Math.max(20, Math.min(80, ((e.clientX - rect.left) / rect.width) * 100));
      setSplitPct(pct);
    };
    const onUp = () => { if (dragRef.current.active) { dragRef.current.active = false; setIsDragging(false); } };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  const activeRole = roles.find((r) => r.id === activeRoleId);
  const activePerms = activeRoleId ? (allPerms[activeRoleId] ?? {}) : {};
  const isBuyer = activeRole?.type === 'buyer';
  const isDirty = dirtyRoleId === activeRoleId && activeRoleId !== null;

  const buyerRoles = roles.filter((r) => r.type === 'buyer');
  const internalRoles = roles.filter((r) => r.type !== 'buyer');

  const handleRoleSelect = (roleId: string) => {
    if (roleId === activeRoleId) return;
    if (isDirty) { setPendingRoleSwitch(roleId); setSavePromptOpen(true); return; }
    setActiveRoleId(roleId);
    setPanelCollapsed(false);
    onEnsurePerms(roleId);
  };

  const handleSaveAndSwitch = () => {
    setDirtyRoleId(null);
    if (pendingRoleSwitch) { setActiveRoleId(pendingRoleSwitch); onEnsurePerms(pendingRoleSwitch); }
    setPendingRoleSwitch(null);
    setSavePromptOpen(false);
  };

  const handleDiscardAndSwitch = () => {
    setDirtyRoleId(null);
    if (pendingRoleSwitch) { setActiveRoleId(pendingRoleSwitch); onEnsurePerms(pendingRoleSwitch); }
    setPendingRoleSwitch(null);
    setSavePromptOpen(false);
  };

  const handleSetPerm = (nodeId: string, level: PermLevel) => {
    if (!activeRoleId) return;
    onSetPerm(activeRoleId, nodeId, level);
    setDirtyRoleId(activeRoleId);
  };

  const toggleRole = (id: string) => setExpandedRoles((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const toggleFolder = (id: string) => setExpandedFolders((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });

  const handleCollapsePanel = () => {
    if (isDirty) { setPendingRoleSwitch(null); setSavePromptOpen(true); return; }
    setPanelCollapsed(true);
  };

  const CompactSidebar = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 1.5, pb: 1, width: 64 }}>
      <Tooltip title="Expand roles list" arrow placement="right">
        <IconButton size="small" onClick={() => setSidebarCompact(false)}
          sx={{ borderRadius: '6px', color: 'text.disabled', mb: 1, '&:hover': { color: 'text.primary' } }}>
          <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 13 }} />
        </IconButton>
      </Tooltip>
      <Divider sx={{ width: '100%', mb: 1 }} />
      <Box sx={{ overflowY: 'auto', width: '100%' }}>
        {roles.map((role) => {
          const initials = role.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
          const isActive = role.id === activeRoleId;
          const cfg = ROLE_TYPE_CONFIG[role.type];
          const roleIsDirty = dirtyRoleId === role.id;
          return (
            <Tooltip key={role.id} title={<>{role.name}{roleIsDirty ? ' · Unsaved' : ''}</>} arrow placement="right">
              <Box onClick={() => handleRoleSelect(role.id)} sx={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1, cursor: 'pointer', position: 'relative',
                bgcolor: isActive ? 'action.selected' : 'transparent',
                borderLeft: '2px solid', borderColor: isActive ? 'primary.main' : 'transparent',
                transition: 'background-color 150ms ease-out', '&:hover': { bgcolor: isActive ? 'action.selected' : 'action.hover' },
              }}>
                <HaloAvatar size="sm" sx={{ fontSize: 11, bgcolor: isActive ? 'primary.main' : 'action.disabledBackground', color: isActive ? 'common.white' : 'text.secondary' }}>{initials}</HaloAvatar>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', mt: 0.5, bgcolor: cfg.color === 'primary' ? 'primary.main' : 'text.disabled' }} />
                {roleIsDirty && <Box sx={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', bgcolor: 'warning.main' }} />}
              </Box>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );

  return (
    <Box ref={containerRef} sx={{ display: 'flex', height: '100%', overflow: 'hidden', userSelect: isDragging ? 'none' : 'auto' }}>

      {/* Left: roles list — full ↔ compact icon sidebar */}
      <Box
        sx={{
          width: sidebarCompact ? 64 : `${splitPct}%`,
          flexShrink: 0,
          transition: isDragging ? 'none' : 'width 250ms ease-out',
          overflow: 'hidden',
          borderRight: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {sidebarCompact ? (
          <CompactSidebar />
        ) : (
          <>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>Roles</Typography>
              <Tooltip title="Collapse to icons" arrow placement="top">
                <IconButton size="small" onClick={() => setSidebarCompact(true)}
                  sx={{ borderRadius: '6px', color: 'text.disabled', '&:hover': { color: 'text.primary' } }}>
                  <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </Stack>
            <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 2 }}>
              <SectionHeader label="Buy side" count={buyerRoles.length} />
              <Box sx={{ mb: 2 }}>
                {buyerRoles.map((role) => (
                  <RoleRow key={role.id} role={role}
                    expanded={expandedRoles.has(role.id)} onToggle={() => toggleRole(role.id)}
                    onInviteClick={() => {}} onPermissionsClick={() => handleRoleSelect(role.id)}
                    pendingInvites={[]} onViewActivity={() => {}} />
                ))}
              </Box>
              <SectionHeader label="Sell side" count={internalRoles.length} />
              <Box>
                {internalRoles.map((role) => (
                  <RoleRow key={role.id} role={role}
                    expanded={expandedRoles.has(role.id)} onToggle={() => toggleRole(role.id)}
                    onInviteClick={() => {}} onPermissionsClick={() => handleRoleSelect(role.id)}
                    pendingInvites={[]} onViewActivity={() => {}} />
                ))}
              </Box>
            </Box>
          </>
        )}
      </Box>

      {/* Drag handle */}
      {!sidebarCompact && (
        <Box
          onMouseDown={(e) => { dragRef.current = { active: true, startX: e.clientX, startPct: splitPct }; setIsDragging(true); e.preventDefault(); }}
          sx={{
            width: 8, flexShrink: 0, cursor: 'col-resize', display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: isDragging ? 'action.selected' : 'transparent',
            borderLeft: '1px solid', borderColor: isDragging ? 'primary.main' : 'divider',
            '&:hover': { bgcolor: 'action.hover', '& > div': { bgcolor: 'text.disabled' } },
            transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
          }}
        >
          <Box sx={{ width: 3, height: 32, bgcolor: isDragging ? 'primary.main' : 'divider', borderRadius: 1.5, transition: 'background-color 150ms ease-out' }} />
        </Box>
      )}

      {/* Right: permissions panel */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Empty / collapsed state */}
        {(!activeRoleId || panelCollapsed) && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', px: 4, bgcolor: 'background.default' }}>
            <Box sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <FontAwesomeIcon icon={faKey} style={{ fontSize: 18, color: 'var(--mui-palette-text-disabled)' }} />
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>No role selected</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', maxWidth: 300 }}>
              Click "Permissions" on a role to view and edit its document access.
            </Typography>
          </Box>
        )}

        {/* Panel content */}
        {activeRoleId && !panelCollapsed && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', bgcolor: 'background.paper' }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 3, py: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
              <Tooltip title="Collapse panel" arrow placement="top">
                <IconButton size="small" onClick={handleCollapsePanel} sx={{ borderRadius: '6px', color: 'text.secondary', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>Permissions</Typography>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{activeRole?.name ?? ''}</Typography>
                  {activeRole && <RoleTypeChip type={activeRole.type} />}
                  {isDirty && <Chip label="Unsaved" size="small" sx={{ height: 18, fontSize: 10, fontWeight: 500, bgcolor: 'warning.light', color: 'warning.dark', '.MuiChip-label': { px: '6px' } }} />}
                </Stack>
              </Box>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>Role preview</Typography>
                <Switch size="small" checked={hideHidden} onChange={(e) => setHideHidden(e.target.checked)} />
              </Stack>
            </Stack>
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover', flexShrink: 0 }}>
              <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Name</Typography>
              <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Access</Typography>
            </Stack>
            <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1 }}>
              {FILE_TREE.map((node) => (
                <TreeNodeRow key={node.id} node={node} depth={0} perms={activePerms} expandedFolders={expandedFolders}
                  onToggleFolder={toggleFolder} onSetPerm={(nodeId, level) => handleSetPerm(nodeId, level)}
                  isBuyer={isBuyer} hideHidden={hideHidden} />
              ))}
            </Box>
            <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0 }}>
              <Button variant="outlined" size="small" onClick={() => setDirtyRoleId(null)}>Cancel</Button>
              <Button variant="contained" size="small" onClick={() => setDirtyRoleId(null)}>Save changes</Button>
            </Stack>
          </Box>
        )}
      </Box>

      {/* Save prompt dialog */}
      <Dialog open={savePromptOpen} onClose={() => setSavePromptOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ pt: 3, pb: 1, px: 3, fontWeight: 400, fontSize: 18 }}>Save changes to {activeRole?.name}?</DialogTitle>
        <DialogContent sx={{ px: 3, pb: 1 }}>
          <Typography variant="body2" color="text.secondary">You have unsaved permission changes. Save before switching roles or they'll be lost.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button size="small" variant="text" onClick={() => setSavePromptOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button size="small" variant="outlined" color="error" onClick={handleDiscardAndSwitch}>Discard</Button>
          <Button size="small" variant="contained" onClick={handleSaveAndSwitch}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ── Root component ─────────────────────────────────────────────────────────────

export default function PermissionsAccess() {
  const [iteration, setIteration] = useState<'current' | 'iteration' | 'a' | 'b' | 'blank-state'>('iteration');
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState<'roles' | 'users'>('roles');
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set(INITIAL_ROLES.map((r) => r.id)));
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addRoleOpen, setAddRoleOpen] = useState(false);
  const [inviteRoleId, setInviteRoleId] = useState<string | undefined>();
  const [permPanel, setPermPanel] = useState<{ open: boolean; roleId: string | null }>({ open: false, roleId: null });
  const [permFullPage, setPermFullPage] = useState<{ open: boolean; roleId: string | null }>({ open: false, roleId: null });
  const [allPerms, setAllPerms] = useState<Record<string, PermMap>>({});
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [moreActionsAnchor, setMoreActionsAnchor] = useState<null | HTMLElement>(null);
  const [activityPanelUserId, setActivityPanelUserId] = useState<string | null>(null);

  // Resizable permissions panel
  const [permPanelWidth, setPermPanelWidth] = useState(520);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startWidth: 0 });

  const handleDragStart = (e: React.MouseEvent) => {
    dragRef.current = { active: true, startX: e.clientX, startWidth: permPanelWidth };
    setIsDragging(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.active) return;
      const delta = dragRef.current.startX - e.clientX;
      setPermPanelWidth(Math.max(320, Math.min(800, dragRef.current.startWidth + delta)));
    };
    const onUp = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const toggleUserSelect = (id: string) =>
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleRemoveSelected = () => {
    setRoles((prev) => prev.map((role) => ({ ...role, users: role.users.filter((u) => !selectedUserIds.has(u.id)) })));
    setPendingInvites((prev) => prev.filter((p) => !selectedUserIds.has(p.id)));
    setSelectedUserIds(new Set());
  };

  const openInviteDialog = (roleId?: string) => {
    setInviteRoleId(roleId);
    setAddUserOpen(true);
  };

  const openPermissions = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;
    if (!allPerms[roleId]) {
      setAllPerms((prev) => ({ ...prev, [roleId]: buildDefaultPerms(FILE_TREE, role.type) }));
    }
    setPermPanel({ open: true, roleId });
  };

  const setNodePerm = (nodeId: string, level: PermLevel) => {
    if (!permPanel.roleId) return;
    setAllPerms((prev) => ({
      ...prev,
      [permPanel.roleId!]: { ...(prev[permPanel.roleId!] ?? {}), [nodeId]: level },
    }));
  };

  const setPermForRole = (roleId: string, nodeId: string, level: PermLevel) => {
    setAllPerms((prev) => ({
      ...prev,
      [roleId]: { ...(prev[roleId] ?? {}), [nodeId]: level },
    }));
  };

  const ensurePermsForRole = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;
    if (!allPerms[roleId]) {
      setAllPerms((prev) => ({ ...prev, [roleId]: buildDefaultPerms(FILE_TREE, role.type) }));
    }
  };

  const toggle = (id: string) =>
    setExpandedRoles((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const allRoleIds = roles.map((r) => r.id);
  const allExpanded = allRoleIds.length > 0 && allRoleIds.every((id) => expandedRoles.has(id));
  const toggleAll = () =>
    setExpandedRoles(allExpanded ? new Set() : new Set(allRoleIds));

  const handleAddRole = (newRole: Role, emails: string[]) => {
    setRoles((prev) => [...prev, newRole]);
    setExpandedRoles((prev) => new Set([...prev, newRole.id]));
    if (emails.length > 0) {
      const sentAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const newPending: PendingInvite[] = emails.map((email, i) => ({
        id: `pending-${Date.now()}-${i}`,
        email: email.trim().toLowerCase(),
        roleId: newRole.id,
        sentAt,
      }));
      setPendingInvites((prev) => [...prev, ...newPending]);
    }
  };

  const handleInvite = (emails: string[], roleId: string, newRoleName?: string) => {
    let targetRoleId = roleId;

    if (roleId === 'new' && newRoleName?.trim()) {
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: newRoleName.trim(),
        type: 'internal',
        users: [],
      };
      setRoles((prev) => [...prev, newRole]);
      setExpandedRoles((prev) => new Set([...prev, newRole.id]));
      targetRoleId = newRole.id;
    }

    const sentAt = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const newPending: PendingInvite[] = emails.map((email, i) => ({
      id: `pending-${Date.now()}-${i}`,
      email: email.trim().toLowerCase(),
      roleId: targetRoleId,
      sentAt,
    }));

    setPendingInvites((prev) => [...prev, ...newPending]);
  };

  const buyerRoles = roles.filter((r) => r.type === 'buyer');
  const internalRoles = roles.filter((r) => ['internal', 'primary-admin', 'limited-site-admin'].includes(r.type));
  const otherRoles = roles.filter((r) => r.type === 'other');

  const allUsers = roles.flatMap((role) =>
    role.users.map((u) => ({ ...u, roleName: role.name, roleType: role.type, pending: false as const, status: u.status }))
  );
  const allPending = pendingInvites.map((p) => {
    const role = roles.find((r) => r.id === p.roleId);
    return { ...p, roleName: role?.name ?? '', roleType: role?.type ?? 'internal' as RoleType };
  });

  // ── Iteration-block specific state ──────────────────────────────────────────
  const [iterSearchQuery, setIterSearchQuery] = useState('');

  const iterFilter = (roleList: Role[]) => {
    if (!iterSearchQuery.trim()) return roleList;
    const q = iterSearchQuery.toLowerCase();
    return roleList.filter((r) =>
      r.name.toLowerCase().includes(q) ||
      r.users.some((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  };

  const iterBuyerRoles   = iterFilter(buyerRoles);
  const iterInternalRoles = iterFilter(internalRoles);
  const iterOtherRoles   = iterFilter(otherRoles);

  const iterAllRoleIds = roles.map((r) => r.id);
  const iterAllExpanded = iterAllRoleIds.length > 0 && iterAllRoleIds.every((id) => expandedRoles.has(id));

  const handleIterExpandAll  = () => setExpandedRoles(new Set(iterAllRoleIds));
  const handleIterCollapseAll = () => setExpandedRoles(new Set());

  const handleChangeRole = (userId: string, newRoleId: string) => {
    setRoles((prev) => {
      // Find source role and user
      let movedUser: RoleUser | undefined;
      const updated = prev.map((role) => {
        const u = role.users.find((u) => u.id === userId);
        if (u) { movedUser = u; return { ...role, users: role.users.filter((u) => u.id !== userId) }; }
        return role;
      });
      if (!movedUser) return prev;
      return updated.map((role) => {
        if (role.id === newRoleId) return { ...role, users: [...role.users, movedUser!] };
        return role;
      });
    });
  };

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      navItems={accessNavItems}
      user={{ name: 'Sean Kwon', initials: 'SK' }}
      defaultExpanded
    >
      {/* Flex column fills the shell's main area */}
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <DatasitePageHeader
          title="Access"
          description="Manage buy side, sell side roles, and their document permissions for this deal room."
        />

        {/* Tab bar */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', px: 4, flexShrink: 0 }}>
          <Tabs value={tab} onChange={(_, v) => { setTab(v); if (v === 1) setPermPanel({ open: false, roleId: null }); }}>
            <Tab label="Roles" />
            <Tab label="View index" />
          </Tabs>
        </Box>

        {/* Toolbar */}
        <Box sx={{ px: 4, py: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            {tab === 0 && (
              <Button
                variant="contained"
                size="small"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
                onClick={() => setAddRoleOpen(true)}
              >
                Add role
              </Button>
            )}
            {tab === 0 && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}
                onClick={() => openInviteDialog()}
              >
                Add person{/* COPY: "person" — swap back to "user" before dev handoff */}
              </Button>
            )}

            <Box sx={{ flex: 1 }} />


            {/* Iteration-only: expand all / collapse all */}
            {iteration === 'iteration' && tab === 0 && viewMode === 'roles' && (
              <Button
                variant="text"
                size="small"
                startIcon={<FontAwesomeIcon icon={iterAllExpanded ? faAngleUp : faAngleDown} style={{ fontSize: 11 }} />}
                onClick={iterAllExpanded ? handleIterCollapseAll : handleIterExpandAll}
                sx={{ color: 'text.secondary', fontWeight: 400, fontSize: 13 }}
              >
                {iterAllExpanded ? 'Collapse all' : 'Expand all'}
              </Button>
            )}

            {/* Current/A/B: expand all */}
            {iteration !== 'iteration' && iteration !== 'blank-state' && tab === 0 && viewMode === 'roles' && (
              <Button
                variant="text"
                size="small"
                onClick={toggleAll}
                sx={{ color: 'text.secondary', fontWeight: 400, fontSize: 13 }}
              >
                {allExpanded ? 'Collapse all' : 'Expand all'}
              </Button>
            )}

            {/* Search bar — right-aligned, Iteration roles view only */}
            {iteration === 'iteration' && tab === 0 && viewMode === 'roles' && (
              <HaloTextField
                value={iterSearchQuery}
                onChange={setIterSearchQuery}
                placeholder="Search roles and people…"
                sx={{ width: 220 }}
                startAdornment={<FontAwesomeIcon icon={faSearch} style={{ fontSize: 13 }} />}
              />
            )}

            {tab === 0 && viewMode === 'users' && selectedUserIds.size > 0 && (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleRemoveSelected}
                  sx={{ fontSize: 12, fontWeight: 400, color: 'error.main', borderColor: 'error.main', '&:hover': { borderColor: 'error.dark', bgcolor: 'transparent' } }}
                >
                  Remove access
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 11 }} />}
                  onClick={(e) => setMoreActionsAnchor(e.currentTarget)}
                  sx={{ fontSize: 12, fontWeight: 400, borderColor: 'divider', color: 'text.secondary', '&:hover': { borderColor: 'text.secondary', color: 'text.primary', bgcolor: 'transparent' } }}
                >
                  More actions
                </Button>
                <Menu
                  anchorEl={moreActionsAnchor}
                  open={Boolean(moreActionsAnchor)}
                  onClose={() => setMoreActionsAnchor(null)}
                >
                  <MenuItem dense onClick={() => setMoreActionsAnchor(null)}>Send forgot password</MenuItem>
                  <MenuItem dense onClick={() => setMoreActionsAnchor(null)}>Send email</MenuItem>
                  <MenuItem dense onClick={() => setMoreActionsAnchor(null)}>Send / resend invitation</MenuItem>
                </Menu>
              </>
            )}

            {tab === 0 && iteration !== 'blank-state' && <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, v) => v && setViewMode(v)}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  px: 1.25, py: 0.5,
                  border: '1px solid', borderColor: 'divider',
                  color: 'text.secondary',
                  '&.Mui-selected': { color: 'primary.main', bgcolor: 'action.selected' },
                },
              }}
            >
              <Tooltip title="Roles view" arrow>
                <ToggleButton value="roles" aria-label="Roles view">
                  <FontAwesomeIcon icon={faLayerGroup} style={{ fontSize: 14 }} />
                </ToggleButton>
              </Tooltip>
              <Tooltip title="Users list" arrow>
                <ToggleButton value="users" aria-label="Users list">
                  <FontAwesomeIcon icon={faList} style={{ fontSize: 14 }} />
                </ToggleButton>
              </Tooltip>
            </ToggleButtonGroup>}
          </Stack>
        </Box>

        {/* Content row — roles list + inline permissions panel */}
        <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0, position: 'relative' }}>
          {iteration === 'current' && (
            <>
              {/* Left: scrollable roles / users content, or content tab */}
              <Box sx={{ flex: 1, minWidth: 0, ...(tab === 1 ? { overflow: 'hidden', display: 'flex', flexDirection: 'column' } : { overflow: 'auto', px: 4, py: 3 }) }}>
                {tab === 0 && viewMode === 'roles' && (
                  <>
                    <SectionHeader label="Buy side" count={buyerRoles.length} />
                    <Box sx={{ mb: 3 }}>
                      {buyerRoles.map((role) => (
                        <RoleRow
                          key={role.id}
                          role={role}
                          expanded={expandedRoles.has(role.id)}
                          onToggle={() => toggle(role.id)}
                          onInviteClick={() => openInviteDialog(role.id)}
                          onPermissionsClick={() => openPermissions(role.id)}
                          pendingInvites={pendingInvites.filter((p) => p.roleId === role.id)}
                          onViewActivity={(userId) => setActivityPanelUserId(userId)}
                        />
                      ))}
                    </Box>

                    <SectionHeader label="Sell side" count={internalRoles.length} />
                    <Box>
                      {internalRoles.map((role) => (
                        <RoleRow
                          key={role.id}
                          role={role}
                          expanded={expandedRoles.has(role.id)}
                          onToggle={() => toggle(role.id)}
                          onInviteClick={() => openInviteDialog(role.id)}
                          onPermissionsClick={() => openPermissions(role.id)}
                          pendingInvites={pendingInvites.filter((p) => p.roleId === role.id)}
                          onViewActivity={(userId) => setActivityPanelUserId(userId)}
                        />
                      ))}
                    </Box>
                  </>
                )}

                {tab === 0 && viewMode === 'users' && (
                  <UsersListView
                    users={allUsers}
                    pending={allPending}
                    selectedIds={selectedUserIds}
                    onToggleSelect={toggleUserSelect}
                    onViewActivity={(userId) => setActivityPanelUserId(userId)}
                  />
                )}

                {tab === 1 && <ContentTab roles={roles} />}
              </Box>

              {/* Drag handle — only visible when panel is open */}
              {permPanel.open && (
                <Box
                  onMouseDown={handleDragStart}
                  sx={{
                    width: 8,
                    flexShrink: 0,
                    cursor: 'col-resize',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: isDragging ? 'action.selected' : 'transparent',
                    borderLeft: '1px solid',
                    borderColor: isDragging ? 'primary.main' : 'divider',
                    '&:hover': { bgcolor: 'action.hover', '& > div': { bgcolor: 'text.disabled' } },
                    transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
                  }}
                >
                  <Box sx={{ width: 3, height: 32, bgcolor: isDragging ? 'primary.main' : 'divider', borderRadius: 1.5, transition: 'background-color 150ms ease-out' }} />
                </Box>
              )}

              {/* Right: inline permissions panel — slides in with width transition */}
              <Box
                sx={{
                  width: permPanel.open ? permPanelWidth : 0,
                  flexShrink: 0,
                  overflow: 'hidden',
                  transition: isDragging ? 'none' : 'width 250ms ease-out',
                  bgcolor: 'background.paper',
                }}
              >
                {/* Fixed inner width prevents content from squishing during animation */}
                <Box sx={{ width: permPanelWidth, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <PermissionsPanel
                    role={roles.find((r) => r.id === permPanel.roleId)}
                    perms={allPerms[permPanel.roleId ?? ''] ?? {}}
                    onClose={() => setPermPanel((p) => ({ ...p, open: false }))}
                    onSetPerm={setNodePerm}
                    onFullPage={() => {
                      setPermFullPage({ open: true, roleId: permPanel.roleId });
                      setPermPanel((p) => ({ ...p, open: false }));
                    }}
                  />
                </Box>
              </Box>

              {/* Full-page permissions takeover — slides up over the content area */}
              <PermissionsFullPageView
                open={permFullPage.open}
                role={roles.find((r) => r.id === permFullPage.roleId)}
                perms={allPerms[permFullPage.roleId ?? ''] ?? {}}
                onClose={() => setPermFullPage({ open: false, roleId: null })}
                onSetPerm={(nodeId, level) => {
                  if (!permFullPage.roleId) return;
                  setAllPerms((prev) => ({
                    ...prev,
                    [permFullPage.roleId!]: { ...(prev[permFullPage.roleId!] ?? {}), [nodeId]: level },
                  }));
                }}
              />
            </>
          )}

          {iteration === 'iteration' && (
            <>
              <Box sx={{ flex: 1, minWidth: 0, ...(tab === 1 ? { overflow: 'hidden', display: 'flex', flexDirection: 'column' } : { overflow: 'auto', px: 4, py: 3 }) }}>
                {tab === 0 && viewMode === 'roles' && (
                  <>
                    {/* Buy side */}
                    <SectionHeader label="Buy side" count={iterBuyerRoles.length} />
                    <Box sx={{ mb: 3 }}>
                      {iterBuyerRoles.map((role) => (
                        <RoleRow
                          key={role.id}
                          role={role}
                          expanded={expandedRoles.has(role.id)}
                          onToggle={() => toggle(role.id)}
                          onInviteClick={() => openInviteDialog(role.id)}
                          onPermissionsClick={() => openPermissions(role.id)}
                          pendingInvites={pendingInvites.filter((p) => p.roleId === role.id)}
                          onViewActivity={(userId) => setActivityPanelUserId(userId)}
                          onChangeRole={handleChangeRole}
                          allRoles={roles}
                        />
                      ))}
                    </Box>

                    {/* Sell side */}
                    <SectionHeader label="Sell side" count={iterInternalRoles.length} />
                    <Box sx={{ mb: 3 }}>
                      {iterInternalRoles.map((role) => (
                        <RoleRow
                          key={role.id}
                          role={role}
                          expanded={expandedRoles.has(role.id)}
                          onToggle={() => toggle(role.id)}
                          onInviteClick={() => openInviteDialog(role.id)}
                          onPermissionsClick={() => openPermissions(role.id)}
                          pendingInvites={pendingInvites.filter((p) => p.roleId === role.id)}
                          onViewActivity={(userId) => setActivityPanelUserId(userId)}
                          onChangeRole={handleChangeRole}
                          allRoles={roles}
                          hidePermissions={role.type === 'primary-admin'}
                        />
                      ))}
                    </Box>

                    {/* Other + Unassigned (merged) */}
                    <SectionHeader label="Other" count={iterOtherRoles.length + 1} />
                    <Box sx={{ mb: 3 }}>
                      {iterOtherRoles.map((role) => (
                        <RoleRow
                          key={role.id}
                          role={role}
                          expanded={expandedRoles.has(role.id)}
                          onToggle={() => toggle(role.id)}
                          onInviteClick={() => openInviteDialog(role.id)}
                          onPermissionsClick={() => openPermissions(role.id)}
                          pendingInvites={pendingInvites.filter((p) => p.roleId === role.id)}
                          onViewActivity={(userId) => setActivityPanelUserId(userId)}
                          onChangeRole={handleChangeRole}
                          allRoles={roles}
                        />
                      ))}
                      {/* Unassigned lives inside Other */}
                      <RoleRow
                        role={{ id: 'unassigned', name: 'Unassigned', type: 'buyer', permanent: true, users: UNASSIGNED_USERS }}
                        expanded={expandedRoles.has('unassigned')}
                        onToggle={() => toggle('unassigned')}
                        onInviteClick={() => {}}
                        onPermissionsClick={() => {}}
                        pendingInvites={[]}
                        onViewActivity={(userId) => setActivityPanelUserId(userId)}
                        onChangeRole={handleChangeRole}
                        allRoles={roles}
                        hidePermissions
                        hideAddPeople
                        noAccessBadge
                      />
                    </Box>
                  </>
                )}
                {tab === 0 && viewMode === 'users' && (
                  <UsersListView
                    users={allUsers}
                    pending={allPending}
                    selectedIds={selectedUserIds}
                    onToggleSelect={toggleUserSelect}
                    onViewActivity={(userId) => setActivityPanelUserId(userId)}
                  />
                )}
                {tab === 1 && <ContentTab roles={roles} />}
              </Box>
              {permPanel.open && (
                <Box
                  onMouseDown={handleDragStart}
                  sx={{
                    width: 8, flexShrink: 0, cursor: 'col-resize',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    bgcolor: isDragging ? 'action.selected' : 'transparent',
                    borderLeft: '1px solid', borderColor: isDragging ? 'primary.main' : 'divider',
                    '&:hover': { bgcolor: 'action.hover', '& > div': { bgcolor: 'text.disabled' } },
                    transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
                  }}
                >
                  <Box sx={{ width: 3, height: 32, bgcolor: isDragging ? 'primary.main' : 'divider', borderRadius: 1.5, transition: 'background-color 150ms ease-out' }} />
                </Box>
              )}
              <Box
                sx={{
                  width: permPanel.open ? permPanelWidth : 0,
                  flexShrink: 0, overflow: 'hidden',
                  transition: isDragging ? 'none' : 'width 250ms ease-out',
                  bgcolor: 'background.paper',
                }}
              >
                <Box sx={{ width: permPanelWidth, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <PermissionsPanel
                    role={roles.find((r) => r.id === permPanel.roleId)}
                    perms={allPerms[permPanel.roleId ?? ''] ?? {}}
                    onClose={() => setPermPanel((p) => ({ ...p, open: false }))}
                    onSetPerm={setNodePerm}
                    onFullPage={() => {
                      setPermFullPage({ open: true, roleId: permPanel.roleId });
                      setPermPanel((p) => ({ ...p, open: false }));
                    }}
                  />
                </Box>
              </Box>
              <PermissionsFullPageView
                open={permFullPage.open}
                role={roles.find((r) => r.id === permFullPage.roleId)}
                perms={allPerms[permFullPage.roleId ?? ''] ?? {}}
                onClose={() => setPermFullPage({ open: false, roleId: null })}
                onSetPerm={(nodeId, level) => {
                  if (!permFullPage.roleId) return;
                  setAllPerms((prev) => ({
                    ...prev,
                    [permFullPage.roleId!]: { ...(prev[permFullPage.roleId!] ?? {}), [nodeId]: level },
                  }));
                }}
              />
            </>
          )}

          {iteration === 'a' && (
            <IterationALayout
              roles={roles}
              allPerms={allPerms}
              onSetPerm={setPermForRole}
              onEnsurePerms={ensurePermsForRole}
            />
          )}

          {iteration === 'b' && (
            <IterationBLayout
              roles={roles}
              allPerms={allPerms}
              onSetPerm={setPermForRole}
              onEnsurePerms={ensurePermsForRole}
            />
          )}

          {iteration === 'blank-state' && (
            <Box sx={{ flex: 1, overflow: 'auto', px: 4, py: 3 }}>

              {/* Locked Project Admin role */}
              <SectionHeader label="Sell side" count={1} />
              <Box sx={{ mb: 4 }}>
                <Paper
                  variant="outlined"
                  sx={{ borderRadius: '10px', overflow: 'hidden', borderColor: 'divider', opacity: 0.8 }}
                >
                  <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.5 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>Project Admin</Typography>
                        <Chip label="Primary admin" size="small" sx={{ height: 20, fontSize: 11, fontWeight: 400 }} />
                        <Tooltip title="This role is permanent and cannot be deleted" arrow>
                          <Box component="span" sx={{ color: 'text.disabled', display: 'inline-flex' }}>
                            <FontAwesomeIcon icon={faLock} style={{ fontSize: 11 }} />
                          </Box>
                        </Tooltip>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">1 member</Typography>
                    </Box>
                    <Tooltip title="Permanent role — cannot be deleted" arrow>
                      <Box sx={{ color: 'text.disabled' }}>
                        <FontAwesomeIcon icon={faLock} style={{ fontSize: 13 }} />
                      </Box>
                    </Tooltip>
                  </Stack>
                  <Divider />
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1, py: 0.5 }}>
                      <HaloAvatar size="sm" sx={{ bgcolor: 'primary.light', color: 'primary.contrastText', fontSize: 11, flexShrink: 0 }}>
                        SK
                      </HaloAvatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack direction="row" alignItems="center" spacing={0.75}>
                          <Typography variant="body2">Sean Kwon</Typography>
                          <Chip label="You" size="small" color="primary" variant="outlined"
                            sx={{ height: 18, fontSize: 10, fontWeight: 500, flexShrink: 0, '.MuiChip-label': { px: '6px' } }} />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">sean.kwon@northsidepartners.com</Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Paper>
              </Box>

              {/* Empty state for buy-side roles */}
              <SectionHeader label="Buy side" count={0} />
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 6 }}>
                <HaloEmptyState
                  icon={<FontAwesomeIcon icon={faKey} style={{ width: 48, height: 48 }} />}
                  title="No buy-side roles yet"
                  body="Create a role to start managing who can access this deal room."
                  primaryAction={{ label: 'Add role', onClick: () => setAddRoleOpen(true) }}
                  secondaryAction={{ label: 'Add person', onClick: () => openInviteDialog() }}
                />
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      <FloatingIterationSwitcher value={iteration} onChange={setIteration} />

      <AddUserDialog
        open={addUserOpen}
        roles={roles}
        preselectedRoleId={inviteRoleId}
        onClose={() => setAddUserOpen(false)}
        onInvite={handleInvite}
      />

      {/* Full-page wizard for blank-state iteration; dialog for everything else */}
      {iteration === 'blank-state'
        ? <CreateRoleWizard open={addRoleOpen} onClose={() => setAddRoleOpen(false)} onAddRole={handleAddRole} />
        : <AddRoleDialog   open={addRoleOpen} onClose={() => setAddRoleOpen(false)} onAddRole={handleAddRole} />
      }
      <UserActivityPanel
        userId={activityPanelUserId}
        roles={roles}
        onClose={() => setActivityPanelUserId(null)}
      />
    </DatasitePrototypeShell>
  );
}

// ── Folder ID collector (for expand all in AddRoleDialog) ─────────────────────

function collectFolderIds(nodes: TreeNode[]): string[] {
  const ids: string[] = [];
  const walk = (ns: TreeNode[]) => { for (const n of ns) { if (n.children?.length) { ids.push(n.id); walk(n.children); } } };
  walk(nodes);
  return ids;
}

// ── Section header ─────────────────────────────────────────────────────────────

function SectionHeader({ label, count }: { label: string; count: number }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.08em' }}>
        {label}
      </Typography>
      <Chip
        label={count}
        size="small"
        sx={{ height: 18, minWidth: 18, fontSize: 11, fontWeight: 500, bgcolor: 'action.selected', '.MuiChip-label': { px: '6px' } }}
      />
    </Stack>
  );
}

// Prominent section header used in iteration block
// ── Role row ───────────────────────────────────────────────────────────────────

interface RoleRowProps {
  role: Role;
  expanded: boolean;
  onToggle: () => void;
  onInviteClick: () => void;
  onPermissionsClick: () => void;
  pendingInvites: PendingInvite[];
  onViewActivity: (userId: string) => void;
  dense?: boolean;
  onChangeRole?: (userId: string, newRoleId: string) => void;
  allRoles?: Role[];
  hidePermissions?: boolean;
  hideAddPeople?: boolean;
  noAccessBadge?: boolean;
}

function RoleRow({ role, expanded, onToggle, onInviteClick, onPermissionsClick, pendingInvites, onViewActivity, dense = false, onChangeRole, allRoles = [], hidePermissions = false, hideAddPeople = false, noAccessBadge = false }: RoleRowProps) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [showAll, setShowAll] = useState(false);
  const [changeRoleUserId, setChangeRoleUserId] = useState<string | null>(null);
  const [changeRoleTarget, setChangeRoleTarget] = useState('');
  const totalCount = role.users.length + pendingInvites.length;

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: expanded ? 'primary.main' : 'divider',
        borderRadius: '8px',
        mb: 1,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        transition: 'border-color 150ms ease-out',
      }}
    >
      {/* Clickable header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        onClick={onToggle}
        sx={{
          px: 2, py: dense ? 0.75 : 1.5,
          cursor: 'pointer',
          '&:hover': { bgcolor: 'action.hover' },
          transition: 'background-color 150ms ease-out',
        }}
      >
        <Box sx={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', flexShrink: 0 }}>
          <FontAwesomeIcon icon={expanded ? faAngleDown : faAngleRight} style={{ fontSize: 13 }} />
        </Box>

        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {role.name}
        </Typography>

        {noAccessBadge && (
          <Chip
            label="No access"
            size="small"
            sx={{ height: 20, fontSize: 11, fontWeight: 400, bgcolor: 'warning.light', color: 'warning.dark', '.MuiChip-label': { px: '7px' } }}
          />
        )}

        {/* People count pill — right next to the name */}
        {/* COPY: "people" — swap back to "users" before dev handoff */}
        <Chip
          label={`${totalCount} ${totalCount === 1 ? 'person' : 'people'}`}
          size="small"
          sx={{ height: 22, fontSize: 12, fontWeight: 300, bgcolor: 'action.selected' }}
        />

        <Box sx={{ flex: 1 }} />

        {pendingInvites.length > 0 && (
          <Chip
            label={`${pendingInvites.length} pending`}
            size="small"
            sx={{ height: 22, fontSize: 12, fontWeight: 300, bgcolor: amber[50], color: amber[700] }}
          />
        )}

        {/* Add people button */}
        {!hideAddPeople && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 11 }} />}
            onClick={(e) => { e.stopPropagation(); onInviteClick(); }}
            sx={{
              fontSize: 12, fontWeight: 400, px: 1.25, py: 0.25, minWidth: 0,
              borderColor: 'divider', color: 'text.secondary',
              '&:hover': { borderColor: 'text.secondary', bgcolor: 'transparent', color: 'text.primary' },
            }}
          >
            Add people
          </Button>
        )}

        {/* Permissions button */}
        {!hidePermissions && (
          <Button
            size="small"
            variant="outlined"
            onClick={(e) => { e.stopPropagation(); onPermissionsClick(); }}
            sx={{
              fontSize: 12, fontWeight: 400, px: 1.25, py: 0.25, minWidth: 0,
              borderColor: 'divider', color: 'text.secondary',
              '&:hover': { borderColor: 'text.secondary', bgcolor: 'transparent', color: 'text.primary' },
            }}
          >
            Permissions
          </Button>
        )}

        <>
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
            sx={{ width: 28, height: 28, borderRadius: '4px', flexShrink: 0 }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
          </IconButton>

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
            onClick={(e) => e.stopPropagation()}
          >
            <MenuItem dense onClick={() => setMenuAnchor(null)}>Edit role</MenuItem>
            <MenuItem dense onClick={() => setMenuAnchor(null)}>Remove all users</MenuItem>
            {!role.permanent && (
              <>
                <Divider />
                <MenuItem dense onClick={() => setMenuAnchor(null)} sx={{ color: 'error.main' }}>Delete role</MenuItem>
              </>
            )}
          </Menu>
        </>
      </Stack>

      {/* Expanded user list */}
      <Collapse in={expanded}>
        <Divider />
        <Box sx={{ px: 2, pt: 0.5, pb: 1.5 }}>
          <Stack direction="row" alignItems="center" sx={{ px: 1, py: 1, mb: 0.5 }}>
            <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
              Name
            </Typography>
            <Typography variant="caption" color="text.disabled" sx={{ width: 120, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
              Last activity
            </Typography>
            <Box sx={{ width: 28 }} />
          </Stack>

          {(showAll ? role.users : role.users.slice(0, 3)).map((user) => (
            <UserRow
              key={user.id}
              user={user}
              onViewActivity={() => onViewActivity(user.id)}
              dense={dense}
              onChangeRole={onChangeRole ? (newRoleId: string) => { setChangeRoleUserId(user.id); setChangeRoleTarget(newRoleId); onChangeRole(user.id, newRoleId); } : undefined}
              showChangeRole={!!onChangeRole}
            />
          ))}
          {(showAll ? pendingInvites : pendingInvites.slice(0, Math.max(0, 3 - role.users.length))).map((invite) => <PendingUserRow key={invite.id} invite={invite} />)}
          {!showAll && (role.users.length + pendingInvites.length) > 3 && (
            <Button variant="text" size="small"
              onClick={() => setShowAll(true)}
              sx={{ ml: 0.5, mt: 0.5, color: 'text.secondary', fontWeight: 400, fontSize: 12, textTransform: 'none' }}
            >
              View {role.users.length + pendingInvites.length - 3} additional
            </Button>
          )}
        </Box>
      </Collapse>

      {/* Change role dialog */}
      {onChangeRole && (
        <Dialog open={changeRoleUserId !== null} onClose={() => setChangeRoleUserId(null)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ pt: 3, pb: 1, px: 3, fontWeight: 400, fontSize: 18 }}>Change role</DialogTitle>
          <DialogContent sx={{ px: 3, pb: 1 }}>
            <HaloSelect
              label="New role"
              value={changeRoleTarget}
              onChange={(v) => setChangeRoleTarget(String(v))}
              fullWidth
              options={allRoles.filter((r) => r.id !== role.id).map((r) => ({ value: r.id, label: r.name }))}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button size="small" variant="outlined" onClick={() => setChangeRoleUserId(null)}>Cancel</Button>
            <Button size="small" variant="contained" disabled={!changeRoleTarget} onClick={() => {
              if (changeRoleUserId && changeRoleTarget) onChangeRole(changeRoleUserId, changeRoleTarget);
              setChangeRoleUserId(null);
              setChangeRoleTarget('');
            }}>Move person{/* COPY: "person" — swap back to "user" before dev handoff */}</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

// ── User row (active) ──────────────────────────────────────────────────────────

interface UserRowProps {
  user: RoleUser;
  onViewActivity: () => void;
  dense?: boolean;
  onChangeRole?: (newRoleId: string) => void;
  showChangeRole?: boolean;
}

function UserRow({ user, onViewActivity, dense = false, showChangeRole = false }: UserRowProps) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1, py: dense ? 0.5 : 0.75, borderRadius: '6px', '&:hover': { bgcolor: 'action.hover' }, transition: 'background-color 150ms ease-out', minHeight: dense ? 32 : 'auto' }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
          <Typography variant={dense ? 'caption' : 'body2'} noWrap sx={{ minWidth: 0 }}>{user.name}</Typography>
          {user.isCurrentUser && (
            <Chip label="You" size="small" color="primary" variant="outlined"
              sx={{ height: 18, fontSize: 10, fontWeight: 500, flexShrink: 0, '.MuiChip-label': { px: '6px' } }} />
          )}
          {user.status && <UserStatusChip status={user.status} />}
        </Stack>
        {!dense && <Typography variant="caption" color="text.secondary" noWrap>{user.email}</Typography>}
      </Box>
      {!dense && <Typography variant="caption" color="text.secondary" sx={{ width: 120, flexShrink: 0 }}>{user.lastActivity}</Typography>}
      <>
        <IconButton size="small" onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
          sx={{ width: 28, height: 28, borderRadius: '4px', flexShrink: 0, color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
        </IconButton>
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
          {showChangeRole && <MenuItem dense onClick={() => setMenuAnchor(null)}>Change role</MenuItem>}
          <MenuItem dense onClick={() => { onViewActivity(); setMenuAnchor(null); }}>View person activity{/* COPY: "person" — swap back to "user activity" before dev handoff */}</MenuItem>
          <Divider />
          <MenuItem dense onClick={() => setMenuAnchor(null)}>Send forgot password</MenuItem>
          <MenuItem dense onClick={() => setMenuAnchor(null)}>Send email</MenuItem>
          <MenuItem dense onClick={() => setMenuAnchor(null)} sx={{ color: 'error.main' }}>Remove access</MenuItem>
        </Menu>
      </>
    </Stack>
  );
}

// ── Pending user row ───────────────────────────────────────────────────────────

function PendingUserRow({ invite }: { invite: PendingInvite }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1, py: 0.75, borderRadius: '6px', '&:hover': { bgcolor: 'action.hover' }, transition: 'background-color 150ms ease-out' }}>
      <HaloAvatar
        size="sm"
        sx={{ flexShrink: 0, bgcolor: 'action.disabledBackground', color: 'text.disabled', fontSize: 11 }}
      >
        {invite.email[0].toUpperCase()}
      </HaloAvatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" noWrap color="text.secondary">{invite.email}</Typography>
        <Typography variant="caption" color="text.disabled" noWrap>Invite sent · awaiting acceptance</Typography>
      </Box>
      <Chip
        label="Pending"
        size="small"
        sx={{ height: 22, fontSize: 12, fontWeight: 300, bgcolor: amber[50], color: amber[700], width: 120, flexShrink: 0 }}
      />
      <IconButton size="small" sx={{ width: 28, height: 28, borderRadius: '4px', flexShrink: 0, color: 'text.secondary' }}>
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
      </IconButton>
    </Stack>
  );
}

// ── User activity panel ────────────────────────────────────────────────────────

interface UserActivityPanelProps {
  userId: string | null;
  roles: Role[];
  onClose: () => void;
}

function UserActivityPanel({ userId, roles, onClose }: UserActivityPanelProps) {
  const user = userId ? roles.flatMap((r) => r.users).find((u) => u.id === userId) : null;
  const isBuyer = userId ? roles.find((r) => r.users.some((u) => u.id === userId))?.type === 'buyer' : false;
  const activity = userId ? (USER_ACTIVITY[userId] ?? []) : [];

  const ICON_FOR_TYPE = {
    view: faEye,
    download: faArrowDownToLine,
    redact: faScissors,
    upload: faArrowUpFromBracket,
    invite: faUserPlus,
  } as const;

  const COLOR_FOR_TYPE: Record<string, string> = {
    view: 'text.secondary',
    download: 'primary.main',
    redact: 'warning.main',
    upload: 'success.main',
    invite: 'info.main',
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        right: 0, top: 0, bottom: 0,
        width: 380,
        zIndex: 1300,
        bgcolor: 'background.paper',
        borderLeft: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-4px 0 16px rgba(0,0,0,0.08)',
        transform: userId ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 250ms ease-out',
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="flex-start" spacing={1.5} sx={{ px: 3, py: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>User activity</Typography>
          {user && (
            <Typography variant="caption" color="text.secondary">{user.name} · {user.email}</Typography>
          )}
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ borderRadius: '4px', color: 'text.secondary', mt: 0.25 }}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      {/* Summary chips */}
      {user && (
        <Stack direction="row" spacing={1} sx={{ px: 3, py: 1.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0, flexWrap: 'wrap', gap: 1 }}>
          <Chip icon={<FontAwesomeIcon icon={faEye} style={{ fontSize: 11, marginLeft: 8 }} />}
            label={`${activity.filter((a) => a.type === 'view').length} views`}
            size="small" variant="outlined" sx={{ height: 24, fontSize: 12, fontWeight: 400 }} />
          <Chip icon={<FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 11, marginLeft: 8 }} />}
            label={`${activity.filter((a) => a.type === 'download').length} downloads`}
            size="small" variant="outlined" sx={{ height: 24, fontSize: 12, fontWeight: 400 }} />
          {!isBuyer && activity.some((a) => a.type === 'redact') && (
            <Chip icon={<FontAwesomeIcon icon={faScissors} style={{ fontSize: 11, marginLeft: 8 }} />}
              label={`${activity.filter((a) => a.type === 'redact').length} redactions`}
              size="small" variant="outlined" sx={{ height: 24, fontSize: 12, fontWeight: 400 }} />
          )}
          {!isBuyer && activity.some((a) => a.type === 'upload') && (
            <Chip icon={<FontAwesomeIcon icon={faArrowUpFromBracket} style={{ fontSize: 11, marginLeft: 8 }} />}
              label={`${activity.filter((a) => a.type === 'upload').length} uploads`}
              size="small" variant="outlined" sx={{ height: 24, fontSize: 12, fontWeight: 400 }} />
          )}
        </Stack>
      )}

      {/* Activity feed */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
        {activity.length === 0 ? (
          <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', mt: 6 }}>No activity recorded yet.</Typography>
        ) : (
          <Stack spacing={0}>
            {activity.map((entry, idx) => (
              <Stack key={entry.id} direction="row" spacing={1.5} alignItems="flex-start"
                sx={{ py: 1.25, borderBottom: idx < activity.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}
              >
                <Box sx={{ width: 28, height: 28, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: 'action.hover', borderRadius: '6px', color: COLOR_FOR_TYPE[entry.type] }}>
                  <FontAwesomeIcon icon={ICON_FOR_TYPE[entry.type as keyof typeof ICON_FOR_TYPE]} style={{ fontSize: 12 }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    <Typography variant="body2" sx={{ fontWeight: 400 }}>{entry.label}</Typography>
                  </Stack>
                  {entry.document && (
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', maxWidth: '100%' }}>{entry.document}</Typography>
                  )}
                  <Typography variant="caption" color="text.disabled">{entry.timestamp}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
}

// ── Add user dialog ────────────────────────────────────────────────────────────

interface AddUserDialogProps {
  open: boolean;
  roles: Role[];
  preselectedRoleId?: string;
  onClose: () => void;
  onInvite: (emails: string[], roleId: string, newRoleName?: string) => void;
}

function AddUserDialog({ open, roles, preselectedRoleId, onClose, onInvite }: AddUserDialogProps) {
  const [emailInput, setEmailInput] = useState('');
  const [selectedRole, setSelectedRole] = useState(preselectedRoleId ?? '');
  const [newRoleName, setNewRoleName] = useState('');
  const [step, setStep] = useState<'form' | 'success'>('form');

  // Sync pre-selection each time the dialog opens
  useEffect(() => {
    if (open) {
      setEmailInput('');
      setSelectedRole(preselectedRoleId ?? '');
      setNewRoleName('');
      setStep('form');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    setEmailInput('');
    setSelectedRole(preselectedRoleId ?? '');
    setNewRoleName('');
    setStep('form');
    onClose();
  };

  const handleRoleChange = (e: SelectChangeEvent) => {
    setSelectedRole(e.target.value);
    setNewRoleName('');
  };

  const parseEmails = () =>
    emailInput.split(/[\n,;]+/).map((e) => e.trim()).filter((e) => e.length > 0);

  const isValid =
    parseEmails().length > 0 &&
    selectedRole !== '' &&
    (selectedRole !== 'new' || newRoleName.trim().length > 0);

  const handleSend = () => {
    if (!isValid) return;
    onInvite(parseEmails(), selectedRole, selectedRole === 'new' ? newRoleName : undefined);
    setStep('success');
  };

  const emailCount = parseEmails().length;

  return (
    <HaloDialog open={open} onClose={handleClose} size="sm">
      {step === 'form' ? (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 3, pb: 2, px: 3 }}>
            <Typography variant="h6" component="span" sx={{ fontWeight: 400 }}>Add person</Typography>
            <IconButton size="small" onClick={handleClose} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 3, pb: 2 }}>
            <Stack spacing={2.5} sx={{ pt: 0.5 }}>
              <TextField
                label="Email addresses"
                multiline
                rows={4}
                placeholder={"Enter one or more email addresses, separated by commas or new lines"}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                fullWidth
                size="small"
                helperText={emailCount > 0 ? `${emailCount} address${emailCount > 1 ? 'es' : ''} entered` : ' '}
              />

              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select value={selectedRole} onChange={handleRoleChange} label="Role">
                  {roles.map((role) => (
                    <MenuItem key={role.id} value={role.id}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%', pr: 1 }}>
                        <Typography variant="body2">{role.name}</Typography>
                        <RoleTypeChip type={role.type} />
                      </Stack>
                    </MenuItem>
                  ))}
                  <Divider sx={{ my: 0.5 }} />
                  <MenuItem value="new">
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ color: 'primary.main' }}>
                      <FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />
                      <Typography variant="body2" sx={{ color: 'primary.main' }}>Create new role</Typography>
                    </Stack>
                  </MenuItem>
                </Select>
              </FormControl>

              {selectedRole === 'new' && (
                <TextField
                  label="Role name"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="e.g. Strategic Partners"
                  autoFocus
                />
              )}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
            <Button variant="outlined" size="small" onClick={handleClose}>Cancel</Button>
            <Button variant="contained" size="small" onClick={handleSend} disabled={!isValid}>
              Send invitation
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 3, pb: 2, px: 3 }}>
            <Typography variant="h6" component="span" sx={{ fontWeight: 400 }}>Invitations sent</Typography>
            <IconButton size="small" onClick={handleClose} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 3, pb: 2 }}>
            <Stack alignItems="center" spacing={2.5} sx={{ py: 3 }}>
              <Box sx={{ color: 'success.main', fontSize: 40, lineHeight: 1 }}>
                <FontAwesomeIcon icon={faCircleCheck} />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body1" sx={{ fontWeight: 400, mb: 0.5 }}>
                  {emailCount} invitation{emailCount !== 1 ? 's' : ''} sent
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Recipients will appear in the role once they accept. Until then, they'll show as pending.
                </Typography>
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
            <Button variant="contained" size="small" onClick={handleClose}>Done</Button>
          </DialogActions>
        </>
      )}
    </HaloDialog>
  );
}

// ── Flat users list view ───────────────────────────────────────────────────────

interface FlatUser {
  id: string;
  name?: string;
  email: string;
  roleName: string;
  roleType: RoleType;
  lastActivity?: string;
  sentAt?: string;
  pending: boolean;
  status?: 'active' | 'deactivated' | 'expired' | 'invited';
}

interface UsersListViewProps {
  users: FlatUser[];
  pending: (PendingInvite & { roleName: string; roleType: RoleType })[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onViewActivity: (userId: string) => void;
}

function UsersListView({ users, pending, selectedIds, onToggleSelect, onViewActivity }: UsersListViewProps) {
  const allRows: FlatUser[] = [
    ...users,
    ...pending.map((p) => ({ id: p.id, email: p.email, roleName: p.roleName, roleType: p.roleType, sentAt: p.sentAt, pending: true })),
  ];
  const anySelected = selectedIds.size > 0;

  const [sortBy, setSortBy] = useState<'name-az' | 'name-za' | 'activity' | 'status'>('name-az');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [nameFilter, setNameFilter] = useState('');

  const filteredRows = allRows.filter((row) => {
    if (statusFilter !== 'all') {
      if (row.pending && statusFilter !== 'invited') return false;
      if (!row.pending && row.status !== statusFilter) return false;
    }
    if (nameFilter.trim()) {
      const q = nameFilter.toLowerCase();
      return (row.name ?? '').toLowerCase().includes(q) || row.email.toLowerCase().includes(q);
    }
    return true;
  });

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (sortBy === 'name-az') return (a.name ?? a.email).localeCompare(b.name ?? b.email);
    if (sortBy === 'name-za') return (b.name ?? b.email).localeCompare(a.name ?? a.email);
    if (sortBy === 'activity') return (b.lastActivity ?? '').localeCompare(a.lastActivity ?? '');
    if (sortBy === 'status') return (a.status ?? 'z').localeCompare(b.status ?? 'z');
    return 0;
  });

  const STATUS_FILTERS: Array<'all' | UserStatus> = ['all', 'active', 'invited', 'expired', 'deactivated'];

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', overflow: 'hidden', bgcolor: 'background.paper' }}>
      {/* Sort + filter toolbar */}
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexWrap: 'wrap', gap: 1 }}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Sort by</InputLabel>
          <Select value={sortBy} label="Sort by" onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <MenuItem value="name-az">Name A–Z</MenuItem>
            <MenuItem value="name-za">Name Z–A</MenuItem>
            <MenuItem value="activity">Last activity (recent)</MenuItem>
            <MenuItem value="status">Status</MenuItem>
          </Select>
        </FormControl>
        <Stack direction="row" spacing={0.75}>
          {STATUS_FILTERS.map((s) => (
            <Chip
              key={s}
              label={s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              size="small"
              onClick={() => setStatusFilter(s)}
              color={statusFilter === s ? 'primary' : 'default'}
              variant={statusFilter === s ? 'filled' : 'outlined'}
              sx={{ height: 24, fontSize: 12, fontWeight: 400, cursor: 'pointer' }}
            />
          ))}
        </Stack>
        <Box sx={{ flex: 1 }} />
        <HaloTextField
          value={nameFilter}
          onChange={setNameFilter}
          placeholder="Filter by name or email…"
          sx={{ width: 220 }}
          startAdornment={<FontAwesomeIcon icon={faSearch} style={{ fontSize: 13 }} />}
        />
      </Stack>

      <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1, bgcolor: 'background.defaultAlt', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ width: 32, flexShrink: 0 }} />
        <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Name</Typography>
        <Typography variant="caption" color="text.disabled" sx={{ width: 220, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Role</Typography>
        <Typography variant="caption" color="text.disabled" sx={{ width: 100, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Status</Typography>
        <Typography variant="caption" color="text.disabled" sx={{ width: 120, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Last activity</Typography>
        <Box sx={{ width: 32 }} />
      </Stack>

      {sortedRows.map((row, i) => (
        <UserFlatRow
          key={row.id}
          row={row}
          selected={selectedIds.has(row.id)}
          anySelected={anySelected}
          onToggle={onToggleSelect}
          showDivider={i > 0}
          onViewActivity={() => onViewActivity(row.id)}
        />
      ))}
    </Box>
  );
}

interface UserFlatRowProps {
  row: FlatUser;
  selected: boolean;
  anySelected: boolean;
  onToggle: (id: string) => void;
  showDivider: boolean;
  onViewActivity: () => void;
}

function UserFlatRow({ row, selected, anySelected, onToggle, showDivider, onViewActivity }: UserFlatRowProps) {
  const [hovered, setHovered] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const showCheckbox = hovered || selected || anySelected;
  const initials = row.pending ? row.email[0].toUpperCase() : row.name!.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Box>
      {showDivider && <Divider />}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        sx={{ px: 2, py: 1, bgcolor: selected ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selected ? 'action.selected' : 'action.hover' }, transition: 'background-color 150ms ease-out', cursor: 'default' }}
      >
        {/* Avatar — always visible */}
        <HaloAvatar
          size="sm"
          sx={{ flexShrink: 0, ...(row.pending && { bgcolor: 'action.disabledBackground', color: 'text.disabled', fontSize: 11 }) }}
        >
          {initials}
        </HaloAvatar>

        {/* Name column — checkbox appears here on hover */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Checkbox
            checked={selected}
            size="small"
            sx={{ p: 0, flexShrink: 0, visibility: showCheckbox ? 'visible' : 'hidden' }}
            onClick={(e) => e.stopPropagation()}
            onChange={() => onToggle(row.id)}
          />
          <Box sx={{ minWidth: 0 }}>
            {row.pending ? (
              <>
                <Typography variant="body2" noWrap color="text.secondary">{row.email}</Typography>
                <Typography variant="caption" color="text.disabled" noWrap>Invite sent · awaiting acceptance</Typography>
              </>
            ) : (
              <>
                <Typography variant="body2" noWrap>{row.name}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>{row.email}</Typography>
              </>
            )}
          </Box>
        </Box>

        <Box sx={{ width: 220, flexShrink: 0 }}>
          <RoleTypeChip type={row.roleType} label={row.roleName} />
        </Box>

        <Box sx={{ width: 100, flexShrink: 0 }}>
          {!row.pending && row.status && <UserStatusChip status={row.status} />}
        </Box>

        <Box sx={{ width: 120, flexShrink: 0 }}>
          {row.pending ? (
            <Chip label="Pending" size="small" sx={{ height: 22, fontSize: 12, fontWeight: 300, bgcolor: amber[50], color: amber[700] }} />
          ) : (
            <Typography variant="caption" color="text.secondary">{row.lastActivity}</Typography>
          )}
        </Box>

        <>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
            sx={{ width: 28, height: 28, borderRadius: '4px', flexShrink: 0, color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
          </IconButton>
          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
            <MenuItem dense onClick={() => { onViewActivity(); setMenuAnchor(null); }}>View user activity</MenuItem>
            <Divider />
            <MenuItem dense onClick={() => setMenuAnchor(null)}>Send forgot password</MenuItem>
            <MenuItem dense onClick={() => setMenuAnchor(null)}>Send email</MenuItem>
            <MenuItem dense onClick={() => setMenuAnchor(null)} sx={{ color: 'error.main' }}>Remove access</MenuItem>
          </Menu>
        </>
      </Stack>
    </Box>
  );
}

// ── Permissions panel ──────────────────────────────────────────────────────────

interface PermissionsPanelProps {
  role: Role | undefined;
  perms: PermMap;
  onClose: () => void;
  onSetPerm: (nodeId: string, level: PermLevel) => void;
  onFullPage: () => void;
}

function PermissionsPanel({ role, perms, onClose, onSetPerm, onFullPage }: PermissionsPanelProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['f1', 'f2', 'f3', 'f4'])
  );
  const [hideHidden, setHideHidden] = useState(false);

  const toggleFolder = (id: string) =>
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const isBuyer = role?.type === 'buyer';

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ px: 3, py: 2.5, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>Permissions</Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{role?.name ?? ''}</Typography>
        </Box>
        <Tooltip title="Open full page" arrow placement="top">
          <IconButton size="small" onClick={onFullPage} sx={{ borderRadius: '4px', color: 'text.secondary', mt: 0.25 }}>
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
        <IconButton size="small" onClick={onClose} sx={{ borderRadius: '4px', color: 'text.secondary', mt: 0.25 }}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, py: 1, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>Role preview</Typography>
        <Switch
          size="small"
          checked={hideHidden}
          onChange={(e) => setHideHidden(e.target.checked)}
        />
      </Stack>

      <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Name</Typography>
        <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Access</Typography>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1, py: 1 }}>
        {FILE_TREE.map((node) => (
          <TreeNodeRow
            key={node.id}
            node={node}
            depth={0}
            perms={perms}
            expandedFolders={expandedFolders}
            onToggleFolder={toggleFolder}
            onSetPerm={onSetPerm}
            isBuyer={isBuyer}
            hideHidden={hideHidden}
          />
        ))}
      </Box>

      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0 }}>
        <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
        <Button variant="contained" size="small" onClick={onClose}>Save changes</Button>
      </Stack>
    </Box>
  );
}

// ── Permissions full-page view ─────────────────────────────────────────────────

interface PermissionsFullPageProps {
  open: boolean;
  role: Role | undefined;
  perms: PermMap;
  onClose: () => void;
  onSetPerm: (nodeId: string, level: PermLevel) => void;
}

function PermissionsFullPageView({ open, role, perms, onClose, onSetPerm }: PermissionsFullPageProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));
  const [hideHidden, setHideHidden] = useState(false);
  const isBuyer = role?.type === 'buyer';

  const toggleFolder = (id: string) =>
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 100,
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        transform: open ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 280ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
        {/* Back row */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 3, pt: 2, pb: 0.5 }}>
          <Button
            variant="text"
            size="small"
            startIcon={<FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />}
            onClick={onClose}
            sx={{ color: 'text.secondary', fontWeight: 400, fontSize: 12, textTransform: 'none', px: 0.5, minWidth: 0 }}
          >
            Back to Access
          </Button>
        </Stack>

        {/* Title row */}
        <Stack direction="row" alignItems="center" spacing={2} sx={{ px: 3, pt: 0.5, pb: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>{role?.name ?? ''}</Typography>
              {role && <RoleTypeChip type={role.type} />}
              <Chip
                label={`${role?.users.length ?? 0} ${role?.users.length === 1 ? 'person' : 'people'}`}
                size="small"
                sx={{ height: 22, fontSize: 12, fontWeight: 300, bgcolor: 'action.selected' }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Document-level access permissions for this role
            </Typography>
          </Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>Role preview</Typography>
              <Switch size="small" checked={hideHidden} onChange={(e) => setHideHidden(e.target.checked)} />
            </Stack>
            <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
            <Button variant="contained" size="small" onClick={onClose}>Save changes</Button>
          </Stack>
        </Stack>

        {/* Column headers */}
        <Stack direction="row" alignItems="center" sx={{ px: 3, py: 1, borderTop: 1, borderColor: 'divider', bgcolor: 'background.defaultAlt' }}>
          <Typography variant="caption" color="text.disabled"
            sx={{ flex: 1, fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
            Name
          </Typography>
          <Typography variant="caption" color="text.disabled"
            sx={{ width: 220, flexShrink: 0, fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
            Access
          </Typography>
        </Stack>
      </Box>

      {/* Scrollable tree */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1.5 }}>
        {FILE_TREE.map((node) => (
          <TreeNodeRow
            key={node.id}
            node={node}
            depth={0}
            perms={perms}
            expandedFolders={expandedFolders}
            onToggleFolder={toggleFolder}
            onSetPerm={onSetPerm}
            isBuyer={isBuyer}
            hideHidden={hideHidden}
          />
        ))}
      </Box>
    </Box>
  );
}

// ── Add role dialog ────────────────────────────────────────────────────────────

// ── Create Role Wizard ─────────────────────────────────────────────────────────

const WIZARD_TEMPLATES = [
  { id: 'documents', label: 'Upload documents and manage files', sublabel: 'Sell side — full document management access',   icon: faFolderOpen },
  { id: 'view',      label: 'View documents and add questions',  sublabel: 'Buy side — standard reviewer access',          icon: faEye },
  { id: 'qa',        label: 'Respond to buy-side questions',     sublabel: 'Sell side — Q&A expert answer team',           icon: faSearch },
  { id: 'financing', label: 'Financing / lender review',         sublabel: 'Buy side — lender or financing party access',  icon: faFile },
  { id: 'blank',     label: 'Start from a blank role',           sublabel: 'Custom — configure every setting yourself',   icon: faLayerGroup },
] as const;

const WIZARD_FILEROOMS = [
  '01. Financials',
  '02. Legal',
  '03. Operations',
  '04. Management',
  '05. HR & People',
  '06. IT & Infrastructure',
  '07. Tax & Compliance',
  '08. Intellectual Property',
];

type WizardPerm = 'none' | 'view' | 'print' | 'download' | 'manage';

const WIZARD_PERM_LEVELS: { value: WizardPerm; label: string }[] = [
  { value: 'none',     label: 'None' },
  { value: 'view',     label: 'View' },
  { value: 'print',    label: 'Print' },
  { value: 'download', label: 'Download' },
  { value: 'manage',   label: 'Manage' },
];

const ROLE_LABELS = ['Buy-side', 'Sell-side', 'Financing', 'Advisors', 'Internal', 'Regulator'];

const WIZARD_FEATURE_GROUPS = [
  {
    label: 'Q&A',
    features: [
      { key: 'qa-submit',   label: 'Submit questions',       on: true  },
      { key: 'qa-answer',   label: 'Answer questions',       on: false },
      { key: 'qa-manage',   label: 'Manage Q&A workflow',    on: false },
      { key: 'qa-faq',      label: 'View FAQ library',       on: true  },
    ],
  },
  {
    label: 'Documents',
    features: [
      { key: 'doc-bulk',    label: 'Bulk download',          on: false },
      { key: 'doc-redact',  label: 'Redaction tools',        on: false },
      { key: 'doc-upload',  label: 'Upload documents',       on: false },
    ],
  },
  {
    label: 'Users & roles',
    features: [
      { key: 'user-invite', label: 'Invite users',           on: false },
      { key: 'user-manage', label: 'Manage roles',           on: false },
    ],
  },
  {
    label: 'AI & analytics',
    features: [
      { key: 'ai-assist',    label: 'AI document assistant', on: true  },
      { key: 'ai-analytics', label: 'Deal analytics',        on: false },
      { key: 'ai-insights',  label: 'Market insights',       on: false },
    ],
  },
];

function ReviewCard({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: '10px', overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}>
        <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>{title}</Typography>
        <Button size="small" variant="text" onClick={onEdit} sx={{ fontSize: 12, color: 'primary.main', p: 0, minWidth: 0, fontWeight: 400 }}>Edit</Button>
      </Stack>
      <Box sx={{ px: 2, py: 1.5 }}>{children}</Box>
    </Paper>
  );
}

interface CreateRoleWizardProps {
  open: boolean;
  onClose: () => void;
  onAddRole: (role: Role, emails: string[]) => void;
}

function CreateRoleWizard({ open, onClose, onAddRole }: CreateRoleWizardProps) {
  const [step, setStep] = useState(0);
  const [template, setTemplate] = useState<string>('blank');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [roleLabels, setRoleLabels] = useState<string[]>([]);
  const [downloadOptions, setDownloadOptions] = useState({ original: false, watermarkedPdf: false, printPdf: false, bulkZip: false });
  const [dynamicWatermark, setDynamicWatermark] = useState(false);
  const [watermarkText, setWatermarkText] = useState('{name} — Confidential');
  const [fileroomPerms, setFileroomPerms] = useState<Record<string, WizardPerm>>(() =>
    Object.fromEntries(WIZARD_FILEROOMS.map((f) => [f, 'none' as WizardPerm]))
  );
  const [featureStates, setFeatureStates] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(WIZARD_FEATURE_GROUPS.flatMap((g) => g.features).map((f) => [f.key, f.on]))
  );

  useEffect(() => {
    if (open) {
      setStep(0);
      setTemplate('blank');
      setName('');
      setDescription('');
      setRoleLabels([]);
      setDownloadOptions({ original: false, watermarkedPdf: false, printPdf: false, bulkZip: false });
      setDynamicWatermark(false);
      setWatermarkText('{name} — Confidential');
      setFileroomPerms(Object.fromEntries(WIZARD_FILEROOMS.map((f) => [f, 'none' as WizardPerm])));
      setFeatureStates(Object.fromEntries(WIZARD_FEATURE_GROUPS.flatMap((g) => g.features).map((f) => [f.key, f.on])));
    }
  }, [open]);

  if (!open) return null;

  const STEPS = [
    'Choose a template',
    'Role details',
    'Download options',
    'Permissions',
    'Feature access',
    'Review',
  ];

  const canNext = step === 1 ? name.trim().length > 0 : true;

  const handleSave = () => {
    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: name.trim() || WIZARD_TEMPLATES.find((t) => t.id === template)?.label || 'New Role',
      type: 'buyer',
      users: [],
    };
    onAddRole(newRole, []);
    onClose();
  };

  const applyAllFilerooms = (level: WizardPerm) =>
    setFileroomPerms(Object.fromEntries(WIZARD_FILEROOMS.map((f) => [f, level])));

  const DOWNLOAD_ITEMS = [
    { key: 'original'      as const, label: 'Original files',                  desc: 'Download the original file in its native format' },
    { key: 'watermarkedPdf'as const, label: 'Watermarked PDF',                 desc: 'Download as a PDF with a custom watermark applied' },
    { key: 'printPdf'      as const, label: 'Print to PDF from viewer',         desc: 'Print documents directly from the document viewer' },
    { key: 'bulkZip'       as const, label: 'Bulk download (zip)',              desc: 'Download multiple files at once as a zip archive' },
  ];

  const enabledDownloads = DOWNLOAD_ITEMS.filter((d) => downloadOptions[d.key]).map((d) => d.label);
  const fileroomSummary  = Object.entries(fileroomPerms).filter(([, v]) => v !== 'none');
  const enabledFeatures  = Object.values(featureStates).filter(Boolean).length;

  return (
    <Box sx={{ position: 'fixed', inset: 0, zIndex: 2000, bgcolor: 'background.paper', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ── */}
      <Box sx={{ px: 4, py: 1.75, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
        <Typography variant="h6" sx={{ fontWeight: 400, flex: 1 }}>Create role</Typography>
        <Typography variant="body2" color="text.secondary">Step {step + 1} of {STEPS.length}</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      {/* ── Body ── */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* Left step sidebar */}
        <Box sx={{ width: 220, borderRight: '1px solid', borderColor: 'divider', px: 2.5, py: 3, flexShrink: 0, overflowY: 'auto' }}>
          <Stack spacing={0.5}>
            {STEPS.map((label, i) => (
              <Stack
                key={i}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => { if (i < step) setStep(i); }}
                sx={{
                  px: 1.5, py: 1, borderRadius: '8px',
                  bgcolor: i === step ? 'action.selected' : 'transparent',
                  cursor: i < step ? 'pointer' : 'default',
                  '&:hover': i < step ? { bgcolor: 'action.hover' } : {},
                  transition: 'background-color 150ms ease',
                }}
              >
                <Box sx={{
                  width: 24, height: 24, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: i < step ? 'primary.main' : i === step ? 'primary.main' : 'action.disabledBackground',
                  color: i <= step ? 'common.white' : 'text.disabled',
                  fontSize: 11, fontWeight: 600, flexShrink: 0,
                }}>
                  {i < step
                    ? <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 13 }} />
                    : <span>{i + 1}</span>}
                </Box>
                <Typography variant="body2" sx={{
                  fontWeight: i === step ? 500 : 400,
                  color: i === step ? 'text.primary' : i < step ? 'text.secondary' : 'text.disabled',
                }}>
                  {label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Main content */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 6, py: 4 }}>
          <Box sx={{ maxWidth: 680 }}>

            {/* ── Step 0: Choose a template ── */}
            {step === 0 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Choose a template</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Start with a pre-configured role or build from scratch. You can adjust every setting before saving.
                </Typography>
                <Stack spacing={1.5}>
                  {WIZARD_TEMPLATES.map((t) => {
                    const selected = template === t.id;
                    return (
                      <Paper
                        key={t.id}
                        variant="outlined"
                        onClick={() => setTemplate(t.id)}
                        sx={{
                          p: 2, cursor: 'pointer', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: 2,
                          borderColor: selected ? 'primary.main' : 'divider',
                          bgcolor: selected ? 'primary.50' : 'transparent',
                          '&:hover': { borderColor: 'primary.main' },
                          transition: 'border-color 120ms ease, background-color 120ms ease',
                        }}
                      >
                        <Box sx={{
                          width: 40, height: 40, borderRadius: '8px', flexShrink: 0,
                          bgcolor: selected ? 'primary.main' : 'action.disabledBackground',
                          color: selected ? 'common.white' : 'text.secondary',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'background-color 120ms ease',
                        }}>
                          <FontAwesomeIcon icon={t.icon} style={{ fontSize: 17 }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{t.label}</Typography>
                          <Typography variant="caption" color="text.secondary">{t.sublabel}</Typography>
                        </Box>
                        {selected && (
                          <Box sx={{ color: 'primary.main', flexShrink: 0 }}>
                            <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 18 }} />
                          </Box>
                        )}
                      </Paper>
                    );
                  })}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 3, fontSize: 12 }}>
                  Need to add a project admin?{' '}
                  <Typography component="span" variant="body2" color="primary.main" sx={{ cursor: 'pointer', fontSize: 12, '&:hover': { textDecoration: 'underline' } }}>
                    Invite project admin
                  </Typography>
                </Typography>
              </Box>
            )}

            {/* ── Step 1: Role details ── */}
            {step === 1 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Role details</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Give this role a name and description to help your team understand who it's for.
                </Typography>
                <Stack spacing={3}>
                  <Box>
                    <HaloTextField
                      label="Role name"
                      value={name}
                      onChange={setName}
                      fullWidth
                      placeholder="e.g. Strategic Partners"
                      helperText={`${name.length}/64 characters`}
                    />
                  </Box>
                  <HaloTextField
                    label="Description"
                    value={description}
                    onChange={setDescription}
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Describe the purpose of this role and who should be in it…"
                  />
                  <Box>
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 1 }}>Internal label</Typography>
                    <Stack direction="row" flexWrap="wrap" gap={1}>
                      {ROLE_LABELS.map((l) => {
                        const active = roleLabels.includes(l);
                        return (
                          <Chip
                            key={l}
                            label={l}
                            clickable
                            size="small"
                            color={active ? 'primary' : 'default'}
                            variant={active ? 'filled' : 'outlined'}
                            onClick={() =>
                              setRoleLabels(active ? roleLabels.filter((x) => x !== l) : [...roleLabels, l])
                            }
                            sx={{ fontWeight: 400 }}
                          />
                        );
                      })}
                    </Stack>
                    <Typography variant="caption" color="text.disabled" sx={{ mt: 0.75, display: 'block' }}>
                      Labels are internal only — they're not visible to role members.
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            )}

            {/* ── Step 2: Download options ── */}
            {step === 2 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Download options</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Control how members of this role can save or export documents.
                </Typography>
                <Stack spacing={1.5}>
                  {DOWNLOAD_ITEMS.map(({ key, label, desc }) => {
                    const checked = downloadOptions[key];
                    return (
                      <Paper
                        key={key}
                        variant="outlined"
                        onClick={() => setDownloadOptions((p) => ({ ...p, [key]: !p[key] }))}
                        sx={{
                          p: 2, borderRadius: '10px', display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer',
                          borderColor: checked ? 'primary.main' : 'divider',
                          bgcolor: checked ? 'primary.50' : 'transparent',
                          '&:hover': { borderColor: 'primary.main' },
                          transition: 'border-color 120ms ease, background-color 120ms ease',
                        }}
                      >
                        <Checkbox checked={checked} size="small" sx={{ p: 0, flexShrink: 0 }} onChange={() => {}} />
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
                          <Typography variant="caption" color="text.secondary">{desc}</Typography>
                        </Box>
                      </Paper>
                    );
                  })}
                </Stack>

                {/* Dynamic watermark */}
                <Box sx={{ mt: 3, p: 2.5, borderRadius: '10px', border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" alignItems="flex-start" sx={{ mb: dynamicWatermark ? 2.5 : 0 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>Dynamic watermark</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Embed user-identifying info on every page of documents viewed by this role.
                      </Typography>
                    </Box>
                    <Switch checked={dynamicWatermark} onChange={(_, v) => setDynamicWatermark(v)} size="small" />
                  </Stack>
                  {dynamicWatermark && (
                    <Stack spacing={2}>
                      <HaloTextField
                        label="Watermark text"
                        value={watermarkText}
                        onChange={setWatermarkText}
                        fullWidth
                        helperText="Use {name}, {email}, or {date} as dynamic placeholders."
                      />
                      <Box>
                        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 0.75 }}>Placement</Typography>
                        <HaloToggleButtonGroup
                          value="diagonal"
                          onChange={() => {}}
                          options={[
                            { value: 'diagonal', label: 'Diagonal' },
                            { value: 'center',   label: 'Center' },
                            { value: 'footer',   label: 'Footer' },
                          ]}
                        />
                      </Box>
                      <Box sx={{ bgcolor: 'action.hover', borderRadius: '8px', height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid', borderColor: 'divider' }}>
                        <Typography
                          variant="body2"
                          color="text.disabled"
                          sx={{ transform: 'rotate(-30deg)', fontSize: 13, userSelect: 'none', opacity: 0.45 }}
                        >
                          {watermarkText || 'Watermark preview'}
                        </Typography>
                      </Box>
                    </Stack>
                  )}
                </Box>
              </Box>
            )}

            {/* ── Step 3: Permissions ── */}
            {step === 3 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Permissions</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Set document access levels for each fileroom. You can adjust these any time after creating the role.
                </Typography>
                <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', overflow: 'hidden' }}>

                  {/* Column header */}
                  <Stack direction="row" sx={{ bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ width: 200, px: 2, py: 1.25, flexShrink: 0 }}>
                      <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Fileroom</Typography>
                    </Box>
                    {WIZARD_PERM_LEVELS.map(({ value, label }) => (
                      <Box key={value} sx={{ flex: 1, textAlign: 'center', py: 1.25, px: 0.5 }}>
                        <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>{label}</Typography>
                      </Box>
                    ))}
                  </Stack>

                  {/* Apply to all row */}
                  <Stack direction="row" alignItems="center" sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'primary.50', py: 0.5 }}>
                    <Box sx={{ width: 200, px: 2, flexShrink: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, fontSize: 12, color: 'primary.main' }}>Apply to all filerooms</Typography>
                    </Box>
                    {WIZARD_PERM_LEVELS.map(({ value }) => (
                      <Box key={value} sx={{ flex: 1, display: 'flex', justifyContent: 'center', py: 0.75 }}>
                        <Box
                          onClick={() => applyAllFilerooms(value)}
                          sx={{
                            width: 18, height: 18, borderRadius: '50%', cursor: 'pointer',
                            border: '2px solid', borderColor: 'primary.main',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            '&:hover': { bgcolor: 'primary.100' },
                          }}
                        >
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'transparent' }} />
                        </Box>
                      </Box>
                    ))}
                  </Stack>

                  {/* Fileroom rows */}
                  {WIZARD_FILEROOMS.map((room, ri) => (
                    <Stack key={room} direction="row" alignItems="center" sx={{
                      borderBottom: ri < WIZARD_FILEROOMS.length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}>
                      <Box sx={{ width: 200, px: 2, py: 1.25, flexShrink: 0 }}>
                        <Typography variant="body2" sx={{ fontSize: 13 }}>{room}</Typography>
                      </Box>
                      {WIZARD_PERM_LEVELS.map(({ value }) => {
                        const active = fileroomPerms[room] === value;
                        return (
                          <Box key={value} sx={{ flex: 1, display: 'flex', justifyContent: 'center', py: 1 }}>
                            <Box
                              onClick={() => setFileroomPerms((p) => ({ ...p, [room]: value }))}
                              sx={{
                                width: 18, height: 18, borderRadius: '50%', cursor: 'pointer',
                                border: '2px solid', borderColor: active ? 'primary.main' : 'action.disabledBackground',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                '&:hover': { borderColor: 'primary.main' },
                                transition: 'border-color 120ms ease',
                              }}
                            >
                              {active && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                            </Box>
                          </Box>
                        );
                      })}
                    </Stack>
                  ))}
                </Box>
              </Box>
            )}

            {/* ── Step 4: Feature access ── */}
            {step === 4 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Feature access</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Control which product features members of this role can use.
                </Typography>
                <Stack spacing={3}>
                  {WIZARD_FEATURE_GROUPS.map((group) => {
                    const enabledCount = group.features.filter((f) => featureStates[f.key]).length;
                    return (
                      <Box key={group.label}>
                        <Stack direction="row" alignItems="center" sx={{ mb: 1.25 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>{group.label}</Typography>
                          <Typography variant="caption" color="text.secondary">{enabledCount}/{group.features.length} enabled</Typography>
                        </Stack>
                        <Paper variant="outlined" sx={{ borderRadius: '10px', overflow: 'hidden' }}>
                          {group.features.map((feature, fi) => (
                            <Stack
                              key={feature.key}
                              direction="row"
                              alignItems="center"
                              sx={{
                                px: 2, py: 1.25,
                                borderBottom: fi < group.features.length - 1 ? '1px solid' : 'none',
                                borderColor: 'divider',
                                '&:hover': { bgcolor: 'action.hover' },
                              }}
                            >
                              <Typography variant="body2" sx={{ flex: 1, fontWeight: 400 }}>{feature.label}</Typography>
                              <Switch
                                checked={featureStates[feature.key]}
                                onChange={(_, v) => setFeatureStates((p) => ({ ...p, [feature.key]: v }))}
                                size="small"
                              />
                            </Stack>
                          ))}
                        </Paper>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            )}

            {/* ── Step 5: Review ── */}
            {step === 5 && (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 400, mb: 0.5 }}>Review & save</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Review your configuration before creating the role.
                </Typography>
                <Stack spacing={2}>
                  <ReviewCard title="Template" onEdit={() => setStep(0)}>
                    <Typography variant="body2">
                      {WIZARD_TEMPLATES.find((t) => t.id === template)?.label ?? '—'}
                    </Typography>
                  </ReviewCard>

                  <ReviewCard title="Role details" onEdit={() => setStep(1)}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{name || <span style={{ color: '#9e9e9e' }}>No name set</span>}</Typography>
                    {description && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{description}</Typography>}
                    {roleLabels.length > 0 && (
                      <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1 }}>
                        {roleLabels.map((l) => <Chip key={l} label={l} size="small" sx={{ fontWeight: 400 }} />)}
                      </Stack>
                    )}
                  </ReviewCard>

                  <ReviewCard title="Download options" onEdit={() => setStep(2)}>
                    {enabledDownloads.length > 0
                      ? enabledDownloads.map((d) => <Typography key={d} variant="body2">{d}</Typography>)
                      : <Typography variant="body2" color="text.secondary">No download permissions granted</Typography>}
                    {dynamicWatermark && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Dynamic watermark: {watermarkText}
                      </Typography>
                    )}
                  </ReviewCard>

                  <ReviewCard title="Permissions" onEdit={() => setStep(3)}>
                    {fileroomSummary.length > 0 ? (
                      <Stack spacing={0.5}>
                        {fileroomSummary.map(([room, level]) => (
                          <Stack key={room} direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" sx={{ flex: 1 }}>{room}</Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{level}</Typography>
                          </Stack>
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary">No access to any filerooms</Typography>
                    )}
                  </ReviewCard>

                  <ReviewCard title="Feature access" onEdit={() => setStep(4)}>
                    <Typography variant="body2">
                      {enabledFeatures > 0
                        ? `${enabledFeatures} feature${enabledFeatures !== 1 ? 's' : ''} enabled`
                        : 'No features enabled'}
                    </Typography>
                  </ReviewCard>
                </Stack>

                {/* Info banner */}
                <Stack direction="row" spacing={1.5} sx={{ mt: 3, p: 2, borderRadius: '8px', border: '1px solid', borderColor: 'info.light', bgcolor: '#e3f2fd' }}>
                  <Box sx={{ color: 'info.main', mt: 0.25, flexShrink: 0 }}>
                    <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 15 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    After saving, you can invite people to this role and fine-tune permissions at any time from the Access tab.
                  </Typography>
                </Stack>
              </Box>
            )}

          </Box>
        </Box>
      </Box>

      {/* ── Footer ── */}
      <Box sx={{ px: 4, py: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
        <Button variant="outlined" size="small" onClick={onClose} sx={{ mr: 'auto', color: 'text.secondary', borderColor: 'divider' }}>Cancel</Button>
        {step > 0 && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 11 }} />}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button
            variant="contained"
            size="small"
            endIcon={<FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 11 }} />}
            onClick={() => setStep((s) => s + 1)}
            disabled={!canNext}
          >
            Next
          </Button>
        ) : (
          <Button variant="contained" size="small" onClick={handleSave} disabled={!name.trim()}>
            Save role
          </Button>
        )}
      </Box>
    </Box>
  );
}

// ── Original Add Role Dialog (used in non-blank-state iterations) ──────────────

interface AddRoleDialogProps {
  open: boolean;
  onClose: () => void;
  onAddRole: (role: Role, emails: string[]) => void;
}

function AddRoleDialog({ open, onClose, onAddRole }: AddRoleDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [roleCategory, setRoleCategory] = useState<'internal' | 'buyer' | 'other'>('buyer');
  const [qaRole, setQaRole] = useState<'none' | 'question' | 'answer'>('question');
  const [featureAccess, setFeatureAccess] = useState<Set<FeatureKey>>(() => defaultFeatureAccess('buyer'));
  const [perms, setPerms] = useState<PermMap>(() => buildDefaultPerms(FILE_TREE, 'buyer'));
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));
  const [dialogExpanded, setDialogExpanded] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [templateMenuAnchor, setTemplateMenuAnchor] = useState<null | HTMLElement>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setEmailInput('');
      setRoleCategory('buyer');
      setQaRole('question');
      setFeatureAccess(defaultFeatureAccess('buyer'));
      setPerms(buildDefaultPerms(FILE_TREE, 'buyer'));
      setExpandedFolders(new Set(['f1', 'f2', 'f3', 'f4']));
      setDialogExpanded(false);
      setShowDocuments(false);
    }
  }, [open]);

  // Rebuild perms + features + QA default when role category changes
  useEffect(() => {
    setPerms(buildDefaultPerms(FILE_TREE, roleCategory === 'other' ? 'internal' : roleCategory));
    setFeatureAccess(defaultFeatureAccess(roleCategory));
    setQaRole(roleCategory === 'buyer' ? 'question' : 'answer');
  }, [roleCategory]);

  const toggleFolder = (id: string) =>
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const setNodePerm = (nodeId: string, level: PermLevel) =>
    setPerms((prev) => ({ ...prev, [nodeId]: level }));

  const parseEmails = () =>
    emailInput.split(/[\n,;]+/).map((e) => e.trim()).filter((e) => e.length > 0);

  const isValid = name.trim().length > 0;
  const emailCount = parseEmails().length;

  const handleCreate = () => {
    if (!isValid) return;
    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: name.trim(),
      type: roleCategory as RoleType,
      users: [],
    };
    onAddRole(newRole, parseEmails());
    onClose();
  };

  const isBuyer = roleCategory === 'buyer';
  const showFeatureAccess = roleCategory === 'internal' || roleCategory === 'other';

  const allFolderIds = collectFolderIds(FILE_TREE);
  const handleExpandAllTree = () => setExpandedFolders(new Set(allFolderIds));
  const handleCollapseAllTree = () => setExpandedFolders(new Set());

  return (
    <HaloDialog open={open} onClose={onClose} size="xl" fullScreen={dialogExpanded}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 3, pb: 2, px: 3 }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 400 }}>Add role</Typography>
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Tooltip title="Role templates" arrow placement="top">
            <IconButton size="small" onClick={(e) => setTemplateMenuAnchor(e.currentTarget)} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faGear} style={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
          <Menu anchorEl={templateMenuAnchor} open={Boolean(templateMenuAnchor)} onClose={() => setTemplateMenuAnchor(null)}>
            <MenuItem dense selected onClick={() => setTemplateMenuAnchor(null)}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: 12 }} />
                <span>Blank role</span>
              </Stack>
            </MenuItem>
            <MenuItem dense onClick={() => { setName('Buyer Group'); setRoleCategory('buyer'); setTemplateMenuAnchor(null); }}>Standard buyer</MenuItem>
            <MenuItem dense onClick={() => { setName('Sell Side Team'); setRoleCategory('internal'); setTemplateMenuAnchor(null); }}>Standard sell side</MenuItem>
            <Divider />
            <MenuItem dense disabled sx={{ color: 'text.disabled' }}>Manage templates… (coming soon)</MenuItem>
          </Menu>
          <Tooltip title={dialogExpanded ? 'Restore dialog' : 'Expand to full page'} arrow placement="top">
            <IconButton size="small" onClick={() => setDialogExpanded((v) => !v)} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 13 }} />
            </IconButton>
          </Tooltip>
          <IconButton size="small" onClick={onClose} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: 0, display: 'flex', overflow: 'hidden', height: dialogExpanded ? '100%' : 600 }}>
        {/* Left: form fields */}
        <Box sx={{ width: 380, flexShrink: 0, px: 3, py: 2.5, overflowY: 'auto', borderRight: '1px solid', borderColor: 'divider' }}>
          <Stack spacing={2.5}>
            <HaloTextField
              label="Role name"
              value={name}
              onChange={setName}
              fullWidth
              placeholder="e.g. Strategic Partners"
            />

            <HaloTextField
              label="Description"
              value={description}
              onChange={setDescription}
              fullWidth
              multiline
              rows={2}
              placeholder="Optional — describe what this role can access"
            />

            <HaloTextField
              label="Add emails"
              value={emailInput}
              onChange={setEmailInput}
              fullWidth
              multiline
              rows={3}
              placeholder="Email addresses, separated by commas or new lines"
              helperText={emailCount > 0 ? `${emailCount} address${emailCount > 1 ? 'es' : ''} entered` : undefined}
            />

            {/* Type toggle */}
            <Box>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.66, letterSpacing: '0.15px', color: 'text.secondary', mb: '4px' }}>
                Type
              </Typography>
              <HaloToggleButtonGroup
                value={roleCategory}
                onChange={(_, v) => v && setRoleCategory(v as 'buyer' | 'internal' | 'other')}
                options={[
                  { value: 'buyer', label: 'Buy side' },
                  { value: 'internal', label: 'Sell side' },
                  { value: 'other', label: 'Other' },
                ]}
              />
            </Box>

            {/* Q&A role */}
            <HaloSelect
              label="Q&A"
              value={qaRole}
              onChange={(v) => setQaRole(v as typeof qaRole)}
              fullWidth
              options={[
                { value: 'none', label: 'No team' },
                { value: 'question', label: 'Question team' },
                { value: 'answer', label: 'Answer team' },
              ]}
            />

            {/* Feature access — sell side + other */}
            {showFeatureAccess && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
                Feature access
              </Typography>
              <Stack spacing={0}>
                {INTERNAL_FEATURES.map((feature) => (
                  <Stack
                    key={feature.key}
                    direction="row"
                    alignItems="center"
                    sx={{ py: 0.75 }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 400 }}>{feature.label}</Typography>
                      <Typography variant="caption" color="text.secondary">{feature.description}</Typography>
                    </Box>
                    <Switch
                      size="small"
                      checked={featureAccess.has(feature.key)}
                      onChange={(_, checked) =>
                        setFeatureAccess((prev) => {
                          const next = new Set(prev);
                          checked ? next.add(feature.key) : next.delete(feature.key);
                          return next;
                        })
                      }
                    />
                  </Stack>
                ))}
              </Stack>
            </Box>
            )}
          </Stack>
        </Box>

        {/* Right: permissions tree */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="flex-start" sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 0.25 }}>Permissions</Typography>
              <Typography variant="caption" color="text.secondary">Set initial access levels for this role.</Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Button size="small" variant="text" onClick={handleExpandAllTree} sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 400, minWidth: 0, px: 0.75, py: 0.25, textTransform: 'none' }}>Expand all</Button>
              <Typography variant="caption" color="text.disabled">/</Typography>
              <Button size="small" variant="text" onClick={handleCollapseAllTree} sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 400, minWidth: 0, px: 0.75, py: 0.25, textTransform: 'none' }}>Collapse all</Button>
            </Stack>
          </Stack>

          {/* Show documents toggle */}
          <Stack direction="row" alignItems="center" sx={{ px: 2, py: 0.75, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover', flexShrink: 0 }}>
            <Typography variant="body2" sx={{ flex: 1, fontWeight: 400, fontSize: 12 }}>Show documents</Typography>
            <Switch size="small" checked={showDocuments} onChange={(e) => setShowDocuments(e.target.checked)} />
          </Stack>

          <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
            <Typography variant="caption" color="text.disabled" sx={{ flex: 1, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Name</Typography>
            <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>Access</Typography>
          </Stack>

          <Box sx={{ flex: 1, overflowY: 'auto', px: 1, py: 1 }}>
            {FILE_TREE.map((node) => (
              <TreeNodeRow
                key={node.id}
                node={node}
                depth={0}
                perms={perms}
                expandedFolders={expandedFolders}
                onToggleFolder={toggleFolder}
                onSetPerm={setNodePerm}
                isBuyer={isBuyer}
                hideDocuments={!showDocuments}
              />
            ))}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
        <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
        <Button variant="contained" size="small" onClick={handleCreate} disabled={!isValid}>
          Create role
        </Button>
      </DialogActions>
    </HaloDialog>
  );
}

// ── Content tab (file × roles matrix) ─────────────────────────────────────────

const PERM_ICON = {
  hidden:   faEyeSlash,
  view:     faEye,
  download: faArrowDownToLine,
  manage:   faGears,
} as const;

const NAME_COL = 280;
const ROLE_COL = 216;

function ContentTab({ roles }: { roles: Role[] }) {
  const [filter, setFilter] = useState<'all' | 'buyer' | 'internal' | 'custom'>('all');
  const [customRoleIds, setCustomRoleIds] = useState<string[]>([]);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));
  const [localPerms, setLocalPerms] = useState<Record<string, PermMap>>(() => {
    const init: Record<string, PermMap> = {};
    for (const role of roles) init[role.id] = buildDefaultPerms(FILE_TREE, role.type);
    return init;
  });

  // Scroll + custom thumb
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ width: 80, left: 0 });
  const thumbDragRef = useRef({ active: false, startX: 0, startScroll: 0, thumbW: 80 });
  const [isThumbDragging, setIsThumbDragging] = useState(false);

  const filteredRoles =
    filter === 'all'     ? roles
    : filter === 'buyer'   ? roles.filter((r) => r.type === 'buyer')
    : filter === 'internal' ? roles.filter((r) => r.type !== 'buyer')
    : roles.filter((r) => customRoleIds.includes(r.id));

  // Ensure perms exist for visible roles
  useEffect(() => {
    setLocalPerms((prev) => {
      const next = { ...prev };
      for (const role of filteredRoles) {
        if (!next[role.id]) next[role.id] = buildDefaultPerms(FILE_TREE, role.type);
      }
      return next;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, customRoleIds.join(',')]);

  const updateThumb = () => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const trackW = track.clientWidth;
    if (scrollWidth <= clientWidth) { setThumb({ width: trackW, left: 0 }); return; }
    const tw = Math.max(40, (clientWidth / scrollWidth) * trackW);
    const maxLeft = trackW - tw;
    setThumb({ width: tw, left: (scrollLeft / (scrollWidth - clientWidth)) * maxLeft });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateThumb);
    // defer to let layout settle
    requestAnimationFrame(updateThumb);
    return () => el.removeEventListener('scroll', updateThumb);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredRoles.length]);

  const handleThumbDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = scrollRef.current;
    if (!el) return;
    thumbDragRef.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, thumbW: thumb.width };
    setIsThumbDragging(true);
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!thumbDragRef.current.active) return;
      const el = scrollRef.current;
      const track = trackRef.current;
      if (!el || !track) return;
      const { startX, startScroll, thumbW } = thumbDragRef.current;
      const delta = e.clientX - startX;
      const ratio = delta / (track.clientWidth - thumbW);
      el.scrollLeft = startScroll + ratio * (el.scrollWidth - el.clientWidth);
    };
    const onUp = () => {
      if (!thumbDragRef.current.active) return;
      thumbDragRef.current.active = false;
      setIsThumbDragging(false);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  // Collect all descendant node IDs (inclusive of the start node)
  const getDescendantIds = (targetId: string): string[] => {
    const collect = (ns: TreeNode[]): string[] => {
      for (const n of ns) {
        if (n.id === targetId) {
          const all: string[] = [n.id];
          const gather = (sub: TreeNode[]) => { for (const s of sub) { all.push(s.id); if (s.children) gather(s.children); } };
          if (n.children) gather(n.children);
          return all;
        }
        if (n.children) { const found = collect(n.children); if (found.length) return found; }
      }
      return [];
    };
    return collect(FILE_TREE);
  };

  // Set a single node; cascade=true also sets all descendants
  const setNodePerm = (roleId: string, nodeId: string, level: PermLevel, cascade = false) =>
    setLocalPerms((prev) => {
      const ids = cascade ? getDescendantIds(nodeId) : [nodeId];
      const updates: PermMap = {};
      for (const id of ids) updates[id] = level;
      return { ...prev, [roleId]: { ...(prev[roleId] ?? {}), ...updates } };
    });

  // Cascade entire role column — set every node to a given level
  const setRoleAllPerm = (roleId: string, level: PermLevel) =>
    setLocalPerms((prev) => {
      const allIds: string[] = [];
      const gather = (ns: TreeNode[]) => { for (const n of ns) { allIds.push(n.id); if (n.children) gather(n.children); } };
      gather(FILE_TREE);
      const updates: PermMap = {};
      for (const id of allIds) updates[id] = level;
      return { ...prev, [roleId]: updates };
    });

  const toggleFolder = (id: string) =>
    setExpandedFolders((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });

  const minWidth = NAME_COL + filteredRoles.length * ROLE_COL;
  const visibleNodes = getVisibleNodes(FILE_TREE, expandedFolders);

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Filter bar */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ px: 4, py: 2, borderBottom: 1, borderColor: 'divider', flexShrink: 0, bgcolor: 'background.paper' }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Show roles</InputLabel>
          <Select
            value={filter}
            label="Show roles"
            onChange={(e) => {
              const v = e.target.value as typeof filter;
              if (v === 'custom') { setFilter('custom'); setCustomDialogOpen(true); }
              else setFilter(v);
            }}
          >
            <MenuItem value="all">All roles</MenuItem>
            <MenuItem value="buyer">Buy side</MenuItem>
            <MenuItem value="internal">Sell side</MenuItem>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem value="custom">{filter === 'custom' ? 'Edit role selection…' : 'Custom…'}</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.secondary">
          {filteredRoles.length} role{filteredRoles.length !== 1 ? 's' : ''}
        </Typography>
      </Stack>

      {/* Matrix — scrolls horizontally */}
      <Box
        ref={scrollRef}
        onScroll={updateThumb}
        sx={{
          flex: 1,
          overflowX: 'auto',
          overflowY: 'auto',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
          position: 'relative',
        }}
      >
        {/* Sticky column header row */}
        <Box
          sx={{
            display: 'flex',
            position: 'sticky',
            top: 0,
            zIndex: 2,
            bgcolor: 'background.defaultAlt',
            borderBottom: '1px solid',
            borderColor: 'divider',
            minWidth,
          }}
        >
          <Box
            sx={{
              width: NAME_COL, flexShrink: 0,
              position: 'sticky', left: 0, zIndex: 3,
              bgcolor: 'background.defaultAlt',
              px: 2, py: 1.25,
              borderRight: '1px solid', borderColor: 'divider',
            }}
          >
            <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
              Folder / File
            </Typography>
          </Box>
          {filteredRoles.map((role) => {
            const isBuyerCol = role.type === 'buyer';
            const cascadeLevels: PermLevel[] = isBuyerCol ? ['hidden', 'view', 'download'] : ['hidden', 'view', 'download', 'manage'];
            return (
              <Box
                key={role.id}
                sx={{
                  width: ROLE_COL, flexShrink: 0,
                  px: 1.5, py: 1,
                  borderRight: '1px solid', borderColor: 'divider',
                  display: 'flex', flexDirection: 'column', gap: 0.75,
                }}
              >
                <Typography variant="body2" noWrap sx={{ fontWeight: 500, fontSize: 12 }}>
                  {role.name}
                </Typography>
                <RoleTypeChip type={role.type} />
                {/* Cascade-all: icon buttons, one per level */}
                <Stack direction="row" spacing={0.25} sx={{ mt: 0.25 }}>
                  {cascadeLevels.map((lvl) => (
                    <Tooltip key={lvl} title={`Set all: ${lvl}`} arrow placement="bottom">
                      <IconButton
                        size="small"
                        onClick={() => setRoleAllPerm(role.id, lvl)}
                        sx={{
                          width: 22, height: 22, borderRadius: '4px',
                          color: 'text.disabled', fontSize: 12,
                          '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
                        }}
                      >
                        <FontAwesomeIcon icon={PERM_ICON[lvl]} style={{ fontSize: 12 }} />
                      </IconButton>
                    </Tooltip>
                  ))}
                </Stack>
              </Box>
            );
          })}
        </Box>

        {/* Data rows */}
        {visibleNodes.map(({ node, depth }) => {
          const isFolder = node.type === 'folder';
          const isExpanded = isFolder && expandedFolders.has(node.id);
          return (
            <Box
              key={node.id}
              sx={{
                display: 'flex',
                minWidth,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
                transition: 'background-color 100ms ease-out',
              }}
            >
              {/* Sticky name cell */}
              <Box
                onClick={isFolder ? () => toggleFolder(node.id) : undefined}
                sx={{
                  width: NAME_COL, flexShrink: 0,
                  position: 'sticky', left: 0, zIndex: 1,
                  bgcolor: 'background.paper',
                  px: 1.5, py: 0.875,
                  display: 'flex', alignItems: 'center',
                  borderRight: '1px solid', borderColor: 'divider',
                  cursor: isFolder ? 'pointer' : 'default',
                  pl: 1.5 + depth * 2,
                }}
              >
                <Box sx={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'text.disabled', mr: 0.5 }}>
                  {isFolder && <FontAwesomeIcon icon={isExpanded ? faAngleDown : faAngleRight} style={{ fontSize: 10 }} />}
                </Box>
                <Box sx={{ width: 14, flexShrink: 0, color: isFolder ? 'primary.main' : 'text.disabled', mr: 1 }}>
                  <FontAwesomeIcon icon={isFolder ? (isExpanded ? faFolderOpen : faFolder) : faFile} style={{ fontSize: 13 }} />
                </Box>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ fontSize: 12, fontWeight: isFolder ? 500 : 400, color: isFolder ? 'text.primary' : 'text.secondary', flex: 1, minWidth: 0 }}
                >
                  {node.name}
                </Typography>
              </Box>

              {/* Permission cells per role — flat icon buttons, no pill border */}
              {filteredRoles.map((role) => {
                const isBuyer = role.type === 'buyer';
                const levels: PermLevel[] = isBuyer ? ['hidden', 'view', 'download'] : ['hidden', 'view', 'download', 'manage'];
                const current = localPerms[role.id]?.[node.id] ?? 'hidden';
                return (
                  <Box
                    key={role.id}
                    sx={{
                      width: ROLE_COL, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      gap: '2px',
                      px: 0.5, py: 0.5,
                      borderRight: '1px solid', borderColor: 'divider',
                    }}
                  >
                    {levels.map((lvl) => (
                      <Tooltip key={lvl} title={lvl.charAt(0).toUpperCase() + lvl.slice(1)} arrow placement="top">
                        <IconButton
                          size="small"
                          onClick={() => setNodePerm(role.id, node.id, lvl, isFolder)}
                          sx={{
                            width: 26, height: 26, borderRadius: '4px', flexShrink: 0,
                            color: current === lvl ? 'primary.main' : 'text.disabled',
                            bgcolor: current === lvl ? 'action.selected' : 'transparent',
                            '&:hover': { bgcolor: 'action.hover', color: current === lvl ? 'primary.main' : 'text.primary' },
                            transition: 'color 100ms ease-out, background-color 100ms ease-out',
                          }}
                        >
                          <FontAwesomeIcon icon={PERM_ICON[lvl]} style={{ fontSize: 13 }} />
                        </IconButton>
                      </Tooltip>
                    ))}
                  </Box>
                );
              })}
            </Box>
          );
        })}
      </Box>

      {/* Custom horizontal scroll track */}
      <Box sx={{ px: 3, py: 1.25, borderTop: 1, borderColor: 'divider', flexShrink: 0, bgcolor: 'background.paper' }}>
        <Box
          ref={trackRef}
          sx={{ height: 6, bgcolor: 'action.hover', borderRadius: 3, position: 'relative', cursor: 'pointer' }}
          onClick={(e) => {
            const el = scrollRef.current;
            const track = trackRef.current;
            if (!el || !track) return;
            const rect = track.getBoundingClientRect();
            const ratio = (e.clientX - rect.left - thumb.width / 2) / (rect.width - thumb.width);
            el.scrollLeft = Math.max(0, ratio) * (el.scrollWidth - el.clientWidth);
          }}
        >
          <Box
            onMouseDown={handleThumbDown}
            sx={{
              position: 'absolute',
              height: '100%',
              width: thumb.width,
              left: thumb.left,
              bgcolor: isThumbDragging ? 'text.secondary' : 'text.disabled',
              borderRadius: 3,
              cursor: isThumbDragging ? 'grabbing' : 'grab',
              transition: isThumbDragging ? 'none' : 'background-color 150ms ease-out',
              '&:hover': { bgcolor: 'text.secondary' },
            }}
          />
        </Box>
      </Box>

      <CustomRoleSelectDialog
        open={customDialogOpen}
        roles={roles}
        selectedIds={customRoleIds}
        onClose={() => setCustomDialogOpen(false)}
        onConfirm={(ids) => { setCustomRoleIds(ids); setFilter('custom'); }}
      />
    </Box>
  );
}

// ── Custom role select dialog ──────────────────────────────────────────────────

interface CustomRoleSelectProps {
  open: boolean;
  roles: Role[];
  selectedIds: string[];
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
}

function CustomRoleSelectDialog({ open, roles, selectedIds, onClose, onConfirm }: CustomRoleSelectProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set(selectedIds));

  useEffect(() => {
    if (open) setChecked(new Set(selectedIds));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = (id: string) =>
    setChecked((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });

  const buyerRoles = roles.filter((r) => r.type === 'buyer');
  const internalRoles = roles.filter((r) => r.type !== 'buyer');

  const renderGroup = (label: string, groupRoles: Role[]) => (
    <>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 0.5, pt: 1.5, pb: 0.5, fontWeight: 500, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em' }}>
        {label}
      </Typography>
      {groupRoles.map((role) => (
        <Stack
          key={role.id}
          direction="row"
          alignItems="center"
          spacing={1}
          onClick={() => toggle(role.id)}
          sx={{ px: 0.5, py: 0.75, borderRadius: '6px', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, transition: 'background-color 150ms ease-out' }}
        >
          <Checkbox checked={checked.has(role.id)} size="small" sx={{ p: 0.5 }} />
          <Typography variant="body2">{role.name}</Typography>
        </Stack>
      ))}
    </>
  );

  return (
    <HaloDialog open={open} onClose={onClose} size="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 3, pb: 1, px: 3 }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 400 }}>Select roles to compare</Typography>
        <IconButton size="small" onClick={onClose} sx={{ width: 24, height: 24, borderRadius: '4px', color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pb: 1 }}>
        {renderGroup('Buy side', buyerRoles)}
        {renderGroup('Sell side', internalRoles)}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
        <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          size="small"
          disabled={checked.size === 0}
          onClick={() => { onConfirm([...checked]); onClose(); }}
        >
          Show {checked.size > 0 ? checked.size : ''} role{checked.size !== 1 ? 's' : ''}
        </Button>
      </DialogActions>
    </HaloDialog>
  );
}

// ── Tree node row ──────────────────────────────────────────────────────────────

interface TreeNodeRowProps {
  node: TreeNode;
  depth: number;
  perms: PermMap;
  expandedFolders: Set<string>;
  onToggleFolder: (id: string) => void;
  onSetPerm: (nodeId: string, level: PermLevel) => void;
  isBuyer: boolean;
  hideHidden?: boolean;
  hideDocuments?: boolean;
}

function TreeNodeRow({ node, depth, perms, expandedFolders, onToggleFolder, onSetPerm, isBuyer, hideHidden, hideDocuments }: TreeNodeRowProps) {
  if (hideHidden && perms[node.id] === 'hidden') return null;
  // When hideDocuments is true, skip leaf file nodes (nodes with no children)
  if (hideDocuments && node.type === 'file') return null;
  const isFolder = node.type === 'folder';
  const isExpanded = isFolder && expandedFolders.has(node.id);
  const currentPerm = perms[node.id] ?? 'hidden';

  const levels: PermLevel[] = isFolder && !isBuyer
    ? ['hidden', 'view', 'download', 'manage']
    : ['hidden', 'view', 'download'];

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          pl: 1 + depth * 2.5,
          pr: 1,
          py: 0.625,
          borderRadius: '6px',
          '&:hover': { bgcolor: 'action.hover' },
          transition: 'background-color 150ms ease-out',
        }}
      >
        <Box
          onClick={isFolder ? () => onToggleFolder(node.id) : undefined}
          sx={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: isFolder ? 'pointer' : 'default', color: 'text.disabled', mr: 0.75 }}
        >
          {isFolder && <FontAwesomeIcon icon={isExpanded ? faAngleDown : faAngleRight} style={{ fontSize: 10 }} />}
        </Box>

        <Box sx={{ width: 14, flexShrink: 0, color: isFolder ? 'primary.main' : 'text.disabled', mr: 1 }}>
          <FontAwesomeIcon icon={isFolder ? (isExpanded ? faFolderOpen : faFolder) : faFile} style={{ fontSize: 13 }} />
        </Box>

        <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: isFolder ? 500 : 400, color: isFolder ? 'text.primary' : 'text.secondary' }}>
          {node.name}
        </Typography>

        <ToggleButtonGroup
          value={currentPerm}
          exclusive
          onChange={(_, v) => { if (v) onSetPerm(node.id, v); }}
          size="small"
          sx={{
            flexShrink: 0,
            '& .MuiToggleButtonGroup-grouped': {
              px: '10px', py: '2px',
              fontSize: 11,
              textTransform: 'capitalize',
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'common.white',
                borderColor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark', borderColor: 'primary.dark' },
              },
              '&:not(:first-of-type)': { borderLeft: '1px solid', borderColor: 'divider' },
              '&.Mui-selected + &': { borderLeft: '1px solid', borderColor: 'primary.main' },
            },
          }}
        >
          {levels.map((level) => (
            <ToggleButton key={level} value={level}>
              <Tooltip title={level.charAt(0).toUpperCase() + level.slice(1)} arrow placement="top">
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={PERM_ICON[level]} style={{ fontSize: 13 }} />
                </span>
              </Tooltip>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {isExpanded && node.children?.map((child) => (
        <TreeNodeRow
          key={child.id}
          node={child}
          depth={depth + 1}
          perms={perms}
          expandedFolders={expandedFolders}
          onToggleFolder={onToggleFolder}
          onSetPerm={onSetPerm}
          isBuyer={isBuyer}
          hideHidden={hideHidden}
          hideDocuments={hideDocuments}
        />
      ))}
    </>
  );
}
