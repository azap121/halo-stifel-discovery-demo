import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faFilePdf, faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTheme } from '@mui/material';
import { HaloAlert, HaloIconButton } from '~/theme/halo/components';

interface Props {
  name: string;
  /** Defaults to a red PDF icon. */
  icon?: IconDefinition;
  /** Override the icon color (defaults to theme.palette.error.main). */
  iconColor?: string;
  /** When provided, renders an X action button. */
  onRemove?: () => void;
}

export default function FileAlert({ name, icon = faFilePdf, iconColor, onRemove }: Props) {
  const theme = useTheme();
  return (
    <HaloAlert
      severity="info"
      icon={<FontAwesomeIcon icon={icon} style={{ fontSize: 14, color: iconColor ?? theme.palette.error.main }} />}
      action={
        onRemove ? (
          <HaloIconButton size="small" onClick={onRemove} sx={{ p: 0.5 }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
          </HaloIconButton>
        ) : undefined
      }
    >
      {name}
    </HaloAlert>
  );
}
