/**
 * Flow 2 — Add by URL.
 *
 * One URL at a time. "Save and Add Another" clears the URL input so reviewers
 * can paste another URL without round-tripping back to the chooser; "Add
 * buyer" saves and closes the dialog.
 *
 * Domains starting with "unknown-" are treated as unmatched (per the brief)
 * and fall back to a manual edit form.
 */
import {
  faBriefcase,
  faBuilding,
  faCheck,
  faCircleDollar,
  faCircleExclamation,
  faFlag,
  faFolder,
  faHouse,
  faLayerGroup,
  faLink,
  faMoneyBill1,
  faSearch,
  faTag,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import {
  type ExistingBuyerRef,
  type ImportBuyer,
  type BuyerType,
  type Priority,
  type Stage,
  GRATA_DB,
  PRIORITIES,
  STAGES,
  TYPES,
  describeGrata,
  hqLabel,
  normalizeDomain,
} from '../data';
import AboutWithToggle from './AboutWithToggle';
import { chevronSelectProps } from './Chevron';
import FlowDialog from './FlowDialog';
import ManualBuyerForm, { type SaveAction } from './ManualBuyerForm';


let urlCounter = 5000;
const fabricateId = () => `b-url-${++urlCounter}`;

function findMatch(domain: string) {
  if (!domain) return undefined;
  if (domain.startsWith('unknown-')) return undefined;
  return GRATA_DB.find((g) => normalizeDomain(g.url) === domain);
}

export default function UrlSearch({
  open,
  onClose,
  onAddBuyers,
  existingDomains,
  existingBuyers,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onAddBuyers: (buyers: ImportBuyer[]) => void;
  existingDomains: Set<string>;
  existingBuyers: ExistingBuyerRef[];
  onToast: (msg: string, severity?: 'success' | 'info' | 'warning') => void;
}) {
  return (
    <FlowDialog
      open={open}
      onClose={onClose}
      title="Add buyers by URL"
      maxWidth="lg"
    >
      <SingleMode
        onAddBuyers={onAddBuyers}
        existingDomains={existingDomains}
        existingBuyers={existingBuyers}
        onToast={onToast}
        onCloseDialog={onClose}
      />
    </FlowDialog>
  );
}

// ─── Single mode ──────────────────────────────────────────────────────────

type SingleState =
  | { kind: 'empty' }
  | { kind: 'looking-up'; domain: string }
  | {
      kind: 'matched';
      confirmed: boolean;
      domain: string;
      match: typeof GRATA_DB[number];
      type: BuyerType;
      priority: Priority;
      stage: Stage;
    }
  | { kind: 'duplicate'; domain: string; existingName: string }
  | { kind: 'unmatched'; domain: string; name: string; type: BuyerType; priority: Priority; stage: Stage; hqCity: string; hqCountry: string };

function SingleMode({
  onAddBuyers,
  existingDomains,
  existingBuyers,
  onToast,
  onCloseDialog,
}: {
  onAddBuyers: (b: ImportBuyer[]) => void;
  existingDomains: Set<string>;
  existingBuyers: ExistingBuyerRef[];
  onToast: (msg: string, severity?: 'success' | 'info' | 'warning') => void;
  onCloseDialog: () => void;
}) {
  const [input, setInput] = useState('');
  const [state, setState] = useState<SingleState>({ kind: 'empty' });
  const inputRef = useRef<HTMLInputElement>(null);

  function lookup() {
    const domain = normalizeDomain(input);
    if (!domain) return;
    setState({ kind: 'looking-up', domain });
    const delay = 300 + Math.random() * 500;
    window.setTimeout(() => {
      // Existing tracker check first.
      if (existingDomains.has(domain)) {
        const existing = existingBuyers.find((b) => normalizeDomain(b.url) === domain);
        setState({ kind: 'duplicate', domain, existingName: existing?.name ?? domain });
        return;
      }
      const match = findMatch(domain);
      if (match) {
        setState({
          kind: 'matched',
          confirmed: false,
          domain,
          match,
          type: match.type,
          priority: 'Unassigned',
          stage: 'Identified',
        });
      } else {
        // Try to derive a friendly name from the domain (drop TLD).
        const fallbackName = domain
          .replace(/^unknown-/, '')
          .split('.')[0]
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        setState({
          kind: 'unmatched',
          domain,
          name: fallbackName,
          type: 'Unassigned',
          priority: 'Unassigned',
          stage: 'Identified',
          hqCity: '',
          hqCountry: '',
        });
      }
    }, delay);
  }

  function handleMatchedSave(buyer: ImportBuyer, action: SaveAction) {
    onAddBuyers([buyer]);
    setInput('');
    setState({ kind: 'empty' });
    onToast(`${buyer.name} added`, 'success');
    if (action === 'save') {
      // Primary CTA — close the whole dialog.
      onCloseDialog();
    } else {
      // "Save and Add Another" — stay open, focus the URL input for the next.
      inputRef.current?.focus();
    }
  }

  function confirmUnmatched() {
    if (state.kind !== 'unmatched') return;
    if (!state.name.trim()) return;
    const buyer: ImportBuyer = {
      id: fabricateId(),
      name: state.name,
      url: state.domain,
      anchor: false,
      stage: state.stage,
      priority: state.priority,
      type: state.type,
      hq: { city: state.hqCity, country: state.hqCountry },
      assignee: 'SC',
      contacts: [],
      source: 'URL',
    };
    onAddBuyers([buyer]);
    setInput('');
    setState({ kind: 'empty' });
    onToast(`${buyer.name} added`, 'success');
    inputRef.current?.focus();
  }

  return (
    <Stack spacing={2.5} sx={{ pt: 2, pb: 2 }}>
      <Stack spacing={0.5}>
        <Typography
          component="label"
          sx={{ color: 'text.secondary', fontSize: 13, lineHeight: 1.3 }}
        >
          URL
        </Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            inputRef={inputRef}
            fullWidth
            size="small"
            placeholder="acme.com"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                lookup();
              }
            }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={lookup}
            disabled={!input.trim() || state.kind === 'looking-up'}
            startIcon={<FontAwesomeIcon icon={faSearch} />}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap', px: 2.5 }}
          >
            Look up
          </Button>
        </Stack>
      </Stack>

      {state.kind === 'looking-up' && (
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 4, color: 'text.secondary' }}>
          <CircularProgress size={18} />
          <Typography variant="body2">Looking up {state.domain} in Grata…</Typography>
        </Stack>
      )}

      {state.kind === 'duplicate' && (
        <Alert
          severity="warning"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          action={
            <Button size="small" onClick={() => setState({ kind: 'empty' })}>
              Got it
            </Button>
          }
          sx={{ alignItems: 'center' }}
        >
          {state.existingName} is already on the tracker
        </Alert>
      )}

      {state.kind === 'matched' && !state.confirmed && (
        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <MatchCard
            state={state}
            onConfirm={() => setState({ ...state, confirmed: true })}
            onReject={() => setState({ kind: 'empty' })}
          />
        </Box>
      )}

      {state.kind === 'matched' && state.confirmed && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems="flex-start">
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <MatchCard state={state} />
          </Box>
          <Stack spacing={2.5} sx={{ flex: 1, minWidth: 0 }}>
            <ManualBuyerForm
              resetKey={state.domain}
              initial={{
                name: state.match.name,
                url: state.match.url,
                hq: `${state.match.hq.city}, ${state.match.hq.country}`,
                type: state.match.type,
                priority: state.priority,
                stage: state.stage,
                contacts: state.match.contacts.slice(0, 3),
              }}
              existingBuyers={existingBuyers}
              source="URL"
              enableTypeahead={false}
              saveLabel="Add buyer"
              saveAndAnotherLabel="Save and Add Another"
              cancelLabel="Cancel"
              showAddAnother
              onSave={handleMatchedSave}
              onCancel={onCloseDialog}
            />
          </Stack>
        </Stack>
      )}

      {state.kind === 'unmatched' && (
        <UnmatchedForm
          state={state}
          onChange={(patch) => setState({ ...state, ...patch })}
          onAdd={confirmUnmatched}
          onCancel={() => setState({ kind: 'empty' })}
        />
      )}

      {state.kind === 'empty' && (
        <Box sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faLink} style={{ fontSize: 32 }} />
          <Typography variant="body2" sx={{ mt: 1.5 }}>
            Add a URL above to look up a buyer&hellip;
          </Typography>
        </Box>
      )}

    </Stack>
  );
}

function MatchCard({
  state,
  onConfirm,
  onReject,
}: {
  state: Extract<SingleState, { kind: 'matched' }>;
  /** When both callbacks are provided, the confirmation prompt appears at
   *  the bottom of the card. Omit them to render a data-only display. */
  onConfirm?: () => void;
  onReject?: () => void;
}) {
  const { match } = state;
  const profile = describeGrata(match);
  // Card order mirrors the canonical Grata profile layout (row-major):
  //   Estimated Revenue · Employee Estimate · Industry · Ownership
  //   Headquarters · Year Founded · Funding Stage · Total Funding
  //   Business Model · End Customer
  const profileCards: { label: string; value: string; icon: IconDefinition }[] = [
    { label: 'Estimated revenue', value: profile.estimatedRevenue, icon: faCircleDollar },
    { label: 'Employee estimate', value: profile.employeeEstimate, icon: faUsers },
    { label: 'Industry', value: profile.industry, icon: faTag },
    { label: 'Ownership', value: profile.ownership, icon: faBriefcase },
    { label: 'Headquarters', value: hqLabel(match.hq), icon: faHouse },
    { label: 'Year founded', value: profile.yearFounded, icon: faFlag },
    { label: 'Funding stage', value: profile.fundingStage, icon: faLayerGroup },
    { label: 'Total funding', value: profile.totalFunding, icon: faMoneyBill1 },
    { label: 'Business model', value: profile.businessModel, icon: faFolder },
    { label: 'End customer', value: profile.endCustomer, icon: faBuilding },
  ];
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2.5 }}>
      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 400 }}>
          {match.name}
        </Typography>

        <AboutWithToggle text={profile.description} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 1.5,
          }}
        >
          {profileCards.map((card) => (
            <Box
              key={card.label}
              sx={{
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'background.default',
                border: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.75,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    flexShrink: 0,
                    borderRadius: 0.75,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'text.secondary',
                  }}
                >
                  <FontAwesomeIcon icon={card.icon} style={{ fontSize: 13 }} />
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {card.label}
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 400, lineHeight: 1.4 }}>
                {card.value}
              </Typography>
            </Box>
          ))}
        </Box>

        {onConfirm && onReject && (
          <Stack
            spacing={1.5}
            sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}
          >
            <Typography variant="body2" sx={{ color: 'text.primary' }}>
              Is this the company you&rsquo;re looking for?
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<FontAwesomeIcon icon={faCheck} />}
                onClick={onConfirm}
              >
                Yes, continue
              </Button>
              <Button variant="outlined" onClick={onReject}>
                No, try another URL
              </Button>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

function UnmatchedForm({
  state,
  onChange,
  onAdd,
  onCancel,
}: {
  state: Extract<SingleState, { kind: 'unmatched' }>;
  onChange: (patch: Partial<Extract<SingleState, { kind: 'unmatched' }>>) => void;
  onAdd: () => void;
  onCancel: () => void;
}) {
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2.5, bgcolor: 'background.default' }}>
      <Stack spacing={2}>
        <Alert
          severity="info"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          sx={{ alignItems: 'center' }}
        >
          We couldn&rsquo;t match <code>{state.domain}</code> in Grata. Confirm the details below and add it manually — we&rsquo;ve pre-filled what we could scrape.
        </Alert>

        <Stack direction="row" spacing={1.5}>
          <TextField
            label="Buyer name"
            size="small"
            value={state.name}
            onChange={(e) => onChange({ name: e.target.value })}
            sx={{ flex: 1 }}
            required
          />
          <TextField
            label="URL"
            size="small"
            value={state.domain}
            disabled
            sx={{ flex: 1 }}
          />
        </Stack>
        <Stack direction="row" spacing={1.5}>
          <TextField
            select
            {...chevronSelectProps}
            size="small"
            label="Type"
            value={state.type}
            onChange={(e) => onChange({ type: e.target.value as BuyerType })}
            sx={{ flex: 1 }}
          >
            {TYPES.map((t) => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            {...chevronSelectProps}
            size="small"
            label="Priority"
            value={state.priority}
            onChange={(e) => onChange({ priority: e.target.value as Priority })}
            sx={{ flex: 1 }}
          >
            {PRIORITIES.map((p) => (
              <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            {...chevronSelectProps}
            size="small"
            label="Stage"
            value={state.stage}
            onChange={(e) => onChange({ stage: e.target.value as Stage })}
            sx={{ flex: 1 }}
          >
            {STAGES.map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </TextField>
        </Stack>
        <Stack direction="row" spacing={1.5}>
          <TextField
            label="HQ city"
            size="small"
            value={state.hqCity}
            onChange={(e) => onChange({ hqCity: e.target.value })}
            sx={{ flex: 1 }}
          />
          <TextField
            label="HQ country"
            size="small"
            value={state.hqCountry}
            onChange={(e) => onChange({ hqCountry: e.target.value })}
            sx={{ flex: 1 }}
          />
        </Stack>
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button variant="outlined" onClick={onCancel}>
            Discard
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<FontAwesomeIcon icon={faCheck} />}
            onClick={onAdd}
            disabled={!state.name.trim()}
          >
            Add manually
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

