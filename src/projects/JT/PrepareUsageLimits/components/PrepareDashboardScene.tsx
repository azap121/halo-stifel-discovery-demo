import {
  faCircleInfo,
  faCirclePlus,
  faCompass,
  faInbox,
  faRocketLaunch,
  faRotateLeft,
  faTableLayout,
  faTriangleExclamation,
  faSparkles,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { HaloButton, HaloPaper, HaloProgress } from '~/theme/halo/components';
import {
  amber,
  emerald,
  jade,
  moondust,
  ruby,
  tanzanite,
  turquoise,
  topaz,
  citrine,
  purpurite,
} from '~/theme/halo/theme';
import type { Doc } from './PrepareUsageLimits';

// ── Props ─────────────────────────────────────────────────────────────────────

interface PrepareDashboardSceneProps {
  credits: number;
  totalCredits: number;
  docs: Doc[];
  onNavigateToDocuments: () => void;
  onOpenUpgrade: () => void;
}

// ── Widget header pattern ─────────────────────────────────────────────────────

function WidgetHeader({ label }: { label: string }) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
      <Typography
        variant="overline"
        sx={{ color: 'text.secondary', lineHeight: 1, fontSize: 10, letterSpacing: '0.08em' }}
      >
        {label}
      </Typography>
      <Box sx={{ fontSize: 12, color: moondust[400], display: 'flex' }}>
        <FontAwesomeIcon icon={faCircleInfo} />
      </Box>
    </Stack>
  );
}

// ── Horizontal bar chart helper ───────────────────────────────────────────────

function HBarChart({
  rows,
}: {
  rows: { label: string; value: number; color: string }[];
}) {
  const max = Math.max(...rows.map(r => r.value));
  return (
    <Stack gap={0.75}>
      {rows.map(row => (
        <Stack key={row.label} direction="row" alignItems="center" gap={1}>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontSize: 11, minWidth: 90, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {row.label}
          </Typography>
          <Box sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: moondust[200], overflow: 'hidden' }}>
            <Box
              sx={{
                height: '100%',
                width: `${(row.value / max) * 100}%`,
                borderRadius: 4,
                bgcolor: row.color,
                transition: 'width 600ms ease',
              }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11, minWidth: 22, textAlign: 'right' }}>
            {row.value}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export function PrepareDashboardScene({
  credits,
  totalCredits,
  docs: _docs,
  onNavigateToDocuments: _onNavigateToDocuments,
  onOpenUpgrade,
}: PrepareDashboardSceneProps) {
  const creditPct = (credits / totalCredits) * 100;
  const creditState = credits === 0 ? 'empty' : credits / totalCredits < 0.2 ? 'warn' : 'ok';
  const creditColor =
    creditState === 'empty' ? ruby[500] : creditState === 'warn' ? amber[500] : tanzanite[400];
  const barColor =
    creditState === 'empty' ? ruby[500] : creditState === 'warn' ? amber[500] : tanzanite[400];

  const folderData = [
    { label: '(2) 02 Emp...', value: 22, color: tanzanite[400] },
    { label: '(8) 05 Stra...', value: 16, color: topaz[400] },
    { label: '(3) 03 Fin...', value: 12, color: emerald[400] },
    { label: '(4) 06 Boa...', value: 10, color: turquoise[400] },
    { label: '(5) 01 Corp...', value: 8, color: jade[500] },
    { label: '(1) 05 Stra...', value: 6, color: purpurite[400] },
    { label: '(root)', value: 4, color: moondust[500] },
  ];

  const languageData = [
    { label: 'English', value: 90, color: tanzanite[400] },
    { label: 'German', value: 8, color: topaz[400] },
    { label: 'Spanish', value: 5, color: emerald[400] },
    { label: 'French', value: 4, color: turquoise[400] },
    { label: 'Italian', value: 2, color: citrine[600] },
    { label: 'Japanese', value: 1, color: purpurite[400] },
    { label: 'Korean', value: 1, color: ruby[400] },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1100, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>

      {/* ── Header row ── */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            Acme Industries
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Acme Industries
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faCompass} /></Box>}
          >
            Show Me Around
          </HaloButton>
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faRotateLeft} /></Box>}
          >
            Reset Filters
          </HaloButton>
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faTableLayout} /></Box>}
            endIcon={<Box sx={{ fontSize: 9, display: 'flex' }}>▾</Box>}
          >
            Manage Widgets
          </HaloButton>
          <HaloButton
            variant="contained"
            size="small"
            startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faRocketLaunch} /></Box>}
            onClick={onOpenUpgrade}
          >
            Upgrade To Diligence
          </HaloButton>
        </Stack>
      </Stack>

      {/* ── Prepare Credits — top of dashboard ── */}
      <HaloPaper sx={{ p: 2.5 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={3}>
          {/* Icon + intro text */}
          <Stack direction="row" alignItems="flex-start" gap={2} flex={1}>
            <Box
              sx={{
                width: 48, height: 48, borderRadius: 1.5, flexShrink: 0,
                bgcolor:
                  creditState === 'empty' ? `${ruby[500]}22`
                  : creditState === 'warn' ? `${amber[500]}22`
                  : `${tanzanite[400]}22`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Box sx={{ fontSize: 22, color: creditColor, display: 'flex' }}>
                <FontAwesomeIcon icon={faSparkles} />
              </Box>
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.25 }}>
                Prepare Credits
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, maxWidth: 440 }}>
                Credits power AI features — Translation, Blaze AI, and more. Each page processed costs 1 credit.
                Credits are shared across all features in this project.
              </Typography>
            </Box>
          </Stack>

          {/* Usage meter */}
          <Box sx={{ minWidth: 200, flex: 1, maxWidth: 280 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" mb={0.75}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>Credits remaining</Typography>
              <Stack direction="row" alignItems="baseline" gap={0.5}>
                <Typography variant="h5" sx={{ fontWeight: 700, color: creditColor, lineHeight: 1 }}>
                  {credits}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>/ {totalCredits}</Typography>
              </Stack>
            </Stack>
            <HaloProgress
              variant="linear"
              value={creditPct}
              sx={{ height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { bgcolor: barColor } }}
            />
            <Typography variant="caption" sx={{ color: barColor, fontWeight: 700, mt: 0.5, display: 'block', fontSize: 11 }}>
              {Math.round(creditPct)}% remaining
            </Typography>
          </Box>

          {/* Actions */}
          <Stack gap={1} flexShrink={0} sx={{ minWidth: 180 }}>
            <HaloButton
              variant="contained"
              size="small"
              onClick={onOpenUpgrade}
              startIcon={<Box sx={{ fontSize: 11, display: 'flex' }}><FontAwesomeIcon icon={faRocketLaunch} /></Box>}
            >
              Upgrade to Diligence
            </HaloButton>
            <HaloButton variant="outlined" size="small">
              View usage breakdown
            </HaloButton>
          </Stack>
        </Stack>
      </HaloPaper>

      {/* ── Row 1: Document Shortcuts + Tracker Upload Progress ── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Document Shortcuts" />
            <Stack>
              {[
                { icon: faCirclePlus, label: 'New', count: 22 },
                { icon: faInbox, label: 'Inbox', count: 0 },
                { icon: faTriangleExclamation, label: 'Action Required', count: 0 },
              ].map(item => (
                <Stack
                  key={item.label}
                  component="button"
                  direction="row"
                  alignItems="center"
                  gap={1.5}
                  sx={{
                    width: '100%',
                    px: 1,
                    py: 1,
                    border: 'none',
                    bgcolor: 'transparent',
                    borderRadius: 1,
                    cursor: 'pointer',
                    textAlign: 'left',
                    WebkitAppearance: 'none',
                    '&:hover': { bgcolor: 'action.hover' },
                    transition: 'background-color 150ms',
                  }}
                >
                  <Box sx={{ fontSize: 14, color: tanzanite[400], display: 'flex', width: 20, justifyContent: 'center', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={item.icon} />
                  </Box>
                  <Typography variant="body2" sx={{ flex: 1 }}>
                    {item.label}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {item.count}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </HaloPaper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Tracker Upload Progress" />
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              You haven't configured an index linked tracker yet.
            </Typography>
            <Box
              component="button"
              sx={{
                border: 'none',
                bgcolor: 'transparent',
                cursor: 'pointer',
                p: 0,
                color: tanzanite[400],
                fontSize: 13,
                fontFamily: 'inherit',
                mb: 1.5,
                display: 'block',
                textDecoration: 'underline',
                textDecorationColor: 'transparent',
                '&:hover': { textDecorationColor: tanzanite[400] },
                transition: 'text-decoration-color 150ms',
              }}
            >
              Add Tracker
            </Box>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1,
                bgcolor: tanzanite[900] + '22',
                border: '1px solid',
                borderColor: tanzanite[700] + '44',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                Trackers usage reduces deal time by{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                  34 days
                </Box>{' '}
                on average.{' '}
                <Box component="span" sx={{ color: tanzanite[400], cursor: 'pointer' }}>
                  Learn More
                </Box>
              </Typography>
            </Box>
          </HaloPaper>
        </Grid>
      </Grid>

      {/* ── Row 2: Empty Folders + Placeholders ── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Empty Folders" />
            <Stack alignItems="center" justifyContent="center" sx={{ py: 2 }}>
              <Typography variant="h2" sx={{ fontWeight: 700, color: 'text.secondary', lineHeight: 1 }}>
                0
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                Empty Folders
              </Typography>
            </Stack>
          </HaloPaper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Placeholders" />
            <Stack alignItems="center" justifyContent="center" sx={{ py: 2 }}>
              <Typography variant="h2" sx={{ fontWeight: 700, color: 'text.secondary', lineHeight: 1 }}>
                0
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                Placeholders
              </Typography>
            </Stack>
            <Box
              sx={{
                mt: 1,
                p: 1.25,
                borderRadius: 1,
                bgcolor: moondust[100],
                border: '1px solid',
                borderColor: moondust[200],
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Placeholders accelerate deal preparation.
              </Typography>
            </Box>
          </HaloPaper>
        </Grid>
      </Grid>

      {/* ── Row 3: Project Volume + Documents by Folder ── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Project Volume" />
            <Stack direction="row" alignItems="center" divider={<Divider orientation="vertical" flexItem />} gap={3} sx={{ py: 1 }}>
              <Stack alignItems="center" flex={1}>
                <Typography variant="h3" sx={{ fontWeight: 700, lineHeight: 1 }}>
                  105
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  Documents
                </Typography>
              </Stack>
              <Stack alignItems="center" flex={1}>
                <Typography variant="h3" sx={{ fontWeight: 700, lineHeight: 1 }}>
                  38
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  Folders
                </Typography>
              </Stack>
            </Stack>
          </HaloPaper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Documents by Folder" />
            <HBarChart rows={folderData} />
          </HaloPaper>
        </Grid>
      </Grid>

      {/* ── Row 5: Documents by Language + Documents Redacted ── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Documents by Language" />
            <HBarChart rows={languageData} />
          </HaloPaper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Documents Redacted" />
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              You haven't marked any documents for redaction yet.
            </Typography>
            <Box
              component="button"
              sx={{
                border: 'none',
                bgcolor: 'transparent',
                cursor: 'pointer',
                p: 0,
                color: tanzanite[400],
                fontSize: 13,
                fontFamily: 'inherit',
                mb: 1.5,
                display: 'block',
              }}
            >
              Open Redaction
            </Box>
            <Box
              sx={{
                p: 1.25,
                borderRadius: 1,
                bgcolor: tanzanite[900] + '22',
                border: '1px solid',
                borderColor: tanzanite[700] + '44',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                AI Redaction saves{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                  12 days
                </Box>{' '}
                per deal on average.
              </Typography>
            </Box>
          </HaloPaper>
        </Grid>
      </Grid>

      {/* ── Row 6: Invitation Status + Users Online ── */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <WidgetHeader label="Invitation Status" />
            <Stack direction="row" alignItems="center" gap={3}>
              {/* Donut */}
              <Box sx={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
                <Box
                  sx={{
                    width: 72, height: 72,
                    borderRadius: '50%',
                    background: `conic-gradient(${emerald[500]} 0% 50%, ${ruby[300]} 50% 100%)`,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 12,
                    borderRadius: '50%',
                    bgcolor: 'background.paper',
                  }}
                />
              </Box>
              {/* Legend */}
              <Stack gap={1}>
                {[
                  { color: emerald[500], label: 'Accepted', value: '50%' },
                  { color: ruby[300], label: 'Invited, not accepted', value: '50%' },
                ].map(item => (
                  <Stack key={item.label} direction="row" alignItems="center" gap={1}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {item.label}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 600, ml: 'auto' }}>
                      {item.value}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </HaloPaper>
        </Grid>

        <Grid item xs={12} md={6}>
          <HaloPaper sx={{ p: 2, height: '100%' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
              <Typography
                variant="overline"
                sx={{ color: 'text.secondary', lineHeight: 1, fontSize: 10, letterSpacing: '0.08em' }}
              >
                Users Online
              </Typography>
              <Stack direction="row" alignItems="center" gap={1}>
                <Box
                  sx={{
                    px: 1, py: 0.25,
                    borderRadius: 4,
                    bgcolor: tanzanite[400],
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 700,
                    lineHeight: 1.4,
                  }}
                >
                  1
                </Box>
                <Box sx={{ fontSize: 12, color: moondust[400], display: 'flex' }}>
                  <FontAwesomeIcon icon={faCircleInfo} />
                </Box>
              </Stack>
            </Stack>

            {/* All Roles chip */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                px: 1.25, py: 0.375,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 4,
                mb: 1.5,
                cursor: 'pointer',
                gap: 0.5,
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                All Roles
              </Typography>
              <Box sx={{ fontSize: 8, color: 'text.disabled' }}>▾</Box>
            </Box>

            {/* User row */}
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ py: 0.75 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: emerald[500], flexShrink: 0 }} />
              <Typography variant="body2" sx={{ flex: 1 }}>
                Jason Taylor{' '}
                <Box component="span" sx={{ color: 'text.secondary', fontSize: 12 }}>
                  (You)
                </Box>
              </Typography>
              <Box
                sx={{
                  px: 1, py: 0.25,
                  borderRadius: 4,
                  bgcolor: emerald[100],
                  color: emerald[700],
                  fontSize: 11,
                  fontWeight: 600,
                  lineHeight: 1.4,
                }}
              >
                Active
              </Box>
            </Stack>

            {/* Legend */}
            <Stack direction="row" gap={2} mt={1.5}>
              {[
                { color: emerald[500], label: 'Active' },
                { color: amber[500], label: 'Idle' },
              ].map(item => (
                <Stack key={item.label} direction="row" alignItems="center" gap={0.75}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                    {item.label}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </HaloPaper>
        </Grid>
      </Grid>

      {/* ── App Marketplace section ── */}
      <HaloPaper sx={{ p: 3 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={2.5} flexWrap="wrap" gap={1}>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.25 }}>
              Start using Datasite's suite of deal productivity & analysis tools for free
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Get exclusive deal insights with these best-in-class partner integrations
            </Typography>
          </Box>
          <HaloButton variant="contained" size="small">
            Let's Go
          </HaloButton>
        </Stack>

        <Grid container spacing={2}>
          {[
            { label: 'Similar Companies', sub: 'a Grata preview', color: jade[600] },
            { label: 'MergerLinks', sub: 'Deal intelligence', color: tanzanite[600] },
            { label: 'E-Signature', sub: 'Sign documents', color: emerald[600] },
            { label: 'Convert to Excel', sub: 'Data extraction', color: turquoise[600] },
          ].map(app => (
            <Grid key={app.label} item xs={12} sm={6} md={3}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  cursor: 'pointer',
                  transition: 'border-color 150ms, background-color 150ms',
                  '&:hover': { borderColor: tanzanite[400], bgcolor: tanzanite[900] + '11' },
                }}
              >
                <Box
                  sx={{
                    width: 36, height: 36,
                    borderRadius: 1.5,
                    bgcolor: app.color + '22',
                    border: '1px solid',
                    borderColor: app.color + '44',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 1.25,
                  }}
                >
                  <Box sx={{ width: 18, height: 18, borderRadius: 0.5, bgcolor: app.color, opacity: 0.7 }} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.25 }}>
                  {app.label}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {app.sub}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </HaloPaper>

    </Box>
  );
}
