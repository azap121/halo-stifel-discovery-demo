import { faGear } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography, alpha, useTheme } from '@mui/material';
import { HaloChip } from '~/theme/halo/components';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import { tanzanite } from '~/theme/halo/theme';

export { default as FilePill } from '../shared/FileAlert';

export function CountdownChip({ count = 10 }: { count?: number }) {
  const theme = useTheme();
  const ringColor = count === 0
    ? theme.palette.error.main
    : (theme.palette.mode === 'dark' ? tanzanite[300] : tanzanite[600]);
  return (
    <HaloChip
      size="small"
      icon={
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            border: `1.5px solid ${ringColor}`,
          }}
        />
      }
      label={`${count} summaries remaining`}
    />
  );
}

export function StrategicAnalysisSelector() {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.75}
      sx={{
        cursor: 'pointer',
        color: 'text.primary',
        '&:hover': { color: 'primary.main' },
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
        Strategic Analysis
      </Typography>
      <FontAwesomeIcon icon={faGear} style={{ fontSize: 12 }} />
    </Stack>
  );
}

export function BlueflameChip() {
  const theme = useTheme();
  const flameColor = theme.palette.mode === 'dark' ? tanzanite[300] : tanzanite[500];
  return (
    <HaloChip
      size="small"
      icon={
        <Box
          sx={{
            width: 10,
            height: 14,
            bgcolor: flameColor,
            WebkitMask: `url(${BlueflameSvg}) center / contain no-repeat`,
            mask: `url(${BlueflameSvg}) center / contain no-repeat`,
            flexShrink: 0,
          }}
        />
      }
      label="Blueflame AI"
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${alpha(theme.palette.text.primary, 0.12)}`,
      }}
    />
  );
}

