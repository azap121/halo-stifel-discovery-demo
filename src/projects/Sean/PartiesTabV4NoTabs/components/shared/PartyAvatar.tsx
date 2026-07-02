import { Avatar, type SxProps } from '@mui/material';
import { amethyst, amber, moondust, turquoise } from '~/theme/halo/theme';
import type { ColorScheme } from '../mockData';

export const PARTY_COLORS: Record<ColorScheme, { bg: string; text: string }> = {
  purple: { bg: amethyst[50],    text: amethyst[600]  },
  coral:  { bg: amber[50],       text: amber[700]     },
  teal:   { bg: turquoise[50],   text: turquoise[700] },
  gray:   { bg: moondust[100],   text: moondust[500]  },
};

interface PartyAvatarProps {
  initials: string;
  colorScheme: ColorScheme;
  size?: number;
  sx?: SxProps;
}

export function PartyAvatar({ initials, colorScheme, size = 32, sx }: PartyAvatarProps) {
  const { bg, text } = PARTY_COLORS[colorScheme];
  const fontSize = size <= 24 ? 10 : size <= 28 ? 11 : size <= 36 ? 12 : size <= 40 ? 14 : 16;

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: bg,
        color: text,
        fontSize,
        fontWeight: 500,
        fontFamily: 'Figtree, system-ui, sans-serif',
        letterSpacing: 0,
        flexShrink: 0,
        ...sx,
      }}
    >
      {initials}
    </Avatar>
  );
}
