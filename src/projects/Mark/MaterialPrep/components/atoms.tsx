/**
 * Small reusable pieces for the Material Prep prototype.
 * Mirrors the Buyer Tracker prototype's atoms — same visual language.
 */
import {
  faChevronDown,
  faFile,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faUser,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Avatar, Box, Button, Stack, Tooltip } from '@mui/material';
import type React from 'react';
import { userById, userInitials, type DocType, type FileFormat } from '../data';

// ── Uploader avatar — matches OwnerAvatar in BuyerTrackerOutreach ──────
export function UploaderAvatar({
  uploaderId,
  size = 24,
  withName = false,
}: {
  uploaderId: string | null;
  size?: number;
  withName?: boolean;
}) {
  const u = userById(uploaderId ?? '');
  if (!u) {
    return (
      <Tooltip title="Unknown">
        <Avatar sx={{ width: size, height: size, bgcolor: 'action.hover', color: 'text.secondary' }}>
          <FontAwesomeIcon icon={faUser} fontSize={size <= 22 ? 10 : 12} />
        </Avatar>
      </Tooltip>
    );
  }
  const avatar = (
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
  );
  if (withName) {
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        {avatar}
        <Box component="span" sx={{ fontSize: 13.5, color: 'text.primary' }}>
          {u.first} {u.last}
        </Box>
      </Stack>
    );
  }
  return <Tooltip title={`${u.first} ${u.last}`}>{avatar}</Tooltip>;
}

// ── Scope-chip styling ─────────────────────────────────────────────────
// Financial- and Strategic-scoped chips get tinted using canonical Halo
// gemstone tokens (tanzanite/jade @ 600). Every other chip (Generic,
// buyer-specific, etc.) stays neutral.
export function scopeChipSx(label: string, tag?: string): object {
  const lower = label.toLowerCase();
  if (lower.includes('financial')) {
    return {
      color: '#2F3F7F',                       // tanzanite[600]
      borderColor: '#2F3F7F',
      bgcolor: 'transparent',
    };
  }
  if (lower.includes('strategic')) {
    return {
      color: '#517431',                       // jade[600]
      borderColor: '#517431',
      bgcolor: 'transparent',
    };
  }
  if (tag === 'Buyer-specific') {
    return {
      color: '#5E3E79',                       // amethyst[600]
      borderColor: '#5E3E79',
      bgcolor: 'transparent',
    };
  }
  return {};
}

// ── Stacked documents nav icon ─────────────────────────────────────────
// Two layered faFileLines glyphs — the back one faded, the front one
// stronger — so the icon reads as multiple documents with content lines
// on both the top and front sheets. Used as the Materials nav icon.
export function StackedDocsIcon() {
  return (
    <Box
      component="span"
      sx={{
        position: 'relative',
        display: 'inline-flex',
        width: 18,
        height: 18,
      }}
    >
      <Box
        component="span"
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          color: 'currentColor',
          opacity: 0.55,
          fontSize: 14,
          lineHeight: 1,
        }}
      >
        <FontAwesomeIcon icon={faFileLines} />
      </Box>
      <Box
        component="span"
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          color: 'currentColor',
          fontSize: 14,
          lineHeight: 1,
        }}
      >
        <FontAwesomeIcon icon={faFileLines} />
      </Box>
    </Box>
  );
}

// ── File-format indicator — shows the technical file type (PDF / Word /
//    Excel / PowerPoint) using the canonical FA Pro file-format glyphs.
//    Each glyph carries the format label inside the folded-corner doc
//    shape natively.  ──────────────────────────────────────────────────
const FORMAT_ICON: Record<FileFormat, { icon: typeof faFile; label: string }> = {
  pdf:  { icon: faFilePdf,         label: 'PDF document' },
  docx: { icon: faFileWord,        label: 'Word document' },
  xlsx: { icon: faFileExcel,       label: 'Excel spreadsheet' },
  pptx: { icon: faFilePowerpoint,  label: 'PowerPoint deck' },
};

/** Per-doc-type tint applied to the file-format icon. Picked from the
 *  Halo gemstone palette so each document type reads at a glance — and
 *  none of the colours collide with the buyer-type chips (tanzanite /
 *  jade / amethyst). */
const TYPE_COLOR: Record<DocType, string> = {
  Teaser:                   '#1D5D8D', // topaz[600]
  CIM:                      '#9E2A2B', // ruby-ish — actually use ruby[700]
  'Process Letter':         '#B59021', // citrine[700]
  NDA:                      '#286648', // emerald[600]
  'Mgmt. presentation docs':'#6C6E1C', // peridot[700]
};

export function DocTypeIcon({
  format,
  type,
  size = 16,
}: {
  format: FileFormat;
  type?: DocType;
  size?: number;
}) {
  const cfg = FORMAT_ICON[format];
  const color = type ? TYPE_COLOR[type] : 'inherit';
  return (
    <Tooltip title={type ? `${type} · ${cfg.label}` : cfg.label}>
      <Box
        component="span"
        sx={{
          width: size,
          height: size,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color,
          flexShrink: 0,
        }}
      >
        <FontAwesomeIcon icon={cfg.icon} style={{ fontSize: size }} />
      </Box>
    </Tooltip>
  );
}

// ── FilterButton — clones Joe's tracker style ──────────────────────────
export function FilterButton({
  label,
  count,
  badge,
  onClick,
}: {
  label: string;
  count?: number;
  badge?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const display = badge ?? ((count ?? 0) > 0 ? String(count) : undefined);
  const active = display !== undefined;
  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={onClick}
      endIcon={<FontAwesomeIcon icon={faChevronDown} />}
      sx={{
        textTransform: 'none',
        fontWeight: 400,
        color: 'text.primary',
        borderColor: active ? 'primary.main' : undefined,
        minWidth: 100,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <span>{label}</span>
        {active && (
          <Box
            component="span"
            sx={{
              minWidth: 20,
              height: 18,
              px: 0.75,
              borderRadius: 100,
              bgcolor: 'transparent',
              color: 'primary.main',
              border: 1,
              borderColor: 'primary.main',
              fontSize: 11,
              fontWeight: 500,
              lineHeight: '16px',
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {display}
          </Box>
        )}
      </Stack>
    </Button>
  );
}
