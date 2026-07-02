/**
 * Reusable visual atoms for the buyer tracker — pills, score bar,
 * owner avatar, anchor icon, warning icon, last-activity label.
 *
 * Kept Halo-monochromatic: stage drives a slight tint, semantic
 * priority/type colors are restrained outlined chips. All token-driven.
 */
import {
  faAnchor,
  faTriangleExclamation,
  faUser,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Avatar, Box, LinearProgress, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { HaloChip } from '~/theme/halo/components';
import { fmtAbsolute, fmtRelative, userById, userInitials, type Buyer, type BuyerType, type Priority, type Source, type Stage } from '../../../Joe/BuyerTrackerOutreach/data';

// ── Source/Type/Priority chip styling ─────────────────────────────────────

export function sourceChipProps(s: Source) {
  if (s === 'CRM') return { color: 'info' as const, variant: 'outlined' as const };
  if (s === 'Datasite') return { color: 'warning' as const, variant: 'outlined' as const };
  if (s === 'Grata') return { color: 'secondary' as const, variant: 'outlined' as const };
  return { color: 'default' as const, variant: 'outlined' as const }; // Import
}

export function typeChipProps(t: BuyerType) {
  if (t === 'Strategic') return { color: 'success' as const, variant: 'outlined' as const };
  if (t === 'Financial') return { color: 'info' as const, variant: 'outlined' as const };
  return { color: 'default' as const, variant: 'outlined' as const };
}

export function priorityChipProps(p: Priority) {
  // V1 uses outlined-only pills for priority so they read as labels rather
  // than badges. Severity is conveyed by colour, not fill.
  if (p === 'High')   return { color: 'error' as const,   variant: 'outlined' as const };
  if (p === 'Medium') return { color: 'warning' as const, variant: 'outlined' as const };
  if (p === 'Low')    return { color: 'default' as const, variant: 'outlined' as const };
  return { color: 'default' as const, variant: 'outlined' as const };
}

// ── Stage pill (used in many places) ──────────────────────────────────────

export function StagePill({ stage, days, compact }: { stage: Stage; days?: number; compact?: boolean }) {
  const theme = useTheme();
  const isPassed = stage === 'Passed';
  const isFinal = stage === 'Final Round';
  const bg = isPassed
    ? alpha(theme.palette.text.primary, 0.06)
    : isFinal
      ? alpha(theme.palette.success.main, 0.14)
      : alpha(theme.palette.primary.main, 0.10);
  const color = isPassed
    ? theme.palette.text.secondary
    : isFinal
      ? theme.palette.success.dark
      : theme.palette.primary.dark ?? theme.palette.primary.main;
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={0.5}
      sx={{
        bgcolor: bg,
        color,
        borderRadius: 1,
        px: compact ? 0.75 : 1,
        py: compact ? 0.25 : 0.5,
        fontSize: 12,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        maxWidth: '100%',
      }}
    >
      <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{stage}</Box>
      {typeof days === 'number' && !isPassed && (
        <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400, fontVariantNumeric: 'tabular-nums' }}>
          ({days}d)
        </Box>
      )}
    </Stack>
  );
}

// ── Score bar w/ direction indicator ──────────────────────────────────────

export function ScoreBar({ score, direction, width = 80 }: { score: number; direction?: 1 | 0 | -1; width?: number }) {
  const theme = useTheme();
  const arrow = direction === 1 ? '↑' : direction === -1 ? '↓' : '·';
  const arrowColor = direction === 1
    ? theme.palette.success.main
    : direction === -1
      ? theme.palette.error.main
      : theme.palette.text.secondary;
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <LinearProgress
        variant="determinate"
        value={score}
        sx={{
          width,
          height: 6,
          borderRadius: 100,
          bgcolor: alpha(theme.palette.text.primary, 0.08),
          '& .MuiLinearProgress-bar': { bgcolor: 'text.primary', borderRadius: 100 },
        }}
      />
      <Typography variant="body2" sx={{ width: 26, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{score}</Typography>
      <Box component="span" sx={{ width: 12, color: arrowColor, fontSize: 13, lineHeight: 1, textAlign: 'center' }}>{arrow}</Box>
    </Stack>
  );
}

// ── Owner avatar ──────────────────────────────────────────────────────────
//
// Mirrors the Task Manager prototype's AssigneeAvatar:
// circular MUI Avatar (default variant) with white initials on the
// user's brand color; circular Avatar with `faUser` icon on
// `action.hover` bg for unassigned. Sizes and font-sizes match exactly.

export function OwnerAvatar({ ownerId, size = 24 }: { ownerId: string | null; size?: number }) {
  const u = userById(ownerId);
  if (!u) {
    return (
      <Tooltip title="Unassigned">
        <Avatar
          sx={{
            width: size,
            height: size,
            bgcolor: 'action.hover',
            color: 'text.secondary',
          }}
        >
          <FontAwesomeIcon icon={faUser} fontSize={size <= 22 ? 10 : 12} />
        </Avatar>
      </Tooltip>
    );
  }
  return (
    <Tooltip title={`${u.first} ${u.last}`}>
      <Avatar
        sx={{
          width: size,
          height: size,
          fontSize: size <= 22 ? 10 : 11,
          fontWeight: 500,
          bgcolor: u.color,
          color: 'common.white',
          letterSpacing: 0.5,
        }}
      >
        {userInitials(u)}
      </Avatar>
    </Tooltip>
  );
}

// ── Anchor icon ───────────────────────────────────────────────────────────
//
// Plain Halo-style icon (no background fill) — text.primary colour so it
// reads as a glyph alongside other inline icons. Use `size` to scale.

export function AnchorIcon({ size = 14 }: { size?: number }) {
  return (
    <Tooltip title="Anchor buyer">
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          color: 'text.primary',
          flexShrink: 0,
        }}
      >
        <FontAwesomeIcon icon={faAnchor} style={{ fontSize: size }} />
      </Box>
    </Tooltip>
  );
}

// ── Requires-attention indicator ──────────────────────────────────────────
//
// Triangle glyph + count, in the warning palette. Lower-level than the
// row-level warning summary chip in the header.

export function WarningIcon({ count, size = 14 }: { count: number; size?: number }) {
  if (count <= 0) return null;
  return (
    <Tooltip title={`${count} item${count === 1 ? '' : 's'} requiring attention`}>
      <Stack
        component="span"
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{ color: 'warning.main' }}
      >
        <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: size }} />
        <Typography
          variant="caption"
          sx={{ color: 'warning.dark', fontWeight: 500, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}
        >
          {count}
        </Typography>
      </Stack>
    </Tooltip>
  );
}

// ── Score number + direction (compact, no bar) ────────────────────────────
//
// Used by the kanban card and other tight contexts where the full ScoreBar
// is too much.

/** Compact score readout — number + direction arrow only (no bar). The
 *  number matches the styling used in the table's ScoreBar number cell:
 *  body2, text.primary, tabular-nums. The direction arrow keeps its
 *  semantic colour. */
export function ScoreNumber({ score, direction }: { score: number; direction?: 1 | 0 | -1 }) {
  const theme = useTheme();
  const arrow = direction === 1 ? '↑' : direction === -1 ? '↓' : '·';
  const arrowColor = direction === 1
    ? theme.palette.success.main
    : direction === -1
      ? theme.palette.error.main
      : theme.palette.text.secondary;
  return (
    <Stack component="span" direction="row" alignItems="center" spacing={0.5}>
      <Typography
        variant="body2"
        sx={{ color: 'text.primary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {score}
      </Typography>
      <Box component="span" sx={{ color: arrowColor, fontSize: 13, lineHeight: 1, display: 'inline-flex' }}>
        {arrow}
      </Box>
    </Stack>
  );
}

// ── Last activity (with tooltip showing absolute) ─────────────────────────

export function LastActivity({ iso }: { iso: string }) {
  return (
    <Tooltip title={fmtAbsolute(iso)}>
      <Typography variant="body2" sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}>
        {fmtRelative(iso)}
      </Typography>
    </Tooltip>
  );
}

// ── Tiny chips for table cells (small variant) ────────────────────────────

export function PriorityPill({ p }: { p: Priority }) {
  return <HaloChip size="small" {...priorityChipProps(p)} label={p === 'Unassigned' ? '—' : p} />;
}

export function TypePill({ t }: { t: BuyerType }) {
  return <HaloChip size="small" {...typeChipProps(t)} label={t === 'Unassigned' ? '—' : t} />;
}

export function SourcePill({ s }: { s: Source }) {
  return <HaloChip size="small" {...sourceChipProps(s)} label={s} />;
}

// ── Re-export helpers used elsewhere ──────────────────────────────────────

export function buyerWarningCount(b: Buyer): number {
  return b.warnings.length;
}
