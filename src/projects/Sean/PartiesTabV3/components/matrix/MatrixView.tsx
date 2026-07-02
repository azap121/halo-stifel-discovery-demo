import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import type { AccessLevel } from '../mockData';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDownToLine,
  faCheck,
  faMagnifyingGlass,
  faPlus,
  faTableColumns,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { amethyst, amber, jade, moondust, ruby, topaz } from '~/theme/halo/theme';
import { MatrixTable } from './MatrixTable';
import { DraftView } from './DraftView';
import type { Party } from '../mockData';
import { FOLDER_TREE, PARTIES } from '../mockData';

type MatrixViewMode = 'matrix' | 'draft';

// ─── Preset definitions ───────────────────────────────────────────────────────

interface Preset {
  id: string;
  label: string;
  color: string;
  ids: Set<string>;
}

const PRESETS: Preset[] = [
  {
    id: 'external',
    label: 'External parties',
    color: amethyst[400],
    ids: new Set(PARTIES.filter((p) => p.side === 'external').map((p) => p.id)),
  },
  {
    id: 'internal',
    label: 'Internal teams',
    color: jade[500],
    ids: new Set(PARTIES.filter((p) => p.side === 'internal').map((p) => p.id)),
  },
  {
    id: 'bidders',
    label: 'Bidders only',
    color: topaz[500],
    ids: new Set(PARTIES.filter((p) => p.label.toLowerCase().startsWith('bidder')).map((p) => p.id)),
  },
  {
    id: 'advisors',
    label: 'Advisors & counsel',
    color: amber[500],
    ids: new Set(
      PARTIES.filter((p) =>
        ['Financial advisors', 'Legal counsel', 'Debt advisor'].includes(p.label)
      ).map((p) => p.id)
    ),
  },
];

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const id of a) if (!b.has(id)) return false;
  return true;
}

// ─── Select Teams dialog ──────────────────────────────────────────────────────

interface SelectTeamsDialogProps {
  open: boolean;
  initial: Set<string>;
  onApply: (selected: Set<string>) => void;
  onClose: () => void;
}

// Colors to cycle through for user-created presets
const CUSTOM_PRESET_COLORS = [ruby[400], moondust[400], topaz[500], jade[500], amber[500]];

function SelectTeamsDialog({ open, initial, onApply, onClose }: SelectTeamsDialogProps) {
  const [draft, setDraft] = useState<Set<string>>(new Set(initial));
  const [search, setSearch] = useState('');
  const [localPresets, setLocalPresets] = useState<Preset[]>(PRESETS);
  const [savingPreset, setSavingPreset] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDraft(new Set(initial));
      setSearch('');
      setSavingPreset(false);
      setNewPresetName('');
    }
  }, [open]);

  useEffect(() => {
    if (savingPreset) nameInputRef.current?.focus();
  }, [savingPreset]);

  const filteredParties = useMemo(() => {
    if (!search) return PARTIES;
    const q = search.toLowerCase();
    return PARTIES.filter(p => p.label.toLowerCase().includes(q) || p.function.toLowerCase().includes(q));
  }, [search]);

  const toggle = (id: string) => {
    setDraft((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const activePresetId = localPresets.find((pr) => setsEqual(pr.ids, draft))?.id ?? null;
  // Save is enabled when user has a non-empty custom selection that doesn't match any preset
  const canSave = draft.size > 0 && activePresetId === null;

  const handleConfirmPreset = () => {
    const name = newPresetName.trim();
    if (!name) return;
    const customCount = localPresets.length - PRESETS.length;
    setLocalPresets((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: name,
        color: CUSTOM_PRESET_COLORS[customCount % CUSTOM_PRESET_COLORS.length],
        ids: new Set(draft),
      },
    ]);
    setNewPresetName('');
    setSavingPreset(false);
  };

  const SectionLabel = ({ label }: { label: string }) => (
    <Typography sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.75 }}>
      {label}
    </Typography>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { maxHeight: '78vh' } }}>
      <DialogTitle sx={{ pb: 1.5, px: 3 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Typography sx={{ fontSize: 15, fontWeight: 600, color: 'text.primary', flex: 1 }}>Select teams</Typography>
          <Box component="button" onClick={onClose} sx={{ border: 'none', background: 'none', cursor: 'pointer', color: 'text.secondary', fontSize: 14, display: 'flex', alignItems: 'center', p: 0.5 }}>
            <FontAwesomeIcon icon={faXmark} />
          </Box>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ p: 0, display: 'flex', overflow: 'hidden' }}>

        {/* LEFT ─ Search + Team list */}
        <Box sx={{ flex: 1, minWidth: 0, py: 2, px: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Clear / Select all — above search */}
          <Stack direction="row" spacing={0.5} sx={{ mb: 1 }}>
            <Button size="small" variant="text" onClick={() => setDraft(new Set())} disabled={draft.size === 0} sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', minWidth: 0, px: 0.75 }}>
              Clear
            </Button>
            <Button size="small" variant="text" onClick={() => setDraft(new Set(PARTIES.map(p => p.id)))} disabled={draft.size === PARTIES.length} sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', minWidth: 0, px: 0.75 }}>
              Select all
            </Button>
          </Stack>

          {/* Search */}
          <TextField
            size="small"
            placeholder="Search teams…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12, color: 'var(--mui-palette-text-disabled)' }} />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <Box component="button" onClick={() => setSearch('')} sx={{ border: 'none', background: 'none', cursor: 'pointer', color: 'text.disabled', display: 'flex', p: 0 }}>
                    <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                  </Box>
                </InputAdornment>
              ) : undefined,
            }}
            sx={{ mb: 0.5, '& .MuiInputBase-input': { fontSize: 13 } }}
            fullWidth
          />

          {/* Team list */}
          <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, mx: -0.5, px: 0.5 }}>
            {filteredParties.length === 0 ? (
              <Typography sx={{ fontSize: 13, color: 'text.disabled', py: 2, textAlign: 'center' }}>No teams match</Typography>
            ) : filteredParties.map((p) => (
              <Box
                key={p.id}
                onClick={() => toggle(p.id)}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 0.5, py: 0.625, borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Checkbox
                  size="small"
                  checked={draft.has(p.id)}
                  onChange={() => toggle(p.id)}
                  onClick={(e) => e.stopPropagation()}
                  sx={{ p: 0.25, color: 'text.disabled', '&.Mui-checked': { color: amethyst[600] } }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: '18px' }} noWrap>{p.label}</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '16px' }}>
                    {p.function} · {p.memberCount} {p.memberCount === 1 ? 'member' : 'members'}
                  </Typography>
                </Box>
                <Box component="span" sx={{ fontSize: 10, px: '6px', py: '1px', borderRadius: '10px', bgcolor: p.side === 'external' ? amethyst[50] : moondust[100], color: p.side === 'external' ? amethyst[600] : moondust[500], flexShrink: 0 }}>
                  {p.side}
                </Box>
              </Box>
            ))}
          </Box>

        </Box>

        {/* Vertical divider */}
        <Divider orientation="vertical" flexItem />

        {/* RIGHT ─ Presets */}
        <Box sx={{ width: 200, flexShrink: 0, py: 2, px: 1.5, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <SectionLabel label="Presets" />

          {localPresets.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <Box
                key={preset.id}
                onClick={() => setDraft(new Set(preset.ids))}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1,
                  py: 0.75,
                  borderRadius: 1,
                  cursor: 'pointer',
                  bgcolor: isActive ? amethyst[50] : 'transparent',
                  border: '1px solid',
                  borderColor: isActive ? amethyst[200] : 'transparent',
                  mb: 0.25,
                  transition: 'background-color 120ms ease-out, border-color 120ms ease-out',
                  '&:hover': { bgcolor: isActive ? amethyst[50] : 'action.hover' },
                }}
              >
                <Typography sx={{ fontSize: 13, color: isActive ? amethyst[700] : 'text.primary', flex: 1, lineHeight: '18px', fontWeight: isActive ? 500 : 400 }} noWrap>
                  {preset.label}
                </Typography>
                {isActive
                  ? <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10, color: amethyst[600] }} />
                  : <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>{preset.ids.size}</Typography>
                }
              </Box>
            );
          })}

          <Box sx={{ flex: 1 }} />
          <Divider sx={{ my: 1, mx: -1.5 }} />

          {/* Save as preset — inline field when active */}
          {savingPreset ? (
            <Stack direction="row" alignItems="center" gap={0.5} sx={{ px: 0.5 }}>
              <TextField
                inputRef={nameInputRef}
                size="small"
                placeholder="Preset name…"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConfirmPreset();
                  if (e.key === 'Escape') { setSavingPreset(false); setNewPresetName(''); }
                }}
                sx={{ flex: 1, '& .MuiInputBase-input': { fontSize: 12, py: '5px' } }}
              />
              <Tooltip title="Save">
                <span>
                  <IconButton size="small" onClick={handleConfirmPreset} disabled={!newPresetName.trim()} sx={{ color: amethyst[600], p: '4px' }}>
                    <FontAwesomeIcon icon={faCheck} style={{ fontSize: 11 }} />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Cancel">
                <IconButton size="small" onClick={() => { setSavingPreset(false); setNewPresetName(''); }} sx={{ color: 'text.disabled', p: '4px' }}>
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          ) : (
            <Tooltip title={!canSave ? 'Selection already matches a preset' : ''} placement="left">
              <Box
                onClick={canSave ? () => setSavingPreset(true) : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1,
                  py: 0.75,
                  borderRadius: 1,
                  cursor: canSave ? 'pointer' : 'default',
                  opacity: canSave ? 1 : 0.35,
                  '&:hover': canSave ? { bgcolor: 'action.hover' } : {},
                }}
              >
                <FontAwesomeIcon icon={faPlus} style={{ fontSize: 10, color: 'var(--mui-palette-text-secondary)', width: 7 }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  Save as preset…
                </Typography>
              </Box>
            </Tooltip>
          )}
        </Box>
      </DialogContent>

      <Divider />
      <DialogActions sx={{ px: 3, pb: 2, pt: 1.5, gap: 1 }}>
        <Button size="small" variant="outlined" onClick={onClose} sx={{ textTransform: 'none', fontSize: 12 }}>
          Cancel
        </Button>
        <Button size="small" variant="contained" disabled={draft.size === 0} onClick={() => onApply(draft)} sx={{ textTransform: 'none', fontSize: 12 }}>
          Apply ({draft.size})
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────

export function MatrixView() {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('matrix');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(PARTIES.filter((p) => p.side === 'external').map((p) => p.id))
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [folderSearch, setFolderSearch] = useState('');
  const [pendingChanges, setPendingChanges] = useState<Record<string, AccessLevel>>({});

  const handleChangePerm = (nodeId: string, partyId: string, level: AccessLevel) => {
    setPendingChanges((prev) => ({ ...prev, [`${nodeId}-${partyId}`]: level }));
  };

  const handleSave = () => { setPendingChanges({}); setEditMode(false); };
  const handleCancel = () => { setPendingChanges({}); setEditMode(false); };

  const displayParties = PARTIES.filter((p) => selectedIds.has(p.id));
  const overflowCount = PARTIES.length - selectedIds.size;

  if (viewMode === 'draft') {
    return <DraftView onBack={() => setViewMode('matrix')} />;
  }

  return (
    <Box>
      {/* Toolbar */}
      <Stack direction="row" alignItems="center" sx={{ mb: 2.5, gap: 0.75 }}>

        {/* Select Teams button */}
        <Button
          size="small"
          variant="outlined"
          startIcon={<FontAwesomeIcon icon={faTableColumns} style={{ fontSize: 11 }} />}
          onClick={() => setDialogOpen(true)}
          sx={{
            textTransform: 'none',
            fontSize: 12,
            color: 'text.secondary',
            borderColor: 'divider',
            gap: 0.25,
            '&:hover': { borderColor: amethyst[300], color: amethyst[700] },
          }}
        >
          Select teams
          {selectedIds.size > 0 && (
            <Box
              component="span"
              sx={{
                ml: 0.5,
                px: '6px',
                py: '1px',
                borderRadius: '10px',
                bgcolor: amethyst[100],
                color: amethyst[700],
                fontSize: 11,
                fontWeight: 500,
                lineHeight: '16px',
              }}
            >
              {selectedIds.size}
            </Box>
          )}
        </Button>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* Edit access toggle */}
        <FormControlLabel
          control={
            <Switch
              checked={editMode}
              onChange={(e) => {
                setEditMode(e.target.checked);
                if (!e.target.checked) handleCancel();
              }}
              size="small"
            />
          }
          label={
            <Typography
              sx={{
                fontSize: 12,
                color: editMode ? 'text.primary' : 'text.secondary',
                fontWeight: editMode ? 500 : 400,
              }}
            >
              Edit access
            </Typography>
          }
          sx={{ mx: 0 }}
        />

        <Box sx={{ flex: 1, minWidth: 8 }} />

        {/* Cancel / Save pending changes */}
        {editMode && (
          <>
            <Button
              size="small"
              variant="outlined"
              onClick={handleCancel}
              sx={{ textTransform: 'none', fontSize: 12 }}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={handleSave}
              sx={{ textTransform: 'none', fontSize: 12 }}
            >
              Save changes
            </Button>
          </>
        )}

        <Button
          size="small"
          variant="outlined"
          startIcon={<FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 12 }} />}
          onClick={() => {}}
          sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', borderColor: 'divider' }}
        >
          Export
        </Button>

        <Button
          size="small"
          variant="outlined"
          onClick={() => setViewMode('draft')}
          sx={{
            textTransform: 'none',
            fontSize: 12,
            color: amethyst[700],
            borderColor: amethyst[200],
          }}
        >
          Draft
        </Button>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* Search — far right */}
        <TextField
          size="small"
          placeholder="Search files & folders…"
          value={folderSearch}
          onChange={(e) => setFolderSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12, color: 'var(--mui-palette-text-disabled)' }} />
              </InputAdornment>
            ),
            endAdornment: folderSearch ? (
              <InputAdornment position="end">
                <Box component="button" onClick={() => setFolderSearch('')} sx={{ border: 'none', background: 'none', cursor: 'pointer', color: 'text.disabled', display: 'flex', p: 0 }}>
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                </Box>
              </InputAdornment>
            ) : undefined,
          }}
          sx={{ width: 200, '& .MuiInputBase-root': { fontSize: 12, height: 30 }, '& .MuiInputBase-input': { py: 0 } }}
        />
      </Stack>

      {/* Matrix table */}
      {displayParties.length === 0 ? (
        <Box sx={{ py: 6, textAlign: 'center', color: 'text.disabled', fontSize: 13 }}>
          Select at least one team to compare
        </Box>
      ) : (
        <MatrixTable
          parties={displayParties}
          showDocuments={true}
          rootFolders={FOLDER_TREE}
          editMode={editMode}
          pendingChanges={pendingChanges}
          onChangePerm={handleChangePerm}
          overflowCount={overflowCount}
          folderSearch={folderSearch}
        />
      )}

      <SelectTeamsDialog
        open={dialogOpen}
        initial={selectedIds}
        onApply={(ids) => { setSelectedIds(ids); setDialogOpen(false); }}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
}
