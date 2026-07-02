import { useState } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { PARTIES } from '../mockData';

interface InvitePersonModalProps {
  open: boolean;
  onClose: () => void;
  defaultPartyId?: string;
}

export function InvitePersonModal({ open, onClose, defaultPartyId }: InvitePersonModalProps) {
  const [emailInput, setEmailInput] = useState('');
  const [emails, setEmails] = useState<string[]>([]);
  const [partyId, setPartyId] = useState(defaultPartyId ?? '');
  const [team, setTeam] = useState('');

  const addEmail = () => {
    const email = emailInput.trim();
    if (email && !emails.includes(email)) {
      setEmails((prev) => [...prev, email]);
      setEmailInput('');
    }
  };

  const handleClose = () => {
    setEmailInput('');
    setEmails([]);
    setPartyId(defaultPartyId ?? '');
    setTeam('');
    onClose();
  };

  const canInvite = emails.length > 0 && partyId.length > 0;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 600, pb: 1.5 }}>
        Invite people
      </DialogTitle>

      <DialogContent sx={{ pt: '8px !important', pb: 0 }}>
        <Stack spacing={2}>
          {/* Email input */}
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <TextField
              label="Email addresses"
              size="small"
              fullWidth
              placeholder="name@company.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addEmail(); }
              }}
              helperText="Press Enter or comma to add multiple"
              autoFocus
            />
            <Button
              size="small"
              variant="outlined"
              onClick={addEmail}
              sx={{ textTransform: 'none', fontSize: 12, flexShrink: 0, mt: 0.25 }}
            >
              Add
            </Button>
          </Stack>

          {emails.length > 0 && (
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mt: -1 }}>
              {emails.map((email) => (
                <Chip
                  key={email}
                  label={email}
                  size="small"
                  onDelete={() => setEmails((prev) => prev.filter((e) => e !== email))}
                  sx={{ fontSize: 11, height: 22 }}
                />
              ))}
            </Stack>
          )}

          {/* Party */}
          <FormControl size="small" fullWidth>
            <InputLabel>Team</InputLabel>
            <Select
              label="Team"
              value={partyId}
              onChange={(e) => setPartyId(e.target.value)}
            >
              {PARTIES.map((p) => (
                <MenuItem key={p.id} value={p.id} sx={{ fontSize: 13 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <span>{p.label}</span>
                    <Typography component="span" sx={{ fontSize: 11, color: 'text.disabled' }}>
                      {p.function}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Team — optional */}
          <TextField
            label="Team or title"
            size="small"
            fullWidth
            placeholder="e.g. Managing Director"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            helperText="Optional"
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button size="small" variant="outlined" onClick={handleClose} sx={{ textTransform: 'none', fontSize: 13 }}>
          Cancel
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canInvite}
          onClick={handleClose}
          sx={{ textTransform: 'none', fontSize: 13 }}
        >
          {emails.length > 1 ? `Send ${emails.length} invites` : 'Send invite'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
