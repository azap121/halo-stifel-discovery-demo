import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faCheck,
  faChevronRight,
  faEnvelope,
  faFileLock,
  faGavel,
  faHandshake,
  faLandmark,
  faPenToSquare,
  faScaleBalanced,
  faShieldHalved,
  faSliders,
  faUsers,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { amethyst, jade, moondust, amber, topaz, ruby } from '~/theme/halo/theme';

// ─── Types ──────────────────────────────────────────────────────────────────

type Step = 'start' | 'details' | 'members' | 'access' | 'summary';
type Side = 'internal' | 'external';
type AccessLevel = 'hidden' | 'view' | 'download-pdf' | 'download-original' | 'manage';

interface TeamDraft {
  presetId: string;
  name: string;
  description: string;
  function: string;
  side: Side;
  inviteEmails: string[];
  access: Record<string, AccessLevel>;
}

interface CreateTeamWizardProps {
  open: boolean;
  onClose: () => void;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const TEAM_PRESETS = [
  {
    id: 'internal-admin',
    icon: faShieldHalved,
    title: 'Internal — deal team admin',
    best: 'Best for: sell-side teams managing the data room',
    bullets: [
      'Upload, organize, and replace documents and folders',
      'Manage content access and watermark settings',
      'Respond to Q&A and view all activity',
    ],
    defaults: { side: 'internal' as Side, function: 'Internal admin', access: 'manage' as AccessLevel },
  },
  {
    id: 'buyside',
    icon: faHandshake,
    title: 'Buy-side diligence',
    best: 'Best for: acquirers and investors running due diligence',
    bullets: [
      'View and download documents in the data room',
      'Submit questions and track workstreams via Q&A',
      'No upload or folder management permissions',
    ],
    defaults: { side: 'external' as Side, function: 'Corp dev + advisors', access: 'view' as AccessLevel },
  },
  {
    id: 'legal',
    icon: faScaleBalanced,
    title: 'Legal counsel',
    best: 'Best for: external legal teams reviewing documentation',
    bullets: [
      'Access legal, corporate governance, and regulatory folders',
      'Download watermarked PDFs for offline review',
      'Submit questions to the deal team via Q&A',
    ],
    defaults: { side: 'external' as Side, function: 'External legal', access: 'view' as AccessLevel },
  },
  {
    id: 'financial-advisor',
    icon: faLandmark,
    title: 'Financial advisor',
    best: 'Best for: M&A advisors and investment banks',
    bullets: [
      'Full access to financial models and projections',
      'Download original files with dynamic watermark',
      'Respond to Q&A on financial and commercial topics',
    ],
    defaults: { side: 'external' as Side, function: 'M&A advisory', access: 'download-pdf' as AccessLevel },
  },
  {
    id: 'lender',
    icon: faFileLock,
    title: 'Lender / financing',
    best: 'Best for: banks and private credit reviewing financing package',
    bullets: [
      'Access only the Financials and Legal filerooms',
      'Download watermarked PDFs with dynamic recipient watermark',
      'Submit questions to the deal team via Q&A',
    ],
    defaults: { side: 'external' as Side, function: 'Financing advisor', access: 'view' as AccessLevel },
  },
  {
    id: 'compliance',
    icon: faGavel,
    title: 'Observer / compliance',
    best: 'Best for: auditors, regulators, and compliance reviewers',
    bullets: [
      'View watermarked documents on-screen only',
      'No download, print, or Q&A posting capabilities',
      'Full audit trail and engagement reporting',
    ],
    defaults: { side: 'internal' as Side, function: 'Regulatory & legal', access: 'view' as AccessLevel },
  },
  {
    id: 'custom',
    icon: faSliders,
    title: 'Custom — blank slate',
    best: 'Best for: advanced admins who want full control',
    bullets: [
      'No defaults applied — every permission starts as hidden',
      'Best paired with a template from an existing team',
      'Takes a few extra minutes to configure',
    ],
    defaults: { side: 'external' as Side, function: '', access: 'hidden' as AccessLevel },
  },
];

const WIZARD_FILEROOMS = [
  { id: 'overview',    label: '00 — Deal overview',           fileCount: 24  },
  { id: 'corporate',  label: '01 — Corporate governance',     fileCount: 58  },
  { id: 'financial',  label: '02 — Financial',                fileCount: 318 },
  { id: 'commercial', label: '03 — Commercial & customers',   fileCount: 86  },
  { id: 'technology', label: '04 — Technology & product',     fileCount: 54  },
  { id: 'legal',      label: '05 — Legal & regulatory',       fileCount: 197 },
  { id: 'hr',         label: '06 — HR & people',              fileCount: 41  },
  { id: 'tax',        label: '07 — Tax',                      fileCount: 73  },
];

const ACCESS_LEVELS: { id: AccessLevel; label: string; color: string }[] = [
  { id: 'hidden',            label: 'Hidden',            color: moondust[400] },
  { id: 'view',              label: 'View only',         color: amethyst[500] },
  { id: 'download-pdf',      label: 'Download PDF',      color: jade[600]     },
  { id: 'download-original', label: 'Download original', color: amber[600]    },
  { id: 'manage',            label: 'Manage',            color: ruby[600]     },
];

const FUNCTION_OPTIONS = [
  'Internal admin', 'Corp dev + advisors', 'M&A advisory',
  'External legal', 'Regulatory & legal', 'Financing advisor',
  'Financial sponsor', 'Strategic acquiror',
];

const WIZARD_STEPS: { id: Step; label: string }[] = [
  { id: 'start',   label: 'Team type'     },
  { id: 'details', label: 'Team details'  },
  { id: 'members', label: 'Members'       },
  { id: 'access',  label: 'Content access'},
  { id: 'summary', label: 'Review'        },
];

const defaultDraft = (): TeamDraft => ({
  presetId: '',
  name: '',
  description: '',
  function: '',
  side: 'external',
  inviteEmails: [],
  access: Object.fromEntries(WIZARD_FILEROOMS.map(f => [f.id, 'view' as AccessLevel])),
});

// ─── Sub-components ──────────────────────────────────────────────────────────

function StepperNav({
  currentStep,
  onNavigate,
}: {
  currentStep: Step;
  onNavigate: (step: Step) => void;
}) {
  const curIdx = WIZARD_STEPS.findIndex(s => s.id === currentStep);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0, pt: 0.5, position: 'relative' }}>
      {/* dashed connector line */}
      <Box sx={{
        position: 'absolute',
        left: 11,
        top: 20,
        bottom: 20,
        borderLeft: '1.5px dashed',
        borderColor: 'divider',
        zIndex: 0,
      }} />

      {WIZARD_STEPS.map((step, idx) => {
        const state = idx < curIdx ? 'done' : idx === curIdx ? 'active' : 'future';
        return (
          <Box
            key={step.id}
            component="button"
            disabled={state === 'future'}
            onClick={() => state !== 'future' && onNavigate(step.id)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              border: 'none', background: 'transparent',
              py: 0.875, px: 0, cursor: state === 'future' ? 'default' : 'pointer',
              fontFamily: 'inherit', textAlign: 'left', width: '100%',
              position: 'relative', zIndex: 1,
              '&:disabled': { cursor: 'default' },
            }}
          >
            {/* Circle */}
            <Box sx={{
              width: 23, height: 23, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 600,
              bgcolor: state === 'future' ? 'background.paper' : 'text.primary',
              color: state === 'future' ? 'text.disabled' : 'background.paper',
              border: '1.5px solid',
              borderColor: state === 'future' ? 'divider' : 'text.primary',
              transition: 'background 0.15s, border-color 0.15s',
            }}>
              {state === 'done'
                ? <FontAwesomeIcon icon={faCheck} style={{ fontSize: 10 }} />
                : idx + 1}
            </Box>
            {/* Label */}
            <Typography sx={{
              fontSize: 13,
              fontWeight: state === 'active' ? 600 : 400,
              color: state === 'future' ? 'text.disabled' : 'text.primary',
              transition: 'color 0.15s',
            }}>
              {step.label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

// Step 1 — Team type selection
function StartStep({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <Box>
      <Typography sx={{ fontSize: 24, fontWeight: 400, color: 'text.primary', letterSpacing: '-0.2px', mb: 0.75 }}>
        Select a team type to start from
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3 }}>
        We'll pre-fill sensible defaults — you can adjust everything in the next steps.
      </Typography>

      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 1.5,
      }}>
        {TEAM_PRESETS.map((preset) => {
          const selected = selectedId === preset.id;
          return (
            <Box
              key={preset.id}
              component="button"
              onClick={() => onSelect(preset.id)}
              sx={{
                display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                gap: 0.75, p: 2, textAlign: 'left', border: '1.5px solid',
                borderColor: selected ? 'text.primary' : 'divider',
                borderRadius: 2, bgcolor: selected ? 'action.selected' : 'background.paper',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.12s',
                '&:hover': { borderColor: selected ? 'text.primary' : 'text.disabled', bgcolor: selected ? 'action.selected' : 'action.hover' },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                <Box sx={{
                  width: 30, height: 30, borderRadius: 1.5, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  bgcolor: selected ? 'text.primary' : moondust[100],
                  color: selected ? 'background.paper' : 'text.secondary',
                }}>
                  <FontAwesomeIcon icon={preset.icon} style={{ fontSize: 14 }} />
                </Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', flex: 1 }}>
                  {preset.title}
                </Typography>
                {selected && (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12, color: 'inherit', flexShrink: 0 }} />
                )}
              </Stack>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}>
                {preset.best}
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2, mt: 0.5 }}>
                {preset.bullets.map((b, i) => (
                  <Typography key={i} component="li" sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
                    {b}
                  </Typography>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// Step 2 — Team details
function DetailsStep({
  draft,
  onChange,
  validation,
}: {
  draft: TeamDraft;
  onChange: (d: TeamDraft) => void;
  validation: { name?: string } | null;
}) {
  return (
    <Box>
      <Typography sx={{ fontSize: 24, fontWeight: 400, color: 'text.primary', letterSpacing: '-0.2px', mb: 0.75 }}>
        Name this team
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3.5 }}>
        Give the team a clear name so members and admins know who it's for.
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 560 }}>
        {/* Team name */}
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Team name <Box component="span" sx={{ color: ruby[600] }}>*</Box>
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={draft.name}
            onChange={e => onChange({ ...draft, name: e.target.value })}
            placeholder="e.g. Bidder D — APAC consortium"
            error={Boolean(validation?.name)}
            helperText={validation?.name ?? `${draft.name.length}/64 characters · visible to members`}
            inputProps={{ maxLength: 64 }}
            autoFocus
          />
        </Box>

        {/* Description */}
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Description <Box component="span" sx={{ fontSize: 11, fontWeight: 400, color: 'text.disabled', ml: 0.5 }}>optional</Box>
          </Typography>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={2}
            maxRows={4}
            value={draft.description}
            onChange={e => onChange({ ...draft, description: e.target.value })}
            placeholder="Describe who this team is and what they need access to."
          />
          <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: 0.5 }}>
            Shown on the Teams tab and in the team picker.
          </Typography>
        </Box>

        {/* Function label */}
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Function
          </Typography>
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
            {FUNCTION_OPTIONS.map((fn) => {
              const on = draft.function === fn;
              return (
                <Chip
                  key={fn}
                  label={fn}
                  size="small"
                  onClick={() => onChange({ ...draft, function: on ? '' : fn })}
                  sx={{
                    fontSize: 12,
                    fontWeight: on ? 600 : 400,
                    bgcolor: on ? 'text.primary' : 'background.default',
                    color: on ? 'background.paper' : 'text.secondary',
                    border: '1px solid',
                    borderColor: on ? 'text.primary' : 'divider',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: on ? 'text.primary' : 'action.hover' },
                  }}
                />
              );
            })}
          </Stack>
          <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: 0.75 }}>
            Used for filtering on the Teams tab. Not shown to members.
          </Typography>
        </Box>

        {/* Internal / External */}
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Side
          </Typography>
          <Stack direction="row" spacing={1}>
            {(['internal', 'external'] as Side[]).map((side) => {
              const on = draft.side === side;
              return (
                <Button
                  key={side}
                  size="small"
                  variant={on ? 'contained' : 'outlined'}
                  onClick={() => onChange({ ...draft, side })}
                  sx={{ textTransform: 'none', fontSize: 13, minWidth: 100 }}
                >
                  {on && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 11, marginRight: 6 }} />}
                  {side.charAt(0).toUpperCase() + side.slice(1)}
                </Button>
              );
            })}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}

// Step 3 — Members
function MembersStep({
  draft,
  onChange,
}: {
  draft: TeamDraft;
  onChange: (d: TeamDraft) => void;
}) {
  const [input, setInput] = useState('');
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const addEmail = () => {
    const email = input.trim();
    if (email && !draft.inviteEmails.includes(email)) {
      onChange({ ...draft, inviteEmails: [...draft.inviteEmails, email] });
    }
    setInput('');
  };

  const removeEmail = (email: string) =>
    onChange({ ...draft, inviteEmails: draft.inviteEmails.filter(e => e !== email) });

  // Parse any blob of text into distinct email addresses
  const extractEmails = (text: string): string[] => {
    const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
    const found = text.match(EMAIL_RE) ?? [];
    return [...new Set(found)];
  };

  const parsedPreview = pasteMode ? extractEmails(pasteText) : [];

  const applyPaste = () => {
    const newEmails = parsedPreview.filter(e => !draft.inviteEmails.includes(e));
    onChange({ ...draft, inviteEmails: [...draft.inviteEmails, ...newEmails] });
    setPasteText('');
    setPasteMode(false);
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 24, fontWeight: 400, color: 'text.primary', letterSpacing: '-0.2px', mb: 0.75 }}>
        Invite members
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3.5 }}>
        Add people to this team now, or skip and invite them later from the Teams tab.
      </Typography>

      <Box sx={{ maxWidth: 540 }}>
        {/* Mode toggle */}
        <Stack direction="row" spacing={0} sx={{
          mb: 2, border: '1px solid', borderColor: 'divider',
          borderRadius: 1.5, overflow: 'hidden', display: 'inline-flex',
        }}>
          {[
            { id: false, label: 'Add one by one' },
            { id: true,  label: 'Paste a list'   },
          ].map(({ id, label }) => (
            <Button
              key={String(id)}
              size="small"
              onClick={() => { setPasteMode(id); setInput(''); setPasteText(''); }}
              disableElevation
              sx={{
                textTransform: 'none', fontSize: 12, px: 1.75, py: 0.625,
                borderRadius: 0, border: 'none',
                bgcolor: pasteMode === id ? 'text.primary' : 'transparent',
                color: pasteMode === id ? 'background.paper' : 'text.secondary',
                '&:hover': { bgcolor: pasteMode === id ? 'text.primary' : 'action.hover' },
              }}
            >
              {label}
            </Button>
          ))}
        </Stack>

        {!pasteMode ? (
          /* ── One-by-one mode ── */
          <>
            <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
              <TextField
                size="small"
                fullWidth
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addEmail(); } }}
                placeholder="name@company.com"
                InputProps={{
                  startAdornment: (
                    <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 13, color: moondust[400], marginRight: 8, flexShrink: 0 }} />
                  ),
                }}
              />
              <Button
                size="small"
                variant="outlined"
                onClick={addEmail}
                disabled={!input.trim()}
                sx={{ textTransform: 'none', fontSize: 13, flexShrink: 0 }}
              >
                Add
              </Button>
            </Stack>
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
              Press Enter or comma to add multiple emails.
            </Typography>
          </>
        ) : (
          /* ── Paste mode ── */
          <>
            <TextField
              multiline
              minRows={6}
              maxRows={10}
              fullWidth
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
              placeholder={`Paste anything — emails, names, Excel rows, a forwarded email thread.\n\nExamples:\n  thomas.wright@biddera.com\n  Natalie Koch <nkoch@biddera.com>\n  hliu@biddera.com, smuller@biddera.com`}
              sx={{
                mb: 1.5,
                '& .MuiInputBase-root': { fontFamily: 'monospace', fontSize: 12, lineHeight: 1.7 },
                '& textarea::placeholder': { fontFamily: 'inherit', fontStyle: 'italic', color: moondust[400] },
              }}
            />

            {/* Parsed preview */}
            {pasteText.trim() && (
              <Box sx={{
                mb: 1.5, p: 1.5, borderRadius: 1.5,
                bgcolor: parsedPreview.length > 0 ? jade[50] : amber[50],
                border: '1px solid',
                borderColor: parsedPreview.length > 0 ? jade[200] : amber[200],
              }}>
                {parsedPreview.length > 0 ? (
                  <>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: jade[700], mb: 0.75 }}>
                      {parsedPreview.length} email{parsedPreview.length !== 1 ? 's' : ''} found
                    </Typography>
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      {parsedPreview.map(email => (
                        <Chip key={email} label={email} size="small"
                          sx={{ fontSize: 11, height: 22, bgcolor: jade[100], color: jade[800], border: 'none' }} />
                      ))}
                    </Stack>
                  </>
                ) : (
                  <Typography sx={{ fontSize: 12, color: amber[700] }}>
                    No email addresses found — try pasting a different format.
                  </Typography>
                )}
              </Box>
            )}

            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="contained"
                onClick={applyPaste}
                disabled={parsedPreview.length === 0}
                sx={{ textTransform: 'none', fontSize: 13 }}
              >
                Add {parsedPreview.length > 0 ? parsedPreview.length : ''} {parsedPreview.length === 1 ? 'person' : 'people'}
              </Button>
              <Button
                size="small"
                variant="text"
                onClick={() => { setPasteMode(false); setPasteText(''); }}
                sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary' }}
              >
                Cancel
              </Button>
            </Stack>
          </>
        )}

        {/* Added emails */}
        {draft.inviteEmails.length > 0 && (
          <Box sx={{ mt: 2.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1 }}>
              Added · {draft.inviteEmails.length}
            </Typography>
            <Box sx={{
              p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2,
              display: 'flex', flexWrap: 'wrap', gap: 0.75,
            }}>
              {draft.inviteEmails.map(email => (
                <Chip
                  key={email}
                  label={email}
                  size="small"
                  onDelete={() => removeEmail(email)}
                  deleteIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />}
                  sx={{ fontSize: 12, height: 24 }}
                />
              ))}
            </Box>
          </Box>
        )}

        {draft.inviteEmails.length === 0 && !pasteMode && (
          <Box sx={{
            mt: 2.5, p: 2.5, border: '1px dashed', borderColor: 'divider',
            borderRadius: 2, textAlign: 'center',
          }}>
            <FontAwesomeIcon icon={faUsers} style={{ fontSize: 22, color: moondust[300], display: 'block', margin: '0 auto 8px' }} />
            <Typography sx={{ fontSize: 13, color: 'text.disabled' }}>
              No members added yet. You can always invite people after creating the team.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// Step 4 — Content access matrix
function AccessStep({
  draft,
  onChange,
}: {
  draft: TeamDraft;
  onChange: (d: TeamDraft) => void;
}) {
  const setAccess = (filroomId: string, level: AccessLevel) =>
    onChange({ ...draft, access: { ...draft.access, [filroomId]: level } });

  const bulkSet = (level: AccessLevel) => {
    const next = Object.fromEntries(WIZARD_FILEROOMS.map(f => [f.id, level]));
    onChange({ ...draft, access: next });
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 24, fontWeight: 400, color: 'text.primary', letterSpacing: '-0.2px', mb: 0.75 }}>
        Content access
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 2 }}>
        Set the access level for each fileroom. You can fine-tune individual folders later.
      </Typography>

      {/* Bulk apply */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{
        mb: 2, px: 1.5, py: 1, bgcolor: 'background.default',
        borderRadius: 1.5, border: '1px solid', borderColor: 'divider',
        flexWrap: 'wrap', gap: 0.75,
      }}>
        <Typography sx={{ fontSize: 12, color: 'text.secondary', mr: 0.5 }}>Apply to all:</Typography>
        {ACCESS_LEVELS.map(level => (
          <Button
            key={level.id}
            size="small"
            variant="outlined"
            onClick={() => bulkSet(level.id)}
            sx={{
              textTransform: 'none', fontSize: 12, py: 0.375, px: 1.25,
              borderColor: 'divider', color: 'text.secondary',
              '&:hover': { borderColor: level.color, color: level.color },
            }}
          >
            {level.label}
          </Button>
        ))}
      </Stack>

      {/* Column headers */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: '1fr repeat(5, 116px)',
        px: 1.5, mb: 0.5,
      }}>
        <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Fileroom
        </Typography>
        {ACCESS_LEVELS.map(level => (
          <Typography key={level.id} sx={{
            fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase',
            letterSpacing: '0.06em', textAlign: 'center',
          }}>
            {level.label}
          </Typography>
        ))}
      </Box>

      {/* Rows */}
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        {WIZARD_FILEROOMS.map((fr, i) => {
          const current = draft.access[fr.id] ?? 'hidden';
          return (
            <Box
              key={fr.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr repeat(5, 116px)',
                alignItems: 'center',
                px: 1.5,
                py: 1.125,
                borderTop: i > 0 ? '1px solid' : 'none',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              {/* Label */}
              <Box>
                <Typography sx={{ fontSize: 13, color: 'text.primary', fontWeight: 500 }}>
                  {fr.label}
                </Typography>
                <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
                  {fr.fileCount} files
                </Typography>
              </Box>

              {/* Radio cells */}
              {ACCESS_LEVELS.map(level => {
                const on = current === level.id;
                return (
                  <Box key={level.id} sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Box
                      component="button"
                      onClick={() => setAccess(fr.id, level.id)}
                      title={level.label}
                      sx={{
                        width: 20, height: 20, borderRadius: '50%', border: '2px solid',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', bgcolor: 'transparent',
                        borderColor: on ? level.color : moondust[200],
                        transition: 'all 0.12s',
                        '&:hover': { borderColor: level.color },
                      }}
                    >
                      {on && (
                        <Box sx={{
                          width: 9, height: 9, borderRadius: '50%',
                          bgcolor: level.color,
                        }} />
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          );
        })}
      </Box>

      {/* Legend */}
      <Stack direction="row" spacing={2} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
        {ACCESS_LEVELS.map(level => (
          <Stack key={level.id} direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: level.color, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{level.label}</Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

// Step 5 — Summary
function SummaryStep({
  draft,
  onEdit,
}: {
  draft: TeamDraft;
  onEdit: (step: Step) => void;
}) {
  const preset = TEAM_PRESETS.find(p => p.id === draft.presetId);
  const accessCounts: Partial<Record<AccessLevel, number>> = {};
  WIZARD_FILEROOMS.forEach(fr => {
    const lvl = draft.access[fr.id] ?? 'hidden';
    accessCounts[lvl] = (accessCounts[lvl] ?? 0) + 1;
  });

  const Section = ({ title, step, children }: { title: string; step: Step; children: React.ReactNode }) => (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 1.5, overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{
        px: 2.5, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default',
      }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary' }}>{title}</Typography>
        <Button
          size="small"
          variant="text"
          startIcon={<FontAwesomeIcon icon={faPenToSquare} style={{ fontSize: 12 }} />}
          onClick={() => onEdit(step)}
          sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', minWidth: 0 }}
        >
          Edit
        </Button>
      </Stack>
      <Box sx={{ px: 2.5, py: 2 }}>{children}</Box>
    </Box>
  );

  const KV = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <Box sx={{
      display: 'grid', gridTemplateColumns: '140px 1fr', gap: 2,
      py: 0.625, fontSize: 13,
    }}>
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{k}</Typography>
      <Typography sx={{ fontSize: 13, color: 'text.primary' }}>{v ?? <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}</Typography>
    </Box>
  );

  return (
    <Box>
      <Typography sx={{ fontSize: 24, fontWeight: 400, color: 'text.primary', letterSpacing: '-0.2px', mb: 0.75 }}>
        Review and create
      </Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3 }}>
        Confirm settings for <strong>{draft.name || '(unnamed team)'}</strong>. You can adjust anything later.
      </Typography>

      <Section title="Team type" step="start">
        <Stack direction="row" alignItems="center" spacing={1.25}>
          {preset && (
            <Box sx={{
              width: 32, height: 32, borderRadius: 1.5, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              bgcolor: moondust[100], color: 'text.secondary', flexShrink: 0,
            }}>
              <FontAwesomeIcon icon={preset.icon} style={{ fontSize: 15 }} />
            </Box>
          )}
          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary' }}>
              {preset?.title ?? 'Custom'}
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              {preset?.best}
            </Typography>
          </Box>
        </Stack>
      </Section>

      <Section title="Team details" step="details">
        <KV k="Name" v={draft.name || <Box component="span" sx={{ color: 'text.disabled' }}>Not set</Box>} />
        <KV k="Description" v={draft.description || undefined} />
        <KV k="Function" v={draft.function || undefined} />
        <KV k="Side" v={draft.side.charAt(0).toUpperCase() + draft.side.slice(1)} />
      </Section>

      <Section title="Members" step="members">
        {draft.inviteEmails.length === 0 ? (
          <Typography sx={{ fontSize: 13, color: 'text.disabled' }}>No members added — invite later from the Teams tab.</Typography>
        ) : (
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            {draft.inviteEmails.map(email => (
              <Chip key={email} label={email} size="small" sx={{ fontSize: 12, height: 22 }} />
            ))}
          </Stack>
        )}
      </Section>

      <Section title="Content access" step="access">
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
          {ACCESS_LEVELS.map(level => {
            const count = accessCounts[level.id] ?? 0;
            if (!count) return null;
            return (
              <Stack key={level.id} direction="row" alignItems="center" spacing={0.75}
                sx={{ px: 1.25, py: 0.375, borderRadius: 10, bgcolor: moondust[50], border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: level.color, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 12, color: 'text.primary' }}>{count} × {level.label}</Typography>
              </Stack>
            );
          })}
        </Stack>
        {WIZARD_FILEROOMS.map(fr => {
          const levelId = draft.access[fr.id] ?? 'hidden';
          const level = ACCESS_LEVELS.find(l => l.id === levelId);
          return (
            <Box key={fr.id} sx={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              py: 0.5, borderBottom: '1px solid', borderColor: 'divider',
              '&:last-child': { borderBottom: 'none' },
            }}>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{fr.label}</Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: level?.color, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 12, color: 'text.primary' }}>{level?.label}</Typography>
              </Stack>
            </Box>
          );
        })}
      </Section>
    </Box>
  );
}

// ─── Main Wizard ─────────────────────────────────────────────────────────────

export function CreateTeamWizard({ open, onClose }: CreateTeamWizardProps) {
  const [currentStep, setCurrentStep] = useState<Step>('start');
  const [draft, setDraft] = useState<TeamDraft>(defaultDraft);
  const [validation, setValidation] = useState<{ name?: string } | null>(null);

  const stepIdx = WIZARD_STEPS.findIndex(s => s.id === currentStep);

  const handleClose = () => {
    setCurrentStep('start');
    setDraft(defaultDraft());
    setValidation(null);
    onClose();
  };

  const selectPreset = (id: string) => {
    const preset = TEAM_PRESETS.find(p => p.id === id);
    if (!preset) return;
    setDraft(d => ({
      ...d,
      presetId: id,
      side: preset.defaults.side,
      function: preset.defaults.function,
      access: Object.fromEntries(WIZARD_FILEROOMS.map(f => [f.id, preset.defaults.access])),
    }));
  };

  const validate = (): boolean => {
    if (currentStep === 'details') {
      if (!draft.name.trim()) {
        setValidation({ name: 'Team name is required.' });
        return false;
      }
      if (draft.name.trim().length < 2) {
        setValidation({ name: 'Team name must be at least 2 characters.' });
        return false;
      }
    }
    setValidation(null);
    return true;
  };

  const handleNext = () => {
    if (!validate()) return;
    if (stepIdx < WIZARD_STEPS.length - 1) {
      setCurrentStep(WIZARD_STEPS[stepIdx + 1].id);
    } else {
      // Final save
      handleClose();
    }
  };

  const handleBack = () => {
    if (stepIdx > 0) setCurrentStep(WIZARD_STEPS[stepIdx - 1].id);
  };

  const isLast = stepIdx === WIZARD_STEPS.length - 1;
  const nextLabel = isLast ? 'Create team' : 'Next';
  const canNext = currentStep !== 'start' || Boolean(draft.presetId);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: '88vh',
          maxHeight: 760,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
        },
      }}
    >
      {/* Top bar */}
      <Box sx={{
        display: 'flex', alignItems: 'center', px: 3, py: 1.75,
        borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0, gap: 2,
      }}>
        <Button
          size="small"
          variant="text"
          startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
          onClick={stepIdx === 0 ? handleClose : handleBack}
          sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary', pl: 0 }}
        >
          {stepIdx === 0 ? 'Discard' : 'Back'}
        </Button>
        <Divider orientation="vertical" flexItem />
        <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>
          Create team
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Button
          size="small"
          variant="text"
          onClick={() => setCurrentStep('summary')}
          sx={{ textTransform: 'none', fontSize: 13, color: 'text.secondary' }}
        >
          Skip to review
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={!canNext}
          onClick={handleNext}
          endIcon={!isLast ? <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} /> : undefined}
          sx={{ textTransform: 'none', fontSize: 13 }}
        >
          {nextLabel}
        </Button>
      </Box>

      {/* Body: stepper + content */}
      <DialogContent sx={{ p: 0, display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left stepper column */}
        <Box sx={{
          width: 220, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider',
          px: 2.5, py: 3, display: 'flex', flexDirection: 'column',
          overflowY: 'auto',
        }}>
          <StepperNav
            currentStep={currentStep}
            onNavigate={setCurrentStep}
          />

          {/* Project context */}
          <Box sx={{ mt: 'auto', pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary', mb: 0.25 }}>
              Project Catalyst
            </Typography>
            <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
              Fintech · LATAM cross-border
            </Typography>
            <Box sx={{
              mt: 1, display: 'inline-flex', alignItems: 'center', gap: 0.5,
              px: 1, py: 0.25, borderRadius: 10,
              bgcolor: topaz[50], color: topaz[700], fontSize: 10, fontWeight: 500,
            }}>
              <FontAwesomeIcon icon={faShieldHalved} style={{ fontSize: 9 }} />
              NDA required
            </Box>
          </Box>
        </Box>

        {/* Right column — flex column so footer stays pinned */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Scrollable step content */}
          <Box sx={{ flex: 1, overflowY: 'auto', px: 5, py: 4 }}>
            {currentStep === 'start' && (
              <StartStep selectedId={draft.presetId} onSelect={selectPreset} />
            )}
            {currentStep === 'details' && (
              <DetailsStep draft={draft} onChange={setDraft} validation={validation} />
            )}
            {currentStep === 'members' && (
              <MembersStep draft={draft} onChange={setDraft} />
            )}
            {currentStep === 'access' && (
              <AccessStep draft={draft} onChange={setDraft} />
            )}
            {currentStep === 'summary' && (
              <SummaryStep draft={draft} onEdit={setCurrentStep} />
            )}
          </Box>

          {/* Pinned footer nav — always visible, content scrolls behind it */}
          <Box sx={{
            flexShrink: 0,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            px: 5, py: 2,
            borderTop: '1px solid', borderColor: 'divider',
            bgcolor: 'background.paper',
          }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FontAwesomeIcon icon={faArrowLeft} style={{ fontSize: 12 }} />}
              onClick={stepIdx === 0 ? handleClose : handleBack}
              disabled={stepIdx === 0}
              sx={{ textTransform: 'none', fontSize: 13 }}
            >
              {stepIdx === 0 ? 'Discard' : 'Back'}
            </Button>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Step {stepIdx + 1} of {WIZARD_STEPS.length}
            </Typography>
            <Button
              size="small"
              variant="contained"
              disabled={!canNext}
              onClick={handleNext}
              endIcon={!isLast ? <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} /> : undefined}
              sx={{ textTransform: 'none', fontSize: 13 }}
            >
              {nextLabel}
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
