import { useEffect, useState } from 'react';
import {
  Box, Button, Dialog, Divider, Paper, Stack,
  ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft, faCheck, faChevronRight, faFile, faFolder, faArrowsLeftRight,
} from '@fortawesome/pro-light-svg-icons';
import { amber, amethyst, moondust, ruby } from '~/theme/halo/theme';
import { PartyAvatar } from '../shared/PartyAvatar';
import { AccessBadge } from '../shared/AccessBadge';
import type { AccessLevel, FolderNode, Party } from '../mockData';
import { FOLDER_TREE } from '../mockData';

// ── Helpers ───────────────────────────────────────────────────────────────────

function flattenNodes(nodes: FolderNode[]): FolderNode[] {
  const out: FolderNode[] = [];
  for (const n of nodes) {
    out.push(n);
    if (n.children) out.push(...flattenNodes(n.children));
  }
  return out;
}

function initPerms(parties: Party[]): Record<string, Record<string, AccessLevel>> {
  const allNodes = flattenNodes(FOLDER_TREE);
  const out: Record<string, Record<string, AccessLevel>> = {};
  for (const party of parties) {
    out[party.id] = {};
    for (const node of allNodes) {
      out[party.id][node.id] = (node.accessByParty[party.id] as AccessLevel) ?? 'hidden';
    }
  }
  return out;
}

/** Return the direct children of a folder (or root if parentId is null). */
function getChildren(parentId: string | null): FolderNode[] {
  if (parentId === null) return FOLDER_TREE;
  const find = (nodes: FolderNode[]): FolderNode | null => {
    for (const n of nodes) {
      if (n.id === parentId) return n;
      if (n.children) { const r = find(n.children); if (r) return r; }
    }
    return null;
  };
  return find(FOLDER_TREE)?.children ?? [];
}

// ── Navigation state ──────────────────────────────────────────────────────────

interface NavState {
  folderId: string | null;
  folderLabel: string;
  path: string[];         // ancestor labels
}

const ROOT_NAV: NavState = { folderId: null, folderLabel: 'Deal room', path: [] };

// ── Permission toggle (edit mode) ────────────────────────────────────────────

const PERM_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden',   label: 'Hidden'   },
  { value: 'view',     label: 'View'     },
  { value: 'download', label: 'Download' },
  { value: 'manage',   label: 'Manage'   },
];

function PermToggle({
  value,
  onChange,
  changed,
}: {
  value: AccessLevel;
  onChange: (v: AccessLevel) => void;
  changed: boolean;
}) {
  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      {changed && (
        <Tooltip title="Unsaved change" arrow>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: ruby[600], flexShrink: 0 }} />
        </Tooltip>
      )}
      <ToggleButtonGroup
        value={value}
        exclusive
        size="small"
        onChange={(_, v) => { if (v) onChange(v as AccessLevel); }}
        sx={{ gap: 0 }}
      >
        {PERM_OPTIONS.map(({ value: v, label }) => (
          <ToggleButton
            key={v}
            value={v}
            sx={{
              fontSize: 11,
              px: 1,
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
    </Stack>
  );
}

// ── Single matrix row (non-recursive — navigation handles depth) ──────────────

interface RowProps {
  node: FolderNode;
  parties: Party[];
  editMode: boolean;
  compareMode: boolean;
  getLevel: (partyId: string, nodeId: string) => AccessLevel;
  isChanged: (partyId: string, nodeId: string) => boolean;
  isDiff: (nodeId: string) => boolean;
  onNavigate: (id: string, label: string) => void;
  onChangePerm: (partyId: string, nodeId: string, level: AccessLevel) => void;
}

function FolderMatrixRow({
  node, parties, editMode, compareMode,
  getLevel, isChanged, isDiff,
  onNavigate, onChangePerm,
}: RowProps) {
  const isFolder = node.type === 'folder';
  const hasChildren = isFolder && (node.children?.length ?? 0) > 0;
  const diff = compareMode && isDiff(node.id);

  return (
    <Stack
      direction="row"
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: diff ? amber[50] : isFolder ? 'background.paper' : 'background.default',
        '&:hover': { bgcolor: diff ? amber[100] : 'action.hover' },
        '&:hover .nav-arrow': { opacity: 1 },
        transition: 'background-color 150ms',
      }}
    >
      {/* Label cell */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.75}
        sx={{
          flex: '0 0 260px',
          px: 2,
          py: isFolder ? 1.25 : 1,
          borderRight: '1px solid',
          borderColor: 'divider',
          minWidth: 0,
        }}
      >
        <FontAwesomeIcon
          icon={isFolder ? faFolder : faFile}
          style={{
            fontSize: isFolder ? 13 : 11,
            color: isFolder ? amber[500] : moondust[400],
            flexShrink: 0,
          }}
        />

        {/* Folder name — clickable to navigate in */}
        {hasChildren ? (
          <Tooltip title="Open folder" arrow placement="top">
            <Typography
              onClick={() => onNavigate(node.id, node.label)}
              sx={{
                fontSize: 13,
                color: 'text.primary',
                cursor: 'pointer',
                flex: 1,
                minWidth: 0,
                lineHeight: '18px',
                '&:hover': { textDecoration: 'underline' },
              }}
              noWrap
            >
              {node.label}
            </Typography>
          </Tooltip>
        ) : (
          <Typography
            sx={{
              fontSize: isFolder ? 13 : 12,
              color: isFolder ? 'text.primary' : 'text.secondary',
              flex: 1,
              minWidth: 0,
              lineHeight: '18px',
            }}
            noWrap
          >
            {node.label}
          </Typography>
        )}

        {/* Subtle right-arrow hint on navigable folders */}
        {hasChildren && (
          <Box
            className="nav-arrow"
            sx={{
              opacity: 0,
              transition: 'opacity 150ms',
              color: moondust[300],
              flexShrink: 0,
              fontSize: 10,
            }}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </Box>
        )}
      </Stack>

      {/* Party permission cells */}
      {parties.map((p) => (
        <Box
          key={p.id}
          sx={{
            flex: 1,
            px: 2,
            py: isFolder ? 1.25 : 1,
            borderRight: '1px solid',
            borderColor: 'divider',
            '&:last-child': { borderRight: 'none' },
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {editMode ? (
            <PermToggle
              value={getLevel(p.id, node.id)}
              onChange={(v) => onChangePerm(p.id, node.id, v)}
              changed={isChanged(p.id, node.id)}
            />
          ) : (
            <AccessBadge level={getLevel(p.id, node.id)} />
          )}
        </Box>
      ))}
    </Stack>
  );
}

// ── Main overlay ──────────────────────────────────────────────────────────────

interface Props {
  open: boolean;
  onClose: () => void;
  parties: Party[];
}

export function ContentAccessOverlay({ open, onClose, parties }: Props) {
  const [perms, setPerms] = useState<Record<string, Record<string, AccessLevel>>>(
    () => initPerms(parties),
  );
  const [pendingChanges, setPendingChanges] = useState<Record<string, Record<string, AccessLevel>>>({});
  const [compareMode, setCompareMode] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Navigation
  const [navStack, setNavStack] = useState<NavState[]>([ROOT_NAV]);
  const [navIndex, setNavIndex] = useState(0);

  useEffect(() => {
    setPerms(initPerms(parties));
    setPendingChanges({});
    setCompareMode(false);
    setEditMode(false);
    setNavStack([ROOT_NAV]);
    setNavIndex(0);
  }, [parties]);

  const currentNav = navStack[navIndex];
  const currentItems = getChildren(currentNav.folderId);

  const handleNavigate = (id: string, label: string) => {
    const newNav: NavState = {
      folderId: id,
      folderLabel: label,
      path: [...currentNav.path, currentNav.folderLabel],
    };
    const newStack = [...navStack.slice(0, navIndex + 1), newNav];
    setNavStack(newStack);
    setNavIndex(newStack.length - 1);
  };

  const handleBack    = () => { if (navIndex > 0)                        setNavIndex((i) => i - 1); };
  const handleForward = () => { if (navIndex < navStack.length - 1)      setNavIndex((i) => i + 1); };
  const canBack       = navIndex > 0;
  const canForward    = navIndex < navStack.length - 1;

  const getLevel = (partyId: string, nodeId: string): AccessLevel =>
    pendingChanges[partyId]?.[nodeId] ?? perms[partyId]?.[nodeId] ?? 'hidden';

  const isChanged = (partyId: string, nodeId: string) =>
    pendingChanges[partyId]?.[nodeId] !== undefined;

  const isDiff = (nodeId: string) =>
    parties.length === 2 &&
    getLevel(parties[0].id, nodeId) !== getLevel(parties[1].id, nodeId);

  const handleChange = (partyId: string, nodeId: string, level: AccessLevel) => {
    setPendingChanges((prev) => ({
      ...prev,
      [partyId]: { ...(prev[partyId] ?? {}), [nodeId]: level },
    }));
  };

  const handleSave = () => {
    setPerms((prev) => {
      const next = { ...prev };
      for (const partyId of Object.keys(pendingChanges)) {
        next[partyId] = { ...(next[partyId] ?? {}), ...pendingChanges[partyId] };
      }
      return next;
    });
    setPendingChanges({});
    setEditMode(false);
  };

  const handleCancel = () => {
    setPendingChanges({});
    setEditMode(false);
  };

  return (
    <Dialog open={open} onClose={onClose} fullScreen PaperProps={{ sx: { bgcolor: 'background.default' } }}>

      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          px: 3,
          py: 1.5,
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={2} alignItems="center">
            <Button
              size="small"
              variant="text"
              startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
              onClick={onClose}
              sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', pl: 0 }}
            >
              Back to Teams
            </Button>
            <Divider orientation="vertical" flexItem sx={{ height: 20, my: 'auto' }} />
            <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>
              Content access
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {parties.length === 2 && !editMode && (
              <ToggleButton
                value="compare"
                selected={compareMode}
                onChange={() => setCompareMode((v) => !v)}
                size="small"
                sx={{
                  textTransform: 'none',
                  fontSize: 12,
                  px: 1.5,
                  gap: 0.75,
                  border: '1px solid',
                  borderColor: compareMode ? amethyst[400] : 'divider',
                  color: compareMode ? amethyst[600] : 'text.secondary',
                  bgcolor: compareMode ? amethyst[50] : 'transparent',
                  '&.Mui-selected': {
                    bgcolor: amethyst[50],
                    color: amethyst[600],
                    '&:hover': { bgcolor: amethyst[100] },
                  },
                }}
              >
                <FontAwesomeIcon icon={faArrowsLeftRight} style={{ fontSize: 12 }} />
                Compare
              </ToggleButton>
            )}

            {editMode ? (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={handleCancel}
                  sx={{ textTransform: 'none', fontSize: 13 }}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
                  onClick={handleSave}
                  sx={{ textTransform: 'none', fontSize: 13 }}
                >
                  Save changes
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setEditMode(true)}
                  sx={{ textTransform: 'none', fontSize: 13 }}
                >
                  Edit access
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />}
                  onClick={onClose}
                  sx={{ textTransform: 'none', fontSize: 13 }}
                >
                  Save &amp; exit
                </Button>
              </>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* ── Matrix body ───────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        <Paper
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
        >
          {/* Column headers */}
          <Stack
            direction="row"
            sx={{ bgcolor: 'background.default', borderBottom: '2px solid', borderColor: 'divider' }}
          >
            {/* Folder column header — back/forward + current location */}
            <Box
              sx={{
                flex: '0 0 260px',
                px: 1.5,
                py: 1.25,
                borderRight: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack direction="row" spacing={0.5} alignItems="center">
                {/* Back */}
                <Box
                  component="button"
                  aria-label="Back"
                  onClick={handleBack}
                  disabled={!canBack}
                  sx={{
                    width: 26,
                    height: 26,
                    border: 'none',
                    background: 'none',
                    cursor: canBack ? 'pointer' : 'default',
                    opacity: canBack ? 1 : 0.3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 1,
                    fontSize: 11,
                    color: 'text.secondary',
                    flexShrink: 0,
                    '&:hover': { bgcolor: canBack ? 'action.hover' : 'transparent' },
                  }}
                >
                  <FontAwesomeIcon icon={faChevronRight} style={{ transform: 'rotate(180deg)' }} />
                </Box>

                {/* Forward */}
                <Box
                  component="button"
                  aria-label="Forward"
                  onClick={handleForward}
                  disabled={!canForward}
                  sx={{
                    width: 26,
                    height: 26,
                    border: 'none',
                    background: 'none',
                    cursor: canForward ? 'pointer' : 'default',
                    opacity: canForward ? 1 : 0.3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 1,
                    fontSize: 11,
                    color: 'text.secondary',
                    flexShrink: 0,
                    '&:hover': { bgcolor: canForward ? 'action.hover' : 'transparent' },
                  }}
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </Box>

                {/* Current folder name + breadcrumb */}
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: 'text.primary',
                      lineHeight: '16px',
                    }}
                    noWrap
                  >
                    {currentNav.folderLabel}
                  </Typography>
                  {currentNav.path.length > 0 && (
                    <Typography
                      sx={{ fontSize: 10, color: 'text.disabled', lineHeight: '14px' }}
                      noWrap
                    >
                      {currentNav.path.join(' › ')}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Box>

            {/* Party column headers */}
            {parties.map((p) => (
              <Box
                key={p.id}
                sx={{
                  flex: 1,
                  px: 2,
                  py: 1.25,
                  borderRight: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderRight: 'none' },
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <PartyAvatar initials={p.avatarInitials} colorScheme={p.colorScheme} size={26} />
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.primary', lineHeight: '16px' }}>
                      {p.label}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }}>
                      {p.function}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            ))}
          </Stack>

          {/* Rows — only current navigation level */}
          {currentItems.length === 0 ? (
            <Box sx={{ py: 5, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
              No items in this folder
            </Box>
          ) : (
            currentItems.map((item) => (
              <FolderMatrixRow
                key={item.id}
                node={item}
                parties={parties}
                editMode={editMode}
                compareMode={compareMode}
                getLevel={getLevel}
                isChanged={isChanged}
                isDiff={isDiff}
                onNavigate={handleNavigate}
                onChangePerm={handleChange}
              />
            ))
          )}
        </Paper>
      </Box>
    </Dialog>
  );
}
