import { faRocketLaunch } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material';

export default function ComingSoon() {
  const theme = useTheme();
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      pt: 2,
    }}>
      <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center' }}>
        <Box sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(theme.palette.primary.main, 0.08),
          color: 'primary.main',
        }}>
          <FontAwesomeIcon icon={faRocketLaunch} style={{ fontSize: 24 }} />
        </Box>
        <Stack spacing={0.75} alignItems="center">
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Coming soon
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This screen hasn't been designed yet.
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
}
