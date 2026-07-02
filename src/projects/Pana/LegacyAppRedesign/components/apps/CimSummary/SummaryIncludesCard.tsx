import { faCheck } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, CircularProgress, Stack, Typography, alpha, useTheme } from '@mui/material';
import { HaloChip } from '~/theme/halo/components';
import { moondust } from '~/theme/halo/theme';

export type SummaryItemStatus = 'queued' | 'in-progress' | 'completed';

export interface SummaryItem {
  label: string;
  status?: SummaryItemStatus;
}

function StatusIcon({ status }: { status: SummaryItemStatus }) {
  if (status === 'completed') {
    return (
      <Box
        sx={{
          width: 14,
          height: 14,
          borderRadius: '50%',
          bgcolor: 'success.main',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <FontAwesomeIcon icon={faCheck} style={{ fontSize: 7 }} />
      </Box>
    );
  }
  if (status === 'in-progress') {
    return (
      <Box
        sx={{
          width: 14,
          height: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <CircularProgress size={12} thickness={5} />
      </Box>
    );
  }
  return (
    <Box
      sx={{
        width: 14,
        height: 14,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.secondary' }} />
    </Box>
  );
}

export default function SummaryIncludesCard({
  items,
  etaLabel = '3-4 mins',
}: {
  items: SummaryItem[];
  etaLabel?: string;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Box
      sx={{
        bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
        borderRadius: 2,
        p: 2,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Summary includes
        </Typography>
        <HaloChip size="small" label={etaLabel} />
      </Stack>
      <Stack spacing={1.25}>
        {items.map((item) => (
          <Stack direction="row" alignItems="center" gap={1.5} key={item.label}>
            <StatusIcon status={item.status ?? 'queued'} />
            <Typography variant="body2">{item.label}</Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
