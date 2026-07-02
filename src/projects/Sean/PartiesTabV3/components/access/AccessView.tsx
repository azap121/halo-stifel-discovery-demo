import { useEffect, useState } from 'react';
import { Box, Button, Collapse, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, IconButton, InputAdornment, Menu, MenuItem, Paper, Radio, RadioGroup, Stack, Switch, Tab, Tabs, TextField, Tooltip, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBoxArchive, faChartLine, faCheck, faChevronDown, faChevronRight, faClone, faCopy, faEllipsisVertical, faEnvelope, faEye, faFile, faFolder, faMagnifyingGlass, faSparkles, faTriangleExclamation, faUserPlus } from '@fortawesome/pro-light-svg-icons';
import { ruby, amethyst, amber, jade, moondust, topaz } from '~/theme/halo/theme';
import { PartyAvatar } from '../shared/PartyAvatar';
import { HaloAlert } from '~/theme/halo/components';
import type { AccessLevel, FolderNode, Party } from '../mockData';
import { FOLDER_TREE, SANDBOX_FOLDER, getExternalParties, getInternalParties } from '../mockData';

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
          File room · {party.label} perspective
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

// ─── Copy-from-team dialog ────────────────────────────────────────────────────
function CopyFromDialog({ open, onClose, currentPartyId, onApply }: {
  open: boolean; onClose: () => void; currentPartyId: string; onApply: (sourceParty: Party) => void;
}) {
  const [selectedId, setSelectedId] = useState('');
  const all = [...getInternalParties(), ...getExternalParties()].filter(p => p.id !== currentPartyId);
  const internal = all.filter(p => p.side === 'internal');
  const external = all.filter(p => p.side === 'external');
  const source = all.find(p => p.id === selectedId);
  useEffect(() => { if (!open) setSelectedId(''); }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider' } }}>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 500, pb: 0.5 }}>Copy from another team</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 2.5 }}>
          Select a team to copy access permissions and feature settings from. This will overwrite all current settings for this team.
        </Typography>
        <RadioGroup value={selectedId} onChange={(_, v) => setSelectedId(v)}>
          {internal.length > 0 && (
            <>
              <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>Internal</Typography>
              {internal.map(p => (
                <FormControlLabel
                  key={p.id}
                  value={p.id}
                  control={<Radio size="small" sx={{ py: 0.5 }} />}
                  label={
                    <Stack sx={{ py: 0.25 }}>
                      <Typography sx={{ fontSize: 13 }}>{p.label}</Typography>
                      <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>{p.function}</Typography>
                    </Stack>
                  }
                  sx={{ ml: 0, mb: 0.5, alignItems: 'flex-start' }}
                />
              ))}
            </>
          )}
          {external.length > 0 && (
            <>
              <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mt: 2, mb: 1 }}>External</Typography>
              {external.map(p => (
                <FormControlLabel
                  key={p.id}
                  value={p.id}
                  control={<Radio size="small" sx={{ py: 0.5 }} />}
                  label={
                    <Stack sx={{ py: 0.25 }}>
                      <Typography sx={{ fontSize: 13 }}>{p.label}</Typography>
                      <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>{p.function}</Typography>
                    </Stack>
                  }
                  sx={{ ml: 0, mb: 0.5, alignItems: 'flex-start' }}
                />
              ))}
            </>
          )}
        </RadioGroup>

        {source && (
          <Box sx={{ mt: 2.5, p: 1.5, borderRadius: 1.5, bgcolor: amethyst[50], border: `1px solid ${amethyst[100]}` }}>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: amethyst[600], textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>
              What will be copied
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Box component="span" sx={{ px: '8px', py: '2px', borderRadius: '20px', bgcolor: jade[50], color: jade[700], fontSize: 11 }}>
                {source.accessSummary.sectionsVisible} sections accessible
              </Box>
              <Box component="span" sx={{ px: '8px', py: '2px', borderRadius: '20px', bgcolor: moondust[100], color: moondust[600], fontSize: 11 }}>
                {source.accessSummary.sectionsTotal - source.accessSummary.sectionsVisible} sections hidden
              </Box>
              <Box component="span" sx={{ px: '8px', py: '2px', borderRadius: '20px', bgcolor: 'background.paper', color: 'text.secondary', fontSize: 11, border: '1px solid', borderColor: 'divider' }}>
                Feature permissions
              </Box>
            </Stack>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button size="small" onClick={onClose} sx={{ textTransform: 'none', fontSize: 13 }}>Cancel</Button>
        <Button size="small" variant="contained" disabled={!selectedId} onClick={() => source && onApply(source)} sx={{ textTransform: 'none', fontSize: 13 }}>
          Copy settings
        </Button>
      </DialogActions>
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

// ─── Invite dialog ────────────────────────────────────────────────────────────
function InviteDialog({ open, onClose, partyName }: { open: boolean; onClose: () => void; partyName: string }) {
  const [emails, setEmails] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) { setEmails(''); setMessage(''); setSent(false); }
  }, [open]);

  const handleSend = () => {
    setSent(true);
    setTimeout(onClose, 1400);
  };

  const canSend = emails.trim().length > 0 && !sent;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider' } }}>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 500, pb: 0.5 }}>
        Invite to {partyName}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 2 }}>
          Invitees will receive an email with secure access instructions.
        </Typography>
        <TextField
          autoFocus
          fullWidth
          size="small"
          label="Email addresses"
          placeholder="e.g. alex@firm.com, sam@firm.com"
          value={emails}
          onChange={e => setEmails(e.target.value)}
          helperText="Separate multiple addresses with commas"
          sx={{ mb: 2, '& .MuiInputBase-input': { fontSize: 13 } }}
        />
        <TextField
          fullWidth
          size="small"
          label="Message (optional)"
          placeholder="Add a note for the invitees…"
          multiline
          rows={3}
          value={message}
          onChange={e => setMessage(e.target.value)}
          sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
        />
        {sent && (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 2, px: 1.5, py: 1, borderRadius: 1.5, bgcolor: jade[50], border: `1px solid ${jade[200]}` }}>
            <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12, color: jade[700] }} />
            <Typography sx={{ fontSize: 13, color: jade[700] }}>Invites sent successfully!</Typography>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button size="small" onClick={onClose} sx={{ textTransform: 'none', fontSize: 13 }}>Cancel</Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canSend}
          onClick={handleSend}
          startIcon={<FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 11 }} />}
          sx={{ textTransform: 'none', fontSize: 13 }}
        >
          Send invites
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Browse-mode row (navigate tab) ──────────────────────────────────────────
// Renders one node with expand/collapse chevron (inline children) AND a
// navigate-into affordance (folder name + right chevron).

interface BrowseRowProps {
  node: FolderNode;
  partyId: string;
  isInternal: boolean;
  whatTheySee: boolean;
  depth: number;
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, level: AccessLevel) => void;
  onNavigate: (id: string, label: string) => void;
}

const BROWSE_EXTERNAL_OPTS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden', label: 'Hidden' }, { value: 'view', label: 'View' }, { value: 'download', label: 'Download' },
];
const BROWSE_INTERNAL_OPTS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden', label: 'Hidden' }, { value: 'view', label: 'View' }, { value: 'download', label: 'Download' }, { value: 'manage', label: 'Manage' },
];
const SANDBOX_PERM_OPTS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'hidden', label: 'Hidden' }, { value: 'manage', label: 'Manage' },
];

function BrowseRow({ node, partyId, isInternal, whatTheySee, depth, editMode, pendingChanges, onChangePerm, onNavigate }: BrowseRowProps) {
  const [expanded, setExpanded] = useState(false);
  const isFolder = node.type === 'folder';
  const hasChildren = isFolder && (node.children?.length ?? 0) > 0;
  const rawLevel = (pendingChanges[node.id] ?? node.accessByParty[partyId] ?? 'hidden') as AccessLevel;
  const isHidden = rawLevel === 'hidden';
  const isException = node.hasException && node.accessByParty[partyId] !== 'hidden';
  const isChanged = node.id in pendingChanges;
  const permOptions = isInternal && isFolder ? BROWSE_INTERNAL_OPTS : BROWSE_EXTERNAL_OPTS;

  const visibleChildren = hasChildren
    ? (whatTheySee
        ? (node.children ?? []).filter(c => (pendingChanges[c.id] ?? c.accessByParty[partyId] ?? 'hidden') !== 'hidden')
        : (node.children ?? []))
    : [];

  const badgeStyle = isException
    ? { bgcolor: ruby[50], color: ruby[700] }
    : rawLevel === 'manage'   ? { bgcolor: amethyst[50], color: amethyst[600] }
    : rawLevel === 'download' ? { bgcolor: jade[100],    color: jade[700]     }
    : rawLevel === 'view'     ? { bgcolor: topaz[50],    color: topaz[600]    }
    :                           { bgcolor: moondust[100], color: moondust[500] };
  const badgeLabel = isException ? 'Exception' : rawLevel === 'manage' ? 'Full access' : rawLevel === 'download' ? 'Download' : rawLevel === 'view' ? 'View' : 'Hidden';

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          pl: 2 + depth * 2.5,
          pr: 2,
          py: 0.875,
          minHeight: 40,
          borderBottom: '1px solid',
          borderColor: 'divider',
          opacity: isHidden && !isException ? 0.38 : 1,
          bgcolor: isException ? 'rgba(252,235,235,0.5)' : 'transparent',
          '&:hover': { bgcolor: isException ? 'rgba(252,235,235,0.8)' : 'action.hover' },
          transition: 'background-color 120ms ease-out',
        }}
      >
        {/* Expand / collapse chevron */}
        <Box
          onClick={() => hasChildren && setExpanded(v => !v)}
          sx={{
            width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, mr: 0.5,
            color: 'text.disabled', fontSize: 10,
            cursor: hasChildren ? 'pointer' : 'default',
            visibility: hasChildren ? 'visible' : 'hidden',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 150ms ease-out',
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>

        {/* Icon */}
        <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mr: 0.75 }}>
          {isException
            ? <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 13, color: ruby[700] }} />
            : isFolder
            ? <FontAwesomeIcon icon={faFolder} style={{ fontSize: 13, color: moondust[500] }} />
            : <FontAwesomeIcon icon={faFile} style={{ fontSize: 13, color: moondust[400] }} />}
        </Box>

        {/* Label — folders navigate in on click */}
        {isFolder ? (
          <Typography
            onClick={() => onNavigate(node.id, node.label)}
            sx={{ fontSize: 13, color: isException ? ruby[700] : 'text.primary', flex: 1, minWidth: 0, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
            noWrap
          >
            {node.label}
          </Typography>
        ) : (
          <Typography sx={{ fontSize: 13, color: 'text.secondary', flex: 1, minWidth: 0 }} noWrap>
            {node.label}
          </Typography>
        )}

        {/* Change dot */}
        {isChanged && (
          <Tooltip title="Changed in this session" arrow>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: ruby[700], flexShrink: 0, mx: 1 }} />
          </Tooltip>
        )}

        {/* Permission control */}
        <Box sx={{ flexShrink: 0, ml: 1 }} onClick={e => e.stopPropagation()}>
          {editMode ? (
            <Stack direction="row" spacing={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '20px', overflow: 'hidden' }}>
              {permOptions.map(({ value, label }) => {
                const on = rawLevel === value;
                return (
                  <Box
                    key={value}
                    component="button"
                    onClick={() => onChangePerm(node.id, value)}
                    sx={{
                      fontSize: 11, px: 1.25, py: 0.375, border: 'none',
                      cursor: 'pointer', lineHeight: '18px',
                      bgcolor: on ? 'text.primary' : 'transparent',
                      color: on ? 'background.paper' : 'text.secondary',
                      transition: 'background-color 120ms ease-out, color 120ms ease-out',
                      '&:hover': { bgcolor: on ? 'text.secondary' : 'action.hover' },
                    }}
                  >
                    {label}
                  </Box>
                );
              })}
            </Stack>
          ) : (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: '4px', px: '8px', py: '2px', borderRadius: '20px', fontSize: 11, fontWeight: 400, lineHeight: '16px', whiteSpace: 'nowrap', flexShrink: 0, ...badgeStyle }}>
              {badgeLabel}
            </Box>
          )}
        </Box>

        {/* Right nav chevron for folders */}
        {isFolder && (
          <Box
            onClick={() => onNavigate(node.id, node.label)}
            sx={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, ml: 0.5, cursor: 'pointer', color: 'text.disabled', fontSize: 11, borderRadius: 1, '&:hover': { bgcolor: 'action.hover', color: 'text.secondary' } }}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </Box>
        )}
      </Stack>

      {/* Inline expanded children */}
      {expanded && visibleChildren.map(child => (
        <BrowseRow
          key={child.id}
          node={child}
          partyId={partyId}
          isInternal={isInternal}
          whatTheySee={whatTheySee}
          depth={depth + 1}
          editMode={editMode}
          pendingChanges={pendingChanges}
          onChangePerm={onChangePerm}
          onNavigate={onNavigate}
        />
      ))}
    </Box>
  );
}

// ─── Sandbox browse row ───────────────────────────────────────────────────────
// Amber-tinted row for the Sandbox folder. Internal parties only.
// Only supports Hidden | Manage permissions. No right-nav chevron.

interface SandboxBrowseRowProps {
  node: FolderNode;
  partyId: string;
  depth: number;
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, level: AccessLevel) => void;
}

function SandboxBrowseRow({ node, partyId, depth, editMode, pendingChanges, onChangePerm }: SandboxBrowseRowProps) {
  const [expanded, setExpanded] = useState(depth === 0);
  const isFolder = node.type === 'folder';
  const hasChildren = isFolder && (node.children?.length ?? 0) > 0;
  const rawLevel = (pendingChanges[node.id] ?? node.accessByParty[partyId] ?? 'hidden') as AccessLevel;
  const isChanged = node.id in pendingChanges;
  const badgeStyle = rawLevel === 'manage'
    ? { bgcolor: amethyst[50], color: amethyst[600] }
    : { bgcolor: moondust[100], color: moondust[500] };
  const badgeLabel = rawLevel === 'manage' ? 'Manage' : 'Hidden';

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          pl: 2 + depth * 2.5,
          pr: 2,
          py: 0.875,
          minHeight: 40,
          borderBottom: '1px solid',
          borderColor: amber[200],
          bgcolor: amber[50],
          '&:hover': { bgcolor: amber[100] },
          transition: 'background-color 120ms ease-out',
        }}
      >
        {/* Expand/collapse chevron */}
        <Box
          onClick={() => hasChildren && setExpanded(v => !v)}
          sx={{
            width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, mr: 0.5,
            color: amber[600], fontSize: 10,
            cursor: hasChildren ? 'pointer' : 'default',
            visibility: hasChildren ? 'visible' : 'hidden',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 150ms ease-out',
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>

        {/* Icon */}
        <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mr: 0.75 }}>
          <FontAwesomeIcon
            icon={isFolder ? faFolder : faFile}
            style={{ fontSize: 13, color: amber[600] }}
          />
        </Box>

        {/* Label */}
        <Typography sx={{ fontSize: 13, fontWeight: depth === 0 ? 500 : 400, color: amber[800], flex: 1, minWidth: 0 }} noWrap>
          {node.label}
        </Typography>

        {/* Change dot */}
        {isChanged && (
          <Tooltip title="Changed in this session" arrow>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: ruby[700], flexShrink: 0, mx: 1 }} />
          </Tooltip>
        )}

        {/* Permission control — Hidden | Manage only */}
        <Box sx={{ flexShrink: 0, ml: 1 }} onClick={e => e.stopPropagation()}>
          {editMode ? (
            <Stack direction="row" spacing={0} sx={{ border: '1px solid', borderColor: amber[300], borderRadius: '20px', overflow: 'hidden' }}>
              {SANDBOX_PERM_OPTS.map(({ value, label }) => {
                const on = rawLevel === value;
                return (
                  <Box
                    key={value}
                    component="button"
                    onClick={() => onChangePerm(node.id, value)}
                    sx={{
                      fontSize: 11, px: 1.25, py: 0.375, border: 'none',
                      cursor: 'pointer', lineHeight: '18px',
                      bgcolor: on ? amber[700] : 'transparent',
                      color: on ? 'white' : amber[700],
                      transition: 'background-color 120ms ease-out, color 120ms ease-out',
                      '&:hover': { bgcolor: on ? amber[800] : amber[100] },
                    }}
                  >
                    {label}
                  </Box>
                );
              })}
            </Stack>
          ) : (
            <Box component="span" sx={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              px: '8px', py: '2px', borderRadius: '20px',
              fontSize: 11, fontWeight: 400, lineHeight: '16px',
              whiteSpace: 'nowrap', flexShrink: 0, ...badgeStyle,
            }}>
              {badgeLabel}
            </Box>
          )}
        </Box>
      </Stack>

      {/* Inline expanded children */}
      {expanded && node.children?.map(child => (
        <SandboxBrowseRow
          key={child.id}
          node={child}
          partyId={partyId}
          depth={depth + 1}
          editMode={editMode}
          pendingChanges={pendingChanges}
          onChangePerm={onChangePerm}
        />
      ))}
    </Box>
  );
}

// ─── Deep search ─────────────────────────────────────────────────────────────
// Flattens the entire folder tree and returns every matching node with full
// ancestor breadcrumb context and its top-level section for grouping.

interface SearchResult {
  node: FolderNode;
  path: string[];       // ancestor labels (empty for top-level nodes)
  sectionId: string;    // top-level section id
  sectionLabel: string; // top-level section label
}

function deepSearch(
  nodes: FolderNode[],
  query: string,
  ancestors: string[] = [],
  sectionId = '',
  sectionLabel = '',
): SearchResult[] {
  const q = query.toLowerCase();
  const results: SearchResult[] = [];
  for (const node of nodes) {
    const isTopLevel = ancestors.length === 0;
    const sid    = isTopLevel ? node.id    : sectionId;
    const slabel = isTopLevel ? node.label : sectionLabel;
    if (node.label.toLowerCase().includes(q)) {
      results.push({ node, path: ancestors, sectionId: sid, sectionLabel: slabel });
    }
    if (node.children?.length) {
      results.push(...deepSearch(node.children, query, [...ancestors, node.label], sid, slabel));
    }
  }
  return results;
}

// ─── Search result row ────────────────────────────────────────────────────────

interface SearchResultRowProps {
  result: SearchResult;
  partyId: string;
  isInternal: boolean;
  editMode: boolean;
  pendingChanges: Record<string, AccessLevel>;
  onChangePerm: (nodeId: string, level: AccessLevel) => void;
  onNavigate: (id: string, label: string) => void;
}

function SearchResultRow({ result, partyId, isInternal, editMode, pendingChanges, onChangePerm, onNavigate }: SearchResultRowProps) {
  const { node, path } = result;
  const isFolder  = node.type === 'folder';
  const rawLevel  = (pendingChanges[node.id] ?? node.accessByParty[partyId] ?? 'hidden') as AccessLevel;
  const isHidden  = rawLevel === 'hidden';
  const isException = node.hasException && node.accessByParty[partyId] !== 'hidden';
  const isChanged = node.id in pendingChanges;
  const permOptions = isInternal && isFolder ? BROWSE_INTERNAL_OPTS : BROWSE_EXTERNAL_OPTS;

  const badgeStyle = isException
    ? { bgcolor: ruby[50],     color: ruby[700]     }
    : rawLevel === 'manage'   ? { bgcolor: amethyst[50], color: amethyst[600] }
    : rawLevel === 'download' ? { bgcolor: jade[100],    color: jade[700]     }
    : rawLevel === 'view'     ? { bgcolor: topaz[50],    color: topaz[600]    }
    :                           { bgcolor: moondust[100], color: moondust[500] };
  const badgeLabel = isException ? 'Exception'
    : rawLevel === 'manage'   ? 'Full access'
    : rawLevel === 'download' ? 'Download'
    : rawLevel === 'view'     ? 'View'
    : 'Hidden';

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        px: 2, py: 0.875, minHeight: 44,
        borderBottom: '1px solid', borderColor: 'divider',
        opacity: isHidden && !isException ? 0.45 : 1,
        bgcolor: isException ? 'rgba(252,235,235,0.5)' : 'transparent',
        '&:hover': { bgcolor: isException ? 'rgba(252,235,235,0.8)' : 'action.hover' },
        transition: 'background-color 120ms ease-out',
      }}
    >
      {/* Icon */}
      <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mr: 1 }}>
        {isException
          ? <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 13, color: ruby[700] }} />
          : isFolder
          ? <FontAwesomeIcon icon={faFolder} style={{ fontSize: 13, color: moondust[500] }} />
          : <FontAwesomeIcon icon={faFile}   style={{ fontSize: 13, color: moondust[400] }} />}
      </Box>

      {/* Name + breadcrumb path */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 13, fontWeight: isFolder ? 500 : 400, color: isException ? ruby[700] : 'text.primary', lineHeight: '18px' }}
          noWrap
        >
          {node.label}
        </Typography>
        {path.length > 0 && (
          <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '15px' }} noWrap>
            {path.join(' › ')}
          </Typography>
        )}
      </Box>

      {/* Change dot */}
      {isChanged && (
        <Tooltip title="Changed in this session" arrow>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: ruby[700], flexShrink: 0, mx: 1 }} />
        </Tooltip>
      )}

      {/* Permission control */}
      <Box sx={{ flexShrink: 0, ml: 1 }} onClick={e => e.stopPropagation()}>
        {editMode ? (
          <Stack direction="row" spacing={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '20px', overflow: 'hidden' }}>
            {permOptions.map(({ value, label }) => {
              const on = rawLevel === value;
              return (
                <Box
                  key={value}
                  component="button"
                  onClick={() => onChangePerm(node.id, value)}
                  sx={{
                    fontSize: 11, px: 1.25, py: 0.375, border: 'none',
                    cursor: 'pointer', lineHeight: '18px',
                    bgcolor: on ? 'text.primary' : 'transparent',
                    color: on ? 'background.paper' : 'text.secondary',
                    transition: 'background-color 120ms ease-out, color 120ms ease-out',
                    '&:hover': { bgcolor: on ? 'text.secondary' : 'action.hover' },
                  }}
                >
                  {label}
                </Box>
              );
            })}
          </Stack>
        ) : (
          <Box
            component="span"
            sx={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              px: '8px', py: '2px', borderRadius: '20px',
              fontSize: 11, fontWeight: 400, lineHeight: '16px',
              whiteSpace: 'nowrap', flexShrink: 0, ...badgeStyle,
            }}
          >
            {badgeLabel}
          </Box>
        )}
      </Box>

      {/* Navigate into (folders only) — clears search and drills into that level */}
      {isFolder && (
        <Tooltip title="Browse this folder" arrow placement="left">
          <Box
            onClick={() => onNavigate(node.id, node.label)}
            sx={{
              width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, ml: 0.5, cursor: 'pointer', color: 'text.disabled', fontSize: 11,
              borderRadius: 1, '&:hover': { bgcolor: 'action.hover', color: 'text.secondary' },
            }}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </Box>
        </Tooltip>
      )}
    </Stack>
  );
}

// ─── Root-level utilities ─────────────────────────────────────────────────────

/** Collect every node id in the tree, at all depths. */
function getAllNodeIds(nodes: FolderNode[]): string[] {
  const ids: string[] = [];
  const collect = (ns: FolderNode[]) => {
    for (const n of ns) {
      ids.push(n.id);
      if (n.children) collect(n.children);
    }
  };
  collect(nodes);
  return ids;
}

/** Compute what the root row should display for a party.
 *  Returns the level if all nodes agree, or 'mixed' if they differ. */
type RootLevel = AccessLevel | 'mixed';
function computeRootLevel(nodes: FolderNode[], partyId: string, pendingChanges: Record<string, AccessLevel>): RootLevel {
  const levels = new Set<AccessLevel>();
  const collect = (ns: FolderNode[]) => {
    for (const n of ns) {
      levels.add((pendingChanges[n.id] ?? n.accessByParty[partyId] ?? 'hidden') as AccessLevel);
      if (n.children) collect(n.children);
    }
  };
  collect(nodes);
  if (levels.size === 1) return [...levels][0];
  return 'mixed';
}

// ─── Root row component ───────────────────────────────────────────────────────

interface RootRowProps {
  level: RootLevel;
  editMode: boolean;
  isInternal: boolean;
  onChangePerm: (level: AccessLevel) => void;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

function RootRow({ level, editMode, isInternal, onChangePerm, expanded = true, onToggleExpand }: RootRowProps) {
  const permOptions = isInternal ? BROWSE_INTERNAL_OPTS : BROWSE_EXTERNAL_OPTS;

  const badgeStyle: { bgcolor: string; color: string } =
      level === 'mixed'    ? { bgcolor: amber[50],    color: amber[700]    }
    : level === 'manage'   ? { bgcolor: amethyst[50], color: amethyst[600] }
    : level === 'download' ? { bgcolor: jade[100],    color: jade[700]     }
    : level === 'view'     ? { bgcolor: topaz[50],    color: topaz[600]    }
    :                        { bgcolor: moondust[100], color: moondust[500] };

  const badgeLabel =
      level === 'mixed'    ? 'Mixed'
    : level === 'manage'   ? 'Full access'
    : level === 'download' ? 'Download'
    : level === 'view'     ? 'View'
    : 'Hidden';

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        px: 2, py: 0.875, minHeight: 44,
        bgcolor: 'background.default',
        borderBottom: '2px solid',
        borderColor: 'divider',
      }}
    >
      {/* Collapse chevron (or spacer when no handler) */}
      {onToggleExpand ? (
        <Box
          onClick={onToggleExpand}
          sx={{
            width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, mr: 0.5, cursor: 'pointer',
            color: 'text.disabled', fontSize: 10,
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 150ms ease-out',
          }}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </Box>
      ) : (
        <Box sx={{ width: 20, flexShrink: 0, mr: 0.5 }} />
      )}

      {/* Root folder-tree icon */}
      <Tooltip title="Setting this permission cascades to every folder and document below" arrow placement="top">
        <Box sx={{ width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mr: 0.75 }}>
          <FontAwesomeIcon icon={faBoxArchive} style={{ fontSize: 13, color: moondust[600] }} />
        </Box>
      </Tooltip>

      {/* Label */}
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', flex: 1, minWidth: 0 }} noWrap>
        File room
      </Typography>

      {/* Cascade hint */}
      <Typography sx={{ fontSize: 11, color: 'text.disabled', mr: 1.5, flexShrink: 0, userSelect: 'none' }}>
        sets all ↓
      </Typography>

      {/* Permission control */}
      <Box sx={{ flexShrink: 0 }} onClick={e => e.stopPropagation()}>
        {editMode ? (
          <Stack direction="row" spacing={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '20px', overflow: 'hidden' }}>
            {permOptions.map(({ value, label }) => {
              const on = level === value;
              return (
                <Box
                  key={value}
                  component="button"
                  onClick={() => onChangePerm(value)}
                  sx={{
                    fontSize: 11, px: 1.25, py: 0.375, border: 'none',
                    cursor: 'pointer', lineHeight: '18px',
                    bgcolor: on ? 'text.primary' : 'transparent',
                    color: on ? 'background.paper' : 'text.secondary',
                    transition: 'background-color 120ms ease-out, color 120ms ease-out',
                    '&:hover': { bgcolor: on ? 'text.secondary' : 'action.hover' },
                  }}
                >
                  {label}
                </Box>
              );
            })}
          </Stack>
        ) : (
          <Box
            component="span"
            sx={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              px: '8px', py: '2px', borderRadius: '20px',
              fontSize: 11, fontWeight: 400, lineHeight: '16px',
              whiteSpace: 'nowrap', flexShrink: 0, ...badgeStyle,
            }}
          >
            {badgeLabel}
          </Box>
        )}
      </Box>
    </Stack>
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
  const [inviteOpen, setInviteOpen] = useState(false);
  const [hideHiddenFeatures, setHideHiddenFeatures] = useState(false);

  const handleFeatureToggle = (id: string) => {
    setFeatureState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyFrom = (_sourceParty: Party) => {
    // Prototype: simulate copy by resetting feature state to defaults of source
    setFeatureState(defaultFeatures(_sourceParty));
    setCopyFromOpen(false);
  };

  const handleDuplicate = (_name: string) => {
    // Prototype: acknowledge only — production would create a new party record
    setDuplicateOpen(false);
  };
  const [pendingChanges, setPendingChanges] = useState<Record<string, AccessLevel>>({});
  const [folderSearch, setFolderSearch] = useState('');
  const [whatTheySee, setWhatTheySee] = useState(false);
  const [fileRoomExpanded, setFileRoomExpanded] = useState(true);

  // Folder navigation state — mirrors MatrixTable nav
  type NavState = { folderId: string | null; label: string; path: string[] };
  const [navStack, setNavStack] = useState<NavState[]>([{ folderId: null, label: 'File room', path: [] }]);
  const [navIndex, setNavIndex] = useState(0);

  const currentNav = navStack[navIndex];
  const canNavBack = navIndex > 0;
  const canNavForward = navIndex < navStack.length - 1;

  const getFolderChildren = (parentId: string | null): FolderNode[] => {
    if (parentId === null) return FOLDER_TREE;
    const find = (nodes: FolderNode[]): FolderNode | null => {
      for (const n of nodes) {
        if (n.id === parentId) return n;
        if (n.children) { const r = find(n.children); if (r) return r; }
      }
      return null;
    };
    return find(FOLDER_TREE)?.children ?? [];
  };

  const handleFolderNavigate = (id: string, label: string) => {
    const newNav: NavState = { folderId: id, label, path: [...currentNav.path, currentNav.label] };
    const newStack = [...navStack.slice(0, navIndex + 1), newNav];
    setNavStack(newStack);
    setNavIndex(newStack.length - 1);
  };

  const handleNavBack = () => { if (canNavBack) setNavIndex((i) => i - 1); };
  const handleNavForward = () => { if (canNavForward) setNavIndex((i) => i + 1); };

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

  /** Cascade a single permission level to every node in the entire tree. */
  const handleRootPermChange = (level: AccessLevel) => {
    const allIds = getAllNodeIds(FOLDER_TREE);
    setPendingChanges(prev => ({ ...prev, ...Object.fromEntries(allIds.map(id => [id, level])) }));
  };

  const rootLevel = computeRootLevel(FOLDER_TREE, party.id, pendingChanges);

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
            Teams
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
          Copy access &amp; features from…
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
            {/* Header row: nav + search + edit controls */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
              {/* Left: back/forward + current folder label */}
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Box
                  component="button"
                  onClick={handleNavBack}
                  disabled={!canNavBack}
                  sx={{ width: 24, height: 24, border: 'none', background: 'none', cursor: canNavBack ? 'pointer' : 'default', opacity: canNavBack ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, fontSize: 11, color: 'text.secondary', '&:hover': { bgcolor: canNavBack ? 'action.hover' : 'transparent' } }}
                >
                  <FontAwesomeIcon icon={faChevronRight} style={{ transform: 'rotate(180deg)' }} />
                </Box>
                <Box
                  component="button"
                  onClick={handleNavForward}
                  disabled={!canNavForward}
                  sx={{ width: 24, height: 24, border: 'none', background: 'none', cursor: canNavForward ? 'pointer' : 'default', opacity: canNavForward ? 1 : 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 1, fontSize: 11, color: 'text.secondary', '&:hover': { bgcolor: canNavForward ? 'action.hover' : 'transparent' } }}
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '16px' }}>
                    {currentNav.label}
                  </Typography>
                  {currentNav.path.length > 0 && (
                    <Typography sx={{ fontSize: 10, color: 'text.disabled', lineHeight: '14px' }}>
                      {currentNav.path.join(' › ')} › {currentNav.label}
                    </Typography>
                  )}
                </Box>
              </Stack>

              {/* Right: what they see toggle + search + edit controls */}
              <Stack direction="row" spacing={1} alignItems="center">
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={whatTheySee}
                      onChange={e => setWhatTheySee(e.target.checked)}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: 12, color: whatTheySee ? 'text.primary' : 'text.secondary', userSelect: 'none' }}>
                      What they see
                    </Typography>
                  }
                  labelPlacement="end"
                  sx={{ mx: 0, gap: 0.25 }}
                />
                <TextField
                  size="small"
                  placeholder="Search all folders & documents…"
                  value={folderSearch}
                  onChange={(e) => { setFolderSearch(e.target.value); if (e.target.value) { setNavStack([{ folderId: null, label: 'File room', path: [] }]); setNavIndex(0); } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12, color: 'inherit' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 220, '& .MuiInputBase-root': { fontSize: 12, height: 30 }, '& .MuiInputBase-input': { py: 0 } }}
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

            {/* Folder rows — search mode: deep flattened results grouped by section; browse mode: current level */}
            {folderSearch ? (
              (() => {
                const allResults = deepSearch(FOLDER_TREE, folderSearch);
                const results = whatTheySee
                  ? allResults.filter(r => (pendingChanges[r.node.id] ?? r.node.accessByParty[party.id] ?? 'hidden') !== 'hidden')
                  : allResults;

                if (results.length === 0) {
                  return (
                    <Box sx={{ py: 4, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
                      No matches for "{folderSearch}"
                    </Box>
                  );
                }

                // Group results by top-level section, preserving encounter order
                const sectionOrder: string[] = [];
                const grouped = new Map<string, { label: string; items: typeof results }>();
                for (const r of results) {
                  if (!grouped.has(r.sectionId)) {
                    sectionOrder.push(r.sectionId);
                    grouped.set(r.sectionId, { label: r.sectionLabel, items: [] });
                  }
                  grouped.get(r.sectionId)!.items.push(r);
                }

                return (
                  <Box>
                    {/* Result summary bar */}
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 0.875, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                        <strong>{results.length}</strong> result{results.length !== 1 ? 's' : ''} across{' '}
                        <strong>{sectionOrder.length}</strong> section{sectionOrder.length !== 1 ? 's' : ''}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>·</Typography>
                      <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>
                        click <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 10 }} /> to browse a folder
                      </Typography>
                    </Stack>

                    {/* Results grouped by section */}
                    {sectionOrder.map(sid => {
                      const section = grouped.get(sid)!;
                      return (
                        <Box key={sid}>
                          {/* Section header */}
                          <Box sx={{ px: 2, py: 0.625, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                              {section.label}
                            </Typography>
                          </Box>
                          {section.items.map(result => (
                            <SearchResultRow
                              key={result.node.id}
                              result={result}
                              partyId={party.id}
                              isInternal={party.side === 'internal'}
                              editMode={editMode}
                              pendingChanges={pendingChanges}
                              onChangePerm={handleChangePerm}
                              onNavigate={(id, label) => {
                                setFolderSearch('');
                                handleFolderNavigate(id, label);
                              }}
                            />
                          ))}
                        </Box>
                      );
                    })}
                  </Box>
                );
              })()
            ) : (
              (() => {
                const allRows = getFolderChildren(currentNav.folderId);
                const rows = whatTheySee
                  ? allRows.filter(n => (pendingChanges[n.id] ?? n.accessByParty[party.id] ?? 'hidden') !== 'hidden')
                  : allRows;
                return (
                  <Box>
                    {/* Sandbox — internal parties only, top level only */}
                    {currentNav.folderId === null && party.side === 'internal' && (
                      <SandboxBrowseRow
                        node={SANDBOX_FOLDER}
                        partyId={party.id}
                        depth={0}
                        editMode={editMode}
                        pendingChanges={pendingChanges}
                        onChangePerm={handleChangePerm}
                      />
                    )}

                    {/* Root row — only visible at the top level (not inside a subfolder) */}
                    {currentNav.folderId === null && (
                      <RootRow
                        level={rootLevel}
                        editMode={editMode}
                        isInternal={party.side === 'internal'}
                        onChangePerm={handleRootPermChange}
                        expanded={fileRoomExpanded}
                        onToggleExpand={() => setFileRoomExpanded(v => !v)}
                      />
                    )}

                    {/* Folder rows — hidden when file room is collapsed at top level */}
                    {(currentNav.folderId !== null || fileRoomExpanded) && (
                      rows.length === 0 ? (
                        <Box sx={{ py: 4, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
                          No items in this folder
                        </Box>
                      ) : (
                        rows.map(node => (
                          <BrowseRow
                            key={node.id}
                            node={node}
                            partyId={party.id}
                            isInternal={party.side === 'internal'}
                            whatTheySee={whatTheySee}
                            depth={0}
                            editMode={editMode}
                            pendingChanges={pendingChanges}
                            onChangePerm={handleChangePerm}
                            onNavigate={handleFolderNavigate}
                          />
                        ))
                      )
                    )}
                  </Box>
                );
              })()
            )}
          </Paper>
        </>
      )}

      {/* People tab content */}
      {detailTab === 'people' && (
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>Members</Typography>
            <Button
              size="small"
              variant="contained"
              startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 11 }} />}
              onClick={() => setInviteOpen(true)}
              sx={{ textTransform: 'none', fontSize: 12 }}
            >
              Invite
            </Button>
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

      <CopyFromDialog
        open={copyFromOpen}
        onClose={() => setCopyFromOpen(false)}
        currentPartyId={party.id}
        onApply={handleCopyFrom}
      />

      <DuplicateDialog
        open={duplicateOpen}
        onClose={() => setDuplicateOpen(false)}
        sourceName={party.label}
        onApply={handleDuplicate}
      />

      <InviteDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        partyName={party.label}
      />

    </Box>
  );
}
