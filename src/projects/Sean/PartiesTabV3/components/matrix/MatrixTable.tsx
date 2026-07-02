import { useState } from 'react';
import {
  Box,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faChartLine, faChevronRight, faClone, faCopy, faEye, faFile, faFolder, faTriangleExclamation, faEllipsisVertical } from '@fortawesome/pro-light-svg-icons';
import { amethyst, amber, jade, moondust, ruby, topaz } from '~/theme/halo/theme';
import { AccessBadge } from '../shared/AccessBadge';
import type { BadgeVariant } from '../shared/AccessBadge';
import { SANDBOX_FOLDER } from '../mockData';
import type { FolderNode, Party } from '../mockData';
import type { AccessLevel } from '../mockData';

interface NavState {
  folderId: string | null;
  folderLabel: string;
  path: string[];
}

interface MatrixTableProps {
  parties: Party[];
  showDocuments: boolean;
  hideHidden?: boolean;
  rootFolders: FolderNode[];
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, partyId: string, level: AccessLevel) => void;
  diffOverrides?: Record<string, { from: AccessLevel; to: AccessLevel }>;
  overflowCount?: number;
  folderSearch?: string;
}

function getChildren(folders: FolderNode[], parentId: string | null, extra: FolderNode[] = []): FolderNode[] {
  if (parentId === null) return folders;
  const find = (nodes: FolderNode[]): FolderNode | null => {
    for (const n of nodes) {
      if (n.id === parentId) return n;
      if (n.children) { const r = find(n.children); if (r) return r; }
    }
    return null;
  };
  return find([...extra, ...folders])?.children ?? [];
}

function hasDiff(node: FolderNode, parties: Party[]): boolean {
  if (parties.length < 2) return false;
  const levels = parties.map((p) => node.accessByParty[p.id] ?? 'hidden');
  return levels.some((l) => l !== levels[0]);
}

const EXTERNAL_PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
];

const INTERNAL_PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
  { value: 'manage',   label: 'Manage'   },
];

const SANDBOX_PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden', label: 'Hidden' },
  { value: 'manage', label: 'Manage' },
];

function matrixFlatSearch(nodes: FolderNode[], query: string): FolderNode[] {
  const q = query.toLowerCase();
  const results: FolderNode[] = [];
  const collect = (ns: FolderNode[]) => {
    for (const n of ns) {
      if (n.label.toLowerCase().includes(q)) results.push(n);
      if (n.children?.length) collect(n.children);
    }
  };
  collect(nodes);
  return results;
}

// ─── Root-level utilities (matrix) ───────────────────────────────────────────

type MatrixRootLevel = AccessLevel | 'mixed';

function getAllNodeIdsMatrix(nodes: FolderNode[]): string[] {
  const ids: string[] = [];
  const collect = (ns: FolderNode[]) => {
    for (const n of ns) { ids.push(n.id); if (n.children) collect(n.children); }
  };
  collect(nodes);
  return ids;
}

function computeRootLevelMatrix(nodes: FolderNode[], partyId: string, pendingChanges: Record<string, AccessLevel>): MatrixRootLevel {
  const levels = new Set<AccessLevel>();
  const collect = (ns: FolderNode[]) => {
    for (const n of ns) {
      const key = `${n.id}-${partyId}`;
      levels.add((pendingChanges[key] ?? n.accessByParty[partyId] ?? 'hidden') as AccessLevel);
      if (n.children) collect(n.children);
    }
  };
  collect(nodes);
  if (levels.size === 1) return [...levels][0];
  return 'mixed';
}

interface MatrixRowProps {
  node: FolderNode;
  parties: Party[];
  depth: number;
  showDocuments: boolean;
  hideHidden?: boolean;
  allFolders: FolderNode[];
  onNavigate: (id: string, label: string) => void;
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, partyId: string, level: AccessLevel) => void;
  diffOverrides?: Record<string, { from: AccessLevel; to: AccessLevel }>;
}

function MatrixRow({ node, parties, depth, showDocuments, hideHidden, allFolders, onNavigate, editMode, pendingChanges, onChangePerm, diffOverrides }: MatrixRowProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isFolder = node.type === 'folder';
  const isDoc = node.type === 'document';
  const isHiddenForAll = parties.every((p) => (node.accessByParty[p.id] ?? 'hidden') === 'hidden');

  if (hideHidden && isHiddenForAll) return null;

  return (
    <>
      <TableRow
        sx={{
          opacity: isHiddenForAll ? 0.38 : 1,
          '&:hover .folder-nav-hint': { opacity: 1 },
          bgcolor: isDoc ? 'background.default' : 'transparent',
        }}
      >
        {/* Folder/name column */}
        <TableCell
          sx={{
            py: 0.75,
            pl: depth > 0 ? `${8 + depth * 18}px` : 2,
            pr: 1,
            width: 260,
            minWidth: 200,
            position: 'sticky',
            left: 0,
            bgcolor: isDoc ? 'background.default' : 'background.paper',
            zIndex: 1,
            borderRight: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5}>
            {/* Chevron expand */}
            {isFolder && (
              <Box
                aria-expanded={expanded}
                onClick={() => hasChildren && setExpanded((v) => !v)}
                sx={{
                  width: 18,
                  height: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: hasChildren ? 'pointer' : 'default',
                  color: 'text.disabled',
                  fontSize: 10,
                  transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 150ms ease-out',
                  visibility: hasChildren ? 'visible' : 'hidden',
                }}
              >
                <FontAwesomeIcon icon={faChevronRight} />
              </Box>
            )}
            {!isFolder && <Box sx={{ width: 18, flexShrink: 0 }} />}

            {/* Icon */}
            <Box sx={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {node.hasException ? (
                <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 12, color: ruby[700] }} />
              ) : isDoc ? (
                <FontAwesomeIcon icon={faFile} style={{ fontSize: 12, color: moondust[400] }} />
              ) : (
                <FontAwesomeIcon icon={faFolder} style={{ fontSize: 12, color: moondust[500] }} />
              )}
            </Box>

            {/* Name — click to navigate */}
            {isFolder ? (
              <Tooltip title="Navigate into folder" arrow placement="top">
                <Typography
                  onClick={() => onNavigate(node.id, node.label)}
                  sx={{
                    fontSize: 13,
                    color: 'text.primary',
                    cursor: 'pointer',
                    flex: 1,
                    minWidth: 0,
                    '&:hover': { textDecoration: 'underline' },
                  }}
                  noWrap
                >
                  {node.label}
                  <Typography
                    component="span"
                    className="folder-nav-hint"
                    sx={{ fontSize: 11, color: 'text.disabled', ml: 0.5, opacity: 0, transition: 'opacity 150ms ease-out' }}
                  >
                    →
                  </Typography>
                </Typography>
              </Tooltip>
            ) : (
              <Typography sx={{ fontSize: 12, color: 'text.secondary', flex: 1, minWidth: 0 }} noWrap>
                {node.label}
              </Typography>
            )}
          </Stack>
        </TableCell>

        {/* Party columns */}
        {parties.map((party) => {
          const baseLevel = (node.accessByParty[party.id] ?? 'hidden') as AccessLevel;
          const pendingKey = `${node.id}-${party.id}`;
          const currentLevel = (pendingChanges[pendingKey] ?? baseLevel) as AccessLevel;
          const isExceptionCell = node.hasException && baseLevel !== 'hidden';
          const badgeLevel: BadgeVariant = isExceptionCell ? 'exception' : currentLevel;
          const hasChange = !!pendingChanges[pendingKey];
          const diff = diffOverrides?.[pendingKey];

          return (
            <TableCell
              key={party.id}
              align="center"
              sx={{
                py: editMode ? 0.5 : 0.75,
                px: editMode ? 0.75 : 1,
                bgcolor: diff ? amethyst[50] : isDoc ? 'background.default' : 'transparent',
                position: 'relative',
              }}
            >
              {editMode ? (
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <ToggleButtonGroup
                    value={currentLevel}
                    exclusive
                    size="small"
                    onChange={(_, v) => { if (v) onChangePerm(node.id, party.id, v as AccessLevel); }}
                    sx={{ gap: 0 }}
                  >
                    {(party.side === 'internal' && node.type === 'folder' ? INTERNAL_PERM_OPTIONS : EXTERNAL_PERM_OPTIONS).map(({ value, label }) => (
                      <ToggleButton
                        key={value}
                        value={value}
                        sx={{
                          fontSize: 11,
                          px: 0.75,
                          py: 0.25,
                          borderRadius: '20px !important',
                          border: '1px solid',
                          borderColor: 'divider',
                          textTransform: 'none',
                          lineHeight: '16px',
                          '&.Mui-selected': {
                            bgcolor: 'text.primary',
                            color: 'background.paper',
                            borderColor: 'text.primary',
                            '&:hover': { bgcolor: 'text.secondary' },
                          },
                        }}
                      >
                        {label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  {hasChange && (
                    <Box sx={{ position: 'absolute', top: -3, right: -3, width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', pointerEvents: 'none' }} />
                  )}
                </Box>
              ) : diff ? (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, flexWrap: 'nowrap' }}>
                  <AccessBadge level={diff.from} sx={{ opacity: 0.4, fontSize: '10px', px: '5px', py: '1px', lineHeight: '14px' }} />
                  <Typography component="span" sx={{ fontSize: 10, color: 'text.disabled', lineHeight: 1, flexShrink: 0 }}>→</Typography>
                  <AccessBadge level={diff.to} />
                </Box>
              ) : (
                <AccessBadge level={badgeLevel} />
              )}
            </TableCell>
          );
        })}
      </TableRow>

      {/* Inline expanded children */}
      {expanded && node.children?.map((child) => {
        if (!showDocuments && child.type === 'document') return null;
        return (
          <MatrixRow
            key={child.id}
            node={child}
            parties={parties}
            depth={depth + 1}
            showDocuments={showDocuments}
            hideHidden={hideHidden}
            allFolders={allFolders}
            onNavigate={onNavigate}
            editMode={editMode}
            pendingChanges={pendingChanges}
            onChangePerm={onChangePerm}
            diffOverrides={diffOverrides}
          />
        );
      })}
    </>
  );
}

// ─── Sandbox matrix row ───────────────────────────────────────────────────────
// Amber-tinted row for the Sandbox folder. External party columns show "—".
// Internal party columns show Hidden | Manage options only.

interface SandboxMatrixRowProps {
  node: FolderNode;
  parties: Party[];
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, partyId: string, level: AccessLevel) => void;
  onNavigate: (id: string, label: string) => void;
  overflowCount: number;
  depth?: number;
}

function SandboxMatrixRow({ node, parties, editMode, pendingChanges, onChangePerm, onNavigate, overflowCount, depth = 0 }: SandboxMatrixRowProps) {
  const [expanded, setExpanded] = useState(false);
  const isFolder = node.type === 'folder';
  const hasChildren = (node.children?.length ?? 0) > 0;

  return (
    <>
      <TableRow>
        {/* Sticky name cell */}
        <TableCell
          sx={{
            py: 0.875,
            pl: depth > 0 ? `${8 + depth * 18}px` : 2,
            pr: 1,
            width: 260, minWidth: 200,
            position: 'sticky', left: 0, zIndex: 1,
            bgcolor: amber[50],
            borderRight: '1px solid', borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5}>
            {/* Chevron */}
            {isFolder ? (
              <Box
                onClick={() => hasChildren && setExpanded(v => !v)}
                sx={{
                  width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, cursor: hasChildren ? 'pointer' : 'default',
                  color: amber[600], fontSize: 10,
                  transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 150ms ease-out',
                  visibility: hasChildren ? 'visible' : 'hidden',
                }}
              >
                <FontAwesomeIcon icon={faChevronRight} />
              </Box>
            ) : (
              <Box sx={{ width: 18, flexShrink: 0 }} />
            )}
            {/* Icon */}
            <Box sx={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FontAwesomeIcon
                icon={isFolder ? faFolder : faFile}
                style={{ fontSize: 12, color: amber[600] }}
              />
            </Box>
            {/* Name — folders navigate on click */}
            {isFolder ? (
              <Tooltip title="Navigate into folder" arrow placement="top">
                <Typography
                  onClick={() => onNavigate(node.id, node.label)}
                  sx={{ fontSize: 13, fontWeight: depth === 0 ? 500 : 400, color: amber[800], flex: 1, minWidth: 0, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                  noWrap
                >
                  {node.label}
                </Typography>
              </Tooltip>
            ) : (
              <Typography sx={{ fontSize: 12, color: amber[700], flex: 1, minWidth: 0 }} noWrap>
                {node.label}
              </Typography>
            )}
          </Stack>
        </TableCell>

        {/* Per-party cells */}
        {parties.map(party => {
          if (party.side === 'external') {
            return (
              <TableCell key={party.id} align="center" sx={{ bgcolor: amber[50], py: 0.875 }}>
                <Typography sx={{ fontSize: 14, color: amber[300], lineHeight: 1 }}>—</Typography>
              </TableCell>
            );
          }
          // Internal party
          const pendingKey = `${node.id}-${party.id}`;
          const baseLevel = (node.accessByParty[party.id] ?? 'hidden') as AccessLevel;
          const currentLevel = (pendingChanges[pendingKey] ?? baseLevel) as AccessLevel;
          return (
            <TableCell key={party.id} align="center" sx={{ bgcolor: amber[50], py: editMode ? 0.5 : 0.875, px: editMode ? 0.75 : 1 }}>
              {editMode ? (
                <ToggleButtonGroup
                  value={currentLevel}
                  exclusive
                  size="small"
                  onChange={(_, v) => { if (v) onChangePerm(node.id, party.id, v as AccessLevel); }}
                  sx={{ gap: 0 }}
                >
                  {SANDBOX_PERM_OPTIONS.map(({ value, label }) => (
                    <ToggleButton
                      key={value}
                      value={value}
                      sx={{
                        fontSize: 11, px: 0.75, py: 0.25,
                        borderRadius: '20px !important',
                        border: '1px solid', borderColor: amber[300],
                        textTransform: 'none', lineHeight: '16px',
                        '&.Mui-selected': {
                          bgcolor: amber[700], color: 'white',
                          borderColor: amber[700],
                          '&:hover': { bgcolor: amber[800] },
                        },
                      }}
                    >
                      {label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              ) : (
                <Box
                  component="span"
                  sx={{
                    display: 'inline-flex', alignItems: 'center',
                    px: '7px', py: '1px', borderRadius: '20px',
                    fontSize: 11, fontWeight: 400, lineHeight: '16px', whiteSpace: 'nowrap',
                    bgcolor: currentLevel === 'manage' ? amethyst[50] : moondust[100],
                    color: currentLevel === 'manage' ? amethyst[600] : moondust[500],
                  }}
                >
                  {currentLevel === 'manage' ? 'Manage' : 'Hidden'}
                </Box>
              )}
            </TableCell>
          );
        })}

        {/* Overflow spacer */}
        {overflowCount > 0 && <TableCell sx={{ bgcolor: amber[50] }} />}
      </TableRow>

      {/* Children */}
      {expanded && node.children?.map(child => (
        <SandboxMatrixRow
          key={child.id}
          node={child}
          parties={parties}
          editMode={editMode}
          pendingChanges={pendingChanges}
          onChangePerm={onChangePerm}
          onNavigate={onNavigate}
          overflowCount={overflowCount}
          depth={depth + 1}
        />
      ))}
    </>
  );
}

export function MatrixTable({ parties, showDocuments, hideHidden = false, rootFolders, editMode, pendingChanges, onChangePerm, diffOverrides, overflowCount = 0, folderSearch = '' }: MatrixTableProps) {
  const [navStack, setNavStack] = useState<NavState[]>([{ folderId: null, folderLabel: 'File room', path: [] }]);
  const [navIndex, setNavIndex] = useState(0);
  const [colMenu, setColMenu] = useState<{ anchor: HTMLElement; partyId: string } | null>(null);
  const [treeExpanded, setTreeExpanded] = useState(true);

  const currentNav = navStack[navIndex];
  const currentFolders = getChildren(rootFolders, currentNav.folderId, [SANDBOX_FOLDER]);
  const displayFolders = (showDocuments ? currentFolders : currentFolders.filter((f) => f.type === 'folder'))
    .filter((f) => !hideHidden || parties.some((p) => (f.accessByParty[p.id] ?? 'hidden') !== 'hidden'));

  const handleNavigate = (id: string, label: string) => {
    const newNav: NavState = { folderId: id, folderLabel: label, path: [...currentNav.path, currentNav.folderLabel] };
    const newStack = [...navStack.slice(0, navIndex + 1), newNav];
    setNavStack(newStack);
    setNavIndex(newStack.length - 1);
  };

  const handleBack = () => { if (navIndex > 0) setNavIndex((i) => i - 1); };
  const handleForward = () => { if (navIndex < navStack.length - 1) setNavIndex((i) => i + 1); };

  const canBack = navIndex > 0;
  const canForward = navIndex < navStack.length - 1;

  return (
    <Box>

      <TableContainer
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          overflow: 'auto',
          maxHeight: 520,
        }}
      >
        <Table stickyHeader size="small" sx={{ minWidth: 500 }}>
          <TableHead>
            <TableRow>
              {/* Folder column header with nav */}
              <TableCell
                sx={{
                  position: 'sticky',
                  left: 0,
                  zIndex: 3,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.default',
                  py: 1,
                  width: 260,
                  minWidth: 200,
                }}
              >
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Box
                    component="button"
                    aria-label="Back"
                    onClick={handleBack}
                    disabled={!canBack}
                    sx={{
                      width: 24,
                      height: 24,
                      border: 'none',
                      background: 'none',
                      cursor: canBack ? 'pointer' : 'default',
                      opacity: canBack ? 1 : 0.3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 1,
                      fontSize: 12,
                      color: 'text.secondary',
                      '&:hover': { bgcolor: canBack ? 'action.hover' : 'transparent' },
                    }}
                  >
                    <FontAwesomeIcon icon={faChevronRight} style={{ transform: 'rotate(180deg)' }} />
                  </Box>
                  <Box
                    component="button"
                    aria-label="Forward"
                    onClick={handleForward}
                    disabled={!canForward}
                    sx={{
                      width: 24,
                      height: 24,
                      border: 'none',
                      background: 'none',
                      cursor: canForward ? 'pointer' : 'default',
                      opacity: canForward ? 1 : 0.3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 1,
                      fontSize: 12,
                      color: 'text.secondary',
                      '&:hover': { bgcolor: canForward ? 'action.hover' : 'transparent' },
                    }}
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '16px' }}>
                      {currentNav.folderLabel}
                    </Typography>
                    {currentNav.path.length > 0 && (
                      <Typography sx={{ fontSize: 10, color: 'text.disabled', lineHeight: '14px' }}>
                        {currentNav.path.join(' › ')} › {currentNav.folderLabel}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </TableCell>

              {/* Party column headers */}
              {parties.map((party) => (
                <TableCell
                  key={party.id}
                  align="center"
                  sx={{ bgcolor: 'background.default', py: 0.75, minWidth: editMode ? (party.side === 'internal' ? 240 : 185) : diffOverrides ? 175 : 120 }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.25}>
                    <Stack spacing={0.25} alignItems="center">
                      <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.primary', lineHeight: '14px' }}>
                        {party.label}
                      </Typography>
                    </Stack>
                    <IconButton
                      size="small"
                      onClick={e => { e.stopPropagation(); setColMenu({ anchor: e.currentTarget, partyId: party.id }); }}
                      sx={{ color: 'text.disabled', p: '3px', '&:hover': { color: 'text.secondary' } }}
                    >
                      <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 12 }} />
                    </IconButton>
                  </Stack>
                </TableCell>
              ))}

              {/* +N more overflow indicator */}
              {overflowCount > 0 && (
                <TableCell
                  align="center"
                  sx={{ bgcolor: 'background.default', py: 0.75, minWidth: 72, width: 72 }}
                >
                  <Typography
                    sx={{
                      fontSize: 11,
                      color: moondust[400],
                      fontWeight: 400,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    +{overflowCount} more
                  </Typography>
                </TableCell>
              )}

              {/* Column header overflow menu */}
              <Menu
                anchorEl={colMenu?.anchor ?? null}
                open={Boolean(colMenu)}
                onClose={() => setColMenu(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider', minWidth: 210, mt: 0.5 } }}
                sx={{ '& .MuiMenuItem-root': { fontSize: 13, gap: 1.25, py: 0.875 } }}
              >
                <MenuItem onClick={() => setColMenu(null)}>
                  <FontAwesomeIcon icon={faEye} style={{ fontSize: 13, width: 16 }} />
                  View as
                </MenuItem>
                <MenuItem onClick={() => setColMenu(null)}>
                  <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13, width: 16 }} />
                  Copy access &amp; features from…
                </MenuItem>
                <MenuItem onClick={() => setColMenu(null)}>
                  <FontAwesomeIcon icon={faClone} style={{ fontSize: 13, width: 16 }} />
                  Duplicate team
                </MenuItem>
                <Divider sx={{ my: 0.5 }} />
                <MenuItem disabled>
                  <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13, width: 16 }} />
                  <Box sx={{ flex: 1 }}>Activity</Box>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', ml: 2 }}>Coming soon</Typography>
                </MenuItem>
              </Menu>
            </TableRow>
          </TableHead>

          <TableBody>
            {/* ── Sandbox row — above File room, hidden in search mode ──────── */}
            {currentNav.folderId === null && !folderSearch && (
              <SandboxMatrixRow
                node={SANDBOX_FOLDER}
                parties={parties}
                editMode={editMode}
                pendingChanges={pendingChanges}
                onChangePerm={onChangePerm}
                onNavigate={handleNavigate}
                overflowCount={overflowCount}
              />
            )}

            {/* ── Root "File room" row ──────────────────────────────────────── */}
            {currentNav.folderId === null && !folderSearch && (() => {
              const handleRootCascade = (partyId: string, level: AccessLevel) => {
                getAllNodeIdsMatrix(rootFolders).forEach(id => onChangePerm(id, partyId, level));
              };

              return (
                <TableRow sx={{ bgcolor: 'background.default' }}>
                  {/* Sticky label cell */}
                  <TableCell
                    sx={{
                      py: 0.875, pl: 2, pr: 1,
                      width: 260, minWidth: 200,
                      position: 'sticky', left: 0, zIndex: 1,
                      bgcolor: 'background.default',
                      borderRight: '1px solid', borderColor: 'divider',
                      borderBottom: '2px solid',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      {/* Collapse chevron */}
                      <Box
                        onClick={() => setTreeExpanded(v => !v)}
                        sx={{
                          width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, cursor: 'pointer',
                          color: 'text.disabled', fontSize: 10,
                          transform: treeExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                          transition: 'transform 150ms ease-out',
                        }}
                      >
                        <FontAwesomeIcon icon={faChevronRight} />
                      </Box>
                      <Tooltip title="Setting a permission here cascades to every folder and document below" arrow placement="top">
                        <Box sx={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FontAwesomeIcon icon={faBoxArchive} style={{ fontSize: 12, color: moondust[600] }} />
                        </Box>
                      </Tooltip>
                      <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', flex: 1, minWidth: 0 }} noWrap>
                        File room
                      </Typography>
                      <Typography sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, userSelect: 'none' }}>
                        sets all ↓
                      </Typography>
                    </Stack>
                  </TableCell>

                  {/* Per-party cells */}
                  {parties.map(party => {
                    const rootLvl = computeRootLevelMatrix(rootFolders, party.id, pendingChanges);

                    const badgeStyle: { bgcolor: string; color: string } =
                        rootLvl === 'mixed'    ? { bgcolor: amber[50],    color: amber[700]    }
                      : rootLvl === 'manage'   ? { bgcolor: amethyst[50], color: amethyst[600] }
                      : rootLvl === 'download' ? { bgcolor: jade[100],    color: jade[700]     }
                      : rootLvl === 'view'     ? { bgcolor: topaz[50],    color: topaz[600]    }
                      :                          { bgcolor: moondust[100], color: moondust[500] };

                    const badgeLabel =
                        rootLvl === 'mixed'    ? 'Mixed'
                      : rootLvl === 'manage'   ? 'Full access'
                      : rootLvl === 'download' ? 'Download'
                      : rootLvl === 'view'     ? 'View'
                      : 'Hidden';

                    const permOpts = party.side === 'internal' ? INTERNAL_PERM_OPTIONS : EXTERNAL_PERM_OPTIONS;

                    return (
                      <TableCell
                        key={party.id}
                        align="center"
                        sx={{ py: editMode ? 0.5 : 0.875, px: editMode ? 0.75 : 1, bgcolor: 'background.default', borderBottom: '2px solid', borderColor: 'divider' }}
                      >
                        {editMode ? (
                          <ToggleButtonGroup
                            value={rootLvl === 'mixed' ? null : rootLvl}
                            exclusive
                            size="small"
                            onChange={(_, v) => { if (v) handleRootCascade(party.id, v as AccessLevel); }}
                            sx={{ gap: 0 }}
                          >
                            {permOpts.map(({ value, label }) => (
                              <ToggleButton
                                key={value}
                                value={value}
                                sx={{
                                  fontSize: 11, px: 0.75, py: 0.25,
                                  borderRadius: '20px !important',
                                  border: '1px solid', borderColor: 'divider',
                                  textTransform: 'none', lineHeight: '16px',
                                  '&.Mui-selected': {
                                    bgcolor: 'text.primary', color: 'background.paper',
                                    borderColor: 'text.primary',
                                    '&:hover': { bgcolor: 'text.secondary' },
                                  },
                                }}
                              >
                                {label}
                              </ToggleButton>
                            ))}
                          </ToggleButtonGroup>
                        ) : (
                          <Box
                            component="span"
                            sx={{
                              display: 'inline-flex', alignItems: 'center',
                              px: '7px', py: '1px', borderRadius: '20px',
                              fontSize: 11, fontWeight: 400, lineHeight: '16px',
                              whiteSpace: 'nowrap', ...badgeStyle,
                            }}
                          >
                            {badgeLabel}
                          </Box>
                        )}
                      </TableCell>
                    );
                  })}

                  {/* Overflow column spacer */}
                  {overflowCount > 0 && <TableCell sx={{ bgcolor: 'background.default', borderBottom: '2px solid', borderColor: 'divider' }} />}
                </TableRow>
              );
            })()}

            {/* ── Section rows or search results ───────────────────────────── */}
            {folderSearch ? (
              (() => {
                const results = matrixFlatSearch(rootFolders, folderSearch);
                if (results.length === 0) {
                  return (
                    <TableRow>
                      <TableCell colSpan={parties.length + 1} align="center" sx={{ py: 4, color: 'text.disabled', fontSize: 13 }}>
                        No matches for "{folderSearch}"
                      </TableCell>
                    </TableRow>
                  );
                }
                return (
                  <>
                    {results.map(node => (
                      <MatrixRow
                        key={node.id}
                        node={node}
                        parties={parties}
                        depth={0}
                        showDocuments={showDocuments}
                        hideHidden={hideHidden}
                        allFolders={rootFolders}
                        onNavigate={handleNavigate}
                        editMode={editMode}
                        pendingChanges={pendingChanges}
                        onChangePerm={onChangePerm}
                        diffOverrides={diffOverrides}
                      />
                    ))}
                  </>
                );
              })()
            ) : currentNav.folderId !== null || treeExpanded ? (
              displayFolders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={parties.length + 1} align="center" sx={{ py: 4, color: 'text.disabled', fontSize: 13 }}>
                    No items in this folder
                  </TableCell>
                </TableRow>
              ) : (
                displayFolders.map((folder) => (
                  <MatrixRow
                    key={folder.id}
                    node={folder}
                    parties={parties}
                    depth={0}
                    showDocuments={showDocuments}
                    hideHidden={hideHidden}
                    allFolders={rootFolders}
                    onNavigate={handleNavigate}
                    editMode={editMode}
                    pendingChanges={pendingChanges}
                    onChangePerm={onChangePerm}
                    diffOverrides={diffOverrides}
                  />
                ))
              )
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function FOLDER_TREE_EXCEPTIONS(folders: FolderNode[]): number {
  let count = 0;
  for (const f of folders) {
    if (f.hasException) count++;
    if (f.children) count += FOLDER_TREE_EXCEPTIONS(f.children);
  }
  return count;
}
