import {
  faAngleLeft,
  faCirclePlay,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Button, Stack, Typography, alpha, useTheme } from '@mui/material';
import { HaloAlert, HaloButton, HaloIconButton } from '~/theme/halo/components';
import { moondust, tanzanite } from '~/theme/halo/theme';
import { CountdownChip } from './chips';
import CimSummaryShell from './CimSummaryShell';

function MaxedTopCard() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', p: 3, gap: 2 }}>
      {/* Header row */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <CountdownChip count={0} />
        <HaloIconButton size="small">
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
        </HaloIconButton>
      </Stack>

      {/* Warning content — no border */}
      <Box sx={{
        flex: 1,
        minHeight: 0,
        borderRadius: 2,
        bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}>
        <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 280 }}>
          <Box sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.warning.main, 0.12),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'warning.main',
          }}>
            <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 22 }} />
          </Box>
          <Stack spacing={0.5}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              You've used all your summarise credits for this month.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your credits reset in 11 days.
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Security alert */}
      <HaloAlert
        severity="info"
        action={
          <Button size="small" color="inherit" sx={{ textTransform: 'capitalize', alignSelf: 'center' }}>
            Learn More
          </Button>
        }
        sx={{ alignItems: 'center', flexShrink: 0 }}
      >
        Your files are processed securely
      </HaloAlert>
    </Box>
  );
}

function BlueflameRightPanel() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      p: 3,
      pt: 8,
      bgcolor: isDark ? alpha(tanzanite[900], 0.35) : tanzanite[50],
    }}>
      <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', maxWidth: 560 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
          Introducing Blueflame AI's Integration with Datasite Virtual Data Rooms
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, maxWidth: 480 }}>
          Datasite's industry-leading VDR platform with Blueflame's AI agents form the groundwork
          for a fully agentic diligence experience where diligence transforms from a manual, reactive
          process into an intelligent, proactive workflow that scales with your team's needs.
        </Typography>
      </Stack>

      <HaloButton variant="contained" sx={{ textTransform: 'none' }}>
        Get A Demo
      </HaloButton>

      <Box sx={{ width: '100%', maxWidth: 600, flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
        <Box sx={{
          width: '100%',
          aspectRatio: '16 / 9',
          maxHeight: '100%',
          borderRadius: 3,
          bgcolor: isDark ? moondust[800] : moondust[200],
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
        }}>
          <Box sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.text.primary, 0.1),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <FontAwesomeIcon icon={faCirclePlay} style={{ fontSize: 32, color: theme.palette.text.secondary }} />
          </Box>
          <Typography variant="caption" color="text.secondary">Demo video</Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function CimSummaryMaxedCredits() {
  return (
    <CimSummaryShell
      topLeftContent={<MaxedTopCard />}
      rightPanelContent={<BlueflameRightPanel />}
    />
  );
}
