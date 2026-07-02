import {
  faArrowDown,
  faArrowRotateRight,
  faArrowUp,
  faBolt,
  faChartLineUp,
  faCircleMinus,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { DatasitePageHeader } from '~/shared';
import { accessibleColors } from '~/theme/halo/theme';

// ── Data ──────────────────────────────────────────────────────────────────────

interface Industry {
  rank: number;
  name: string;
  count: number;
  signalLabel: string;
  signalType: 'breakout' | 'rising' | 'surge' | 'recover' | 'cool' | 'low' | 'warn';
  attention: number;
  commitment: number;
  momentum14d: number;
  momentum30d: number;
  composite: number;
  commentary: string;
  confidence: number;
  confidenceType: 'high' | 'moderate';
  ciRange: string;
}

const INDUSTRIES: Industry[] = [
  {
    rank: 1, name: 'Life Sciences & Healthcare', count: 1981,
    signalLabel: 'Breakout Leader', signalType: 'breakout',
    attention: 85.4, commitment: 30.7, momentum14d: 74.3, momentum30d: 62.6, composite: 66.8,
    commentary: 'Surged from mid-table to lead every metric. The +74.3 14D momentum is the strongest cross-market reading, confirmed by the 30D secondary (+62.6) — sustained acceleration for over a month.',
    confidence: 5, confidenceType: 'high', ciRange: '95% CI: [80.1–90.3] · n=1,981',
  },
  {
    rank: 2, name: 'Real Estate', count: 803,
    signalLabel: 'Sustained Rise', signalType: 'rising',
    attention: 70.8, commitment: 30.7, momentum14d: 12.1, momentum30d: 31.8, composite: 52.3,
    commentary: 'Second-highest attention reading (70.8). The prior surge has normalised to a steady positive — the 30D secondary (+31.8) confirms the medium-term trend is solidly intact.',
    confidence: 4, confidenceType: 'high', ciRange: '95% CI: [64.1–77.3] · n=803',
  },
  {
    rank: 3, name: 'Energy, Mining & Oil Gas', count: 1316,
    signalLabel: 'Momentum Building', signalType: 'surge',
    attention: 23.6, commitment: 30.7, momentum14d: 62.5, momentum30d: 30.0, composite: 43.4,
    commentary: 'Attention retreated (100→23.6) yet momentum at +62.5 is the second-strongest cross-market reading. Remaining buyers are going deeper — a positive signal for sell-side process quality.',
    confidence: 5, confidenceType: 'high', ciRange: '95% CI: [57.2–67.8] · n=1,316',
  },
  {
    rank: 4, name: 'Business Services', count: 1699,
    signalLabel: 'Recovery Signal', signalType: 'recover',
    attention: 51.7, commitment: 30.7, momentum14d: -6.0, momentum30d: 18.8, composite: 42.9,
    commentary: 'Attention rose substantially (28.1→51.7), signalling buyer re-engagement. The 14D dip (−6.0) sits within a medium-term recovery confirmed by the 30D secondary (+18.8).',
    confidence: 4, confidenceType: 'high', ciRange: '95% CI: [46.2–57.1] · n=1,699',
  },
  {
    rank: 5, name: 'Technology, Media & Telecom', count: 2699,
    signalLabel: 'Momentum Turning', signalType: 'recover',
    attention: 27.0, commitment: 27.3, momentum14d: 27.9, momentum30d: -32.4, composite: 38.2,
    commentary: 'TMT reversed its negative trajectory but the 30D secondary (−32.4) shows significant prior decline. An early, fragile recovery signal — not yet a confirmed rebound.',
    confidence: 5, confidenceType: 'high', ciRange: '95% CI: [22.3–31.7] · n=2,699',
  },
  {
    rank: 6, name: 'Leisure', count: 163,
    signalLabel: 'Holiday Pullback', signalType: 'cool',
    attention: 57.3, commitment: 21.6, momentum14d: -44.7, momentum30d: 35.8, composite: 35.9,
    commentary: 'Most striking 14D/30D divergence in the dataset. The sharp 14D reading (−44.7) is likely Easter distortion — the 30D secondary (+35.8) confirms the medium-term trend was firmly positive.',
    confidence: 3, confidenceType: 'moderate', ciRange: '95% CI: [44.8–69.7] · small sample',
  },
  {
    rank: 7, name: 'Financial Services', count: 3551,
    signalLabel: 'Consolidating', signalType: 'cool',
    attention: 40.4, commitment: 30.7, momentum14d: -34.1, momentum30d: 16.6, composite: 34.8,
    commentary: 'Moved from strong acceleration (+83.7 prior) to a notable pullback. Short-term consolidation, but the 30D secondary (+16.6) confirms the medium-term trend remains net positive.',
    confidence: 5, confidenceType: 'high', ciRange: '95% CI: [−40.2–−28.0] · n=3,551',
  },
  {
    rank: 8, name: 'Other Industries', count: 1441,
    signalLabel: 'Contracting', signalType: 'low',
    attention: 31.5, commitment: 29.5, momentum14d: -41.3, momentum30d: 1.5, composite: 30.2,
    commentary: 'Negative momentum and declining attention. The 30D secondary near zero (+1.5) indicates the decline is recent. Heterogeneous composition limits a single narrative.',
    confidence: 3, confidenceType: 'moderate', ciRange: '95% CI: [26.1–36.9] · n=1,441',
  },
  {
    rank: 9, name: 'Industrials, Transport & Defence', count: 2516,
    signalLabel: 'Early Recovery', signalType: 'recover',
    attention: 9.0, commitment: 19.3, momentum14d: 29.1, momentum30d: -91.2, composite: 29.3,
    commentary: 'The 30D secondary (−91.2) reveals one of the sharpest declines in the window. The +29.1 14D reading suggests the trough has been reached — a very early, unconfirmed recovery.',
    confidence: 4, confidenceType: 'high', ciRange: '95% CI: [5.8–12.3] Att · n=2,516',
  },
  {
    rank: 10, name: 'Consumer', count: 1299,
    signalLabel: 'Market Low', signalType: 'warn',
    attention: 5.6, commitment: 14.8, momentum14d: -80.0, momentum30d: -73.5, composite: 10.1,
    commentary: 'Bottom of every metric. The 30D secondary (−73.5) confirms sustained, structural decline — not a holiday effect. The weakest Consumer reading in the trailing 90-day window.',
    confidence: 5, confidenceType: 'high', ciRange: '95% CI: [−85.4–−74.6] Mom · n=1,299',
  },
];

// ── Signal chip config — maps to MUI Chip color prop ─────────────────────────

type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

const SIGNAL_CONFIG: Record<Industry['signalType'], { color: ChipColor; icon: typeof faChartLineUp }> = {
  breakout: { color: 'success',   icon: faChartLineUp      },
  rising:   { color: 'info',      icon: faArrowUp          },
  surge:    { color: 'secondary', icon: faBolt             },
  recover:  { color: 'success',   icon: faArrowRotateRight },
  cool:     { color: 'warning',   icon: faArrowDown        },
  low:      { color: 'default',   icon: faCircleMinus      },
  warn:     { color: 'error',     icon: faTriangleExclamation },
};

// ── Index bar — uses accessibleColors for data viz fills ─────────────────────

function IndexBar({ label, value, fillColor }: { label: string; value: number; fillColor: string }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
      <Typography variant="caption" sx={{ width: 86, flexShrink: 0, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Box sx={{ flex: 1, height: 6, bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden' }}>
        <Box sx={{ width: `${value}%`, height: '100%', bgcolor: fillColor, borderRadius: 1 }} />
      </Box>
      <Typography variant="caption" sx={{ width: 34, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>
        {value.toFixed(1)}
      </Typography>
    </Stack>
  );
}

function MomentumBar({ value14d, value30d }: { value14d: number; value30d: number }) {
  const isPos   = value14d >= 0;
  const pct     = Math.abs(value14d) / 2;
  const fillPos = accessibleColors.darkGreen;
  const fillNeg = accessibleColors.darkRed;
  const color30 = value30d >= 0 ? 'success.main' : 'error.main';

  return (
    <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ mb: 0.5 }}>
      <Typography variant="caption" sx={{ width: 86, flexShrink: 0, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'text.secondary', mt: '1px' }}>
        Mom 14D
      </Typography>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ height: 6, bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
          <Box sx={{ position: 'absolute', left: '50%', top: 0, width: '1px', height: '100%', bgcolor: 'divider', zIndex: 2 }} />
          {isPos ? (
            <Box sx={{ position: 'absolute', left: '50%', top: 0, width: `${pct}%`, height: '100%', bgcolor: fillPos, borderRadius: '0 3px 3px 0' }} />
          ) : (
            <Box sx={{ position: 'absolute', right: '50%', top: 0, width: `${pct}%`, height: '100%', bgcolor: fillNeg, borderRadius: '3px 0 0 3px' }} />
          )}
        </Box>
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', color: 'text.disabled', mt: 0.25 }}>
          30D:{' '}
          <Box component="span" sx={{ color: color30, fontWeight: 600 }}>
            {value30d >= 0 ? '+' : ''}{value30d.toFixed(1)}
          </Box>
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ width: 34, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: isPos ? 'success.main' : 'error.main' }}>
        {isPos ? '+' : ''}{value14d.toFixed(1)}
      </Typography>
    </Stack>
  );
}

function CompositeBar({ value }: { value: number }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ pt: 1.25, mt: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
      <Typography variant="caption" sx={{ width: 86, flexShrink: 0, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, color: 'text.secondary' }}>
        Composite
      </Typography>
      <Box sx={{ flex: 1, height: 4, bgcolor: 'action.hover', borderRadius: 1, overflow: 'hidden' }}>
        <Box sx={{ width: `${value}%`, height: '100%', bgcolor: accessibleColors.darkOrange, borderRadius: 1 }} />
      </Box>
      <Typography variant="caption" sx={{ width: 34, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'warning.main' }}>
        {value.toFixed(1)}
      </Typography>
    </Stack>
  );
}

function ConfidenceDots({ count, type }: { count: number; type: 'high' | 'moderate' }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.5}>
      {[1, 2, 3, 4, 5].map(i => (
        <Box
          key={i}
          sx={{
            width: 5, height: 5, borderRadius: '50%',
            bgcolor: i <= count
              ? (type === 'high' ? 'primary.main' : 'warning.main')
              : 'action.disabledBackground',
          }}
        />
      ))}
    </Stack>
  );
}

// ── Industry card ─────────────────────────────────────────────────────────────

function IndustryCard({ ind }: { ind: Industry }) {
  const sig = SIGNAL_CONFIG[ind.signalType];

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderColor: ind.rank === 1 ? 'warning.main'
          : ind.rank === 2 ? 'secondary.light'
          : ind.rank === 3 ? 'info.main'
          : 'divider',
        borderWidth: ind.rank <= 3 ? 1.5 : 1,
        transition: 'box-shadow 0.15s',
        '&:hover': { boxShadow: 2 },
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" alignItems="baseline" gap={0.75} sx={{ mb: 0.25 }}>
            <Typography sx={{ fontSize: 18, fontWeight: 800, color: ind.rank <= 3 ? 'warning.main' : 'text.disabled', lineHeight: 1, letterSpacing: '-0.5px', flexShrink: 0 }}>
              #{ind.rank}
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
              {ind.name}
            </Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {ind.count.toLocaleString()} active projects
          </Typography>
        </Box>
        <Chip
          size="small"
          icon={<FontAwesomeIcon icon={sig.icon} style={{ fontSize: 10 }} />}
          label={ind.signalLabel}
          color={sig.color}
          variant="outlined"
          sx={{ ml: 1, flexShrink: 0, fontSize: 10, height: 22 }}
        />
      </Stack>

      {/* Index bars — accessibleColors for data viz */}
      <IndexBar label="Attention"  value={ind.attention}  fillColor={accessibleColors.darkBlue} />
      <IndexBar label="Commitment" value={ind.commitment} fillColor={accessibleColors.darkTeal} />
      <MomentumBar value14d={ind.momentum14d} value30d={ind.momentum30d} />
      <CompositeBar value={ind.composite} />

      {/* Commentary */}
      <Box
        sx={{
          mt: 1.5, mb: 1.5, px: 1.5, py: 1,
          bgcolor: 'background.defaultAlt',
          borderLeft: '3px solid',
          borderColor: 'divider',
          borderRadius: '0 4px 4px 0',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {ind.commentary}
        </Typography>
      </Box>

      {/* Confidence */}
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="caption" color="text.secondary">Confidence</Typography>
          <ConfidenceDots count={ind.confidence} type={ind.confidenceType} />
          <Typography variant="caption" sx={{ color: ind.confidenceType === 'high' ? 'text.secondary' : 'warning.main' }}>
            {ind.confidenceType === 'high' ? 'High' : 'Moderate'}
          </Typography>
        </Stack>
        <Typography variant="caption" color="text.disabled" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {ind.ciRange}
        </Typography>
      </Stack>
    </Paper>
  );
}

// ── KPI strip item ────────────────────────────────────────────────────────────

function KpiItem({ label, value, sub, color }: { label: string; value: string; sub: string; color?: string }) {
  return (
    <Box sx={{ flex: 1, minWidth: 130, pr: 2.5, pl: 1, borderRight: '1px solid', borderColor: 'divider', '&:first-of-type': { pl: 0 }, '&:last-child': { borderRight: 'none', pr: 0 } }}>
      <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: value.length > 8 ? 15 : 20, fontWeight: 800, letterSpacing: '-0.3px', color: color ?? 'text.primary', lineHeight: 1.2 }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.25 }}>
        {sub}
      </Typography>
    </Box>
  );
}

// ── Signal leaders ────────────────────────────────────────────────────────────

function SignalLeaders({ label, items, chipColor }: {
  label: string;
  items: { name: string; value: string }[];
  chipColor: ChipColor;
}) {
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
        {label}
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
        {items.map((item, i) => (
          <Chip
            key={item.name}
            size="small"
            label={`${item.name} (${item.value})`}
            color={chipColor}
            variant={i === 0 ? 'filled' : 'outlined'}
            sx={{ fontSize: 10, height: 22 }}
          />
        ))}
      </Stack>
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function MarketMonitorDashboard() {
  return (
    <>
      <DatasitePageHeader
        title="Private Market Indices"
        description={`Global M&A Activity · Industry-Level Intelligence · 90D / 14D windows · Data as at ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
        actions={
          <Chip
            size="small"
            label="Live Data"
            color="success"
            variant="outlined"
            icon={
              <Box
                component="span"
                sx={{
                  width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.main', display: 'inline-block',
                  '@keyframes mmPulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                  animation: 'mmPulse 2s infinite',
                }}
              />
            }
          />
        }
      />

      <Box sx={{ p: 3 }}>

        {/* Signal leaders */}
        <Paper variant="outlined" sx={{ px: 3, py: 1.5, mb: 2 }}>
          <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <SignalLeaders
              label="Top Attention"
              items={[{ name: 'Life Sciences', value: '85.4' }, { name: 'Real Estate', value: '70.8' }, { name: 'Leisure', value: '57.3' }]}
              chipColor="info"
            />
            <SignalLeaders
              label="Top Momentum 14D"
              items={[{ name: 'Life Sciences', value: '+74.3' }, { name: 'Energy', value: '+62.5' }, { name: 'Real Estate', value: '+12.1' }]}
              chipColor="success"
            />
            <SignalLeaders
              label="Top Composite"
              items={[{ name: 'Life Sciences', value: '66.8' }, { name: 'Real Estate', value: '52.3' }, { name: 'Energy', value: '43.4' }]}
              chipColor="warning"
            />
          </Stack>
        </Paper>

        {/* KPI strip */}
        <Paper variant="outlined" sx={{ px: 3, py: 2, mb: 2 }}>
          <Stack direction="row" spacing={0} sx={{ overflowX: 'auto' }}>
            <KpiItem label="Open M&A Projects"      value="17,468"        sub="Active · All M&A use cases"   color="info.main"    />
            <KpiItem label="Industries Tracked"     value="10"            sub="Native classification"                             />
            <KpiItem label="Highest Attention"      value="Life Sciences" sub="Attention: 85.4 ▲ new leader" color="success.main" />
            <KpiItem label="Strongest Momentum" value="Life Sciences" sub="14D · Momentum: +74.3"              color="success.main" />
            <KpiItem label="Deepest Reversal"       value="Consumer"      sub="Momentum: −80.0 · Att: 5.6"   color="error.main"   />
          </Stack>
        </Paper>

        {/* Section heading */}
        <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="overline" color="text.secondary">
            Industry Rankings — Composite Score
          </Typography>
          <Divider sx={{ flex: 1, mx: 2 }} />
          <Typography variant="caption" color="text.disabled">
            {`10 industries · 17,468 active M&A projects · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
          </Typography>
        </Stack>

        {/* Cards grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 1.5 }}>
          {INDUSTRIES.map(ind => <IndustryCard key={ind.rank} ind={ind} />)}
        </Box>

        {/* Footer */}
        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.disabled" sx={{ lineHeight: 1.6 }}>
            <strong>Methodology:</strong> Attention and Commitment are within-industry percentile rankings over a 90-day rolling window. Momentum (14D) is a cross-industry Z-score scaled to [−100, +100]. Composite = 35% Attention + 35% Commitment + 30% Momentum. Index values are data-derived — contextual commentary reflects analytical interpretation.
          </Typography>
        </Box>

      </Box>
    </>
  );
}
