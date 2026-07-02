import {
  faCreditCard,
  faFileLines,
  faGear,
  faLock,
  faSparkles,
  faUpload,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Typography } from '@mui/material';

export type SceneKey = 'landing' | 'seller-permissioning' | 'upsell-inline' | 'upsell-modal' | 'project-brief' | 'bulk-qa';

const SCENES: Array<{ key: SceneKey; label: string; icon: typeof faFileLines }> = [
  { key: 'landing',              label: 'Framing',              icon: faFileLines   },
  { key: 'seller-permissioning', label: 'Seller Permissioning', icon: faGear        },
  { key: 'upsell-inline',  label: 'Upsell: Banner',  icon: faLock        },
  { key: 'upsell-modal',   label: 'Upsell: Modal',   icon: faCreditCard  },
  { key: 'bulk-qa',        label: "Bulk Q's",        icon: faUpload      },
  { key: 'project-brief',  label: 'Project Brief',   icon: faSparkles    },
];

interface SceneToggleProps {
  sceneKey: SceneKey;
  onChange: (key: SceneKey) => void;
}

export default function SceneToggle({ sceneKey, onChange }: SceneToggleProps) {
  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
        display: 'flex',
        overflow: 'hidden',
      }}
    >
      {SCENES.map(({ key, label, icon }) => {
        const active = sceneKey === key;
        return (
          <Box
            key={key}
            onClick={() => onChange(key)}
            sx={{
              px: 1.75,
              py: 0.875,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              bgcolor: active ? 'text.primary' : 'transparent',
              color: active ? 'background.paper' : 'text.secondary',
              transition: 'background-color 120ms, color 120ms',
              '&:hover': active ? {} : { bgcolor: 'action.hover', color: 'text.primary' },
              borderRight: '1px solid',
              borderColor: 'divider',
              '&:last-child': { borderRight: 'none' },
            }}
          >
            <Box sx={{ fontSize: 11, display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={icon} />
            </Box>
            <Typography
              variant="caption"
              component="span"
              sx={{ fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', fontSize: '0.72rem' }}
            >
              {label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
