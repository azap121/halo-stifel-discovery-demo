/**
 * Thin wrapper for the three big flow dialogs (Excel / URL / CRM).
 *
 * Maps the local `maxWidth` to HaloDialog's `size` prop, exposes a `footer`
 * slot, and gives every flow dialog the same chrome. Manual add uses a
 * right-side drawer, not this — see ManualAdd.tsx.
 */
import { type ReactNode } from 'react';
import { Box, DialogActions } from '@mui/material';
import { HaloDialog } from '~/theme/halo/components';

export default function FlowDialog({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: 'md' | 'lg';
}) {
  const size = maxWidth === 'lg' ? 'xl' : 'md';
  return (
    <HaloDialog
      open={open}
      onClose={onClose}
      title={title}
      size={size}
      actions={
        footer ? (
          // HaloDialog wraps actions in DialogActions which spaces buttons
          // with a flex row by default. Letting the footer span the full
          // row keeps right/left-aligned chunks workable inside one Stack.
          <Box sx={{ width: '100%' }}>{footer}</Box>
        ) : undefined
      }
    >
      {children}
    </HaloDialog>
  );
}

export { DialogActions };
