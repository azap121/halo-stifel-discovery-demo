import { Box, ClickAwayListener, Divider, IconButton, Paper, Stack, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolder, faXmark } from '@fortawesome/pro-light-svg-icons';
import { moondust } from '~/theme/halo/theme';
import { PartyAvatar } from '../shared/PartyAvatar';
import { AccessBadge } from '../shared/AccessBadge';
import type { Party } from '../mockData';
import { FOLDER_TREE } from '../mockData';
import type { AccessLevel } from '../mockData';

interface QuickLookPanelProps {
  party: Party;
  memberName: string;
  onClose: () => void;
  onViewFull: () => void;
}

export function QuickLookPanel({ party, memberName, onClose, onViewFull }: QuickLookPanelProps) {
  const accessible = FOLDER_TREE.filter(
    (f) => f.accessByParty[party.id] && f.accessByParty[party.id] !== 'hidden',
  );
  const hidden = FOLDER_TREE.filter(
    (f) => !f.accessByParty[party.id] || f.accessByParty[party.id] === 'hidden',
  );

  return (
    <ClickAwayListener onClickAway={onClose}>
      <Paper
        elevation={8}
        sx={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: 300,
          maxHeight: 460,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
          overflow: 'hidden',
          zIndex: 10,
        }}
      >
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }} noWrap>
            {memberName}
          </Typography>
          <IconButton size="small" aria-label="Close quick look" onClick={onClose} sx={{ ml: 1 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        <Divider />

        {/* Party meta */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
          <PartyAvatar initials={party.avatarInitials} colorScheme={party.colorScheme} size={28} />
          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }}>
              {party.label}
            </Typography>
            <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
              {party.function}
            </Typography>
          </Box>
        </Stack>

        <Divider />

        {/* Stats row */}
        <Stack direction="row" sx={{ px: 2, py: 1.5, gap: 1, flexShrink: 0 }}>
          {[
            { value: party.folderCount, label: 'folders' },
            { value: party.docCount,    label: 'docs'    },
            { value: FOLDER_TREE.length - party.accessSummary.sectionsVisible, label: 'hidden' },
          ].map(({ value, label }) => (
            <Box
              key={label}
              sx={{
                flex: 1,
                textAlign: 'center',
                py: 0.75,
                bgcolor: 'background.default',
                borderRadius: 1,
              }}
            >
              <Typography sx={{ fontSize: 16, fontWeight: 600, color: 'text.primary', lineHeight: '20px' }}>
                {value}
              </Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                {label}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Divider />

        {/* Folder list */}
        <Box sx={{ overflowY: 'auto', flex: 1 }}>
          {accessible.length > 0 && (
            <Box sx={{ px: 2, pt: 1.5 }}>
              <Typography sx={{ fontSize: 11, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1 }}>
                Can access
              </Typography>
              {accessible.map((folder) => (
                <Stack
                  key={folder.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ py: 0.75 }}
                >
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
                    <FontAwesomeIcon icon={faFolder} style={{ fontSize: 13, color: moondust[500], flexShrink: 0 }} />
                    <Typography sx={{ fontSize: 12, color: 'text.primary' }} noWrap>
                      {folder.label}
                    </Typography>
                  </Stack>
                  <AccessBadge level={folder.accessByParty[party.id] as AccessLevel} sx={{ ml: 1 }} />
                </Stack>
              ))}
            </Box>
          )}

          {hidden.length > 0 && (
            <Box sx={{ px: 2, pt: 1.5, pb: 1.5, opacity: 0.4 }}>
              <Typography sx={{ fontSize: 11, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1, opacity: 1 / 0.4 }}>
                Hidden
              </Typography>
              {hidden.map((folder) => (
                <Stack
                  key={folder.id}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ py: 0.75 }}
                >
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
                    <FontAwesomeIcon icon={faFolder} style={{ fontSize: 13, color: moondust[500], flexShrink: 0 }} />
                    <Typography sx={{ fontSize: 12, color: 'text.primary' }} noWrap>
                      {folder.label}
                    </Typography>
                  </Stack>
                  <AccessBadge level="hidden" sx={{ ml: 1, opacity: 1 / 0.4 }} />
                </Stack>
              ))}
            </Box>
          )}
        </Box>

        <Divider />

        {/* Footer */}
        <Box sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
          <Typography
            component="button"
            onClick={onViewFull}
            sx={{
              fontSize: 13,
              color: 'primary.main',
              cursor: 'pointer',
              background: 'none',
              border: 'none',
              p: 0,
              width: '100%',
              textAlign: 'left',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            View full access → {party.label}
          </Typography>
        </Box>
      </Paper>
    </ClickAwayListener>
  );
}
