import { Box } from '@mui/material';
import { PARTY_COLORS } from './PartyAvatar';
import type { ColorScheme } from '../mockData';

interface AccessBarProps {
  visible: number;
  total: number;
  colorScheme: ColorScheme;
}

export function AccessBar({ visible, total, colorScheme }: AccessBarProps) {
  const pct = total > 0 ? (visible / total) * 100 : 0;
  const { text: fillColor } = PARTY_COLORS[colorScheme];

  return (
    <Box sx={{ width: '100%', height: 4, bgcolor: 'action.hover', borderRadius: 2, overflow: 'hidden' }}>
      <Box
        sx={{
          width: `${pct}%`,
          height: '100%',
          bgcolor: fillColor,
          borderRadius: 2,
          transition: 'width 300ms ease-out',
        }}
      />
    </Box>
  );
}
