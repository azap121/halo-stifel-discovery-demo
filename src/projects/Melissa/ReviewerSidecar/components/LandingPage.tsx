import {
  faArrowRight,
  faCheck,
  faCreditCard,
  faLock,
  faSparkles,
  faTriangleExclamation,
  faUpload,
  faVial,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import DeborahImg from '~/assets/deborah.png';
import { HaloDivider } from '~/theme/halo/components';
import { amber, emerald, moondust, tanzanite } from '~/theme/halo/theme';

// ── Priority cards ────────────────────────────────────────────────────────────

const PRIORITIES = [
  {
    key: 'A',
    title: 'PLG Paywall — Unlock Sidecar',
    label: 'Revenue unlock',
    accentColor: amber,
    icon: faCreditCard,
    description:
      'An in-product upsell that appears when a reviewer (e.g. Deborah) tries to access AI features. Self-serve payment, no admin touchpoint required.',
    details: [
      'Upsell 1: Inline / banner prompt inside the Sidecar panel',
      'Upsell 2: Full confirmation modal with T&C agreement',
      'Pricing: $2,000 / project · or $500 / reviewer when split',
      'Hero prompts curated to reviewer value — not admin-level tasks',
    ],
  },
  {
    key: 'B',
    title: 'Project Brief — Auto-generated',
    label: 'Reduce friction',
    accentColor: tanzanite,
    icon: faSparkles,
    description:
      "When Deborah opens a project, Sidecar automatically generates a short brief: what the project is, what it covers, and whether anything warrants close attention.",
    details: [
      'Documents added since last login',
      'Q&A questions answered since last visit',
      'Items flagged for close attention',
      'Refreshes each session — always current',
    ],
  },
  {
    key: 'C',
    title: 'Bulk Q Tracker — Option B',
    label: 'Workflow win',
    accentColor: emerald,
    icon: faUpload,
    description:
      'Animate-in dialog sheet triggered by a hero chip in the Sidecar. Reviewer uploads an Excel/CSV question tracker; Blueflame drafts answers from the data room.',
    details: [
      'Hero chip: "Get answers for a question tracker"',
      'Dialog sheet slides in from the bottom of the Sidecar',
      'Upload → processing → answers drafted automatically',
      'Option B per MIVS-2779 design exploration',
    ],
  },
] as const;

const HYPOTHESES = [
  'Buy-side reviewers (e.g. Deborah) will self-serve upgrade if they can pay without contacting a deal-team admin.',
  'Reviewers who engage with Sidecar will submit higher-quality Q&A — fewer drafts, clearer questions.',
  'A Project Brief reduces orientation time when Deborah first opens a new project.',
  'Bulk Q Tracker reduces the manual effort of compiling question lists from Excel trackers.',
];

const ASSUMPTIONS = [
  'Reviewers have budget authority or can expense a per-project AI fee.',
  'The $2,000 / project price point is below the pain threshold for a buy-side firm.',
  "Deborah's firm isn't already an Acquire subscriber — so there's no Sidecar access via the admin route.",
];

// ── Sub-components ────────────────────────────────────────────────────────────

function PriorityCard({ item }: { item: (typeof PRIORITIES)[number] }) {
  const c = item.accentColor;
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        borderTop: '3px solid',
        borderTopColor: c[500],
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1.5}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            bgcolor: 'action.hover',
            color: 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            flexShrink: 0,
            mt: '2px',
          }}
        >
          <FontAwesomeIcon icon={item.icon} />
        </Box>
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.375 }}>
            <Typography
              variant="caption"
              component="span"
              sx={{
                fontWeight: 700,
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                fontSize: '0.65rem',
              }}
            >
              Priority {item.key}
            </Typography>
            <Chip
              label={item.label}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.65rem',
                bgcolor: 'action.selected',
                color: 'text.secondary',
                border: '1px solid',
                borderColor: 'divider',
                '& .MuiChip-label': { px: 0.875 },
              }}
            />
          </Stack>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.4 }}>
            {item.title}
          </Typography>
        </Box>
      </Stack>

      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.65 }}>
        {item.description}
      </Typography>

      <Stack spacing={0.875}>
        {item.details.map((d) => (
          <Stack key={d} direction="row" spacing={1} alignItems="flex-start">
            <Box
              sx={{ fontSize: 9, color: c[500], display: 'flex', pt: '4px', flexShrink: 0 }}
            >
              <FontAwesomeIcon icon={faCheck} />
            </Box>
            <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
              {d}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 14 }}>

      {/* ── Page header ──────────────────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          px: { xs: 3, md: 6 },
          py: 4,
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" flexWrap="wrap" gap={2}>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.25 }}>
              <Box
                sx={{
                  px: 1,
                  py: 0.375,
                  borderRadius: 1,
                  bgcolor: amber[50],
                  border: '1px solid',
                  borderColor: amber[200],
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <Box sx={{ fontSize: 9, color: amber[600], display: 'flex' }}>
                  <FontAwesomeIcon icon={faVial} />
                </Box>
                <Typography
                  variant="caption"
                  component="span"
                  sx={{
                    fontWeight: 800,
                    color: amber[700],
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontSize: '0.62rem',
                  }}
                >
                  NOW
                </Typography>
              </Box>
              <Typography variant="caption" component="span" sx={{ color: 'text.disabled' }}>
                May 2026 · Product Design
              </Typography>
            </Stack>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.75 }}>
              Reviewer + Sidecar
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 560 }}>
              MVP framing — bringing Doc Interrogation capabilities to buy-side reviewers
            </Typography>
          </Box>

          {/* Avatars */}
          <Stack direction="row" alignItems="center" sx={{ mt: 1 }}>
            {['M', 'J', 'S', 'N'].map((initial, i) => (
              <Box
                key={initial + i}
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  bgcolor: moondust[200],
                  color: moondust[700],
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  border: '2px solid',
                  borderColor: 'background.paper',
                  ml: i === 0 ? 0 : -0.75,
                  zIndex: 4 - i,
                }}
              >
                {initial}
              </Box>
            ))}
          </Stack>
        </Stack>
      </Box>

      <Box sx={{ px: { xs: 3, md: 6 }, py: 5, maxWidth: 1200, mx: 'auto' }}>

        {/* ── Problem ────────────────────────────────────────────────────────── */}
        <Box sx={{ mb: 5.5 }}>
          <Typography variant="overline" component="p" sx={{ color: 'text.disabled', mb: 1.5, letterSpacing: '0.1em' }}>
            The problem
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.55, mb: 1.5, maxWidth: 680 }}>
            Buy-side reviewers participate in every deal on the platform — but they can't access Sidecar without becoming an Acquire admin.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, maxWidth: 680 }}>
            The AI advantage goes to whoever can synthesize the data room first. Today that requires an admin-level account — a high-friction path that causes deals to stall. Reviewers like Deborah need a self-serve path to Sidecar without involving the sell-side team or a platform admin.
          </Typography>
        </Box>

        <HaloDivider sx={{ mb: 5.5 }} />

        {/* ── Primary persona ─────────────────────────────────────────────────── */}
        <Box sx={{ mb: 5.5 }}>
          <Typography variant="overline" component="p" sx={{ color: 'text.disabled', mb: 2, letterSpacing: '0.1em' }}>
            Primary persona
          </Typography>
          <Paper
            variant="outlined"
            sx={{ p: 2.5, display: 'inline-flex', alignItems: 'flex-start', gap: 2, maxWidth: 520 }}
          >
            <Box
              component="img"
              src={DeborahImg}
              alt="Deborah"
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.25 }}>
                Deborah — Buy-side reviewer
              </Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.6, mb: 0.875 }}>
                Participating in Project Lighthouse due diligence as part of the Apex Capital buy-side team. Needs to synthesize 100+ documents quickly — without becoming a platform admin or looping in the sell-side deal team.
              </Typography>
              <Link
                href="https://datasite.atlassian.net/wiki/spaces/DESIGN/pages/6427378057/Deborah.+Buy+Side+Due+Diligence+Manager"
                target="_blank"
                rel="noopener noreferrer"
                variant="caption"
                underline="hover"
              >
                Learn more about Deborah →
              </Link>
            </Box>
          </Paper>
        </Box>

        <HaloDivider sx={{ mb: 5.5 }} />

        {/* ── NOW MVP priorities ──────────────────────────────────────────────── */}
        <Box sx={{ mb: 5.5 }}>
          <Typography variant="overline" component="p" sx={{ color: 'text.disabled', mb: 2, letterSpacing: '0.1em' }}>
            NOW MVP — three build priorities
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems="stretch">
            {PRIORITIES.map(item => (
              <PriorityCard key={item.key} item={item} />
            ))}
          </Stack>
        </Box>

        <HaloDivider sx={{ mb: 5.5 }} />

        {/* ── Hypotheses ──────────────────────────────────────────────────────── */}
        <Box sx={{ mb: 5.5 }}>
          <Typography variant="overline" component="p" sx={{ color: 'text.disabled', mb: 2, letterSpacing: '0.1em' }}>
            Hypotheses
          </Typography>
          <Stack spacing={1.5}>
            {HYPOTHESES.map((h, i) => (
              <Stack key={i} direction="row" spacing={2} alignItems="flex-start">
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    bgcolor: moondust[100],
                    color: moondust[600],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 700,
                    flexShrink: 0,
                    mt: '1px',
                  }}
                >
                  {i + 1}
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.65 }}>
                  {h}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <HaloDivider sx={{ mb: 5.5 }} />

        {/* ── Assumptions ─────────────────────────────────────────────────────── */}
        <Box>
          <Typography variant="overline" component="p" sx={{ color: 'text.disabled', mb: 2, letterSpacing: '0.1em' }}>
            Key assumptions to validate
          </Typography>
          <Stack spacing={1.25}>
            {ASSUMPTIONS.map((a, i) => (
              <Stack key={i} direction="row" spacing={1.5} alignItems="flex-start">
                <Box sx={{ fontSize: 11, color: amber[500], display: 'flex', pt: '3px', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faArrowRight} />
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.65 }}>
                  {a}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>


      </Box>
    </Box>
  );
}
