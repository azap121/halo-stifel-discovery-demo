/**
 * Flow 4 — Manually add a buyer.
 *
 * Slide-over panel from the right (~480px), tracker stays visible behind.
 * The form itself lives in ManualBuyerForm — this file just supplies the
 * Drawer chrome and a session "reset key" so the form clears between opens.
 */
import { faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Drawer, IconButton, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import type { ExistingBuyerRef, ImportBuyer } from '../data';
import ManualBuyerForm, { type SaveAction } from './ManualBuyerForm';

export default function ManualAdd({
  open,
  onClose,
  onAddBuyers,
  existingBuyers,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onAddBuyers: (buyers: ImportBuyer[]) => void;
  existingBuyers: ExistingBuyerRef[];
  onToast: (msg: string, severity?: 'success' | 'info' | 'warning') => void;
}) {
  // Bump on every fresh open so the form reseeds to its initial values.
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    if (open) setResetKey((k) => k + 1);
  }, [open]);

  function handleSave(buyer: ImportBuyer, action: SaveAction) {
    onAddBuyers([buyer]);
    onToast(`${buyer.name} added`, 'success');
    if (action === 'save') {
      onClose();
    }
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: false }}
      PaperProps={{
        sx: {
          width: 480,
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 3, py: 2.25, borderBottom: 1, borderColor: 'divider' }}
      >
        <Typography variant="h6" sx={{ fontWeight: 400 }}>
          Add buyer manually
        </Typography>
        <IconButton onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5 }}>
        <ManualBuyerForm
          resetKey={resetKey}
          existingBuyers={existingBuyers}
          onSave={handleSave}
          onCancel={onClose}
          showAddAnother
        />
      </Box>
    </Drawer>
  );
}
