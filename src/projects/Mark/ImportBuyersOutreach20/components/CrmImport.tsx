/**
 * Flow 3 — Import from CRM.
 *
 * Mirrors the URL-search single-lookup flow:
 *  1. First open shows a fake OAuth "Connect CRM" step (Salesforce or
 *     DealCloud). Subsequent opens skip straight to the search panel.
 *  2. Search the CRM for one account by name, domain, or ID.
 *  3. Show the CRM record on the left as a half-width card.
 *  4. Confirm → split into MatchCard (left) + ManualBuyerForm (right,
 *     pre-filled with the CRM record). Save → buyer added + (optionally) a
 *     silent "Activity logged" toast.
 */
import {
  faBriefcase,
  faBuildingColumns,
  faCheck,
  faCircleExclamation,
  faCircleUser,
  faClock,
  faGlobe,
  faHashtag,
  faSearch,
  faUser,
} from '@fortawesome/pro-light-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import {
  type ExistingBuyerRef,
  type ImportBuyer,
  type CrmAccount,
  CRM_ACCOUNTS,
  GRATA_DB,
  normalizeDomain,
} from '../data';
import AboutWithToggle from './AboutWithToggle';
import FlowDialog from './FlowDialog';
import ManualBuyerForm, { type SaveAction } from './ManualBuyerForm';

// Connection persists for the lifetime of the page — survives close/reopen.
const connectionState = { connected: false };

export default function CrmImport({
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
  const [phase, setPhase] = useState<'connect' | 'connecting' | 'search'>(
    connectionState.connected ? 'search' : 'connect',
  );

  useEffect(() => {
    if (!open) return;
    setPhase(connectionState.connected ? 'search' : 'connect');
  }, [open]);

  function connect() {
    setPhase('connecting');
    window.setTimeout(() => {
      connectionState.connected = true;
      setPhase('search');
      onToast('Connected to CRM', 'success');
    }, 900);
  }

  return (
    <FlowDialog
      open={open}
      onClose={onClose}
      title="Import buyers from CRM"
      maxWidth="lg"
    >
      {phase === 'connect' && (
        <Stack alignItems="center" spacing={2.5} sx={{ py: 6 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              bgcolor: 'action.hover',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FontAwesomeIcon icon={faBuildingColumns} style={{ fontSize: 28 }} />
          </Box>
          <Stack spacing={0.75} alignItems="center" sx={{ maxWidth: 460, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 400 }}>
              Connect your CRM
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Pull accounts directly from Salesforce or DealCloud. We&rsquo;ll keep this connection
              available across all your Outreach projects.
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="contained" color="primary" onClick={connect}>
              Connect CRM
            </Button>
          </Stack>
        </Stack>
      )}

      {phase === 'connecting' && (
        <Stack alignItems="center" spacing={2} sx={{ py: 6 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Authorising with your CRM&hellip;
          </Typography>
        </Stack>
      )}

      {phase === 'search' && (
        <SearchMode
          onAddBuyers={onAddBuyers}
          existingDomains={existingDomains}
          existingBuyers={existingBuyers}
          onToast={onToast}
          onCloseDialog={onClose}
        />
      )}
    </FlowDialog>
  );
}

// ─── Search single-lookup mode ────────────────────────────────────────────

type SearchState =
  | { kind: 'empty' }
  | { kind: 'looking-up'; query: string }
  | { kind: 'multiple'; query: string; candidates: CrmAccount[] }
  | {
      kind: 'matched';
      confirmed: boolean;
      account: CrmAccount;
    }
  | { kind: 'duplicate'; query: string; existingName: string }
  | { kind: 'no-match'; query: string };

/**
 * Returns ALL accounts whose name / domain / ID contains the query (case-
 * insensitive substring match). Caller decides what to do with the count:
 *  - 0 → 'no-match'
 *  - 1 → 'matched'
 *  - 2+ → 'multiple' (inline disambiguation list)
 */
function findAccounts(query: string): CrmAccount[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return CRM_ACCOUNTS.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.domain.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q),
  );
}

function describeAccount(a: CrmAccount): string {
  return `${a.accountType} account in ${a.sector}. Owned by ${a.owner}. Last activity ${a.lastActivity.toLowerCase()}.`;
}

function SearchMode({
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
  const [state, setState] = useState<SearchState>({ kind: 'empty' });
  const inputRef = useRef<HTMLInputElement>(null);

  function lookup() {
    const query = input.trim();
    if (!query) return;
    setState({ kind: 'looking-up', query });
    const delay = 600 + Math.random() * 600;
    window.setTimeout(() => {
      const candidates = findAccounts(query);
      if (candidates.length === 0) {
        setState({ kind: 'no-match', query });
        return;
      }
      if (candidates.length === 1) {
        // Skip disambiguation when there's only one hit.
        pickCandidate(candidates[0], query);
        return;
      }
      setState({ kind: 'multiple', query, candidates });
    }, delay);
  }

  function pickCandidate(account: CrmAccount, query: string) {
    const domain = normalizeDomain(account.domain);
    if (existingDomains.has(domain)) {
      const existing = existingBuyers.find((b) => normalizeDomain(b.url) === domain);
      setState({
        kind: 'duplicate',
        query,
        existingName: existing?.name ?? account.name,
      });
      return;
    }
    setState({ kind: 'matched', confirmed: false, account });
  }

  function handleMatchedSave(buyer: ImportBuyer, action: SaveAction) {
    onAddBuyers([buyer]);
    setInput('');
    setState({ kind: 'empty' });
    onToast(`${buyer.name} added`, 'success');
    // Silent "Activity logged" toast, mirrors the legacy CRM flow.
    window.setTimeout(() => {
      onToast(`Activity logged in CRM for ${buyer.name}`, 'info');
    }, 800);
    if (action === 'save') {
      onCloseDialog();
    } else {
      inputRef.current?.focus();
    }
  }

  return (
    <Stack spacing={2.5} sx={{ pt: 2, pb: 2 }}>
      <Stack spacing={0.5}>
        <Typography
          component="label"
          sx={{ color: 'text.secondary', fontSize: 13, lineHeight: 1.3 }}
        >
          Search CRM
        </Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            inputRef={inputRef}
            fullWidth
            size="small"
            placeholder="Account name, domain, or ID"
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
          <Typography variant="body2">Searching CRM for &ldquo;{state.query}&rdquo;&hellip;</Typography>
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

      {state.kind === 'no-match' && (
        <Alert
          severity="info"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          action={
            <Button size="small" onClick={() => setState({ kind: 'empty' })}>
              Try again
            </Button>
          }
          sx={{ alignItems: 'center' }}
        >
          No CRM account matches &ldquo;{state.query}&rdquo;
        </Alert>
      )}

      {state.kind === 'multiple' && (
        <Stack spacing={1.25}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {state.candidates.length} accounts match &ldquo;{state.query}&rdquo; — pick one to continue
          </Typography>
          <Box
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            <Stack divider={<Divider />}>
              {state.candidates.map((a) => (
                <Box
                  key={a.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => pickCandidate(a, state.query)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pickCandidate(a, state.query);
                    }
                  }}
                  sx={{
                    px: 2,
                    py: 1.5,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                    '&:focus-visible': {
                      outline: 'none',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2" sx={{ fontWeight: 400 }}>
                          {a.name}
                        </Typography>
                        <Chip
                          label={a.accountType}
                          size="small"
                          variant="outlined"
                          sx={{ height: 20, fontSize: 11 }}
                        />
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {a.domain} · {a.sector} · {a.geography} · Owner: {a.owner} · Last activity {a.lastActivity.toLowerCase()}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.disabled', flexShrink: 0 }}>
                      {a.id}
                    </Typography>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Box>
        </Stack>
      )}

      {state.kind === 'matched' && !state.confirmed && (
        <Box sx={{ width: { xs: '100%', md: '50%' } }}>
          <MatchCard
            account={state.account}
            onConfirm={() => setState({ ...state, confirmed: true })}
            onReject={() => setState({ kind: 'empty' })}
          />
        </Box>
      )}

      {state.kind === 'matched' && state.confirmed && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems="flex-start">
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <MatchCard account={state.account} />
          </Box>
          <Stack spacing={2.5} sx={{ flex: 1, minWidth: 0 }}>
            <ManualBuyerForm
              resetKey={state.account.id}
              initial={initialFromAccount(state.account)}
              existingBuyers={existingBuyers}
              source="CRM"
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

      {state.kind === 'empty' && (
        <Box sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faBuildingColumns} style={{ fontSize: 32 }} />
          <Typography variant="body2" sx={{ mt: 1.5 }}>
            Search for an account above to look up a buyer&hellip;
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

/** Pre-fill the buyer form from a CRM record, enriching HQ + type from the
 *  Grata mock DB when the domain matches (helps the form look complete). */
function initialFromAccount(account: CrmAccount) {
  const dom = normalizeDomain(account.domain);
  const grata = GRATA_DB.find((g) => normalizeDomain(g.url) === dom);
  return {
    name: account.name,
    url: dom,
    hq: grata ? `${grata.hq.city}, ${grata.hq.country}` : '',
    type: grata?.type ?? (/(PE|equity|capital)/i.test(account.sector) ? 'Financial' as const : 'Strategic' as const),
    priority: 'Unassigned' as const,
    stage: 'Identified' as const,
    contacts: grata?.contacts.slice(0, 3).map((c) => ({ ...c })) ?? [],
  };
}

// ─── MatchCard (mirrors URL search MatchCard, CRM data) ───────────────────

function MatchCard({
  account,
  onConfirm,
  onReject,
}: {
  account: CrmAccount;
  onConfirm?: () => void;
  onReject?: () => void;
}) {
  const profileCards: { label: string; value: string; icon: IconDefinition }[] = [
    { label: 'Account type', value: account.accountType, icon: faCircleUser },
    { label: 'Sector', value: account.sector, icon: faBriefcase },
    { label: 'Geography', value: account.geography, icon: faGlobe },
    { label: 'Owner', value: account.owner, icon: faUser },
    { label: 'Last activity', value: account.lastActivity, icon: faClock },
    { label: 'Account ID', value: account.id, icon: faHashtag },
  ];
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2.5 }}>
      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 400 }}>
          {account.name}
        </Typography>

        <AboutWithToggle text={describeAccount(account)} />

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
                No, try another search
              </Button>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

