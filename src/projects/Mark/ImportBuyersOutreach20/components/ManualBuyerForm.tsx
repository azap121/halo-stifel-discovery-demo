/**
 * ManualBuyerForm — the buyer-edit form used by:
 *   1. ManualAdd (wrapped in a right-side Drawer for the manual flow)
 *   2. UrlSearch (rendered inline on the right after a URL match is confirmed,
 *      pre-filled with Grata data)
 *
 * Owns its own state. Initial values come from the `initial` prop; the form
 * resets to those values whenever `resetKey` changes (parent toggles this
 * when opening/reopening with different seed data).
 *
 * Save logic gates on Buyer name + Buyer URL being non-empty; the parent
 * receives a fully-built Buyer through `onSave` and decides what to do next.
 */
import {
  faAnchor,
  faCircleExclamation,
  faPlus,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  Link,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSIGNEES,
  CURRENT_USER_INITIALS,
  UNASSIGNED,
  type ExistingBuyerRef,
  type ImportBuyer,
  type BuyerType,
  type Contact,
  type GrataRecord,
  type Priority,
  type Stage,
  GRATA_DB,
  PRIORITIES,
  STAGES,
  TYPES,
  nameSimilarity,
  normalizeDomain,
} from '../data';
import { chevronSelectProps } from './Chevron';

const EMPTY_CONTACT = (): Contact => ({ first: '', last: '', title: '', email: '' });

let manualCounter = 7000;
const fabricateId = () => `b-man-${++manualCounter}`;

export interface ManualBuyerFormInitial {
  name?: string;
  url?: string;
  anchor?: boolean;
  stage?: Stage;
  priority?: Priority;
  type?: BuyerType;
  hq?: string;
  assignee?: string;
  contacts?: Contact[];
}

export type SaveAction = 'save' | 'save-and-another';

export interface ManualBuyerFormProps {
  /** Bump to reseed from `initial` (e.g. when reopening the dialog). */
  resetKey?: string | number;
  initial?: ManualBuyerFormInitial;
  existingBuyers: ExistingBuyerRef[];
  /** Tag stamped onto the saved Buyer — defaults to "Manual". */
  source?: ImportBuyer['source'];
  /** Whether typeahead lookups against the Grata mock DB fire on name input. */
  enableTypeahead?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
  saveAndAnotherLabel?: string;
  showAddAnother?: boolean;
  showCancel?: boolean;
  onSave: (buyer: ImportBuyer, action: SaveAction) => void;
  onCancel?: () => void;
}

/** External-label wrapper — Halo pattern is label above the input. */
function Field({
  label,
  optional,
  children,
}: {
  label: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <Stack spacing={0.5}>
      <Typography
        component="label"
        sx={{ color: 'text.secondary', fontSize: 13, lineHeight: 1.3 }}
      >
        {label}
        {optional && (
          <Box component="span" sx={{ color: 'text.disabled', ml: 0.5 }}>
            (optional)
          </Box>
        )}
      </Typography>
      {children}
    </Stack>
  );
}

export default function ManualBuyerForm({
  resetKey,
  initial,
  existingBuyers,
  source = 'Manual',
  enableTypeahead = true,
  saveLabel = 'Add buyer',
  cancelLabel = 'Cancel',
  saveAndAnotherLabel = 'Save & add another',
  showAddAnother = false,
  showCancel = true,
  onSave,
  onCancel,
}: ManualBuyerFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [anchor, setAnchor] = useState(initial?.anchor ?? false);
  const [stage, setStage] = useState<Stage>(initial?.stage ?? 'Identified');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'Unassigned');
  const [type, setType] = useState<BuyerType>(initial?.type ?? 'Unassigned');
  const [hq, setHq] = useState(initial?.hq ?? '');
  const [assignee, setAssignee] = useState<string>(initial?.assignee ?? CURRENT_USER_INITIALS);
  const [contacts, setContacts] = useState<Contact[]>(initial?.contacts?.length ? initial.contacts : [EMPTY_CONTACT()]);

  // Typeahead state. No visible "looking up" indicator — suggestions just
  // appear when ready.
  const [suggestions, setSuggestions] = useState<GrataRecord[]>([]);
  const [typeaheadOpen, setTypeaheadOpen] = useState(false);
  const typeaheadDebounceRef = useRef<number | null>(null);

  // Dedup warning state.
  const [dupWarning, setDupWarning] = useState<{ existingName: string } | null>(null);

  // Reseed from `initial` whenever `resetKey` changes.
  useEffect(() => {
    setName(initial?.name ?? '');
    setUrl(initial?.url ?? '');
    setAnchor(initial?.anchor ?? false);
    setStage(initial?.stage ?? 'Identified');
    setPriority(initial?.priority ?? 'Unassigned');
    setType(initial?.type ?? 'Unassigned');
    setHq(initial?.hq ?? '');
    setAssignee(initial?.assignee ?? CURRENT_USER_INITIALS);
    setContacts(initial?.contacts?.length ? initial.contacts.map((c) => ({ ...c })) : [EMPTY_CONTACT()]);
    setSuggestions([]);
    setTypeaheadOpen(false);
    setDupWarning(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  // Typeahead lookup on name change (debounced).
  useEffect(() => {
    if (!enableTypeahead) return;
    if (typeaheadDebounceRef.current) window.clearTimeout(typeaheadDebounceRef.current);
    if (name.trim().length < 3) {
      setSuggestions([]);
      setTypeaheadOpen(false);
      return;
    }
    typeaheadDebounceRef.current = window.setTimeout(() => {
      const q = name.toLowerCase().trim();
      const matches = GRATA_DB.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.url.toLowerCase().includes(q),
      ).slice(0, 6);
      setSuggestions(matches);
      setTypeaheadOpen(matches.length > 0);
    }, 350);
    return () => {
      if (typeaheadDebounceRef.current) window.clearTimeout(typeaheadDebounceRef.current);
    };
  }, [name, enableTypeahead]);

  function applySuggestion(s: GrataRecord) {
    setName(s.name);
    setUrl(s.url);
    setHq(`${s.hq.city}, ${s.hq.country}`);
    setType(s.type);
    if (s.contacts.length > 0) {
      setContacts(s.contacts.slice(0, 3).map((c) => ({ ...c })));
    }
    setTypeaheadOpen(false);
    setSuggestions([]);
    setDupWarning(null);
  }

  function onNameBlur() {
    if (!name.trim()) return;
    const match = existingBuyers.find((b) => nameSimilarity(b.name, name) >= 0.85);
    if (match) {
      setDupWarning({ existingName: match.name });
    } else {
      setDupWarning(null);
    }
    window.setTimeout(() => setTypeaheadOpen(false), 150);
  }

  function addContact() {
    setContacts((cur) => [...cur, EMPTY_CONTACT()]);
  }
  function patchContact(idx: number, patch: Partial<Contact>) {
    setContacts((cur) => cur.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  }
  function removeContact(idx: number) {
    setContacts((cur) => cur.filter((_, i) => i !== idx));
  }

  const canSave = useMemo(
    () => name.trim().length > 0 && url.trim().length > 0,
    [name, url],
  );

  function buildBuyer(): ImportBuyer {
    const cleanedContacts = contacts.filter((c) => c.first.trim() || c.last.trim() || c.email.trim());
    const [hqCityPart, ...hqCountryParts] = hq.split(',');
    return {
      id: fabricateId(),
      name: name.trim(),
      url: normalizeDomain(url),
      anchor,
      stage,
      priority,
      type,
      hq: { city: (hqCityPart ?? '').trim(), country: hqCountryParts.join(',').trim() },
      assignee: assignee === UNASSIGNED ? '' : assignee,
      contacts: cleanedContacts,
      source,
    };
  }

  function handleSave(action: SaveAction) {
    if (!canSave) return;
    onSave(buildBuyer(), action);
    if (action === 'save-and-another') {
      // Clear so the user can enter a brand-new buyer next.
      setName('');
      setUrl('');
      setAnchor(false);
      setStage('Identified');
      setPriority('Unassigned');
      setType('Unassigned');
      setHq('');
      setAssignee(CURRENT_USER_INITIALS);
      setContacts([EMPTY_CONTACT()]);
      setDupWarning(null);
    }
  }

  return (
    <Stack
      spacing={2.25}
      sx={{
        '& .MuiOutlinedInput-root': { minHeight: 44 },
        '& .MuiOutlinedInput-input': { py: '10px' },
        '& .MuiSelect-select': { py: '10px' },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <Field label="Buyer name">
          <TextField
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={onNameBlur}
            onFocus={() => enableTypeahead && name.length >= 3 && setTypeaheadOpen(true)}
            autoComplete="off"
            placeholder="Acme Corporation"
          />
        </Field>
        {typeaheadOpen && suggestions.length > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              zIndex: 10,
              mt: 0.5,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              boxShadow: 3,
              maxHeight: 280,
              overflowY: 'auto',
            }}
          >
            {suggestions.map((s) => (
              <Box
                key={s.url}
                onMouseDown={() => applySuggestion(s)}
                sx={{
                  px: 1.5,
                  py: 1.25,
                  cursor: 'pointer',
                  borderBottom: 1,
                  borderColor: 'divider',
                  '&:last-of-type': { borderBottom: 0 },
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 400 }}>
                  {s.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {s.url} · {s.sector}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {dupWarning && (
        <Alert
          severity="warning"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          action={
            <Button size="small" onClick={() => setDupWarning(null)}>
              Add anyway
            </Button>
          }
        >
          <Typography variant="body2">
            <strong>{dupWarning.existingName}</strong> looks similar to an existing buyer on the tracker.
            {' '}
            <Link underline="hover" sx={{ cursor: 'pointer' }}>
              Open existing record
            </Link>
          </Typography>
        </Alert>
      )}

      <Field label="Buyer URL">
        <TextField
          fullWidth
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="acme.com"
        />
      </Field>

      <Field label="Anchor">
        <TextField
          fullWidth
          select
          {...chevronSelectProps}
          value={anchor ? 'yes' : 'no'}
          onChange={(e) => setAnchor(e.target.value === 'yes')}
        >
          <MenuItem value="no">Not anchor buyer</MenuItem>
          <MenuItem value="yes">
            <Stack direction="row" alignItems="center" spacing={1} component="span">
              <FontAwesomeIcon icon={faAnchor} style={{ fontSize: 13 }} />
              <Box component="span">Anchor buyer</Box>
            </Stack>
          </MenuItem>
        </TextField>
      </Field>

      <Field label="Stage">
        <TextField
          fullWidth
          select
          {...chevronSelectProps}
          value={stage}
          onChange={(e) => setStage(e.target.value as Stage)}
        >
          {STAGES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Field>

      <Field label="Priority">
        <TextField
          fullWidth
          select
          {...chevronSelectProps}
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          {PRIORITIES.map((p) => (
            <MenuItem key={p} value={p}>{p}</MenuItem>
          ))}
        </TextField>
      </Field>

      <Field label="Type">
        <TextField
          fullWidth
          select
          {...chevronSelectProps}
          value={type}
          onChange={(e) => setType(e.target.value as BuyerType)}
        >
          {TYPES.map((t) => (
            <MenuItem key={t} value={t}>{t}</MenuItem>
          ))}
        </TextField>
      </Field>

      <Field label="HQ" optional>
        <TextField
          fullWidth
          value={hq}
          onChange={(e) => setHq(e.target.value)}
          placeholder="Austin, TX"
        />
      </Field>

      <Field label="Assignee">
        <TextField
          fullWidth
          select
          {...chevronSelectProps}
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        >
          {/* 1. Current user first */}
          {ASSIGNEES.filter((a) => a.initials === CURRENT_USER_INITIALS).map((a) => (
            <MenuItem key={a.initials} value={a.initials}>
              {a.first} {a.last} (you)
            </MenuItem>
          ))}
          {/* 2. Divider */}
          <Divider component="li" sx={{ my: 0.5 }} />
          {/* 3. Unassigned */}
          <MenuItem value={UNASSIGNED}>Unassigned</MenuItem>
          {/* 4. Divider */}
          <Divider component="li" sx={{ my: 0.5 }} />
          {/* 5. Everyone else, alphabetical by first name */}
          {ASSIGNEES
            .filter((a) => a.initials !== CURRENT_USER_INITIALS)
            .slice()
            .sort((a, b) => a.first.localeCompare(b.first))
            .map((a) => (
              <MenuItem key={a.initials} value={a.initials}>
                {a.first} {a.last}
              </MenuItem>
            ))}
        </TextField>
      </Field>

      <Box sx={{ pt: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 400, mb: 1 }}>
          Contacts
        </Typography>
        <Stack spacing={1.5}>
          {contacts.map((c, i) => (
            <Box
              key={i}
              sx={{
                p: 2,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'background.default',
              }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Contact {i + 1}
                  </Typography>
                  <Tooltip title="Remove">
                    <IconButton
                      size="small"
                      onClick={() => removeContact(i)}
                      sx={{ color: 'error.main' }}
                    >
                      <FontAwesomeIcon icon={faTrash} style={{ fontSize: 11 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
                <Stack direction="row" spacing={1.5}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Field label="First">
                      <TextField
                        fullWidth
                        value={c.first}
                        onChange={(e) => patchContact(i, { first: e.target.value })}
                      />
                    </Field>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Field label="Last">
                      <TextField
                        fullWidth
                        value={c.last}
                        onChange={(e) => patchContact(i, { last: e.target.value })}
                      />
                    </Field>
                  </Box>
                </Stack>
                <Field label="Job title" optional>
                  <TextField
                    fullWidth
                    value={c.title}
                    onChange={(e) => patchContact(i, { title: e.target.value })}
                  />
                </Field>
                <Field label="Email">
                  <TextField
                    fullWidth
                    value={c.email}
                    type="email"
                    onChange={(e) => patchContact(i, { email: e.target.value })}
                  />
                </Field>
              </Stack>
            </Box>
          ))}
        </Stack>
        <Box sx={{ mt: 1 }}>
          <Button
            size="small"
            startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
            onClick={addContact}
            sx={{ textTransform: 'none', pl: 0 }}
          >
            {contacts.length === 0 ? 'Add a contact' : 'Add another contact'}
          </Button>
        </Box>
      </Box>

      <Stack
        direction="row"
        justifyContent="flex-end"
        spacing={1}
        sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider', mt: 1 }}
      >
        {showCancel && onCancel && (
          <Button variant="outlined" onClick={onCancel}>
            {cancelLabel}
          </Button>
        )}
        {showAddAnother && (
          <Button variant="outlined" onClick={() => handleSave('save-and-another')} disabled={!canSave}>
            {saveAndAnotherLabel}
          </Button>
        )}
        <Button
          variant="contained"
          color="primary"
          onClick={() => handleSave('save')}
          disabled={!canSave}
        >
          {saveLabel}
        </Button>
      </Stack>
    </Stack>
  );
}
