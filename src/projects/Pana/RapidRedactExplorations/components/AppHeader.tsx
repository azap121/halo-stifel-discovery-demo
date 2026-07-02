import {
  faCircleInfo,
  faShareNodes,
  faThumbtack,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Avatar, Box, Button, Stack, Typography } from '@mui/material';
import { HaloToggleButtonGroup } from '~/theme/halo/components';
import { appLogos } from '~/assets/app-logos';

export type RedactVersion = 'v1' | 'v2' | 'v3';

interface AppHeaderProps {
  logoKey: string | null;
  name: string;
  version?: RedactVersion;
  onVersionChange?: (v: RedactVersion) => void;
}

export default function AppHeader({ logoKey, name, version, onVersionChange }: AppHeaderProps) {
  const src = logoKey ? appLogos[logoKey] : null;

  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ bgcolor: 'background.paperAlt' }}
    >
      <Stack direction="row" alignItems="center" gap={2}>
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
        {version && onVersionChange && (
          <HaloToggleButtonGroup
            value={version}
            exclusive
            onChange={(_, v) => v && onVersionChange(v as RedactVersion)}
            options={[
              { value: 'v1', label: 'V1' },
              { value: 'v2', label: 'V2' },
              { value: 'v3', label: 'V3' },
            ]}
          />
        )}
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
