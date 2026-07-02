import {
  faCircleInfo,
  faShareNodes,
  faThumbtack,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Avatar, Box, Button, Stack, Typography } from '@mui/material';
import { appLogos } from '~/assets/app-logos';

interface AppHeaderProps {
  logoKey: string | null;
  name: string;
}

export default function AppHeader({ logoKey, name }: AppHeaderProps) {
  const src = logoKey ? appLogos[logoKey] : null;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        bgcolor: 'background.paperAlt',
      }}
    >
      <Stack direction="row" alignItems="center" gap={1}>
        {src ? (
          <Box
            component="img"
            src={src}
            alt={name}
            sx={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'contain' }}
          />
        ) : (
          <Avatar sx={{ width: 30, height: 30, borderRadius: '4px', fontSize: 13, bgcolor: 'primary.main' }}>
            {name.charAt(0)}
          </Avatar>
        )}
        <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
          {name}
        </Typography>
      </Stack>

      <Stack direction="row" gap={1} alignItems="center">
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Learn More
        </Button>
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faThumbtack} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Pin to navigation
        </Button>
        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faShareNodes} style={{ fontSize: 13 }} />}
          sx={{ textTransform: 'capitalize', color: 'text.secondary' }}
        >
          Share
        </Button>
      </Stack>
    </Stack>
  );
}
