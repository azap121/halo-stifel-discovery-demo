/**
 * Datasite AI icon — canonical white 4-pointed sparkle on a filled
 * brand-orange disc. Sparkle path from the AI Avatar spec (15 May 2026).
 *
 * Use this for any UI surface that points at AI-suggested-buyers (and
 * future AI affordances inside this prototype). Don't fall back to
 * `faSparkles` — the brand icon is a disc + sparkle, not a bare star.
 */
import { Box, useTheme } from '@mui/material';
import { amber } from '~/theme/halo/theme';

// Halo standard brand orange (amber 500).
export const BRAND_ORANGE = amber[500];

const DATASITE_AI_PATH =
  'M31.3088 17.6175C22.6688 17.5613 18.4275 13.3313 18.3713 4.68V4.48874H17.6175V4.68C17.5613 13.32 13.32 17.5613 4.68002 17.6175H4.48877V18.3712H4.68002C13.32 18.4275 17.5613 22.6687 17.6175 31.3087V31.5H18.3713V31.3087C18.4275 22.6687 22.6688 18.4275 31.3088 18.3712H31.5V17.6175H31.3088Z';

export function DatasiteAIIcon({
  size = 24,
  color = BRAND_ORANGE,
}: {
  size?: number;
  color?: string;
}) {
  // The inner sparkle is the icon's contrasting fill — sourced from the
  // theme's paper colour so it tracks light/dark surfaces.
  const theme = useTheme();
  return (
    <Box
      component="svg"
      viewBox="0 0 36 36"
      sx={{ width: size, height: size, display: 'block' }}
      aria-hidden
    >
      <circle cx={18} cy={18} r={18} fill={color} />
      <path d={DATASITE_AI_PATH} fill={theme.palette.background.paper} />
    </Box>
  );
}
