import { useEffect, useState } from 'react';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, MenuItem, Paper, Select, Stack, Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/pro-light-svg-icons';
import { amethyst, moondust, ruby } from '~/theme/halo/theme';
import { PartyAvatar } from './PartyAvatar';
import { getExternalParties, getInternalParties } from '../mockData';

interface Props {
  open: boolean;
  onClose: () => void;
  initialSourcePartyId?: string;
  onApply?: (sourceId: string, destinationId: string) => void;
}

const NONE = '';

function PartySelectPanel({
  label,
  value,
  onChange,
  exclude,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
  exclude: string[];
}) {
  const all = [...getInternalParties(), ...getExternalParties()];
  const internal = all.filter(p => p.side === 'internal' && !exclude.includes(p.id));
  const external = all.filter(p => p.side === 'external' && !exclude.includes(p.id));
  const selected = all.find(p => p.id === value);

  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        border: '1px solid',
        borderColor: value ? amethyst[200] : 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        transition: 'border-color 150ms',
      }}
    >
      {/* Panel label */}
      <Box
        sx={{
          px: 2,
          py: 1,
          bgcolor: value ? amethyst[50] : 'background.default',
          borderBottom: '1px solid',
          borderColor: value ? amethyst[100] : 'divider',
        }}
      >
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: value ? amethyst[600] : 'text.disabled',
          }}
        >
          {label}
        </Typography>
      </Box>

      {/* Selected party preview */}
      <Box sx={{ px: 2, pt: 1.5, pb: 1, minHeight: 56 }}>
        {selected ? (
          <Stack direction="row" spacing={1.25} alignItems="center">
            <PartyAvatar initials={selected.avatarInitials} colorScheme={selected.colorScheme} size={32} />
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }}>
                {selected.label}
              </Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: '15px' }}>
                {selected.function}
              </Typography>
            </Box>
          </Stack>
        ) : (
          <Typography sx={{ fontSize: 13, color: 'text.disabled', fontStyle: 'italic', pt: 0.5 }}>
            Select a team…
          </Typography>
        )}
      </Box>

      {/* Selector */}
      <Box sx={{ px: 2, pb: 2 }}>
        <Select
          size="small"
          displayEmpty
          value={value}
          onChange={e => onChange(e.target.value as string)}
          fullWidth
          renderValue={(v) => {
            if (!v) return <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>Change team…</Typography>;
            const p = all.find(x => x.id === v);
            return <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{p?.label ?? v}</Typography>;
          }}
          sx={{
            fontSize: 12,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
          }}
          MenuProps={{ PaperProps: { elevation: 0, sx: { border: '1px solid', borderColor: 'divider', mt: 0.5 } } }}
        >
          {internal.length > 0 && [
            <MenuItem key="__int-header" disabled sx={{ fontSize: 11, fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', py: 0.5 }}>
              Internal
            </MenuItem>,
            ...internal.map(p => (
              <MenuItem key={p.id} value={p.id} sx={{ fontSize: 13, gap: 1.25, py: 0.875 }}>
                <PartyAvatar initials={p.avatarInitials} colorScheme={p.colorScheme} size={20} />
                <Box>
                  <Typography sx={{ fontSize: 13, lineHeight: '17px' }}>{p.label}</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }}>{p.function}</Typography>
                </Box>
              </MenuItem>
            )),
          ]}
          {external.length > 0 && [
            <MenuItem key="__ext-header" disabled sx={{ fontSize: 11, fontWeight: 600, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', py: 0.5, mt: 0.5 }}>
              External
            </MenuItem>,
            ...external.map(p => (
              <MenuItem key={p.id} value={p.id} sx={{ fontSize: 13, gap: 1.25, py: 0.875 }}>
                <PartyAvatar initials={p.avatarInitials} colorScheme={p.colorScheme} size={20} />
                <Box>
                  <Typography sx={{ fontSize: 13, lineHeight: '17px' }}>{p.label}</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }}>{p.function}</Typography>
                </Box>
              </MenuItem>
            )),
          ]}
        </Select>
      </Box>
    </Paper>
  );
}

export function CopyContentPermissionsDialog({ open, onClose, initialSourcePartyId, onApply }: Props) {
  const [sourceId, setSourceId] = useState(initialSourcePartyId ?? NONE);
  const [destId, setDestId] = useState(NONE);

  useEffect(() => {
    if (open) {
      setSourceId(initialSourcePartyId ?? NONE);
      setDestId(NONE);
    }
  }, [open, initialSourcePartyId]);

  const all = [...getInternalParties(), ...getExternalParties()];
  const dest = all.find(p => p.id === destId);
  const canApply = !!sourceId && !!destId && sourceId !== destId;

  const handleApply = () => {
    if (canApply) {
      onApply?.(sourceId, destId);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider' } }}
    >
      <DialogTitle sx={{ fontSize: 15, fontWeight: 500, pb: 0.5 }}>
        Copy content permissions
      </DialogTitle>

      <DialogContent>
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 3 }}>
          Permissions from the source team will overwrite the destination team's current content access.
        </Typography>

        {/* Two-panel layout */}
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <PartySelectPanel
            label="Copy from"
            value={sourceId}
            onChange={setSourceId}
            exclude={[destId]}
          />

          {/* Arrow */}
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              flexShrink: 0,
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: canApply ? amethyst[600] : 'action.disabled',
              transition: 'background-color 200ms',
            }}
          >
            <FontAwesomeIcon
              icon={faArrowRight}
              style={{ fontSize: 16, color: canApply ? '#fff' : moondust[400] }}
            />
          </Stack>

          <PartySelectPanel
            label="Copy to"
            value={destId}
            onChange={setDestId}
            exclude={[sourceId]}
          />
        </Stack>

        {/* Warning */}
        {dest && (
          <Box
            sx={{
              mt: 2.5,
              px: 2,
              py: 1.25,
              borderRadius: 1.5,
              bgcolor: ruby[50],
              border: `1px solid ${ruby[100]}`,
            }}
          >
            <Typography sx={{ fontSize: 12, color: ruby[700] }}>
              This will replace <strong>{dest.label}</strong>'s current content permissions. This cannot be undone.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button size="small" onClick={onClose} sx={{ textTransform: 'none', fontSize: 13 }}>
          Cancel
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canApply}
          onClick={handleApply}
          sx={{ textTransform: 'none', fontSize: 13, bgcolor: canApply ? amethyst[600] : undefined }}
        >
          Copy permissions
        </Button>
      </DialogActions>
    </Dialog>
  );
}
