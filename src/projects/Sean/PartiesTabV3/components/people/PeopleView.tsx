import { useState } from 'react';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faList, faPlus, faTableCells, faUserPlus, faUsers } from '@fortawesome/pro-light-svg-icons';
import { PartyCard } from './PartyCard';
import { TeamsListView } from './TeamsListView';
import { UsersListView } from './UsersListView';
import { CreateTeamWizard } from '../modals/CreateTeamWizard';
import { InviteModal } from '../modals/InviteModal';
import type { Party } from '../mockData';
import { getExternalParties, getInternalParties } from '../mockData';

interface PeopleViewProps {
  displayMode: 'grid' | 'list' | 'people';
  onDisplayModeChange: (mode: 'grid' | 'list' | 'people') => void;
  onNavigateToAccess: (partyId: string) => void;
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

export function PeopleView({ displayMode, onDisplayModeChange, onNavigateToAccess }: PeopleViewProps) {
  const internal = getInternalParties();
  const external = getExternalParties();
  const [addPartyOpen, setAddPartyOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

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
                  onViewAs={() => onNavigateToAccess(party.id)}
                  onCopyFrom={() => onNavigateToAccess(party.id)}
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
                  onViewAs={() => onNavigateToAccess(party.id)}
                  onCopyFrom={() => onNavigateToAccess(party.id)}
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

      <CreateTeamWizard open={addPartyOpen} onClose={() => setAddPartyOpen(false)} />
      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </Box>
  );
}
