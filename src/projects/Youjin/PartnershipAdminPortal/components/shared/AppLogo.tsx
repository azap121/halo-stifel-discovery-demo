import { Avatar } from '@mui/material';
import {
  amber,
  amethyst,
  jade,
  ruby,
  tanzanite,
  turquoise,
} from '~/theme/halo/theme';

// All colors traced to Halo gemstone ramps in theme.ts
const COLOR_MAP: Record<string, { bg: string; color: string }> = {
  blue:   { bg: tanzanite[100], color: tanzanite[700] },
  purple: { bg: amethyst[100],  color: amethyst[600]  },
  orange: { bg: amber[100],     color: amber[700]     },
  red:    { bg: ruby[100],      color: ruby[700]      },
  green:  { bg: jade[100],      color: jade[700]      },
  teal:   { bg: turquoise[100], color: turquoise[700] },
};

interface Props {
  initials: string;
  color: string;
  size?: number;
}

export function AppLogo({ initials, color, size = 36 }: Props) {
  const { bg, color: col } = COLOR_MAP[color] ?? { bg: tanzanite[50], color: tanzanite[700] };
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: bg,
        color: col,
        fontSize: size * 0.33,
        fontWeight: 600,
        borderRadius: 1.5,
        flexShrink: 0,
      }}
    >
      {initials}
    </Avatar>
  );
}
