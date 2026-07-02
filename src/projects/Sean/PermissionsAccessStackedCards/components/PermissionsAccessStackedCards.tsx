import { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  Drawer,
  FormControl,
  FormControlLabel,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Popover,
  Select,
  type SelectChangeEvent,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faAngleRight,
  faArrowDownToBracket,
  faArrowRightArrowLeft,
  faChartLine,
  faEllipsisVertical,
  faEye,
  faEyeSlash,
  faFile,
  faFolder,
  faFolderOpen,
  faGears,
  faKey,
  faPencil,
  faPlus,
  faSliders,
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

function collectAllIds(node: TreeNode): string[] {
  return [node.id, ...(node.children?.flatMap(collectAllIds) ?? [])];
}

function buildDefaultPerms(nodes: TreeNode[]): PermMap {
  const map: PermMap = {};
  const walk = (ns: TreeNode[]) => { for (const n of ns) { map[n.id] = 'view'; if (n.children) walk(n.children); } };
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

// ── Column config ──────────────────────────────────────────────────────────────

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

// ── Status dot & chip ──────────────────────────────────────────────────────────

function StatusDot({ status }: { status: UserStatus }) {
  return (
    <Box component="span" sx={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', bgcolor: STATUS_CONFIG[status].dotColor, flexShrink: 0 }} />
  );
}

function StatusChip({ status }: { status: UserStatus }) {
  const { label, chipColor, chipBg, chipBorder } = STATUS_CONFIG[status];
  return (
    <Chip label={label} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 400, bgcolor: chipBg, color: chipColor, border: '1px solid', borderColor: chipBorder, '.MuiChip-label': { px: '7px' } }} />
  );
}

// ── User row ───────────────────────────────────────────────────────────────────

function UserRow({ user, index, onClick }: { user: RoleUser; index: number; onClick: () => void }) {
  const status = user.status ?? 'active';
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      <Stack
        direction="row" alignItems="center" spacing={1}
        onClick={onClick}
        sx={{
          px: 1.5, py: 0.75, borderRadius: 1, cursor: 'pointer',
          transition: 'background-color 150ms ease-out',
          '&:hover': { bgcolor: 'action.hover', '& .user-menu-btn': { opacity: 1 } },
        }}
      >
        <HaloAvatar size="xs" color={avatarColor(index)} sx={{ flexShrink: 0 }}>
          {getInitials(user.name)}
        </HaloAvatar>
        <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13, color: status === 'deactivated' ? 'text.disabled' : 'text.primary' }}>
          {user.name}
          {user.isCurrentUser && <Typography component="span" variant="caption" sx={{ ml: 0.5, color: 'text.secondary' }}>(you)</Typography>}
        </Typography>
        <StatusDot status={status} />
        <IconButton
          className="user-menu-btn"
          size="small"
          onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
          sx={{ width: 18, height: 18, borderRadius: '3px', color: 'text.secondary', opacity: menuAnchor ? 1 : 0, transition: 'opacity 150ms ease-out', flexShrink: 0, '& svg': { fontSize: 11 } }}
        >
          <FontAwesomeIcon icon={faEllipsisVertical} />
        </IconButton>
      </Stack>

      <Menu
        anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
        onClick={(e) => e.stopPropagation()}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { minWidth: 172 } }}
      >
        <MenuItem onClick={() => setMenuAnchor(null)} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faGears} style={{ fontSize: 13 }} /></ListItemIcon>
          <Typography variant="body2">Edit permissions</Typography>
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faArrowRightArrowLeft} style={{ fontSize: 13 }} /></ListItemIcon>
          <Typography variant="body2">Change role</Typography>
        </MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13 }} /></ListItemIcon>
          <Typography variant="body2">View activity</Typography>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => setMenuAnchor(null)} dense sx={{ color: 'error.main', '& .MuiListItemIcon-root': { color: 'inherit' } }}>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faUserMinus} style={{ fontSize: 13 }} /></ListItemIcon>
          <Typography variant="body2">Remove from role</Typography>
        </MenuItem>
      </Menu>
    </>
  );
}

// ── Role card ──────────────────────────────────────────────────────────────────

const VISIBLE_USER_COUNT = 3;

interface RoleCardProps {
  role: Role;
  expanded: boolean;
  isPermActive: boolean;
  onToggleExpand: () => void;
  onUserClick: (user: RoleUser, role: Role) => void;
  onMenuOpen: (anchor: HTMLElement, role: Role) => void;
}

function RoleCard({ role, expanded, isPermActive, onToggleExpand, onUserClick, onMenuOpen }: RoleCardProps) {
  const visibleUsers = expanded ? role.users : role.users.slice(0, VISIBLE_USER_COUNT);
  const hiddenCount = role.users.length - VISIBLE_USER_COUNT;

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 1.5,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        mb: 1.5,
        '&:last-child': { mb: 0 },
        ...(isPermActive && {
          borderColor: 'primary.main',
          boxShadow: (theme) => `0 0 0 1px ${theme.palette.primary.main}`,
        }),
      }}
    >
      <Stack
        direction="row" alignItems="center"
        sx={{ px: 1.5, py: 1, borderBottom: role.users.length > 0 ? '1px solid' : 'none', borderColor: 'divider', bgcolor: isPermActive ? alpha(moondust[700], 0.04) : 'background.defaultAlt' }}
      >
        <Typography variant="body2" sx={{ flex: 1, fontWeight: 600, fontSize: 13, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {role.name}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', mr: 0.5, flexShrink: 0 }}>{role.users.length}</Typography>
        <Tooltip title="Role options" arrow>
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onMenuOpen(e.currentTarget, role); }}
            sx={{ ml: 0.25, width: 20, height: 20, borderRadius: '4px', color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
      </Stack>

      {role.users.length > 0 && (
        <Box sx={{ py: 0.5 }}>
          {visibleUsers.map((user, i) => (
            <UserRow key={user.id} user={user} index={i} onClick={() => onUserClick(user, role)} />
          ))}
          {!expanded && hiddenCount > 0 && (
            <Box onClick={onToggleExpand} sx={{ px: 1.5, py: 0.625, cursor: 'pointer', '&:hover .lbl': { textDecoration: 'underline' } }}>
              <Typography className="lbl" variant="caption" sx={{ color: 'text.secondary', fontSize: 12 }}>+ {hiddenCount} more</Typography>
            </Box>
          )}
          {expanded && hiddenCount > 0 && (
            <Box onClick={onToggleExpand} sx={{ px: 1.5, py: 0.625, cursor: 'pointer', '&:hover .lbl': { textDecoration: 'underline' } }}>
              <Typography className="lbl" variant="caption" sx={{ color: 'text.secondary', fontSize: 12 }}>Show less</Typography>
            </Box>
          )}
        </Box>
      )}

      {role.users.length === 0 && (
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 12 }}>No people in this role yet</Typography>
        </Box>
      )}
    </Paper>
  );
}

// ── Column card ────────────────────────────────────────────────────────────────

interface ColumnCardProps {
  column: ColumnDef;
  roles: Role[];
  expandedRoles: Set<string>;
  activePermRoleId: string | null;
  onToggleExpand: (roleId: string) => void;
  onUserClick: (user: RoleUser, role: Role) => void;
  onMenuOpen: (anchor: HTMLElement, role: Role) => void;
}

function ColumnCard({ column, roles, expandedRoles, activePermRoleId, onToggleExpand, onUserClick, onMenuOpen }: ColumnCardProps) {
  const totalUsers = roles.reduce((sum, r) => sum + r.users.length, 0);

  return (
    <Paper
      variant="outlined"
      sx={{ display: 'flex', flexDirection: 'column', borderRadius: 2, overflow: 'hidden', bgcolor: 'background.paper', borderTop: `3px solid ${column.accentColor}` }}
    >
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, flex: 1 }}>{column.label}</Typography>
          <Chip label={`${roles.length} role${roles.length !== 1 ? 's' : ''}`} size="small"
            sx={{ height: 20, fontSize: 11, fontWeight: 400, bgcolor: alpha(column.accentColor, 0.08), color: column.accentColor, border: 'none', '.MuiChip-label': { px: '8px' } }} />
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.25, display: 'block' }}>
          {totalUsers} {totalUsers === 1 ? 'person' : 'people'}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        {roles.length === 0 ? (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: 13 }}>No roles yet</Typography>
          </Box>
        ) : (
          roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              expanded={expandedRoles.has(role.id)}
              isPermActive={activePermRoleId === role.id}
              onToggleExpand={() => onToggleExpand(role.id)}
              onUserClick={onUserClick}
              onMenuOpen={onMenuOpen}
            />
          ))
        )}
        <Button
          variant="text" size="small"
          startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
          sx={{ mt: 0.5, color: 'text.secondary', fontWeight: 400, fontSize: 13, px: 1, '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}
        >
          Add role
        </Button>
      </Box>
    </Paper>
  );
}

// ── File tree row ──────────────────────────────────────────────────────────────

interface TreeNodeRowProps {
  node: TreeNode;
  depth: number;
  perms: PermMap;
  expandedFolders: Set<string>;
  onToggleFolder: (id: string) => void;
  onSetPerm: (nodeId: string, level: PermLevel) => void;
}

function TreeNodeRow({ node, depth, perms, expandedFolders, onToggleFolder, onSetPerm }: TreeNodeRowProps) {
  const isFolder = node.type === 'folder';
  const isExpanded = expandedFolders.has(node.id);
  const perm = perms[node.id] ?? 'hidden';

  return (
    <>
      <Stack
        direction="row" alignItems="center"
        sx={{ pl: 1 + depth * 2, pr: 1, py: 0.5, minHeight: 32, '&:hover': { bgcolor: 'action.hover' }, borderRadius: 1 }}
      >
        {isFolder ? (
          <IconButton
            size="small"
            onClick={() => onToggleFolder(node.id)}
            sx={{ width: 16, height: 16, mr: 0.5, borderRadius: '3px', color: 'text.secondary', flexShrink: 0, '& svg': { fontSize: 11 } }}
          >
            <FontAwesomeIcon icon={isExpanded ? faAngleDown : faAngleRight} />
          </IconButton>
        ) : (
          <Box sx={{ width: 16, mr: 0.5, flexShrink: 0 }} />
        )}

        <Box sx={{ mr: 0.75, color: 'text.secondary', flexShrink: 0, fontSize: 13 }}>
          <FontAwesomeIcon icon={isFolder ? (isExpanded ? faFolderOpen : faFolder) : faFile} />
        </Box>

        <Typography variant="body2" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13, fontWeight: isFolder ? 500 : 400 }}>
          {node.name}
        </Typography>

        <FormControl size="small" sx={{ flexShrink: 0, ml: 1 }}>
          <Select
            value={perm}
            onChange={(e: SelectChangeEvent) => onSetPerm(node.id, e.target.value as PermLevel)}
            sx={{
              fontSize: 12,
              height: 26,
              '& .MuiSelect-select': { py: '3px', pl: '8px', pr: '24px !important' },
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
              ...(perm === 'hidden' && { color: 'text.disabled' }),
            }}
          >
            {PERM_LEVELS.map((p) => (
              <MenuItem key={p.value} value={p.value} dense>
                <Typography variant="body2" sx={{ fontSize: 12 }}>{p.label}</Typography>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {isFolder && isExpanded && node.children?.map((child) => (
        <TreeNodeRow
          key={child.id}
          node={child}
          depth={depth + 1}
          perms={perms}
          expandedFolders={expandedFolders}
          onToggleFolder={onToggleFolder}
          onSetPerm={onSetPerm}
        />
      ))}
    </>
  );
}

// ── Permissions panel ──────────────────────────────────────────────────────────

interface PermissionsPanelProps {
  role: Role | null;
  perms: PermMap;
  expandedFolders: Set<string>;
  onToggleFolder: (id: string) => void;
  onSetPerm: (nodeId: string, level: PermLevel) => void;
  onClose: () => void;
}

function PermissionsPanel({ role, perms, expandedFolders, onToggleFolder, onSetPerm, onClose }: PermissionsPanelProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', borderLeft: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', minWidth: 0 }}>
      {/* Header */}
      <Stack direction="row" alignItems="flex-start" sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.25 }}>Permissions</Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {role?.name ?? ''}
          </Typography>
        </Box>
        <Tooltip title="Close permissions" arrow>
          <IconButton size="small" onClick={onClose} sx={{ mt: 0.25, color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* Column headers */}
      <Stack direction="row" alignItems="center" sx={{ px: 2, py: 0.875, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.defaultAlt', flexShrink: 0 }}>
        <Typography variant="caption" sx={{ flex: 1, fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em', color: 'text.disabled' }}>Name</Typography>
        <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em', color: 'text.disabled', mr: 1 }}>Access</Typography>
      </Stack>

      {/* File tree */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1, py: 1 }}>
        {FILE_TREE.map((node) => (
          <TreeNodeRow
            key={node.id}
            node={node}
            depth={0}
            perms={perms}
            expandedFolders={expandedFolders}
            onToggleFolder={onToggleFolder}
            onSetPerm={onSetPerm}
          />
        ))}
      </Box>

      {/* Footer */}
      <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ px: 2.5, py: 1.75, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
        <Button variant="contained" size="small" onClick={onClose}>Save changes</Button>
      </Stack>
    </Box>
  );
}

// ── User detail drawer ─────────────────────────────────────────────────────────

function UserDetailDrawer({ user, role, onClose }: { user: RoleUser | null; role: Role | null; onClose: () => void }) {
  const status = user?.status ?? 'active';
  return (
    <Drawer anchor="right" open={!!user} onClose={onClose}
      PaperProps={{ sx: { width: 360, borderLeft: '1px solid', borderColor: 'divider', boxShadow: 'none' } }}
    >
      {user && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Stack direction="row" alignItems="center" sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <Typography variant="subtitle1" sx={{ flex: 1, fontWeight: 600 }}>User details</Typography>
            <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </IconButton>
          </Stack>

          <Box sx={{ px: 2.5, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
              <HaloAvatar size="md" color="a">{getInitials(user.name)}</HaloAvatar>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>{user.name}</Typography>
                  {user.isCurrentUser && <Typography variant="caption" sx={{ color: 'text.secondary' }}>(you)</Typography>}
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13, mt: 0.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.email}
                </Typography>
              </Box>
            </Stack>
            <StatusChip status={status} />
          </Box>

          <Box sx={{ px: 2.5, py: 2, flex: 1, overflowY: 'auto' }}>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em', display: 'block', mb: 0.75 }}>Role</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{role?.name ?? '—'}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em', display: 'block', mb: 0.75 }}>Last activity</Typography>
                <Typography variant="body2">{user.lastActivity}</Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', fontSize: 10, letterSpacing: '0.06em', display: 'block', mb: 1 }}>Actions</Typography>
                <Stack spacing={0.5}>
                  <Button variant="outlined" size="small" startIcon={<FontAwesomeIcon icon={faPencil} style={{ fontSize: 12 }} />} fullWidth sx={{ justifyContent: 'flex-start' }}>Edit role</Button>
                  <Button variant="outlined" size="small" startIcon={<FontAwesomeIcon icon={faGears} style={{ fontSize: 12 }} />} fullWidth sx={{ justifyContent: 'flex-start' }}>Edit permissions</Button>
                  <Button variant="outlined" size="small" color="error" startIcon={<FontAwesomeIcon icon={faTrash} style={{ fontSize: 12 }} />} fullWidth sx={{ justifyContent: 'flex-start', mt: 0.5 }}>Remove from role</Button>
                </Stack>
              </Box>
            </Stack>
          </Box>
        </Box>
      )}
    </Drawer>
  );
}

// ── View Index ────────────────────────────────────────────────────────────────

function buildRolePerms(role: Role): PermMap {
  const map: PermMap = {};
  const assign = (nodes: TreeNode[], level: PermLevel, overrides?: Record<string, PermLevel>) => {
    for (const n of nodes) {
      map[n.id] = overrides?.[n.id] ?? level;
      if (n.children) assign(n.children, level, overrides);
    }
  };
  if (role.type === 'primary-admin') {
    assign(FILE_TREE, 'manage');
  } else if (role.type === 'limited-site-admin') {
    const domainOverrides: Record<string, PermLevel> =
      role.id === 'legal'
        ? { f2: 'manage', 'f2-1': 'manage', 'f2-1-1': 'manage', 'f2-1-2': 'manage', 'f2-2': 'manage', 'f2-2-1': 'manage' }
        : { f1: 'manage', 'f1-1': 'manage', 'f1-1-1': 'manage', 'f1-1-2': 'manage', 'f1-2': 'manage', 'f1-2-1': 'manage' };
    assign(FILE_TREE, 'download', domainOverrides);
  } else if (role.type === 'buyer') {
    const hiddenIds: Record<string, PermLevel> = {
      'f2-2': 'hidden', 'f2-2-1': 'hidden',
      'f4-3': 'hidden', 'f4-3-1': 'hidden',
    };
    assign(FILE_TREE, 'view', hiddenIds);
  } else {
    const downloadIds: Record<string, PermLevel> = {
      f1: 'download', 'f1-1': 'download', 'f1-1-1': 'download', 'f1-1-2': 'download',
      'f1-2': 'download', 'f1-2-1': 'download',
      f4: 'download', 'f4-1': 'download', 'f4-2': 'download',
    };
    const hiddenIds: Record<string, PermLevel> = { 'f4-3': 'hidden', 'f4-3-1': 'hidden' };
    assign(FILE_TREE, 'view', { ...downloadIds, ...hiddenIds });
  }
  return map;
}

// Buyers get 3 levels (no manage); admins and others get 4
function permLevelsForRole(role: Role): PermLevel[] {
  return role.type === 'buyer' ? ['hidden', 'view', 'download'] : ['hidden', 'view', 'download', 'manage'];
}

const PERM_BTN: Record<PermLevel, { icon: typeof faEye; label: string; activeColor: string; activeBg: string }> = {
  hidden:   { icon: faEyeSlash,          label: 'Hidden',   activeColor: moondust[600],  activeBg: moondust[100] },
  view:     { icon: faEye,               label: 'View',     activeColor: tanzanite[600], activeBg: alpha(tanzanite[600], 0.1) },
  download: { icon: faArrowDownToBracket, label: 'Download', activeColor: tanzanite[700], activeBg: alpha(tanzanite[700], 0.12) },
  manage:   { icon: faGears,             label: 'Manage',   activeColor: moondust[700],  activeBg: moondust[100] },
};

// Column width = buttons × 26px + gaps + 16px padding
function colWidth(role: Role) {
  return permLevelsForRole(role).length === 3 ? 104 : 128;
}

type CategoryFilter = 'buy-side' | 'sell-side' | 'other' | 'custom';

const CATEGORY_FILTERS: { id: CategoryFilter; label: string; accentColor: string; test: (r: Role) => boolean }[] = [
  { id: 'buy-side',  label: 'Buy Side',  accentColor: tanzanite[600], test: (r) => r.type === 'buyer' },
  { id: 'sell-side', label: 'Sell Side', accentColor: moondust[700],  test: (r) => r.type === 'primary-admin' || r.type === 'limited-site-admin' },
  { id: 'other',     label: 'Other',     accentColor: moondust[500],  test: (r) => r.type === 'other' },
];

interface ViewIndexProps {
  roles: Role[];
  permsOverride: Record<string, PermMap>;
  onPermChange: (roleId: string, nodeIds: string[], level: PermLevel) => void;
}

// Inline row of perm-level toggle buttons
function PermButtons({
  levels, active, accentColor, onSelect,
}: {
  levels: PermLevel[];
  active: PermLevel;
  accentColor: string;
  onSelect: (l: PermLevel) => void;
}) {
  return (
    <Box sx={{ display: 'flex', gap: '3px' }}>
      {levels.map((level) => {
        const cfg = PERM_BTN[level];
        const isActive = active === level;
        return (
          <Tooltip key={level} title={cfg.label} placement="top">
            <Box
              component="button"
              onClick={(e: React.MouseEvent) => { e.stopPropagation(); onSelect(level); }}
              sx={{
                width: 26,
                height: 26,
                borderRadius: '6px',
                border: `1px solid ${isActive ? cfg.activeColor : moondust[200]}`,
                bgcolor: isActive ? cfg.activeBg : 'transparent',
                color: isActive ? cfg.activeColor : moondust[300],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.1s ease',
                '&:hover': {
                  bgcolor: isActive ? cfg.activeBg : alpha(accentColor, 0.07),
                  borderColor: isActive ? cfg.activeColor : accentColor,
                  color: isActive ? cfg.activeColor : accentColor,
                },
              }}
            >
              <FontAwesomeIcon icon={cfg.icon} style={{ width: 12, height: 12 }} />
            </Box>
          </Tooltip>
        );
      })}
    </Box>
  );
}

function ViewIndex({ roles, permsOverride, onPermChange }: ViewIndexProps) {
  const [category, setCategory] = useState<CategoryFilter>('buy-side');
  const [customSelected, setCustomSelected] = useState<Set<string>>(new Set(roles.map((r) => r.id)));
  const [customAnchor, setCustomAnchor] = useState<HTMLElement | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));

  const visibleRoles =
    category === 'custom'
      ? roles.filter((r) => customSelected.has(r.id))
      : roles.filter(CATEGORY_FILTERS.find((c) => c.id === category)!.test);

  const getRolePerms = (role: Role) => permsOverride[role.id] ?? buildRolePerms(role);

  const toggleRow = (id: string) =>
    setExpandedRows((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const toggleCustomRole = (id: string) =>
    setCustomSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const accentColor = category === 'custom'
    ? moondust[600]
    : CATEGORY_FILTERS.find((c) => c.id === category)!.accentColor;

  type FlatRow = { node: TreeNode; depth: number };
  const flatten = (nodes: TreeNode[], depth = 0): FlatRow[] =>
    nodes.flatMap((n) => [
      { node: n, depth },
      ...(n.children && expandedRows.has(n.id) ? flatten(n.children, depth + 1) : []),
    ]);
  const rows = flatten(FILE_TREE);

  const ROW_H = 38;
  const HEADER_H = 72; // name + button row
  const LABEL_W = 280;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Filter bar */}
      <Box sx={{ px: 4, py: 1.5, borderBottom: `1px solid ${moondust[100]}`, display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
        {CATEGORY_FILTERS.map((cat) => (
          <Chip
            key={cat.id}
            label={cat.label}
            size="small"
            onClick={() => setCategory(cat.id)}
            sx={{
              fontWeight: 600, fontSize: 12,
              bgcolor: category === cat.id ? alpha(cat.accentColor, 0.1) : 'transparent',
              color: category === cat.id ? cat.accentColor : moondust[500],
              border: `1px solid ${category === cat.id ? cat.accentColor : moondust[200]}`,
              '&:hover': { bgcolor: alpha(cat.accentColor, 0.07) },
            }}
          />
        ))}
        <Chip
          label="Custom"
          size="small"
          icon={<FontAwesomeIcon icon={faSliders} style={{ fontSize: 10, marginLeft: 8 }} />}
          onClick={(e) => { setCategory('custom'); setCustomAnchor(e.currentTarget); }}
          sx={{
            fontWeight: 600, fontSize: 12,
            bgcolor: category === 'custom' ? alpha(moondust[600], 0.1) : 'transparent',
            color: category === 'custom' ? moondust[700] : moondust[500],
            border: `1px solid ${category === 'custom' ? moondust[400] : moondust[200]}`,
          }}
        />
        <Popover
          open={Boolean(customAnchor)}
          anchorEl={customAnchor}
          onClose={() => setCustomAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          PaperProps={{ sx: { p: 2, minWidth: 220, mt: 0.5 } }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, color: moondust[500], textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10, display: 'block', mb: 1 }}>
            Select roles
          </Typography>
          {roles.map((role) => (
            <FormControlLabel
              key={role.id}
              control={<Checkbox size="small" checked={customSelected.has(role.id)} onChange={() => toggleCustomRole(role.id)} sx={{ py: 0.25 }} />}
              label={<Typography variant="body2" sx={{ fontSize: 12 }}>{role.name}</Typography>}
              sx={{ display: 'flex', m: 0 }}
            />
          ))}
        </Popover>
      </Box>

      {/* Matrix */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Box sx={{ display: 'inline-flex', flexDirection: 'column', minWidth: '100%' }}>

          {/* Sticky header */}
          <Box
            sx={{
              display: 'flex',
              position: 'sticky',
              top: 0,
              zIndex: 2,
              bgcolor: 'background.paper',
              borderBottom: `2px solid ${accentColor}`,
              minHeight: HEADER_H,
            }}
          >
            {/* Label column header */}
            <Box sx={{ width: LABEL_W, flexShrink: 0, px: 2, display: 'flex', alignItems: 'flex-end', pb: 1.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: 10, color: moondust[500], textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Folder / File
              </Typography>
            </Box>

            {/* Role column headers */}
            {visibleRoles.map((role) => {
              const levels = permLevelsForRole(role);
              const w = colWidth(role);
              return (
                <Box
                  key={role.id}
                  sx={{
                    width: w,
                    flexShrink: 0,
                    borderLeft: `1px solid ${moondust[100]}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    px: 1,
                    pb: 1,
                    gap: 0.75,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontSize: 11, fontWeight: 700, color: moondust[800], lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  >
                    {role.name}
                  </Typography>
                  {/* Button reference row */}
                  <Box sx={{ display: 'flex', gap: '3px' }}>
                    {levels.map((level) => {
                      const cfg = PERM_BTN[level];
                      return (
                        <Tooltip key={level} title={cfg.label} placement="top">
                          <Box
                            sx={{
                              width: 26, height: 26, borderRadius: '6px',
                              border: `1px solid ${moondust[200]}`,
                              bgcolor: moondust[50],
                              color: moondust[400],
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}
                          >
                            <FontAwesomeIcon icon={cfg.icon} style={{ width: 11, height: 11 }} />
                          </Box>
                        </Tooltip>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {/* Data rows */}
          {rows.map(({ node, depth }) => {
            const isFolder = node.type === 'folder';
            const isExpanded = expandedRows.has(node.id);
            return (
              <Box
                key={node.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: ROW_H,
                  borderBottom: `1px solid ${moondust[50]}`,
                  bgcolor: depth === 0 ? moondust[50] : 'background.paper',
                  '&:hover': { bgcolor: alpha(accentColor, 0.04) },
                }}
              >
                {/* Label cell */}
                <Box
                  sx={{
                    width: LABEL_W, flexShrink: 0,
                    display: 'flex', alignItems: 'center', gap: 0.75,
                    px: 1, pl: 1 + depth * 2.5,
                    cursor: isFolder ? 'pointer' : 'default',
                  }}
                  onClick={() => isFolder && toggleRow(node.id)}
                >
                  {isFolder ? (
                    <FontAwesomeIcon icon={isExpanded ? faAngleDown : faAngleRight} style={{ width: 10, height: 10, color: moondust[400], flexShrink: 0 }} />
                  ) : (
                    <Box sx={{ width: 10, flexShrink: 0 }} />
                  )}
                  <FontAwesomeIcon
                    icon={isFolder ? (isExpanded ? faFolderOpen : faFolder) : faFile}
                    style={{ width: 12, height: 12, color: isFolder ? tanzanite[500] : moondust[300], flexShrink: 0 }}
                  />
                  <Typography
                    variant="body2" noWrap
                    sx={{ fontSize: 12, color: depth === 0 ? moondust[800] : moondust[700], fontWeight: depth === 0 ? 600 : 400 }}
                  >
                    {node.name}
                  </Typography>
                </Box>

                {/* Permission button cells */}
                {visibleRoles.map((role) => {
                  const perms = getRolePerms(role);
                  const active = perms[node.id] ?? 'view';
                  const levels = permLevelsForRole(role);
                  const w = colWidth(role);
                  return (
                    <Box
                      key={role.id}
                      sx={{
                        width: w, flexShrink: 0,
                        height: ROW_H,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderLeft: `1px solid ${moondust[100]}`,
                        px: 1,
                      }}
                    >
                      <PermButtons
                        levels={levels}
                        active={active}
                        accentColor={accentColor}
                        onSelect={(level) => onPermChange(role.id, isFolder ? collectAllIds(node) : [node.id], level)}
                      />
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function PermissionsAccessStackedCards() {
  const [tab, setTab] = useState(0);
  const [roles] = useState<Role[]>(INITIAL_ROLES);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f1', 'f2', 'f3', 'f4']));

  // Permissions panel state
  const [activePermRoleId, setActivePermRoleId] = useState<string | null>(null);
  const [allPerms, setAllPerms] = useState<Record<string, PermMap>>({});

  // User detail drawer
  const [drawerUser, setDrawerUser] = useState<RoleUser | null>(null);
  const [drawerRole, setDrawerRole] = useState<Role | null>(null);

  // Role ⋮ menu
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuRole, setMenuRole] = useState<Role | null>(null);

  // ── Permissions helpers ──────────────────────────────────────────────────────

  const activePermRole = roles.find((r) => r.id === activePermRoleId) ?? null;

  // Which column index owns the active role?
  const activeColumnIndex = activePermRole
    ? COLUMNS.findIndex((c) => c.filter(activePermRole))
    : -1;

  const isPanelOpen = activeColumnIndex >= 0;

  const handleEditPermissions = (role: Role) => {
    if (!allPerms[role.id]) {
      setAllPerms((prev) => ({ ...prev, [role.id]: buildDefaultPerms(FILE_TREE) }));
    }
    setActivePermRoleId(role.id);
  };

  const handleClosePermissions = () => setActivePermRoleId(null);

  const handleSetPerm = (nodeId: string, level: PermLevel) => {
    if (!activePermRoleId) return;
    setAllPerms((prev) => ({
      ...prev,
      [activePermRoleId]: { ...prev[activePermRoleId], [nodeId]: level },
    }));
  };

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleToggleExpand = (roleId: string) => {
    setExpandedRoles((prev) => { const n = new Set(prev); n.has(roleId) ? n.delete(roleId) : n.add(roleId); return n; });
  };

  const handleUserClick = (user: RoleUser, role: Role) => {
    setDrawerUser(user);
    setDrawerRole(role);
  };

  const handleMenuOpen = (anchor: HTMLElement, role: Role) => { setMenuAnchor(anchor); setMenuRole(role); };
  const handleMenuClose = () => { setMenuAnchor(null); setMenuRole(null); };

  const handleMenuAction = (action: string) => {
    if (action === 'edit-permissions' && menuRole) handleEditPermissions(menuRole);
    handleMenuClose();
  };

  // ── Animation column states ──────────────────────────────────────────────────
  //
  // When panel is open:
  //   - Columns BEFORE the active column: width collapses to 0, opacity fades out (slide left)
  //   - Active column: stays at fixed width (280px), shifts left naturally as preceding columns collapse
  //   - Columns AFTER the active column: width collapses to 0, opacity fades out (slide right)
  //   - Permissions panel: expands to flex:1
  //
  // The "shift left" effect for Sell Side is achieved because Buy Side's width
  // animates to 0, pulling Sell Side into the leftmost position.

  const COLUMN_FIXED_WIDTH = 280;
  const TRANSITION = 'max-width 280ms ease-out, min-width 280ms ease-out, opacity 220ms ease-out, padding 280ms ease-out, margin 280ms ease-out';

  const getColumnSx = (colIndex: number) => {
    if (!isPanelOpen) {
      return {
        flex: 1,
        minWidth: 0,
        maxWidth: '100%',
        opacity: 1,
        overflow: 'hidden',
        transition: TRANSITION,
      };
    }
    if (colIndex === activeColumnIndex) {
      return {
        flex: `0 0 ${COLUMN_FIXED_WIDTH}px`,
        minWidth: COLUMN_FIXED_WIDTH,
        maxWidth: COLUMN_FIXED_WIDTH,
        opacity: 1,
        overflow: 'hidden',
        transition: TRANSITION,
      };
    }
    // Collapsed — before or after active column
    return {
      flex: '0 0 0px',
      minWidth: 0,
      maxWidth: 0,
      opacity: 0,
      overflow: 'hidden',
      transition: TRANSITION,
      '& > *': { minWidth: COLUMN_FIXED_WIDTH }, // keep inner content from reflow
    };
  };

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      navItems={accessNavItems}
      user={{ name: 'Sean Kwon', initials: 'SK' }}
      defaultExpanded
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <DatasitePageHeader
          title="Access"
          description="Manage buy side, sell side roles, and their document permissions for this deal room."
        />

        {/* Tab bar */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', px: 4, flexShrink: 0 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label="Roles" />
            <Tab label="View index" />
          </Tabs>
        </Box>

        {/* Toolbar — only on Roles tab */}
        {tab === 0 && (
          <Box sx={{ px: 4, py: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Button variant="contained" size="small" startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}>Add role</Button>
              <Button variant="outlined" size="small" startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}>Add person</Button>
            </Stack>
          </Box>
        )}

        {/* View Index tab */}
        {tab === 1 && (
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <ViewIndex
              roles={roles}
              permsOverride={allPerms}
              onPermChange={(roleId, nodeIds, level) =>
                setAllPerms((prev) => {
                  const base = prev[roleId] ?? buildRolePerms(roles.find((r) => r.id === roleId)!);
                  const updates = Object.fromEntries(nodeIds.map((id) => [id, level]));
                  return { ...prev, [roleId]: { ...base, ...updates } };
                })
              }
            />
          </Box>
        )}

        {/* Three-column + permissions panel */}
        {tab === 0 && <Box sx={{ flex: 1, overflow: 'hidden', px: 4, py: 3 }}>
          <Stack direction="row" spacing={isPanelOpen ? 0 : 2.5} sx={{ height: '100%', transition: 'gap 280ms ease-out' }}>

            {COLUMNS.map((col, colIndex) => (
              <Box key={col.id} sx={{ ...getColumnSx(colIndex), display: 'flex', flexDirection: 'column' }}>
                <ColumnCard
                  column={col}
                  roles={roles.filter(col.filter)}
                  expandedRoles={expandedRoles}
                  activePermRoleId={activePermRoleId}
                  onToggleExpand={handleToggleExpand}
                  onUserClick={handleUserClick}
                  onMenuOpen={handleMenuOpen}
                />
              </Box>
            ))}

            {/* Permissions panel — expands to fill remaining width */}
            <Box sx={{
              flex: isPanelOpen ? 1 : '0 0 0px',
              minWidth: isPanelOpen ? 0 : 0,
              maxWidth: isPanelOpen ? '100%' : 0,
              opacity: isPanelOpen ? 1 : 0,
              overflow: 'hidden',
              transition: TRANSITION,
              ml: isPanelOpen ? 2.5 : 0,
            }}>
              {activePermRole && (
                <PermissionsPanel
                  role={activePermRole}
                  perms={allPerms[activePermRole.id] ?? {}}
                  expandedFolders={expandedFolders}
                  onToggleFolder={(id) => setExpandedFolders((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; })}
                  onSetPerm={handleSetPerm}
                  onClose={handleClosePermissions}
                />
              )}
            </Box>
          </Stack>
        </Box>
        }
      </Box>

      {/* User detail drawer */}
      <UserDetailDrawer
        user={drawerUser}
        role={drawerRole}
        onClose={() => { setDrawerUser(null); setDrawerRole(null); }}
      />

      {/* Role ⋮ menu */}
      <Menu
        anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { minWidth: 180 } }}
      >
        <MenuItem onClick={() => handleMenuAction('edit-permissions')} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faGears} style={{ fontSize: 14 }} /></ListItemIcon>
          <Typography variant="body2">Edit permissions</Typography>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('rename')} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faPencil} style={{ fontSize: 14 }} /></ListItemIcon>
          <Typography variant="body2">Rename role</Typography>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('add-person')} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 14 }} /></ListItemIcon>
          <Typography variant="body2">Add person</Typography>
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction('activity')} dense>
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faChartLine} style={{ fontSize: 14 }} /></ListItemIcon>
          <Typography variant="body2">Role activity</Typography>
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => handleMenuAction('delete')} dense
          disabled={menuRole?.permanent}
          sx={{ color: menuRole?.permanent ? 'text.disabled' : 'error.main', '& .MuiListItemIcon-root': { color: 'inherit' } }}
        >
          <ListItemIcon sx={{ minWidth: 28 }}><FontAwesomeIcon icon={faTrash} style={{ fontSize: 14 }} /></ListItemIcon>
          <Typography variant="body2">Delete role{menuRole?.permanent ? ' (locked)' : ''}</Typography>
        </MenuItem>
      </Menu>
    </DatasitePrototypeShell>
  );
}
