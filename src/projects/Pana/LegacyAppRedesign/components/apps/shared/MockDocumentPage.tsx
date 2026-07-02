import { Box, Stack, useTheme } from '@mui/material';
import { moondust, tanzanite } from '~/theme/halo/theme';

export default function MockDocumentPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        width: 525,
        height: 744,
        bgcolor: isDark ? moondust[900] : '#faf7f2',
        borderRadius: '4px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        flexShrink: 0,
        position: 'relative',
      }}
    >
      <Stack sx={{ px: 5, pt: 5, pb: 3 }} spacing={1.5}>
        <Box sx={{ width: 100, height: 6, borderRadius: '3px', bgcolor: isDark ? moondust[600] : moondust[300] }} />
        <Box sx={{ width: '70%', height: 22, borderRadius: '4px', bgcolor: isDark ? moondust[300] : moondust[800] }} />
        <Box sx={{ width: '50%', height: 16, borderRadius: '4px', bgcolor: tanzanite[600] }} />
      </Stack>
      <Box sx={{ mx: 5, height: 280, bgcolor: isDark ? moondust[700] : moondust[200], borderRadius: '4px' }} />
      <Stack sx={{ px: 5, pt: 3 }} spacing={1.25}>
        {[92, 78, 88, 65, 84, 72].map((w, i) => (
          <Box key={i} sx={{ width: `${w}%`, height: 7, borderRadius: '3px', bgcolor: isDark ? moondust[600] : moondust[200] }} />
        ))}
      </Stack>
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          bgcolor: isDark ? moondust[600] : moondust[700],
          height: 36,
          display: 'flex',
          alignItems: 'center',
          px: 5,
          gap: 3,
        }}
      >
        <Box sx={{ height: 7, flex: 1, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
        <Box sx={{ height: 7, width: 80, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
        <Box sx={{ height: 7, width: 60, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.3)' }} />
      </Box>
    </Box>
  );
}
