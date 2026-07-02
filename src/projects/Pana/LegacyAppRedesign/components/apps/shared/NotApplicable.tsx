import { faInfinity } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography, alpha, useTheme } from '@mui/material';
import { moondust } from '~/theme/halo/theme';

interface Props {
  appName: string;
}

export default function NotApplicable({ appName }: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pt: 2,
    }}>
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', maxWidth: 360 }}>
          <Box sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: isDark ? alpha(moondust[600], 0.2) : moondust[100],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'text.disabled',
          }}>
            <FontAwesomeIcon icon={faInfinity} style={{ fontSize: 24 }} />
          </Box>
          <Stack spacing={0.75}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Not applicable
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {appName} has unlimited usage — there are no credit limits for this app.
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
