import { useState } from 'react';
import {
  Box,
  Chip,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faAngleRight,
  faArrowRightArrowLeft,
  faChartLine,
  faEllipsisVertical,
  faFile,
  faFolder,
  faFolderOpen,
  faGears,
  faKey,
  faPencil,
  faPlus,
  faTrash,
  faUserMinus,
  faUserPlus,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { DatasitePageHeader, DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';
import { HaloAvatar } from '~/theme/halo/components';
import { moondust, tanzanite, jade } from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type RoleType = 'buyer' | 'primary-admin' | 'limited-site-admin' | 'internal' | 'other';
type UserStatus = 'active' | 'deactivated' | 'expired' | 'invited';
type PermLevel = 'hidden' | 'view' | 'download' | 'manage';
type PermMap = Record<string, PermLevel>;

interface RoleUser {
  id: string;
  name: string;
  email: string;
  lastActivity: string;
  isCurrentUser?: boolean;
  status?: UserStatus;
}

interface Role {
  id: string;
  name: string;
  type: RoleType;
  users: RoleUser[];
  permanent?: boolean;
}

interface TreeNode {
  id: string;
  name: string;
  type: 'folder' | 'file';
  children?: TreeNode[];
}

// ── Mock data ──────────────────────────────────────────────────────────────────

const INITIAL_ROLES: Role[] = [
  {
    id: 'acme', name: 'Acme Capital Partners', type: 'buyer',
    users: [
      { id: '1',  name: 'Marcus Chen',    email: 'marcus.chen@acmecapital.com',   lastActivity: 'May 10, 2026', status: 'active' },
      { id: '2',  name: 'Sarah Okonkwo',  email: 's.okonkwo@acmecapital.com',     lastActivity: 'May 9, 2026',  status: 'active' },
      { id: '3',  name: 'James Hartley',  email: 'j.hartley@acmecapital.com',     lastActivity: 'May 7, 2026',  status: 'active' },
      { id: '4',  name: 'Priya Nair',     email: 'p.nair@acmecapital.com',        lastActivity: 'Apr 29, 2026', status: 'expired' },
    ],
  },
  {
    id: 'blue-ridge', name: 'Blue Ridge Equity', type: 'buyer',
    users: [
      { id: '5',  name: 'Thomas Reyes',   email: 't.reyes@blueridgeequity.com',   lastActivity: 'May 11, 2026', status: 'active' },
      { id: '6',  name: 'Nicole Fischer', email: 'n.fischer@blueridgeequity.com', lastActivity: 'May 8, 2026',  status: 'active' },
      { id: '7',  name: 'David Park',     email: 'd.park@blueridgeequity.com',    lastActivity: 'Apr 22, 2026', status: 'deactivated' },
    ],
  },
  {
    id: 'horizon', name: 'Horizon Ventures', type: 'buyer',
    users: [
      { id: '8',  name: 'Elena Vasquez',  email: 'e.vasquez@horizonvc.com',       lastActivity: 'May 5, 2026',  status: 'active' },
      { id: '9',  name: 'Raj Mehta',      email: 'r.mehta@horizonvc.com',         lastActivity: 'Apr 18, 2026', status: 'expired' },
    ],
  },
  {
    id: 'deal-team', name: 'Project Admin', type: 'primary-admin', permanent: true,
    users: [
      { id: '10', name: 'Sean Kwon',       email: 'sean.kwon@northsidepartners.com',   lastActivity: 'May 11, 2026', isCurrentUser: true, status: 'active' },
      { id: '11', name: 'Ben Whitfield',   email: 'b.whitfield@northsidepartners.com', lastActivity: 'May 11, 2026', status: 'active' },
      { id: '12', name: 'Chloe Zhang',     email: 'c.zhang@northsidepartners.com',     lastActivity: 'May 10, 2026', status: 'active' },
      { id: '13', name: 'Daniel Torres',   email: 'd.torres@northsidepartners.com',    lastActivity: 'May 9, 2026',  status: 'invited' },
    ],
  },
  {
    id: 'legal', name: 'Legal', type: 'limited-site-admin',
    users: [
      { id: '14', name: 'Frank Kessler',   email: 'f.kessler@northsidepartners.com',   lastActivity: 'May 6, 2026',  status: 'active' },
      { id: '15', name: 'Gina Rossi',      email: 'g.rossi@northsidepartners.com',     lastActivity: 'Apr 30, 2026', status: 'active' },
    ],
  },
  {
    id: 'finance', name: 'Finance', type: 'limited-site-admin',
    users: [
      { id: '16', name: 'Henry Liu',       email: 'h.liu@northsidepartners.com',       lastActivity: 'May 8, 2026',  status: 'active' },
      { id: '17', name: 'Isabelle Nguyen', email: 'i.nguyen@northsidepartners.com',    lastActivity: 'May 3, 2026',  status: 'deactivated' },
      { id: '18', name: 'Jonas Weber',     email: 'j.weber@northsidepartners.com',     lastActivity: 'Apr 14, 2026', status: 'invited' },
    ],
  },
  {
    id: 'deal-advisors', name: 'Deal Advisors', type: 'other',
    users: [
      { id: '19', name: 'Olivia Brennan',  email: 'o.brennan@advisorygroup.com',       lastActivity: 'May 9, 2026',  status: 'active' },
      { id: '20', name: 'Marcus Webb',     email: 'm.webb@advisorygroup.com',          lastActivity: 'May 7, 2026',  status: 'active' },
      { id: '21', name: 'Tanya Kowalski',  email: 't.kowalski@advisorygroup.com',      lastActivity: 'Apr 25, 2026', status: 'expired' },
    ],
  },
  {
    id: 'integration-team', name: 'Integration Team', type: 'other',
    users: [
      { id: '22', name: 'Aaron Sinclair',   email: 'a.sinclair@integrationco.com',     lastActivity: 'May 10, 2026', status: 'active' },
      { id: '23', name: 'Mei Lin Zhang',    email: 'm.zhang@integrationco.com',        lastActivity: 'May 4, 2026',  status: 'invited' },
      { id: '24', name: 'Raj Patel',        email: 'r.patel@integrationco.com',        lastActivity: 'Apr 30, 2026', status: 'active' },
      { id: '25', name: 'Sophie Delacroix', email: 's.delacroix@integrationco.com',    lastActivity: 'Apr 20, 2026', status: 'deactivated' },
    ],
  },
];

const FILE_TREE: TreeNode[] = [
  {
    id: 'f1', name: '01. Financials', type: 'folder', children: [
      { id: 'f1-1', name: 'Income Statements', type: 'folder', children: [
        { id: 'f1-1-1', name: 'Q1 2026 Income Statement.xlsx', type: 'file' },
        { id: 'f1-1-2', name: 'Q2 2026 Income Statement.xlsx', type: 'file' },
      ]},
      { id: 'f1-2', name: 'Balance Sheets', type: 'folder', children: [
        { id: 'f1-2-1', name: 'FY2025 Balance Sheet.xlsx', type: 'file' },
      ]},
    ],
  },
  {
    id: 'f2', name: '02. Legal', type: 'folder', children: [
      { id: 'f2-1', name: 'Contracts', type: 'folder', children: [
        { id: 'f2-1-1', name: 'Master Service Agreement.pdf', type: 'file' },
        { id: 'f2-1-2', name: 'Vendor NDA.pdf', type: 'file' },
      ]},
      { id: 'f2-2', name: 'Corporate Documents', type: 'folder', children: [
        { id: 'f2-2-1', name: 'Certificate of Incorporation.pdf', type: 'file' },
      ]},
    ],
  },
  {
    id: 'f3', name: '03. Operations', type: 'folder', children: [
      { id: 'f3-1', name: 'Org Chart 2026.pdf', type: 'file' },
      { id: 'f3-2', name: 'Employee Handbook.pdf', type: 'file' },
    ],
  },
  {
    id: 'f4', name: '04. Management', type: 'folder', children: [
      { id: 'f4-1', name: 'Q1 2026 Board Deck.pdf', type: 'file' },
      { id: 'f4-2', name: 'Strategic Plan 2026–2028.pdf', type: 'file' },
      { id: 'f4-3', name: 'Investor Materials', type: 'folder', children: [
        { id: 'f4-3-1', name: 'Investor Presentation.pdf', type: 'file' },
      ]},
    ],
  },
];

function buildDefaultPerms(nodes: TreeNode[]): PermMap {
  const map: PermMap = {};
  const walk = (ns: TreeNode[]) => {
    for (const n of ns) { map[n.id] = 'view'; if (n.children) walk(n.children); }
  };
  walk(nodes);
  return map;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

const AVATAR_COLORS: Array<'main' | 'a' | 'b' | 'c' | 'd'> = ['main', 'a', 'b', 'c', 'd'];
function avatarColor(index: number): 'main' | 'a' | 'b' | 'c' | 'd' {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

const STATUS_CONFIG: Record<UserStatus, { label: string; dotColor: string; chipColor: string; chipBg: string; chipBorder: string }> = {
  active:      { label: 'Active',      dotColor: jade[600],     chipColor: jade[700],     chipBg: '#eaf2eb', chipBorder: '#c8e6c9' },
  invited:     { label: 'Invited',     dotColor: moondust[400], chipColor: moondust[600], chipBg: moondust[100], chipBorder: moondust[200] },
  expired:     { label: 'Expired',     dotColor: moondust[400], chipColor: moondust[600], chipBg: moondust[100], chipBorder: moondust[200] },
  deactivated: { label: 'Deactivated', dotColor: moondust[400], chipColor: moondust[600], chipBg: moondust[100], chipBorder: moondust[200] },
};

const PERM_LEVELS: { value: PermLevel; label: string }[] = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
  { value: 'manage',   label: 'Manage'   },
];

const accessNavItems = diligenceNavItems.map((item) =>
  item.label === 'Users'
    ? { ...item, label: 'Access', icon: <FontAwesomeIcon icon={faKey} />, active: true }
    : { ...item, active: false }
);

interface ColumnDef {
  id: string;
  label: string;
  accentColor: string;
  filter: (r: Role) => boolean;
}

const COLUMNS: ColumnDef[] = [
  { id: 'buy-side',  label: 'Buy Side',  accentColor: tanzanite[600], filter: (r) => r.type === 'buyer' },
  { id: 'sell-side', label: 'Sell Side', accentColor: moondust[700],  filter: (r) => r.type === 'primary-admin' || r.type === 'limited-site-admin' },
  { id: 'other',     label: 'Other',     accentColor: moondust[500],  filter: (r) => r.type === 'other' },
];

// ── Sub-components ─────────────────────────────────────────────────────────────

interface FileTreeRowProps {
  node: TreeNode;
  depth: number;
  expanded: Record<string, boolean>;
  onToggle: (id: string) => void;
  perms: PermMap;
  onPermChange: (id: string, level: PermLevel) => void;
}

function FileTreeRow({ node, depth, expanded, onToggle, perms, onPermChange }: FileTreeRowProps) {
  const isFolder = node.type === 'folder';
  const isExpanded = expanded[node.id];

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          py: 0.5,
          px: 1,
          pl: 1 + depth * 2,
          borderRadius: 1,
          '&:hover': { bgcolor: moondust[50] },
        }}
      >
        {isFolder ? (
          <IconButton size="small" onClick={() => onToggle(node.id)} sx={{ p: 0.25, color: moondust[400] }}>
            <FontAwesomeIcon icon={isExpanded ? faAngleDown : faAngleRight} style={{ width: 10, height: 10 }} />
          </IconButton>
        ) : (
          <Box sx={{ width: 18 }} />
        )}
        <FontAwesomeIcon
          icon={isFolder ? (isExpanded ? faFolderOpen : faFolder) : faFile}
          style={{ width: 13, height: 13, color: isFolder ? tanzanite[500] : moondust[400], flexShrink: 0 }}
        />
        <Typography variant="body2" noWrap sx={{ flex: 1, fontSize: 12, color: moondust[800] }}>
          {node.name}
        </Typography>
        <FormControl size="small" sx={{ minWidth: 96, flexShrink: 0 }}>
          <Select
            value={perms[node.id] ?? 'view'}
            onChange={(e: SelectChangeEvent) => onPermChange(node.id, e.target.value as PermLevel)}
            sx={{
              fontSize: 11,
              '& .MuiSelect-select': { py: '3px', px: 1 },
              '& fieldset': { borderColor: moondust[200] },
            }}
          >
            {PERM_LEVELS.map((p) => (
              <MenuItem key={p.value} value={p.value} sx={{ fontSize: 12 }}>{p.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      {isFolder && isExpanded && node.children?.map((child) => (
        <FileTreeRow
          key={child.id}
          node={child}
          depth={depth + 1}
          expanded={expanded}
          onToggle={onToggle}
          perms={perms}
          onPermChange={onPermChange}
        />
      ))}
    </>
  );
}

// ── User detail drawer content ─────────────────────────────────────────────────

interface UserDrawerProps {
  user: RoleUser | null;
  roleId: string;
  roleName: string;
  userIndex: number;
  onClose: () => void;
}

function UserDrawer({ user, roleName, userIndex, onClose }: UserDrawerProps) {
  if (!user) return null;
  const status = user.status ?? 'active';
  const cfg = STATUS_CONFIG[status];
  return (
    <Box sx={{ width: 360, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box sx={{ px: 3, py: 2.5, borderBottom: `1px solid ${moondust[100]}`, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Typography variant="h6" sx={{ flex: 1, fontWeight: 600, fontSize: 15 }}>User Details</Typography>
        <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} style={{ width: 14, height: 14 }} /></IconButton>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 3 }}>
        {/* Avatar + name */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <HaloAvatar size="md" color={avatarColor(userIndex)}>{getInitials(user.name)}</HaloAvatar>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: 14 }}>{user.name}</Typography>
            <Typography variant="body2" sx={{ color: moondust[500], fontSize: 12 }}>{user.email}</Typography>
          </Box>
        </Box>

        {/* Status */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="caption" sx={{ color: moondust[500], fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>Status</Typography>
          <Chip
            size="small"
            label={cfg.label}
            sx={{
              fontSize: 11,
              height: 20,
              color: cfg.chipColor,
              bgcolor: cfg.chipBg,
              border: `1px solid ${cfg.chipBorder}`,
              fontWeight: 500,
            }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Role */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: moondust[500], fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>Role</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>{roleName}</Typography>
        </Box>

        {/* Last activity */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: moondust[500], fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>Last Activity</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>{user.lastActivity}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ── Permissions drawer content ─────────────────────────────────────────────────

interface PermDrawerProps {
  role: Role | null;
  perms: PermMap;
  onPermChange: (nodeId: string, level: PermLevel) => void;
  onClose: () => void;
}

function PermissionsDrawer({ role, perms, onPermChange, onClose }: PermDrawerProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ f1: true, f2: false, f3: false, f4: false });

  const handleToggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  if (!role) return null;

  return (
    <Box sx={{ width: 440, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box sx={{ px: 3, py: 2.5, borderBottom: `1px solid ${moondust[100]}`, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: 15 }}>Permissions</Typography>
          <Typography variant="body2" sx={{ color: moondust[500], fontSize: 12, mt: 0.25 }}>{role.name}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose}><FontAwesomeIcon icon={faXmark} style={{ width: 14, height: 14 }} /></IconButton>
      </Box>

      {/* Column header */}
      <Box
        sx={{
          px: 2,
          py: 1,
          borderBottom: `1px solid ${moondust[100]}`,
          display: 'flex',
          alignItems: 'center',
          bgcolor: moondust[50],
        }}
      >
        <Typography variant="caption" sx={{ flex: 1, fontWeight: 600, fontSize: 11, color: moondust[600], pl: 4.5 }}>
          Folder / File
        </Typography>
        <Typography variant="caption" sx={{ width: 96, fontWeight: 600, fontSize: 11, color: moondust[600], textAlign: 'center' }}>
          Access
        </Typography>
      </Box>

      {/* File tree */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        {FILE_TREE.map((node) => (
          <FileTreeRow
            key={node.id}
            node={node}
            depth={0}
            expanded={expanded}
            onToggle={handleToggle}
            perms={perms}
            onPermChange={onPermChange}
          />
        ))}
      </Box>
    </Box>
  );
}

// ── Role card ──────────────────────────────────────────────────────────────────

interface RoleCardProps {
  role: Role;
  accentColor: string;
  onOpenPermissions: (role: Role) => void;
  onOpenUserDetail: (user: RoleUser, roleId: string, roleName: string, userIndex: number) => void;
  isPermissionsOpen: boolean;
}

function RoleCard({ role, accentColor, onOpenPermissions, onOpenUserDetail, isPermissionsOpen }: RoleCardProps) {
  const [roleMenuAnchor, setRoleMenuAnchor] = useState<null | HTMLElement>(null);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [userMenuTarget, setUserMenuTarget] = useState<string | null>(null);

  const handleRoleMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setRoleMenuAnchor(e.currentTarget);
  };
  const handleRoleMenuClose = () => setRoleMenuAnchor(null);

  const handleUserMenuOpen = (e: React.MouseEvent<HTMLElement>, userId: string) => {
    e.stopPropagation();
    setUserMenuAnchor(e.currentTarget);
    setUserMenuTarget(userId);
  };
  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
    setUserMenuTarget(null);
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        borderColor: isPermissionsOpen ? accentColor : moondust[200],
        borderWidth: isPermissionsOpen ? 2 : 1,
        transition: 'border-color 0.15s ease',
      }}
    >
      {/* Role header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1.5,
          py: 1.25,
          bgcolor: alpha(accentColor, 0.05),
          borderBottom: `1px solid ${moondust[100]}`,
          gap: 1,
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{ flex: 1, fontWeight: 600, fontSize: 12.5, color: moondust[900], cursor: 'default' }}
        >
          {role.name}
        </Typography>

        {/* Permissions shortcut */}
        <Tooltip title="Edit permissions">
          <IconButton
            size="small"
            onClick={() => onOpenPermissions(role)}
            sx={{
              p: 0.5,
              color: isPermissionsOpen ? accentColor : moondust[400],
              '&:hover': { color: accentColor },
            }}
          >
            <FontAwesomeIcon icon={faGears} style={{ width: 13, height: 13 }} />
          </IconButton>
        </Tooltip>

        {/* Role ⋮ menu */}
        <IconButton size="small" onClick={handleRoleMenuOpen} sx={{ p: 0.5, color: moondust[400], '&:hover': { color: moondust[700] } }}>
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 13, height: 13 }} />
        </IconButton>
        <Menu
          anchorEl={roleMenuAnchor}
          open={Boolean(roleMenuAnchor)}
          onClose={handleRoleMenuClose}
          slotProps={{ paper: { sx: { minWidth: 192 } } }}
        >
          <MenuItem onClick={() => { onOpenPermissions(role); handleRoleMenuClose(); }} dense>
            <ListItemIcon><FontAwesomeIcon icon={faGears} style={{ width: 14, height: 14 }} /></ListItemIcon>
            Edit permissions
          </MenuItem>
          <MenuItem onClick={handleRoleMenuClose} dense>
            <ListItemIcon><FontAwesomeIcon icon={faPencil} style={{ width: 14, height: 14 }} /></ListItemIcon>
            Rename role
          </MenuItem>
          <MenuItem onClick={handleRoleMenuClose} dense>
            <ListItemIcon><FontAwesomeIcon icon={faUserPlus} style={{ width: 14, height: 14 }} /></ListItemIcon>
            Add person
          </MenuItem>
          <MenuItem onClick={handleRoleMenuClose} dense>
            <ListItemIcon><FontAwesomeIcon icon={faChartLine} style={{ width: 14, height: 14 }} /></ListItemIcon>
            Role activity
          </MenuItem>
          {!role.permanent && [
            <Divider key="divider" />,
            <MenuItem key="delete" onClick={handleRoleMenuClose} dense sx={{ color: 'error.main' }}>
              <ListItemIcon><FontAwesomeIcon icon={faTrash} style={{ width: 14, height: 14, color: 'inherit' }} /></ListItemIcon>
              Delete role
            </MenuItem>,
          ]}
        </Menu>
      </Box>

      {/* User list */}
      <Box>
        {role.users.map((user, idx) => {
          const status = user.status ?? 'active';
          const cfg = STATUS_CONFIG[status];
          return (
            <Box
              key={user.id}
              onClick={() => onOpenUserDetail(user, role.id, role.name, idx)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.75,
                cursor: 'pointer',
                borderBottom: idx < role.users.length - 1 ? `1px solid ${moondust[50]}` : 'none',
                '&:hover': { bgcolor: moondust[50] },
              }}
            >
              <HaloAvatar size="xs" color={avatarColor(idx)}>{getInitials(user.name)}</HaloAvatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography variant="body2" noWrap sx={{ fontSize: 12, fontWeight: 500, color: moondust[800] }}>
                    {user.name}
                  </Typography>
                  {user.isCurrentUser && (
                    <Typography variant="caption" sx={{ fontSize: 10, color: moondust[400] }}>(you)</Typography>
                  )}
                </Box>
                <Typography variant="caption" noWrap sx={{ fontSize: 10, color: moondust[400] }}>{user.email}</Typography>
              </Box>
              {/* Status dot */}
              <Box
                sx={{
                  width: 6, height: 6, borderRadius: '50%', bgcolor: cfg.dotColor, flexShrink: 0,
                }}
              />
              {/* User ⋮ menu */}
              <IconButton
                size="small"
                onClick={(e) => handleUserMenuOpen(e, user.id)}
                sx={{ p: 0.25, opacity: 0, color: moondust[400], '&:hover': { color: moondust[700] },
                  '.MuiBox-root:hover &': { opacity: 1 } }}
              >
                <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 11, height: 11 }} />
              </IconButton>
            </Box>
          );
        })}

        {/* Add person row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 0.75,
            cursor: 'pointer',
            color: moondust[400],
            '&:hover': { bgcolor: moondust[50], color: accentColor },
            transition: 'color 0.1s',
          }}
        >
          <FontAwesomeIcon icon={faPlus} style={{ width: 11, height: 11 }} />
          <Typography variant="caption" sx={{ fontSize: 11 }}>Add person</Typography>
        </Box>
      </Box>

      {/* User ⋮ menu (shared) */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        slotProps={{ paper: { sx: { minWidth: 192 } } }}
      >
        <MenuItem onClick={handleUserMenuClose} dense>
          <ListItemIcon><FontAwesomeIcon icon={faGears} style={{ width: 14, height: 14 }} /></ListItemIcon>
          Edit permissions
        </MenuItem>
        <MenuItem onClick={handleUserMenuClose} dense>
          <ListItemIcon><FontAwesomeIcon icon={faArrowRightArrowLeft} style={{ width: 14, height: 14 }} /></ListItemIcon>
          Change role
        </MenuItem>
        <MenuItem onClick={handleUserMenuClose} dense>
          <ListItemIcon><FontAwesomeIcon icon={faChartLine} style={{ width: 14, height: 14 }} /></ListItemIcon>
          View activity
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={handleUserMenuClose}
          dense
          sx={{ color: 'error.main' }}
          disabled={role.users.find((u) => u.id === userMenuTarget)?.isCurrentUser}
        >
          <ListItemIcon><FontAwesomeIcon icon={faUserMinus} style={{ width: 14, height: 14, color: 'inherit' }} /></ListItemIcon>
          Remove from role
        </MenuItem>
      </Menu>
    </Paper>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PermissionsCardsDrawer() {
  const [roles] = useState<Role[]>(INITIAL_ROLES);
  const [permsMap, setPermsMap] = useState<Record<string, PermMap>>(() =>
    Object.fromEntries(INITIAL_ROLES.map((r) => [r.id, buildDefaultPerms(FILE_TREE)]))
  );

  // Permissions drawer
  const [permRole, setPermRole] = useState<Role | null>(null);

  // User detail drawer
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<RoleUser | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [selectedRoleName, setSelectedRoleName] = useState('');
  const [selectedUserIdx, setSelectedUserIdx] = useState(0);

  const handleOpenPermissions = (role: Role) => {
    setPermRole((prev) => (prev?.id === role.id ? null : role));
    // Close user drawer when opening permissions
    setUserDrawerOpen(false);
  };

  const handleClosePermissions = () => setPermRole(null);

  const handlePermChange = (nodeId: string, level: PermLevel) => {
    if (!permRole) return;
    setPermsMap((prev) => ({
      ...prev,
      [permRole.id]: { ...prev[permRole.id], [nodeId]: level },
    }));
  };

  const handleOpenUserDetail = (user: RoleUser, roleId: string, roleName: string, userIndex: number) => {
    setSelectedUser(user);
    setSelectedRoleId(roleId);
    setSelectedRoleName(roleName);
    setSelectedUserIdx(userIndex);
    setUserDrawerOpen(true);
    // Close permissions drawer when opening user detail
    setPermRole(null);
  };

  const handleCloseUserDetail = () => setUserDrawerOpen(false);

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      navItems={accessNavItems}
      defaultExpanded={false}
      user={{ name: 'Sean Kwon', initials: 'SK' }}
    >
      <DatasitePageHeader title="Access" />

      {/* Three-column layout — columns never move */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          px: 3,
          py: 2,
          height: 'calc(100vh - 112px)',
          overflow: 'hidden',
        }}
      >
        {COLUMNS.map((col) => {
          const colRoles = roles.filter(col.filter);
          return (
            <Box
              key={col.id}
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                overflow: 'hidden',
              }}
            >
              {/* Column header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 0.5, pb: 0.5 }}>
                <Box sx={{ width: 3, height: 16, borderRadius: 4, bgcolor: col.accentColor }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: 13, color: moondust[800] }}>
                  {col.label}
                </Typography>
                <Chip
                  size="small"
                  label={colRoles.length}
                  sx={{ height: 18, fontSize: 10, bgcolor: moondust[100], color: moondust[600], fontWeight: 600, ml: 'auto' }}
                />
                <Tooltip title={`Add ${col.label} role`}>
                  <IconButton size="small" sx={{ p: 0.25, color: moondust[400], '&:hover': { color: col.accentColor } }}>
                    <FontAwesomeIcon icon={faPlus} style={{ width: 12, height: 12 }} />
                  </IconButton>
                </Tooltip>
              </Box>

              {/* Scrollable role cards */}
              <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}>
                {colRoles.map((role) => (
                  <RoleCard
                    key={role.id}
                    role={role}
                    accentColor={col.accentColor}
                    onOpenPermissions={handleOpenPermissions}
                    onOpenUserDetail={handleOpenUserDetail}
                    isPermissionsOpen={permRole?.id === role.id}
                  />
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Permissions drawer — slides in from the right, columns stay put */}
      <Drawer
        anchor="right"
        open={Boolean(permRole)}
        onClose={handleClosePermissions}
        variant="temporary"
        ModalProps={{ keepMounted: false }}
        sx={{
          '& .MuiDrawer-paper': {
            boxShadow: '-4px 0 24px rgba(0,0,0,0.10)',
            borderLeft: `1px solid ${moondust[200]}`,
          },
        }}
      >
        <PermissionsDrawer
          role={permRole}
          perms={permRole ? (permsMap[permRole.id] ?? {}) : {}}
          onPermChange={handlePermChange}
          onClose={handleClosePermissions}
        />
      </Drawer>

      {/* User detail drawer */}
      <Drawer
        anchor="right"
        open={userDrawerOpen}
        onClose={handleCloseUserDetail}
        variant="temporary"
        ModalProps={{ keepMounted: false }}
        sx={{
          '& .MuiDrawer-paper': {
            boxShadow: '-4px 0 24px rgba(0,0,0,0.10)',
            borderLeft: `1px solid ${moondust[200]}`,
          },
        }}
      >
        <UserDrawer
          user={selectedUser}
          roleId={selectedRoleId}
          roleName={selectedRoleName}
          userIndex={selectedUserIdx}
          onClose={handleCloseUserDetail}
        />
      </Drawer>
    </DatasitePrototypeShell>
  );
}
