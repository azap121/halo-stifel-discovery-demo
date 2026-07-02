import { useState } from 'react';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faList, faPlus, faTableCells, faUserPlus, faUsers, faXmark } from '@fortawesome/pro-light-svg-icons';
import { PartyCard } from './PartyCard';
import { TeamsListView } from './TeamsListView';
import { UsersListView } from './UsersListView';
import { AddPartyModal } from '../modals/AddPartyModal';
import { InviteModal } from '../modals/InviteModal';
import { CopyContentPermissionsDialog } from '../shared/CopyContentPermissionsDialog';
import type { Party } from '../mockData';
import { getExternalParties, getInternalParties } from '../mockData';

interface PeopleViewProps {
  displayMode: 'grid' | 'list' | 'people';
  onDisplayModeChange: (mode: 'grid' | 'list' | 'people') => void;
  onNavigateToAccess: (partyId: string) => void;
  onOpenContentAccess?: (partyIds: string[]) => void;
}

function SectionLabel({ label }: { label: string }) {
  return (
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 500,
        color: 'text.disabled',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        mb: 1.5,
      }}
    >
      {label}
    </Typography>
  );
}

export function PeopleView({ displayMode, onDisplayModeChange, onNavigateToAccess, onOpenContentAccess }: PeopleViewProps) {
  const internal = getInternalParties();
  const external = getExternalParties();
  const [addPartyOpen, setAddPartyOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [copyPermsOpen, setCopyPermsOpen] = useState(false);
  const [copySourceId, setCopySourceId] = useState('');

  const selectionMode = selectedIds.size > 0;

  const handleSelect = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const handleDeselectAll = () => setSelectedIds(new Set());

  return (
    <Box>
      {/* Controls toolbar */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="contained"
            startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 12 }} />}
            onClick={() => setInviteOpen(true)}
            sx={{ textTransform: 'none', fontSize: 13 }}
          >
            Invite
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
            onClick={() => setAddPartyOpen(true)}
            sx={{ textTransform: 'none', fontSize: 13 }}
          >
            Add team
          </Button>
        </Stack>
        {/* View toggles — grouped together on the right */}
          <Stack direction="row" spacing={1} alignItems="center">
            <ToggleButtonGroup
              value={displayMode !== 'people' ? displayMode : false}
              exclusive
              onChange={(_, v) => v && onDisplayModeChange(v)}
              size="small"
              sx={{ bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
            >
              <ToggleButton value="grid" aria-label="Card view" sx={{ px: 1.25, py: 0.75, border: 'none' }}>
                <FontAwesomeIcon icon={faTableCells} style={{ fontSize: 14 }} />
              </ToggleButton>
              <ToggleButton value="list" aria-label="List view" sx={{ px: 1.25, py: 0.75, border: 'none' }}>
                <FontAwesomeIcon icon={faList} style={{ fontSize: 14 }} />
              </ToggleButton>
            </ToggleButtonGroup>

            {/* People view toggle — separate button, adjacent */}
            <ToggleButtonGroup
              value={displayMode === 'people' ? 'people' : null}
              exclusive
              onChange={(_, v) => { if (v) onDisplayModeChange('people'); }}
              size="small"
              sx={{ bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
            >
              <ToggleButton value="people" aria-label="People view" sx={{ px: 1.25, py: 0.75, border: 'none' }}>
                <FontAwesomeIcon icon={faUsers} style={{ fontSize: 14 }} />
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
      </Stack>

      {/* Selection action bar — visible only in selection mode */}
      {selectionMode && (
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Button
            size="small"
            variant="contained"
            onClick={() => onOpenContentAccess?.(Array.from(selectedIds))}
            sx={{ textTransform: 'none', fontSize: 13 }}
          >
            Edit content access
          </Button>
          <Button
            size="small"
            variant="text"
            startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />}
            onClick={handleDeselectAll}
            sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary' }}
          >
            Deselect all ({selectedIds.size})
          </Button>
        </Stack>
      )}

      {displayMode === 'grid' && (
        <Box>
          {/* Internal section */}
          <Box sx={{ mb: 4 }}>
            <SectionLabel label="Internal" />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 2,
                '@media (max-width: 800px)': { gridTemplateColumns: 'repeat(2, 1fr)' },
                '@media (max-width: 600px)': { gridTemplateColumns: '1fr' },
              }}
            >
              {internal.map((party: Party) => (
                <PartyCard
                  key={party.id}
                  party={party}
                  onClick={() => onNavigateToAccess(party.id)}
                  selected={selectedIds.has(party.id)}
                  selectionMode={selectionMode}
                  onSelect={handleSelect}
                  onViewAs={() => onNavigateToAccess(party.id)}
                  onCopyPermissions={() => { setCopySourceId(party.id); setCopyPermsOpen(true); }}
                  onDuplicate={() => onNavigateToAccess(party.id)}
                />
              ))}
            </Box>
          </Box>
          {/* External section */}
          <Box sx={{ mb: 4 }}>
            <SectionLabel label="External" />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 2,
                '@media (max-width: 800px)': { gridTemplateColumns: 'repeat(2, 1fr)' },
                '@media (max-width: 600px)': { gridTemplateColumns: '1fr' },
              }}
            >
              {external.map((party: Party) => (
                <PartyCard
                  key={party.id}
                  party={party}
                  onClick={() => onNavigateToAccess(party.id)}
                  selected={selectedIds.has(party.id)}
                  selectionMode={selectionMode}
                  onSelect={handleSelect}
                  onViewAs={() => onNavigateToAccess(party.id)}
                  onCopyPermissions={() => { setCopySourceId(party.id); setCopyPermsOpen(true); }}
                  onDuplicate={() => onNavigateToAccess(party.id)}
                />
              ))}
            </Box>
          </Box>
        </Box>
      )}

      {displayMode === 'list' && (
        <TeamsListView onNavigateToAccess={onNavigateToAccess} />
      )}

      {displayMode === 'people' && (
        <UsersListView />
      )}

      <AddPartyModal open={addPartyOpen} onClose={() => setAddPartyOpen(false)} />
      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
      <CopyContentPermissionsDialog
        open={copyPermsOpen}
        onClose={() => setCopyPermsOpen(false)}
        initialSourcePartyId={copySourceId}
      />

    </Box>
  );
}
