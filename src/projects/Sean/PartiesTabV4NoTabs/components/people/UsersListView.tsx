import { Box, Stack, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle, faEnvelope } from '@fortawesome/pro-light-svg-icons';
import { jade, moondust, amber } from '~/theme/halo/theme';
import { PARTIES } from '../mockData';
import type { PartyStatus } from '../mockData';

// Flatten all members across all parties
const ALL_USERS = PARTIES.flatMap((p) =>
  p.members.map((m) => ({
    ...m,
    partyLabel: p.label,
    partyFunction: p.function,
    partyId: p.id,
  }))
);

const STATUS_STYLES: Record<PartyStatus, { bg: string; text: string; label: string }> = {
  active:  { bg: jade[50],      text: jade[700],      label: 'Active'  },
  invited: { bg: amber[50],     text: amber[700],     label: 'Invited' },
  pending: { bg: moondust[100], text: moondust[500],  label: 'Pending' },
};

function InitialsAvatar({ name, size = 28 }: { name: string; size?: number }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        bgcolor: moondust[200],
        color: moondust[600],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.4,
        fontWeight: 600,
        flexShrink: 0,
      }}
    >
      {initials}
    </Box>
  );
}

function UserRow({ user, isLast }: { user: typeof ALL_USERS[number]; isLast: boolean }) {
  const statusStyle = STATUS_STYLES[user.status];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 2,
        py: 1.25,
        gap: 2,
        borderBottom: isLast ? 'none' : '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Avatar + name + email */}
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flex: '0 0 260px', minWidth: 0 }}>
        <InitialsAvatar name={user.name} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }} noWrap>
            {user.name}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 10, color: moondust[400], flexShrink: 0 }} />
            <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: '16px' }} noWrap>
              {user.email}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      {/* Team name */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: '18px' }} noWrap>
          {user.partyLabel}
        </Typography>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: '16px' }} noWrap>
          {user.partyFunction}
        </Typography>
      </Box>

      {/* Status badge */}
      <Box
        component="span"
        sx={{
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          px: '8px',
          py: '2px',
          borderRadius: '20px',
          bgcolor: statusStyle.bg,
          color: statusStyle.text,
          fontSize: '11px',
          fontWeight: 400,
          minWidth: 64,
          justifyContent: 'center',
        }}
      >
        <FontAwesomeIcon icon={faCircle} style={{ fontSize: 5 }} />
        {statusStyle.label}
      </Box>
    </Box>
  );
}

export function UsersListView() {
  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      {/* Column headers */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 0.75,
          gap: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.default',
        }}
      >
        <Typography
          sx={{ flex: '0 0 260px', fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          User
        </Typography>
        <Typography
          sx={{ flex: 1, fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          Team
        </Typography>
        <Typography
          sx={{ flexShrink: 0, minWidth: 64, textAlign: 'center', fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          Status
        </Typography>
      </Box>

      {ALL_USERS.map((user, i) => (
        <UserRow key={user.id} user={user} isLast={i === ALL_USERS.length - 1} />
      ))}
    </Box>
  );
}
