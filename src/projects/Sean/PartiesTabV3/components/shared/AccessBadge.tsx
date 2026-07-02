import { Box, type SxProps } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import { amethyst, jade, moondust, ruby, topaz } from '~/theme/halo/theme';
import type { AccessLevel } from '../mockData';

export type BadgeVariant = AccessLevel | 'exception' | 'full';

const BADGE_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
  download:  { bg: jade[100],     text: jade[700]     },
  view:      { bg: topaz[50],     text: topaz[600]    },
  hidden:    { bg: moondust[100], text: moondust[500] },
  exception: { bg: ruby[50],      text: ruby[700]     },
  manage:    { bg: amethyst[50],  text: amethyst[600] },
  full:      { bg: amethyst[50],  text: amethyst[600] },
};

const LABELS: Record<BadgeVariant, string> = {
  download:  'Download',
  view:      'View',
  hidden:    'Hidden',
  exception: 'Exception',
  manage:    'Full access',
  full:      'Full access',
};

interface AccessBadgeProps {
  level: BadgeVariant;
  sx?: SxProps;
}

export function AccessBadge({ level, sx }: AccessBadgeProps) {
  const { bg, text } = BADGE_STYLES[level];
  const isException = level === 'exception';

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        px: '7px',
        py: '2px',
        borderRadius: '20px',
        bgcolor: bg,
        color: text,
        fontSize: '11px',
        fontWeight: 400,
        lineHeight: '16px',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...sx,
      }}
    >
      {isException && (
        <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10 }} />
      )}
      {LABELS[level]}
    </Box>
  );
}
