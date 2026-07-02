import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faXmark } from '@fortawesome/pro-light-svg-icons';
import { PARTIES } from '../mockData';

interface InviteModalProps {
  open: boolean;
  onClose: () => void;
  preselectedPartyId?: string;
}

export function InviteModal({ open, onClose, preselectedPartyId }: InviteModalProps) {
  const [partyId, setPartyId] = useState(preselectedPartyId ?? PARTIES[0].id);
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const selectedParty = PARTIES.find((p) => p.id === partyId);

  const commitEmail = () => {
    const trimmed = emailInput.trim();
    if (trimmed && !emails.includes(trimmed)) {
      setEmails((prev) => [...prev, trimmed]);
    }
    setEmailInput('');
  };

  const handleEmailKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitEmail();
    }
    if (e.key === 'Backspace' && emailInput === '' && emails.length > 0) {
      setEmails((prev) => prev.slice(0, -1));
    }
  };

  const handleRemoveEmail = (email: string) => {
    setEmails((prev) => prev.filter((e) => e !== email));
  };

  const handleClose = () => {
    setPartyId(preselectedPartyId ?? PARTIES[0].id);
    setEmailInput('');
    setEmails([]);
    setMessage('');
    onClose();
  };

  const handleSend = () => {
    // no-op in prototype
    handleClose();
  };

  const canSend = emails.length > 0 || emailInput.trim().length > 0;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography sx={{ fontSize: 16, fontWeight: 600, color: 'text.primary' }}>
            Invite to team
          </Typography>
          <IconButton size="small" onClick={handleClose} sx={{ color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 1.5 }}>
        <Stack spacing={2.5}>
          {/* Party selector */}
          <FormControl size="small" fullWidth>
            <InputLabel sx={{ fontSize: 13 }}>Team</InputLabel>
            <Select
              value={partyId}
              label="Team"
              onChange={(e) => setPartyId(e.target.value)}
              sx={{ fontSize: 13 }}
            >
              {PARTIES.map((p) => (
                <MenuItem key={p.id} value={p.id} sx={{ fontSize: 13 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography sx={{ fontSize: 13 }}>{p.label}</Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
                      · {p.side}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Email input with tags */}
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mb: 0.75 }}>
              Email addresses
            </Typography>
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                px: 1,
                py: 0.75,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
                minHeight: 40,
                cursor: 'text',
                '&:focus-within': { borderColor: 'primary.main' },
              }}
              onClick={(e) => {
                const input = (e.currentTarget as HTMLElement).querySelector('input');
                input?.focus();
              }}
            >
              {emails.map((email) => (
                <Chip
                  key={email}
                  label={email}
                  size="small"
                  onDelete={() => handleRemoveEmail(email)}
                  sx={{
                    fontSize: 11,
                    height: 22,
                    bgcolor: 'background.default',
                    border: '1px solid',
                    borderColor: 'divider',
                    '& .MuiChip-label': { px: 1 },
                    '& .MuiChip-deleteIcon': { fontSize: 12, mr: 0.25 },
                  }}
                />
              ))}
              <Box
                component="input"
                value={emailInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmailInput(e.target.value)}
                onKeyDown={handleEmailKeyDown}
                onBlur={commitEmail}
                placeholder={emails.length === 0 ? 'name@company.com, …' : ''}
                sx={{
                  flex: 1,
                  minWidth: 160,
                  border: 'none',
                  outline: 'none',
                  bgcolor: 'transparent',
                  fontSize: 13,
                  color: 'text.primary',
                  '&::placeholder': { color: 'text.disabled' },
                }}
              />
            </Box>
            <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: 0.5 }}>
              Press Enter or comma to add multiple
            </Typography>
          </Box>

          {/* Optional message */}
          <TextField
            label="Message (optional)"
            multiline
            rows={3}
            size="small"
            fullWidth
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Inviting you to the ${selectedParty?.label ?? 'team'} data room…`}
            InputLabelProps={{ sx: { fontSize: 13 } }}
            inputProps={{ style: { fontSize: 13 } }}
          />

          {/* Access context note */}
          {selectedParty && (
            <Box
              sx={{
                px: 1.5,
                py: 1,
                bgcolor: 'background.default',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                Invitees will join{' '}
                <Typography component="span" sx={{ fontWeight: 500, color: 'text.primary', fontSize: 12 }}>
                  {selectedParty.label}
                </Typography>{' '}
                and inherit that team's access permissions.
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button
          size="small"
          variant="outlined"
          onClick={handleClose}
          sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', borderColor: 'divider' }}
        >
          Cancel
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canSend}
          onClick={handleSend}
          startIcon={<FontAwesomeIcon icon={faPaperPlane} style={{ fontSize: 11 }} />}
          sx={{ textTransform: 'none', fontSize: 13 }}
        >
          Send invite{emails.length > 1 ? `s (${emails.length})` : ''}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
