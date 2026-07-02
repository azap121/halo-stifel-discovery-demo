import { useEffect, useState } from 'react';
import { Box, Button, Collapse, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, IconButton, InputAdornment, Menu, MenuItem, Paper, Stack, Switch, Tab, Tabs, TextField, Tooltip, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faChartLine, faChevronDown, faChevronRight, faClone, faCopy, faEllipsisVertical, faEnvelope, faEye, faFile, faFolder, faMagnifyingGlass, faSparkles } from '@fortawesome/pro-light-svg-icons';
import { ruby, amethyst, amber, jade, moondust, topaz } from '~/theme/halo/theme';
import { PartyAvatar } from '../shared/PartyAvatar';
import { FolderRow } from './FolderRow';
import { HaloAlert } from '~/theme/halo/components';
import type { AccessLevel, FolderNode, Party } from '../mockData';
import { FOLDER_TREE } from '../mockData';
import { CopyContentPermissionsDialog } from '../shared/CopyContentPermissionsDialog';

interface AccessViewProps {
  party: Party;
  onBack: () => void;
}

const AI_CONTEXT: Record<string, string> = {
  'bidder-a': 'Bidder A has the broadest external access of the 3 bidder parties. One exception detected in the HR folder.',
  'bidder-b': 'Bidder B is at the invited stage — access is configured but none of the 3 members have activated yet.',
  'legal-counsel': 'Legal counsel has download rights on all Legal documents. Consider whether Financial read-only is appropriate for the current stage.',
  'deal-team': 'Coverage team has full manage access to all 8 sections.',
  'clean-team': 'The clean team is restricted from HR and Management compensation folders per clean team protocol.',
};

const AI_ACTION: Record<string, string> = {
  'bidder-a':     'Compare with Bidder B →',
  'bidder-b':     'Review pending invites →',
  'legal-counsel':'Review stage access →',
  'deal-team':    'View access summary →',
  'clean-team':   'Review restrictions →',
};

type DetailTab = 'access' | 'people' | 'features';

// ─── Feature access data ──────────────────────────────────────────────────────

interface FeatureItem { id: string; label: string; }
interface FeatureGroup { label: string; features: FeatureItem[]; }

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    label: 'Documents',
    features: [
      { id: 'publishDocs',      label: 'Publish / Unpublish documents'   },
      { id: 'downloadMultiple', label: 'Download multiple files at once' },
    ],
  },
  {
    label: 'Users',
    features: [
      { id: 'manageUsers',      label: 'Manage'                          },
    ],
  },
  {
    label: 'Analytics',
    features: [
      { id: 'accessAnalytics',  label: 'Access Analytics'                },
    ],
  },
  {
    label: 'Trackers',
    features: [
      { id: 'manageTrackers',   label: 'Manage'                          },
      { id: 'editTrackers',     label: 'Edit'                            },
      { id: 'viewTrackers',     label: 'View'                            },
      { id: 'editComments',     label: 'Edit comments'                   },
      { id: 'viewComments',     label: 'View comments'                   },
    ],
  },
  {
    label: 'Redaction',
    features: [
      { id: 'manageRedaction',  label: 'Manage redaction'                },
    ],
  },
];

const ALL_FEATURE_IDS = FEATURE_GROUPS.flatMap((g) => g.features.map((f) => f.id));

function defaultFeatures(party: Party): Record<string, boolean> {
  if (party.isFullAccess) return Object.fromEntries(ALL_FEATURE_IDS.map((id) => [id, true]));
  if (party.side === 'internal') {
    return {
      publishDocs: true,  downloadMultiple: true,
      manageUsers: false,
      accessAnalytics: true,
      manageTrackers: false, editTrackers: true, viewTrackers: true,
      editComments: true,    viewComments: true,
      manageRedaction: false,
    };
  }
  return {
    publishDocs: false, downloadMultiple: true,
    manageUsers: false,
    accessAnalytics: false,
    manageTrackers: false, editTrackers: false, viewTrackers: true,
    editComments: false,   viewComments: true,
    manageRedaction: false,
  };
}

const STATUS_COLOR: Record<string, string> = {
  active:  '#639922',
  invited: '#EF9F27',
  pending: moondust[400],
};

// ─── Access level chip style map ─────────────────────────────────────────────
const LEVEL_CHIP: Record<string, { bg: string; color: string }> = {
  view:     { bg: moondust[100], color: moondust[600] },
  download: { bg: topaz[50],     color: topaz[600]    },
  manage:   { bg: jade[50],      color: jade[700]     },
};

// ─── ViewAs tree node (recursive) ────────────────────────────────────────────
function ViewAsNode({ node, partyId, depth = 0 }: { node: FolderNode; partyId: string; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 1);
  const level = node.accessByParty[partyId] as AccessLevel | undefined;
  if (!level || level === 'hidden') return null;
  const isFolder = node.type === 'folder';
  const visibleChildren = (node.children ?? []).filter(c => c.accessByParty[partyId] !== 'hidden');
  const chip = LEVEL_CHIP[level] ?? LEVEL_CHIP['view'];

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        onClick={() => isFolder && visibleChildren.length > 0 && setExpanded(v => !v)}
        sx={{
          px: 2, py: 0.875,
          pl: 2 + depth * 2.25,
          cursor: isFolder && visibleChildren.length > 0 ? 'pointer' : 'default',
          borderBottom: '1px solid', borderColor: 'divider',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Box sx={{ width: 14, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {isFolder && visibleChildren.length > 0 && (
            <FontAwesomeIcon icon={expanded ? faChevronDown : faChevronRight} style={{ fontSize: 9, color: moondust[400] }} />
          )}
        </Box>
        <FontAwesomeIcon
          icon={isFolder ? faFolder : faFile}
          style={{ fontSize: 12, color: isFolder ? amber[600] : moondust[400], flexShrink: 0 }}
        />
        <Typography sx={{ flex: 1, fontSize: 13, color: 'text.primary', lineHeight: '20px' }} noWrap>
          {node.label}
        </Typography>
        <Box
          component="span"
          sx={{
            flexShrink: 0, px: '7px', py: '1px', borderRadius: '20px',
            bgcolor: chip.bg, color: chip.color, fontSize: 11, textTransform: 'capitalize',
          }}
        >
          {level}
        </Box>
      </Stack>
      {isFolder && (
        <Collapse in={expanded}>
          {visibleChildren.map(child => (
            <ViewAsNode key={child.id} node={child} partyId={partyId} depth={depth + 1} />
          ))}
        </Collapse>
      )}
    </Box>
  );
}

// ─── ViewAs full-screen overlay ───────────────────────────────────────────────
function ViewAsOverlay({ open, onClose, party }: { open: boolean; onClose: () => void; party: Party }) {
  const visibleTopLevel = FOLDER_TREE.filter(f => f.accessByParty[party.id] !== 'hidden');
  return (
    <Dialog open={open} onClose={onClose} fullScreen PaperProps={{ sx: { bgcolor: 'background.default' } }}>
      <Box sx={{ bgcolor: amber[50], borderBottom: `2px solid ${amber[300]}`, px: 3, py: 1.25, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <FontAwesomeIcon icon={faEye} style={{ fontSize: 14, color: amber[700] }} />
            <Typography sx={{ fontSize: 14, fontWeight: 500, color: amber[800] }}>
              Viewing as {party.label}
            </Typography>
            <Typography sx={{ fontSize: 12, color: amber[700] }}>
              · {visibleTopLevel.length} of {FOLDER_TREE.length} sections visible
            </Typography>
          </Stack>
          <Button
            size="small"
            variant="outlined"
            onClick={onClose}
            sx={{ textTransform: 'none', fontSize: 13, borderColor: amber[400], color: amber[800], '&:hover': { borderColor: amber[600], bgcolor: amber[100] } }}
          >
            Exit view
          </Button>
        </Stack>
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
          Deal room · {party.label} perspective
        </Typography>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          {visibleTopLevel.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
              This team has no accessible sections.
            </Box>
          ) : (
            visibleTopLevel.map(section => (
              <Box key={section.id} sx={{ '&:not(:last-child)': { borderBottom: '2px solid', borderColor: 'divider' } }}>
                <ViewAsNode node={section} partyId={party.id} depth={0} />
              </Box>
            ))
          )}
        </Paper>
      </Box>
    </Dialog>
  );
}


// ─── Duplicate dialog ─────────────────────────────────────────────────────────
function DuplicateDialog({ open, onClose, sourceName, onApply }: {
  open: boolean; onClose: () => void; sourceName: string; onApply: (name: string) => void;
}) {
  const [name, setName] = useState(`Copy of ${sourceName}`);
  useEffect(() => { if (open) setName(`Copy of ${sourceName}`); }, [open, sourceName]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider' } }}>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 500, pb: 0.5 }}>Duplicate team</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 2.5 }}>
          A new team will be created with the same access settings and feature permissions. You can rename and adjust it after.
        </Typography>
        <TextField
          autoFocus fullWidth size="small" label="Team name"
          value={name} onChange={e => setName(e.target.value)}
          sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button size="small" onClick={onClose} sx={{ textTransform: 'none', fontSize: 13 }}>Cancel</Button>
        <Button size="small" variant="contained" disabled={!name.trim()} onClick={() => onApply(name.trim())} sx={{ textTransform: 'none', fontSize: 13 }}>
          Create team
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function AccessView({ party, onBack }: AccessViewProps) {
  const [detailTab, setDetailTab] = useState<DetailTab>('access');
  const [editMode, setEditMode] = useState(false);
  const [featureState, setFeatureState] = useState<Record<string, boolean>>(() => defaultFeatures(party));
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [copyFromOpen, setCopyFromOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [viewAsOpen, setViewAsOpen] = useState(false);
  const [hideHiddenFeatures, setHideHiddenFeatures] = useState(false);

  const handleFeatureToggle = (id: string) => {
    setFeatureState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDuplicate = (_name: string) => {
    // Prototype: acknowledge only — production would create a new party record
    setDuplicateOpen(false);
  };
  const [pendingChanges, setPendingChanges] = useState<Record<string, AccessLevel>>({});
  const [folderSearch, setFolderSearch] = useState('');

  const handleChangePerm = (nodeId: string, level: AccessLevel) => {
    setPendingChanges((prev) => ({ ...prev, [nodeId]: level }));
  };

  const handleSave = () => {
    setPendingChanges({});
    setEditMode(false);
  };

  const handleCancel = () => {
    setPendingChanges({});
    setEditMode(false);
  };

  const matchesSearch = (node: FolderNode, q: string): boolean => {
    if (!q) return true;
    const lq = q.toLowerCase();
    if (node.label.toLowerCase().includes(lq)) return true;
    return (node.children ?? []).some((c) => matchesSearch(c, lq));
  };

  const visibleFolders = folderSearch
    ? FOLDER_TREE.filter((f) => matchesSearch(f, folderSearch))
    : FOLDER_TREE;

  const { sectionsVisible, sectionsTotal, hasExceptions, exceptionCount } = party.accessSummary;
  const hiddenCount = sectionsTotal - sectionsVisible;

  const exceptionFolder = FOLDER_TREE.find((f) => f.hasException && f.accessByParty[party.id] === 'hidden');

  const summaryPills = [
    { label: `${sectionsVisible} sections accessible`, bg: jade[50], text: jade[700] },
    { label: `${hiddenCount} hidden`, bg: moondust[100], text: moondust[500] },
    ...(hasExceptions ? [{ label: `⚠ ${exceptionCount} exception`, bg: ruby[50], text: ruby[700] }] : []),
  ];

  return (
    <Box>
      {/* Breadcrumb header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="text"
            startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
            onClick={onBack}
            sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', pl: 0 }}
          >
            Parties
          </Button>
          <Typography sx={{ fontSize: 13, color: 'text.disabled' }}>/</Typography>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>
            {party.label}
          </Typography>
        </Stack>

      </Stack>

      {/* Party header with actions inline */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <PartyAvatar initials={party.avatarInitials} colorScheme={party.colorScheme} size={40} />
          <Box>
            <Typography sx={{ fontSize: 15, fontWeight: 500, color: 'text.primary' }}>
              {party.label}
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              {party.function}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={0.5} alignItems="center">
          <Button
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faEye} style={{ fontSize: 12 }} />}
            onClick={() => setViewAsOpen(true)}
            sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', borderColor: 'divider' }}
          >
            View as
          </Button>
          <Tooltip title="More actions" arrow>
            <Button
              size="small"
              variant="outlined"
              onClick={e => setMenuAnchor(e.currentTarget)}
              sx={{ minWidth: 0, px: 1.25, color: 'text.secondary', borderColor: 'divider', '&:hover': { borderColor: 'text.secondary' } }}
            >
              <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 14 }} />
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Overflow menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider', minWidth: 220, mt: 0.5 } }}
        sx={{ '& .MuiMenuItem-root': { fontSize: 13, gap: 1.25, py: 1 } }}
      >
        <MenuItem onClick={() => { setMenuAnchor(null); setCopyFromOpen(true); }}>
          <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13, width: 16 }} />
          Copy content permissions
        </MenuItem>
        <MenuItem onClick={() => { setMenuAnchor(null); setDuplicateOpen(true); }}>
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

      {/* Summary pills */}
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {summaryPills.map(({ label, bg, text }) => (
          <Box
            key={label}
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              px: '10px',
              py: '3px',
              borderRadius: '20px',
              bgcolor: bg,
              color: text,
              fontSize: 12,
              fontWeight: 400,
            }}
          >
            {label}
          </Box>
        ))}
      </Stack>

      {/* Access | People tabs */}
      <Tabs
        value={detailTab}
        onChange={(_, v) => setDetailTab(v)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab value="access" label="Access" sx={{ fontSize: 13, textTransform: 'none', minWidth: 70 }} />
        <Tab value="people" label="People" sx={{ fontSize: 13, textTransform: 'none', minWidth: 70 }} />
        <Tab value="features" label="Feature access" sx={{ fontSize: 13, textTransform: 'none', minWidth: 90 }} />
      </Tabs>

      {/* Access tab content */}
      {detailTab === 'access' && (
        <>
          {hasExceptions && exceptionFolder && (
            <HaloAlert severity="error" actionLabel="Ask assistant" onActionClick={() => {}} sx={{ mb: 2 }}>
              {exceptionFolder.exceptionDetail ?? `${exceptionFolder.label} has an unexpected access exception for this party.`}
            </HaloAlert>
          )}

          <Box
            sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              px: 1.5, py: 1, mb: 2,
              bgcolor: 'background.default', borderRadius: 1.5, border: '1px solid', borderColor: 'divider',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 14, color: amethyst[600] }} />
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                {AI_CONTEXT[party.id] ?? 'Access is configured for this party.'}
              </Typography>
            </Stack>
            <Button size="small" variant="text" onClick={() => {}} sx={{ fontSize: 12, textTransform: 'none', color: 'text.secondary', flexShrink: 0, ml: 1 }}>
              {AI_ACTION[party.id] ?? 'Ask assistant →'}
            </Button>
          </Box>

          <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
              <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Folder access</Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search folders and documents…"
                  value={folderSearch}
                  onChange={(e) => setFolderSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12, color: 'inherit' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    width: 240,
                    '& .MuiInputBase-root': { fontSize: 12, height: 30 },
                    '& .MuiInputBase-input': { py: 0 },
                  }}
                />
                {editMode ? (
                  <>
                    <Button size="small" variant="outlined" onClick={handleCancel} sx={{ textTransform: 'none', fontSize: 12 }}>Cancel</Button>
                    <Button size="small" variant="contained" onClick={handleSave} sx={{ textTransform: 'none', fontSize: 12 }}>Save changes</Button>
                  </>
                ) : (
                  <Button size="small" variant="outlined" onClick={() => setEditMode(true)} sx={{ textTransform: 'none', fontSize: 12 }}>Edit access</Button>
                )}
              </Stack>
            </Stack>
            <Divider />
            {visibleFolders.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
                No folders or documents match "{folderSearch}"
              </Box>
            ) : (
              visibleFolders.map((folder) => (
                <Box key={folder.id} sx={{ borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
                  <FolderRow node={folder} partyId={party.id} depth={0} editMode={editMode} pendingChanges={pendingChanges} onChangePerm={handleChangePerm} />
                </Box>
              ))
            )}
          </Paper>
        </>
      )}

      {/* People tab content */}
      {detailTab === 'people' && (
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Members</Typography>
          </Stack>
          {party.members.map((member, idx) => (
            <Stack
              key={member.id}
              direction="row"
              alignItems="center"
              sx={{
                px: 2, py: 1.25,
                borderBottom: idx < party.members.length - 1 ? '1px solid' : 'none',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              {/* Name + email */}
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 500,
                    bgcolor: `${topaz[50]}`, color: `${topaz[600]}`,
                  }}
                >
                  {member.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: '18px' }} noWrap>
                    {member.name}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }} noWrap>
                    {member.email}
                  </Typography>
                </Box>
              </Stack>

              {/* Status */}
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0, mx: 2 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STATUS_COLOR[member.status] ?? moondust[400] }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary', textTransform: 'capitalize' }}>
                  {member.status}
                </Typography>
              </Stack>

              {/* Actions */}
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
                {(member.status === 'invited' || member.status === 'pending') && (
                  <Tooltip title="Resend invite" arrow>
                    <IconButton size="small" sx={{ color: 'text.disabled' }}>
                      <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 13 }} />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="More options" arrow>
                  <IconButton size="small" sx={{ color: 'text.disabled' }}>
                    <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          ))}
        </Paper>
      )}

      {/* Feature access tab content */}
      {detailTab === 'features' && (
        <Box>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              Control which product features this team can access.
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={hideHiddenFeatures}
                  onChange={(e) => setHideHiddenFeatures(e.target.checked)}
                />
              }
              label={
                <Typography sx={{ fontSize: 12, color: hideHiddenFeatures ? 'text.primary' : 'text.secondary', fontWeight: hideHiddenFeatures ? 500 : 400 }}>
                  Hide hidden
                </Typography>
              }
              labelPlacement="start"
              sx={{ mx: 0, mr: -0.5 }}
            />
          </Stack>

          <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
            {FEATURE_GROUPS.map((group, gIdx) => {
              const visibleFeatures = group.features.filter(
                (f) => !hideHiddenFeatures || (featureState[f.id] ?? false)
              );
              if (visibleFeatures.length === 0) return null;
              return (
                <Box key={group.label}>
                  {/* Group header */}
                  <Box
                    sx={{
                      px: 2, py: 1,
                      bgcolor: 'background.default',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      ...(gIdx > 0 && { borderTop: '1px solid', borderTopColor: 'divider' }),
                    }}
                  >
                    <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {group.label}
                    </Typography>
                  </Box>

                  {/* Feature rows */}
                  {visibleFeatures.map((feature, fIdx) => (
                    <Stack
                      key={feature.id}
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{
                        px: 2, py: 1.25,
                        borderBottom: fIdx < visibleFeatures.length - 1 ? '1px solid' : 'none',
                        borderColor: 'divider',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Typography sx={{ fontSize: 13, color: 'text.primary' }}>
                        {feature.label}
                      </Typography>
                      <Switch
                        size="small"
                        checked={featureState[feature.id] ?? false}
                        onChange={() => handleFeatureToggle(feature.id)}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: jade[700] },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: jade[700] },
                        }}
                      />
                    </Stack>
                  ))}
                </Box>
              );
            })}
          </Paper>
        </Box>
      )}

      <ViewAsOverlay open={viewAsOpen} onClose={() => setViewAsOpen(false)} party={party} />

      <CopyContentPermissionsDialog
        open={copyFromOpen}
        onClose={() => setCopyFromOpen(false)}
        initialSourcePartyId={party.id}
      />

      <DuplicateDialog
        open={duplicateOpen}
        onClose={() => setDuplicateOpen(false)}
        sourceName={party.label}
        onApply={handleDuplicate}
      />

    </Box>
  );
}
