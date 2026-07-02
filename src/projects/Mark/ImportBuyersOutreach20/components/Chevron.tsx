/**
 * Custom dropdown chevron for MUI Select / TextField select — replaces the
 * default solid triangle with FA Pro Light's clean angle-down, matching the
 * Halo Select spec.
 *
 * Apply via:
 *   <TextField select SelectProps={{ IconComponent: Chevron }} />
 *
 * Or spread `chevronSelectProps` for convenience.
 */
import { faAngleDown } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box } from '@mui/material';

export function Chevron({ className }: { className?: string }) {
  return (
    <Box
      component="span"
      className={className}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        // MUI applies its own positioning via .MuiSelect-icon; we just supply
        // the glyph. Right-padding matches the input's right gutter.
        right: 12,
      }}
    >
      <FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 14 }} />
    </Box>
  );
}

/** Spread on `<TextField select {...chevronSelectProps}>` for one-line use. */
export const chevronSelectProps = {
  SelectProps: { IconComponent: Chevron },
} as const;
