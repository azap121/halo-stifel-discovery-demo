import { Avatar, Box, Tooltip } from '@mui/material';
import { amethyst, amber, jade, ruby, topaz, turquoise } from '~/theme/halo/theme';
import type { Member } from '../mockData';

// Six distinct rich colors — cycles per member slot position
const PALETTE: Array<{ bg: string; text: string }> = [
  { bg: ruby[700],      text: '#fff' },
  { bg: topaz[600] ?? topaz[700],    text: '#fff' },
  { bg: amethyst[600],  text: '#fff' },
  { bg: jade[700],      text: '#fff' },
  { bg: amber[700],     text: '#fff' },
  { bg: turquoise[700], text: '#fff' },
];

function memberInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface AvatarStackProps {
  members: Member[];
  max?: number;      // max avatars shown before +N (default 3)
  size?: number;     // avatar diameter in px (default 26)
  overlap?: number;  // overlap in px (default 6)
}

export function AvatarStack({ members, max = 3, size = 26, overlap = 6 }: AvatarStackProps) {
  const visible = members.slice(0, max);
  const overflow = members.length - visible.length;
  const fontSize = size <= 22 ? 9 : size <= 28 ? 10 : 12;
  const borderWidth = size <= 24 ? 1.5 : 2;

  const tooltipTitle = (
    <Box sx={{ py: 0.25 }}>
      {members.map((m) => (
        <Box key={m.id} sx={{ fontSize: 11, lineHeight: '20px' }}>
          {m.name}
        </Box>
      ))}
    </Box>
  );

  return (
    <Tooltip title={tooltipTitle} placement="top" arrow>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        {visible.map((member, i) => {
          const { bg, text } = PALETTE[i % PALETTE.length];
          return (
            <Avatar
              key={member.id}
              sx={{
                width: size,
                height: size,
                fontSize,
                fontWeight: 600,
                bgcolor: bg,
                color: text,
                border: `${borderWidth}px solid`,
                borderColor: 'background.paper',
                ml: i === 0 ? 0 : `-${overlap}px`,
                zIndex: visible.length - i,
                cursor: 'default',
                fontFamily: 'Figtree, system-ui, sans-serif',
                letterSpacing: 0,
              }}
            >
              {memberInitials(member.name)}
            </Avatar>
          );
        })}

        {overflow > 0 && (
          <Avatar
            sx={{
              width: size,
              height: size,
              fontSize,
              fontWeight: 600,
              bgcolor: 'action.selected',
              color: 'text.secondary',
              border: `${borderWidth}px solid`,
              borderColor: 'background.paper',
              ml: `-${overlap}px`,
              zIndex: 0,
              cursor: 'default',
              fontFamily: 'Figtree, system-ui, sans-serif',
            }}
          >
            +{overflow}
          </Avatar>
        )}
      </Box>
    </Tooltip>
  );
}
