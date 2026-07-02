import { Box, IconButton, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine,
  faClone,
  faCopy,
  faEllipsisVertical,
  faEye,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { amethyst, amber, jade, moondust, ruby, topaz } from '~/theme/halo/theme';
import { AvatarStack } from '../shared/AvatarStack';
import { getExternalParties, getInternalParties } from '../mockData';
import type { Party } from '../mockData';
import { CopyContentPermissionsDialog } from '../shared/CopyContentPermissionsDialog';

const STATUS_TAG_STYLES: Record<string, { bg: string; text: string }> = {
  'Full access':    { bg: amethyst[50],  text: amethyst[600] },
  'View only':      { bg: moondust[100], text: moondust[500] },
  'Limited admin':  { bg: topaz[50],     text: topaz[600]    },
  'Reviewer':       { bg: jade[50],      text: jade[700]     },
  'Exception':      { bg: ruby[50],      text: ruby[700]     },
  'Limited upload': { bg: moondust[100], text: moondust[500] },
  'Restricted':     { bg: amber[50],     text: amber[700]    },
};

interface TeamsListViewProps {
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
        mb: 1,
      }}
    >
      {label}
    </Typography>
  );
}

function TeamRow({
  party,
  isLast,
  onNavigateToAccess,
}: {
  party: Party;
  isLast: boolean;
  onNavigateToAccess: (id: string) => void;
}) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [copyPermsOpen, setCopyPermsOpen] = useState(false);
  const tagStyle = STATUS_TAG_STYLES[party.statusTag] ?? { bg: moondust[100], text: moondust[500] };

  return (
    <Box
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 2,
        py: 1.25,
        gap: 2,
        borderBottom: isLast ? 'none' : '1px solid',
        borderColor: 'divider',
        bgcolor: hovered ? 'action.hover' : 'background.paper',
        transition: 'background-color 120ms ease-out',
      }}
    >
      {/* Team name + function — clickable */}
      <Box
        onClick={() => onNavigateToAccess(party.id)}
        sx={{ flex: '0 0 220px', minWidth: 0, cursor: 'pointer' }}
      >
        <Stack direction="row" alignItems="center" gap={0.75}>
          {party.accessSummary.hasExceptions && (
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10, color: ruby[700], flexShrink: 0 }} />
          )}
          <Typography
            sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }}
            noWrap
          >
            {party.label}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: '16px' }} noWrap>
          {party.function}
        </Typography>
      </Box>

      {/* Last activity */}
      <Typography
        sx={{ flex: 1, fontSize: 12, color: 'text.disabled', lineHeight: '16px' }}
        noWrap
      >
        {party.lastActivity ?? '—'}
      </Typography>

      {/* Member avatars */}
      <Box sx={{ flexShrink: 0 }}>
        <AvatarStack members={party.members} max={3} size={24} overlap={5} />
      </Box>

      {/* Status badge */}
      <Box
        component="span"
        sx={{
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          px: '8px',
          py: '2px',
          borderRadius: '20px',
          bgcolor: tagStyle.bg,
          color: tagStyle.text,
          fontSize: '11px',
          fontWeight: 400,
          minWidth: 80,
          justifyContent: 'center',
        }}
      >
        {party.accessSummary.hasExceptions && (
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10 }} />
        )}
        {party.statusTag}
      </Box>

      {/* Row actions — visible on hover */}
      <Box sx={{ flexShrink: 0, opacity: hovered || Boolean(menuAnchor) ? 1 : 0, transition: 'opacity 120ms ease-out' }}>
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
          sx={{ color: 'text.disabled', p: '4px', '&:hover': { color: 'text.secondary' } }}
        >
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 12 }} />
        </IconButton>
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider', minWidth: 210, mt: 0.5 } }}
          sx={{ '& .MuiMenuItem-root': { fontSize: 13, gap: 1.25, py: 0.875 } }}
        >
          <MenuItem onClick={() => { setMenuAnchor(null); onNavigateToAccess(party.id); }}>
            <FontAwesomeIcon icon={faEye} style={{ fontSize: 13, width: 16 }} />
            View as
          </MenuItem>
          <MenuItem onClick={() => { setMenuAnchor(null); setCopyPermsOpen(true); }}>
            <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13, width: 16 }} />
            Copy content permissions
          </MenuItem>
          <MenuItem onClick={() => setMenuAnchor(null)}>
            <FontAwesomeIcon icon={faClone} style={{ fontSize: 13, width: 16 }} />
            Duplicate team
          </MenuItem>
          <MenuItem disabled>
            <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13, width: 16 }} />
            <Box sx={{ flex: 1 }}>Activity</Box>
            <Typography sx={{ fontSize: 11, color: 'text.disabled', ml: 1 }}>Coming soon</Typography>
          </MenuItem>
        </Menu>
      </Box>
      <CopyContentPermissionsDialog
        open={copyPermsOpen}
        onClose={() => setCopyPermsOpen(false)}
        initialSourcePartyId={party.id}
      />
    </Box>
  );
}

function TeamSection({ label, parties, onNavigateToAccess }: { label: string; parties: Party[]; onNavigateToAccess: (id: string) => void }) {
  return (
    <Box sx={{ mb: 3.5 }}>
      <SectionLabel label={label} />
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        {parties.map((party, i) => (
          <TeamRow
            key={party.id}
            party={party}
            isLast={i === parties.length - 1}
            onNavigateToAccess={onNavigateToAccess}
          />
        ))}
      </Box>
    </Box>
  );
}

export function TeamsListView({ onNavigateToAccess }: TeamsListViewProps) {
  const internal = getInternalParties();
  const external = getExternalParties();

  return (
    <Box>
      <TeamSection label="Internal" parties={internal} onNavigateToAccess={onNavigateToAccess} />
      <TeamSection label="External" parties={external} onNavigateToAccess={onNavigateToAccess} />
    </Box>
  );
}
