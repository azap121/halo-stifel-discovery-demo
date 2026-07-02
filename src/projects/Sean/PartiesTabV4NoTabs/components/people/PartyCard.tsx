import { useState } from 'react';
import { Box, Checkbox, IconButton, Menu, MenuItem, Paper, Stack, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faClone, faCopy, faEllipsisVertical, faEye, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import { ruby, amethyst, jade, moondust, amber, topaz } from '~/theme/halo/theme';
import { AvatarStack } from '../shared/AvatarStack';
import type { Party } from '../mockData';

const STATUS_TAG_STYLES: Record<string, { bg: string; text: string }> = {
  'Full access':    { bg: amethyst[50],  text: amethyst[600] },
  'View only':      { bg: moondust[100], text: moondust[500] },
  'Limited admin':  { bg: topaz[50],     text: topaz[600]    },
  'Reviewer':       { bg: jade[50],      text: jade[700]     },
  'Exception':      { bg: ruby[50],      text: ruby[700]     },
  'Limited upload': { bg: moondust[100], text: moondust[500] },
  'All good':       { bg: jade[50],      text: jade[700]     },
  'Restricted':     { bg: amber[50],     text: amber[700]    },
};

interface PartyCardProps {
  party: Party;
  onClick: () => void;
  selected?: boolean;
  selectionMode?: boolean;
  onSelect?: (id: string, checked: boolean) => void;
  onViewAs?: () => void;
  onCopyPermissions?: () => void;
  onDuplicate?: () => void;
}

export function PartyCard({
  party,
  onClick,
  selected = false,
  selectionMode = false,
  onSelect,
  onViewAs,
  onCopyPermissions,
  onDuplicate,
}: PartyCardProps) {
  const hasException = party.accessSummary.hasExceptions;
  const tagStyle = STATUS_TAG_STYLES[party.statusTag] ?? { bg: moondust[100], text: moondust[500] };
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);

  // Rail is open when hovered (default mode) or always open in selection mode
  const railOpen = hovered || selectionMode;
  // ⋯ is visible when hovered or the menu is open
  const menuVisible = hovered || Boolean(menuAnchor);

  // Border reflects selected > exception > hover > rest priority
  const borderColor = selected
    ? amethyst[600]
    : hasException
    ? ruby[700]
    : hovered
    ? 'text.secondary'
    : 'divider';

  const borderLeft = selected
    ? `2px solid ${amethyst[600]}`
    : hasException
    ? `3px solid ${ruby[700]}`
    : undefined;

  const handleCardClick = () => {
    if (selectionMode) {
      onSelect?.(party.id, !selected);
    } else {
      onClick();
    }
  };

  return (
    <Paper
      elevation={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
        display: 'flex',
        borderRadius: 2,
        border: '1px solid',
        borderColor,
        borderLeft,
        overflow: 'hidden',
        bgcolor: selected ? amethyst[50] : 'background.paper',
        boxShadow: hovered ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
        transition: 'border-color 150ms ease-out, box-shadow 150ms ease-out, background-color 150ms ease-out',
      }}
    >
      {/* ── Left rail ─────────────────────────────────────────────────── */}
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: railOpen ? 36 : 0,
          overflow: 'hidden',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          pt: 1.75,
          transition: 'width 150ms ease-out',
        }}
      >
        <Checkbox
          size="small"
          checked={selected}
          onChange={(e) => { e.stopPropagation(); onSelect?.(party.id, e.target.checked); }}
          onClick={(e) => e.stopPropagation()}
          sx={{
            p: 0.5,
            color: 'text.disabled',
            '&.Mui-checked': { color: amethyst[600] },
          }}
        />
      </Box>

      {/* ── Card content ──────────────────────────────────────────────── */}
      <Box
        onClick={handleCardClick}
        sx={{
          flex: 1,
          minWidth: 0,
          p: 2,
          position: 'relative',
          cursor: 'pointer',
        }}
      >
        {/* ⋯ menu — top-right, fades in on hover */}
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            opacity: menuVisible ? 1 : 0,
            transition: 'opacity 150ms ease-out',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); }}
            sx={{ color: 'text.disabled', '&:hover': { color: 'text.secondary' } }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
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
            <MenuItem onClick={() => { setMenuAnchor(null); onViewAs?.(); }}>
              <FontAwesomeIcon icon={faEye} style={{ fontSize: 13, width: 16 }} />
              View as
            </MenuItem>
            <MenuItem onClick={() => { setMenuAnchor(null); onCopyPermissions?.(); }}>
              <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13, width: 16 }} />
              Copy content permissions
            </MenuItem>
            <MenuItem onClick={() => { setMenuAnchor(null); onDuplicate?.(); }}>
              <FontAwesomeIcon icon={faClone} style={{ fontSize: 13, width: 16 }} />
              Duplicate team
            </MenuItem>
            <MenuItem disabled sx={{ gap: 1.25 }}>
              <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13, width: 16 }} />
              <Box sx={{ flex: 1 }}>Activity</Box>
              <Typography sx={{ fontSize: 11, color: 'text.disabled', ml: 1 }}>Coming soon</Typography>
            </MenuItem>
          </Menu>
        </Box>

        {/* Header: name + function */}
        <Box sx={{ mb: 1.5, pr: 3 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary', lineHeight: '20px' }}>
            {party.label}
          </Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: '16px' }}>
            {party.function}
          </Typography>
        </Box>

        {/* Last activity */}
        {party.lastActivity ? (
          <Typography sx={{ fontSize: 11, color: 'text.disabled', mb: 1.5, lineHeight: '16px' }} noWrap>
            {party.lastActivity}
          </Typography>
        ) : (
          <Box sx={{ mb: 1.5 }} />
        )}

        {/* Footer: avatar stack + status tag */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <AvatarStack members={party.members} max={3} size={24} overlap={5} />
          <Box
            component="span"
            sx={{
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
            }}
          >
            {hasException && <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10 }} />}
            {party.statusTag}
          </Box>
        </Stack>
      </Box>
    </Paper>
  );
}
