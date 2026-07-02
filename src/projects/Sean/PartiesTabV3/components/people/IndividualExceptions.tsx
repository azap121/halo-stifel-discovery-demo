import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { PartyAvatar } from '../shared/PartyAvatar';
import { INDIVIDUAL_EXCEPTIONS } from '../mockData';

export function IndividualExceptions() {
  return (
    <Box>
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
        Individual exceptions
      </Typography>

      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
      >
        {INDIVIDUAL_EXCEPTIONS.map((exc, idx) => (
          <Box
            key={exc.id}
            sx={{
              px: 2,
              py: 1.5,
              borderBottom: idx < INDIVIDUAL_EXCEPTIONS.length - 1 ? '1px solid' : 'none',
              borderColor: 'divider',
              bgcolor: 'background.default',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                <PartyAvatar
                  initials={exc.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  colorScheme={exc.colorScheme}
                  size={28}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }}
                    noWrap
                  >
                    {exc.name}
                  </Typography>
                  <Typography
                    sx={{ fontSize: 12, color: 'text.secondary', lineHeight: '16px' }}
                    noWrap
                  >
                    {exc.accessNote}
                  </Typography>
                </Box>
              </Stack>
              <Button
                size="small"
                variant="text"
                sx={{ ml: 2, flexShrink: 0, fontSize: 12, color: 'text.secondary', textTransform: 'none' }}
              >
                Edit
              </Button>
            </Stack>
          </Box>
        ))}
      </Paper>
    </Box>
  );
}
