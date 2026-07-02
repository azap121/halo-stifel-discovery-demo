import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import { faPlus, faXmark } from '@fortawesome/pro-light-svg-icons';

type PartyType = 'external-bidder' | 'external-legal' | 'external-other' | 'internal';
type AccessTemplate = 'view' | 'download' | 'full';

interface PartyDraft {
  id: string;
  name: string;
  type: PartyType;
}

const PARTY_TYPE_LABELS: Record<PartyType, string> = {
  'external-bidder': 'Bidder',
  'external-legal': 'Legal counsel',
  'external-other': 'External — other',
  'internal': 'Internal',
};

const ACCESS_TEMPLATE_LABELS: Record<AccessTemplate, string> = {
  view: 'View only',
  download: 'Download',
  full: 'Full access',
};

let _id = 0;
const newDraft = (): PartyDraft => ({ id: String(++_id), name: '', type: 'external-bidder' });

interface AddPartyModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddPartyModal({ open, onClose }: AddPartyModalProps) {
  const [parties, setParties] = useState<PartyDraft[]>(() => [newDraft()]);
  const [accessTemplate, setAccessTemplate] = useState<AccessTemplate>('view');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteInput, setInviteInput] = useState('');
  const [inviteEmails, setInviteEmails] = useState<string[]>([]);

  const isBatch = parties.length > 1;

  const addParty = () => setParties((prev) => [...prev, newDraft()]);
  const removeParty = (id: string) => setParties((prev) => prev.filter((p) => p.id !== id));
  const updateParty = (id: string, field: keyof Omit<PartyDraft, 'id'>, value: string) =>
    setParties((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));

  const addEmail = () => {
    const email = inviteInput.trim();
    if (email && !inviteEmails.includes(email)) {
      setInviteEmails((prev) => [...prev, email]);
      setInviteInput('');
    }
  };

  const handleClose = () => {
    setParties([newDraft()]);
    setAccessTemplate('view');
    setInviteOpen(false);
    setInviteInput('');
    setInviteEmails([]);
    onClose();
  };

  const canCreate = parties.every((p) => p.name.trim().length > 0);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontSize: 15, fontWeight: 600, pb: 1.5 }}>
        {isBatch ? `Add ${parties.length} parties` : 'Add party'}
      </DialogTitle>

      <DialogContent sx={{ pt: '8px !important', pb: 0 }}>
        <Stack spacing={2}>
          {/* Party entries */}
          {parties.map((party, idx) => (
            <Box key={party.id}>
              {isBatch && (
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Team {idx + 1}
                  </Typography>
                  <IconButton size="small" onClick={() => removeParty(party.id)} sx={{ color: 'text.disabled', p: 0.25 }}>
                    <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
                  </IconButton>
                </Stack>
              )}
              <Stack spacing={1.5}>
                <TextField
                  label="Team name"
                  size="small"
                  fullWidth
                  value={party.name}
                  onChange={(e) => updateParty(party.id, 'name', e.target.value)}
                  placeholder="e.g. Bidder C"
                  autoFocus={idx === 0 && !isBatch}
                />
                <FormControl size="small" fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select
                    label="Type"
                    value={party.type}
                    onChange={(e) => updateParty(party.id, 'type', e.target.value)}
                  >
                    {Object.entries(PARTY_TYPE_LABELS).map(([v, l]) => (
                      <MenuItem key={v} value={v} sx={{ fontSize: 13 }}>{l}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              {isBatch && idx < parties.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          ))}

          {/* Add another party */}
          <Button
            size="small"
            variant="text"
            startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
            onClick={addParty}
            sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', alignSelf: 'flex-start', pl: 0, minWidth: 0 }}
          >
            Add another party
          </Button>

          <Divider />

          {/* Access template — shared across all parties */}
          <Box>
            {isBatch && (
              <Typography sx={{ fontSize: 11, color: 'text.disabled', mb: 0.75 }}>
                Applied to all {parties.length} parties
              </Typography>
            )}
            <FormControl size="small" fullWidth>
              <InputLabel>Access template</InputLabel>
              <Select
                label="Access template"
                value={accessTemplate}
                onChange={(e) => setAccessTemplate(e.target.value as AccessTemplate)}
              >
                {Object.entries(ACCESS_TEMPLATE_LABELS).map(([v, l]) => (
                  <MenuItem key={v} value={v} sx={{ fontSize: 13 }}>{l}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Invite members — single-party mode only */}
          {!isBatch && (
            <Box>
              {!inviteOpen ? (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                  onClick={() => setInviteOpen(true)}
                  sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', pl: 0, minWidth: 0 }}
                >
                  Invite members
                </Button>
              ) : (
                <Stack spacing={1}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography sx={{ fontSize: 13, color: 'text.primary', fontWeight: 500 }}>
                      Invite members
                      <Typography component="span" sx={{ fontSize: 11, color: 'text.disabled', fontWeight: 400, ml: 0.75 }}>
                        optional
                      </Typography>
                    </Typography>
                    <IconButton size="small" onClick={() => { setInviteOpen(false); setInviteEmails([]); setInviteInput(''); }} sx={{ color: 'text.disabled', p: 0.25 }}>
                      <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
                    </IconButton>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      size="small"
                      placeholder="name@company.com"
                      value={inviteInput}
                      onChange={(e) => setInviteInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addEmail(); }
                      }}
                      fullWidth
                      autoFocus
                    />
                    <Button size="small" variant="outlined" onClick={addEmail} sx={{ textTransform: 'none', fontSize: 12, flexShrink: 0 }}>
                      Add
                    </Button>
                  </Stack>
                  {inviteEmails.length > 0 && (
                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      {inviteEmails.map((email) => (
                        <Chip
                          key={email}
                          label={email}
                          size="small"
                          onDelete={() => setInviteEmails((prev) => prev.filter((e) => e !== email))}
                          sx={{ fontSize: 11, height: 22 }}
                        />
                      ))}
                    </Stack>
                  )}
                </Stack>
              )}
            </Box>
          )}

          {isBatch && (
            <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: -1 }}>
              You can invite members to each party after they're created.
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button size="small" variant="outlined" onClick={handleClose} sx={{ textTransform: 'none', fontSize: 13 }}>
          Cancel
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canCreate}
          onClick={handleClose}
          sx={{ textTransform: 'none', fontSize: 13 }}
        >
          {isBatch ? `Create ${parties.length} parties` : 'Create party'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
