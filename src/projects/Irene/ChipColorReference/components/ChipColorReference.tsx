import React from 'react';
import { alpha, lighten, useTheme } from '@mui/material/styles';
import { Box, Chip, Divider, Stack, Tooltip, Typography } from '@mui/material';
import {
  amber, amethyst, citrine, jade, moondust,
  purpurite, ruby, tanzanite, topaz, turquoise,
} from '~/theme/halo/theme';

// ── Shared helpers ─────────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.1em' }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled', mt: 0.25 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

function ColHeader({ label }: { label: string }) {
  return (
    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600 }}>
      {label}
    </Typography>
  );
}

/** Single chip with token + hex label underneath. Hover for tooltip. */
function TokenChip({ label, bg, textColor, token, hex }: {
  label: string; bg: string; textColor: string; token: string; hex: string;
}) {
  return (
    <Tooltip title={`${token}  ·  ${hex}`} placement="top">
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
        <Chip label={label} size="small"
          sx={{ backgroundColor: bg, color: textColor, fontWeight: 500, cursor: 'default' }} />
        <Typography variant="caption"
          sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.63rem', lineHeight: 1.3 }}>
          {token}
        </Typography>
        <Typography variant="caption"
          sx={{ color: 'text.disabled', fontFamily: 'monospace', fontSize: '0.63rem' }}>
          {hex}
        </Typography>
      </Box>
    </Tooltip>
  );
}

/** Palette-sourced chip (auto-contrast text) with token + usage label. */
function PaletteChip({ label, bg, token, repos }: {
  label: string; bg: string; token: string; repos: string;
}) {
  const isLight = isLightColor(bg);
  return (
    <Tooltip title={`${token}  ·  ${bg}  ·  ${repos}`} placement="top">
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
        <Chip label={label} size="small"
          sx={{ backgroundColor: bg, color: isLight ? moondust[900] : '#fff', fontWeight: 500, cursor: 'default' }} />
        <Typography variant="caption"
          sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.63rem', lineHeight: 1.3 }}>
          {token}
        </Typography>
        <Typography variant="caption"
          sx={{ color: 'text.disabled', fontSize: '0.6rem', maxWidth: 140, lineHeight: 1.3 }}>
          {repos}
        </Typography>
      </Box>
    </Tooltip>
  );
}

/** Two-column "current | suggested" comparison cell for Publishing Status. */
function ComparisonCell({ chipLabel, chipBg, chipText, tokenLine, hexLine }: {
  chipLabel: string; chipBg: string; chipText: string; tokenLine: string; hexLine: string;
}) {
  return (
    <Box sx={{ p: 2, bgcolor: 'background.paperAlt', borderRadius: 1, border: `1px solid ${moondust[200]}` }}>
      <Box sx={{ mb: 1 }}>
        <Chip label={chipLabel} size="small"
          sx={{ backgroundColor: chipBg, color: chipText, fontWeight: 500, cursor: 'default' }} />
      </Box>
      <Typography variant="caption"
        sx={{ display: 'block', fontFamily: 'monospace', fontSize: '0.63rem', color: 'text.secondary', lineHeight: 1.5 }}>
        {tokenLine}
      </Typography>
      <Typography variant="caption"
        sx={{ display: 'block', fontFamily: 'monospace', fontSize: '0.6rem', color: 'text.disabled' }}>
        {hexLine}
      </Typography>
    </Box>
  );
}

type SimChip = { label: string; bg: string; text: string; bordered?: boolean; borderColor?: string };
type SimRow  = { heading: string; chips: SimChip[] };

function DynamicSimCard({ title, where, note, rows }: {
  title: string; where: string; note: string; rows: SimRow[];
}) {
  return (
    <Box sx={{ p: 2.5, bgcolor: 'background.paperAlt', borderRadius: 1, border: `1px solid ${moondust[200]}` }}>
      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.25 }}>{title}</Typography>
      <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 1.5, fontSize: '0.6rem', lineHeight: 1.3 }}>{where}</Typography>
      {rows.map((row) => (
        <Box key={row.heading} sx={{ mb: 1.5 }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600, display: 'block', mb: 0.75, fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {row.heading}
          </Typography>
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
            {row.chips.map((chip) => (
              <Chip key={chip.label} label={chip.label} size="small"
                sx={{
                  backgroundColor: chip.bg,
                  border: chip.bordered ? `1px solid ${chip.borderColor ?? chip.text}` : undefined,
                  color: chip.text,
                  fontWeight: 500,
                }}
              />
            ))}
          </Stack>
        </Box>
      ))}
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.6rem', lineHeight: 1.4, display: 'block', mt: 1, pt: 1, borderTop: `1px solid ${moondust[200]}` }}>
        {note}
      </Typography>
    </Box>
  );
}

/** Before → After card for the audit section. Supports outlined "after" chips. */
function AuditCard({ label, where, current, recommended, note }: {
  label: string;
  where: string;
  current: { bg: string; text: string };
  recommended: { bg: string; token: string; text: string; outlined?: boolean };
  note: string;
}) {
  return (
    <Box sx={{ p: 2, bgcolor: 'background.paperAlt', borderRadius: 1, border: `1px solid ${moondust[200]}` }}>
      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant="caption"
        sx={{ color: 'text.disabled', display: 'block', mb: 1.5, fontSize: '0.6rem', lineHeight: 1.3 }}>
        {where}
      </Typography>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <Chip label="Before" size="small"
          sx={{ backgroundColor: current.bg, color: current.text, fontWeight: 500 }} />
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>→</Typography>
        <Chip label="After" size="small"
          sx={{
            backgroundColor: recommended.outlined ? 'transparent' : recommended.bg,
            color: recommended.text,
            fontWeight: 500,
            ...(recommended.outlined && { border: `1.5px solid ${recommended.text}` }),
          }} />
      </Stack>
      <Typography variant="caption"
        sx={{ color: 'text.secondary', fontSize: '0.63rem', display: 'block', lineHeight: 1.4 }}>
        {note}
      </Typography>
      <Typography variant="caption"
        sx={{ color: 'text.disabled', fontFamily: 'monospace', fontSize: '0.6rem', display: 'block', mt: 0.5 }}>
        {recommended.token}
      </Typography>
    </Box>
  );
}

// Rough luminance check for auto text contrast
function isLightColor(hex: string) {
  const c = hex.replace('#', '');
  if (c.length < 6) return true;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 140;
}

// ── Static data ────────────────────────────────────────────────────────────────

const SEMANTIC_CHIPS: { label: string; color: 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' }[] = [
  { label: 'Default',   color: 'default' },
  { label: 'Primary',   color: 'primary' },
  { label: 'Secondary', color: 'secondary' },
  { label: 'Error',     color: 'error' },
  { label: 'Warning',   color: 'warning' },
  { label: 'Info',      color: 'info' },
  { label: 'Success',   color: 'success' },
];

// §2 Accessible color pairs — [200] bg + [800] text (Citrine exception: text [700])
// usedIn = where this family appears in the codebase today (from chip-styles audit)
const ACCESSIBLE_PAIRS = [
  {
    name: 'Yellow',
    dark:   { bg: citrine[700],   token: 'citrine[700]'   },
    light:  { bg: citrine[200],   token: 'citrine[200]',   textColor: citrine[700]   },
    usedIn: 'cross-project-copy-mfe / toolshed-react-app ProductColorMap (prepare, Q&A — #FFE010); doc-processing-app TimeBadge (hardcoded)',
  },
  {
    name: 'Orange',
    dark:   { bg: amber[700],     token: 'amber[700]'     },
    light:  { bg: amber[200],     token: 'amber[200]',     textColor: amber[800]     },
    usedIn: 'context-overview-mfe FlagChip ✓ (accessibleColors.darkOrange API); doc-processing-app Unassigned (#ffc107 hardcoded); cross-project-copy-mfe / spo-react-app ProductColorMap (acquireGlobal, M&A — #FF9800)',
  },
  {
    name: 'Red',
    dark:   { bg: ruby[700],      token: 'ruby[700]'      },
    light:  { bg: ruby[200],      token: 'ruby[200]',      textColor: ruby[800]      },
    usedIn: 'doc-processing-app TimeBadge (#f8d7da) + ReasonBadge (#d9534f); qanda-mfe PriorityChip (alpha(error.main, 0.15)); cross-project-copy-mfe ProductColorMap (archive — #F44336)',
  },
  {
    name: 'Pink',
    dark:   { bg: purpurite[600], token: 'purpurite[600]' },
    light:  { bg: purpurite[200], token: 'purpurite[200]', textColor: purpurite[800] },
    usedIn: '— Not found in any current chip usage',
  },
  {
    name: 'Purple',
    dark:   { bg: amethyst[600],  token: 'amethyst[600]'  },
    light:  { bg: amethyst[200],  token: 'amethyst[200]',  textColor: amethyst[800]  },
    usedIn: 'cross-project-copy-mfe / spo-react-app ProductColorMap (pipeline — #673AB7)',
  },
  {
    name: 'Indigo',
    dark:   { bg: tanzanite[600], token: 'tanzanite[600]' },
    light:  { bg: tanzanite[200], token: 'tanzanite[200]', textColor: tanzanite[800] },
    usedIn: 'qanda-mfe StatusChip + statusColumnCellRenderer ✓ (accessibleColors via getOptionColor); cross-project-copy-mfe / spo-react-app ProductColorMap (diligence — #304FFE)',
  },
  {
    name: 'Blue',
    dark:   { bg: topaz[600],     token: 'topaz[600]'     },
    light:  { bg: topaz[200],     token: 'topaz[200]',     textColor: topaz[800]     },
    usedIn: 'documents-mfe DocumentCategoriesRenderer (#CAD3FE bg / #E9EAFF light — hardcoded); doc-processing-app Assigned (#b8d4e6 hardcoded)',
  },
  {
    name: 'Teal',
    dark:   { bg: turquoise[600], token: 'turquoise[600]' },
    light:  { bg: turquoise[200], token: 'turquoise[200]', textColor: turquoise[800] },
    usedIn: 'toolshed-react-app ProductColorMap (Trackers — #09817d)',
  },
  {
    name: 'Green',
    dark:   { bg: jade[600],      token: 'jade[600]'      },
    light:  { bg: jade[200],      token: 'jade[200]',      textColor: jade[800]      },
    usedIn: 'doc-processing-app TimeBadge (#d4edda hardcoded); analytics-mfe ReportCard (cyanGreen non-standard token); cross-project-copy-mfe ProductColorMap (outreach — #4CAF50)',
  },
  {
    name: 'Gray',
    dark:   { bg: moondust[600],  token: 'moondust[600]'  },
    light:  { bg: moondust[200],  token: 'moondust[200]',  textColor: moondust[800]  },
    usedIn: 'doc-processing-app TimeBadge (#e2e3e5 hardcoded); qanda-mfe AssigneesChip, CategoryChip, WorkflowChip (grey[200] via theme)',
  },
];

const GREYSCALE_ROWS = [
  { step: '50',  bg: moondust[50],  hex: moondust[50],  usedIn: 'internal-tools-app capabilities / settings / slacks / squads columns' },
  { step: '100', bg: moondust[100], hex: moondust[100], usedIn: 'internal-tools-app StatusColumnRenderer (bg); qanda-mfe LaunchStatusChip' },
  { step: '200', bg: moondust[200], hex: moondust[200], usedIn: 'qanda-mfe AssigneesChip, CategoryChip, WorkflowChip, ClosedChip; documents-mfe MoreIconChip (light)' },
  { step: '300', bg: moondust[300], hex: moondust[300], usedIn: 'company-links-mfe CompanyCard (enabled state)' },
  { step: '400', bg: moondust[400], hex: moondust[400], usedIn: 'redaction-app DocNav, SidebarHeader; expert-network-mfe hover state' },
  { step: '500', bg: moondust[500], hex: moondust[500], usedIn: 'qanda-mfe WorkflowCategoryChip, WorkflowCategoriesSelect' },
  { step: '600', bg: moondust[600], hex: moondust[600], usedIn: 'qanda-mfe text on grey[200] chips; documents-mfe SubCategoryChip (dark)' },
  { step: '700', bg: moondust[700], hex: moondust[700], usedIn: 'documents-mfe MoreIconChip (dark mode)' },
];

// §6 Publishing status — current (codebase) vs suggested
const PUBLISHING_COMPARISON = [
  {
    label: 'Published',
    current:   { bg: jade[400],     text: moondust[900], token: 'jade[400]',     hex: jade[400]     },
    suggested: { bg: jade[200],     text: jade[800],     token: 'jade[200]',     hex: jade[200],     textToken: 'jade[800]',     textHex: jade[800]     },
  },
  {
    label: 'Unpublished',
    current:   { bg: moondust[300], text: moondust[900], token: 'moondust[300]', hex: moondust[300] },
    suggested: { bg: moondust[200], text: moondust[800], token: 'moondust[200]', hex: moondust[200], textToken: 'moondust[800]', textHex: moondust[800] },
  },
  {
    label: 'Partial',
    current:   { bg: topaz[300],    text: moondust[900], token: 'topaz[300]',    hex: topaz[300]    },
    suggested: { bg: topaz[200],    text: topaz[800],    token: 'topaz[200]',    hex: topaz[200],    textToken: 'topaz[800]',    textHex: topaz[800]    },
  },
];

// §7 Audit — semantic hardcoded-hex corrections only (product chips extracted to §9)
const HARDCODED_PATTERNS = [
  { label: 'Error / Danger',    where: 'doc-processing-app · TimeBadge, ReasonBadge',                               current: { bg: '#f8d7da',      text: '#721c24'      }, recommended: { bg: ruby[200],      token: 'ruby[200] · text ruby[800]',         text: ruby[800]      }, note: 'Bootstrap error/danger → ruby[200]. Text ruby[800].' },
  { label: 'Warning',           where: 'doc-processing-app · TimeBadge, CurrentlyWorking; context-overview-mfe · FlagChip', current: { bg: '#fff3cd', text: '#856404'      }, recommended: { bg: amber[200],     token: 'amber[200] · text amber[800]',       text: amber[800]     }, note: 'Bootstrap warning/unassigned/flag → amber[200]. Text amber[800].' },
  { label: 'Success',           where: 'doc-processing-app · TimeBadge',                                             current: { bg: '#d4edda',      text: '#155724'      }, recommended: { bg: jade[200],      token: 'jade[200] · text jade[800]',         text: jade[800]      }, note: 'Bootstrap success → jade[200]. Text jade[800].' },
  { label: 'Neutral',           where: 'doc-processing-app · TimeBadge',                                             current: { bg: '#e2e3e5',      text: '#383d41'      }, recommended: { bg: moondust[200],  token: 'moondust[200] · text moondust[800]', text: moondust[800]  }, note: 'Bootstrap secondary → moondust[200]. Text moondust[800].' },
  { label: 'Assigned',          where: 'doc-processing-app · CurrentlyWorking',                                       current: { bg: '#b8d4e6',      text: '#000000'      }, recommended: { bg: tanzanite[200], token: 'tanzanite[200] · text tanzanite[800]', text: tanzanite[800] }, note: 'Info/active blue → tanzanite[200] bg + tanzanite[800] text.' },
  { label: 'Document category', where: 'documents-mfe · DocumentCategoriesRenderer',                                  current: { bg: '#CAD3FE',      text: '#000000'      }, recommended: { bg: tanzanite[200], token: 'tanzanite[200] · text tanzanite[800]', text: tanzanite[800] }, note: 'Info/active blue → tanzanite[200] bg + tanzanite[800] text.' },
  { label: 'Key insight',       where: 'analytics-mfe · ReportCard',                                                  current: { bg: tanzanite[300], text: moondust[900]  }, recommended: { bg: tanzanite[200], token: 'tanzanite[200] · text tanzanite[800]', text: tanzanite[800] }, note: 'Info/active blue → tanzanite[200] bg + tanzanite[800] text. (Was accessibleColors.lightIndigo — wrong shade.)' },
];

// §9 Product brand chips — sourced from DS custom theme vars, never Halo gem tokens
const PRODUCT_CHIPS = [
  { label: 'AI / Blueflame', bg: '#3598F5', text: '#fff', where: 'apps-common-mfe · CIM Summary — brand color, do not remap to Halo token' },
  { label: 'acquireGlobal', bg: '#FF9800', text: '#fff', where: 'cross-project-copy-mfe, project-onboarding-mfe' },
  { label: 'archive',       bg: '#F44336', text: '#fff', where: 'cross-project-copy-mfe' },
  { label: 'diligence',     bg: '#304FFE', text: '#fff', where: 'cross-project-copy-mfe' },
  { label: 'outreach',      bg: '#4CAF50', text: '#fff', where: 'cross-project-copy-mfe' },
  { label: 'pipeline',      bg: '#673AB7', text: '#fff', where: 'cross-project-copy-mfe, spo-react-app' },
  { label: 'prepare',       bg: '#FFE010', text: '#000', where: 'cross-project-copy-mfe, toolshed-react-app' },
  { label: 'M&A',           bg: '#FF9800', text: '#fff', where: 'spo-react-app · OfferingTypeMap' },
  { label: 'Trackers',      bg: '#09817d', text: '#fff', where: 'toolshed-react-app · OfferingTypeMap' },
  { label: 'Q&A',           bg: '#FFE010', text: '#000', where: 'toolshed-react-app · OfferingTypeMap' },
  { label: 'Internal',      bg: '#757575', text: '#fff', where: 'toolshed-react-app · OfferingTypeMap' },
];

// §8 Dynamic simulations — [200] bg + [800] text per family
const DYNAMIC_SIMULATIONS: Array<{ id: string; title: string; where: string; note: string; rows: SimRow[] }> = [
  {
    id: 'doc-tags',
    title: 'Document tags',
    where: 'documents-mfe · TagsEditor, TagsRenderer',
    note: 'tag.tagColor — user-defined hex. pickTextColorBasedOnBgColor() auto-selects text contrast. Not subject to gemstone shade rules — passthrough.',
    rows: [{ heading: 'Sample user-created tags', chips: [
      { label: 'Finance',    bg: '#4CAF50', text: '#fff' },
      { label: 'Legal',      bg: '#2196F3', text: '#fff' },
      { label: 'Urgent',     bg: '#F44336', text: '#fff' },
      { label: 'Pending',    bg: '#FFC107', text: '#000' },
      { label: 'Compliance', bg: '#9C27B0', text: '#fff' },
      { label: 'Archive',    bg: '#607D8B', text: '#fff' },
      { label: 'Draft',      bg: '#FF9800', text: '#000' },
      { label: 'Approved',   bg: '#00897B', text: '#fff' },
    ]}],
  },
  {
    id: 'redaction-reasons',
    title: 'Redaction reasons',
    where: 'redaction-app · ReasonChip',
    note: 'reason.color — user-defined. Default: grey border, white bg. Selected: reason-color border + 25% alpha fill. Not subject to gemstone shade rules — passthrough.',
    rows: [
      { heading: 'Default (unselected)', chips: [
        { label: 'Privilege',    bg: '#fff', text: '#616161', bordered: true, borderColor: '#9E9E9E' },
        { label: 'Confidential', bg: '#fff', text: '#616161', bordered: true, borderColor: '#9E9E9E' },
        { label: 'Sensitivity',  bg: '#fff', text: '#616161', bordered: true, borderColor: '#9E9E9E' },
        { label: 'Personal data',bg: '#fff', text: '#616161', bordered: true, borderColor: '#9E9E9E' },
        { label: 'Irrelevant',   bg: '#fff', text: '#616161', bordered: true, borderColor: '#9E9E9E' },
      ]},
      { heading: 'Active (selected)', chips: [
        { label: 'Privilege',    bg: 'rgba(33,150,243,0.25)',  text: '#2196F3', bordered: true, borderColor: '#2196F3' },
        { label: 'Confidential', bg: 'rgba(244,67,54,0.25)',   text: '#F44336', bordered: true, borderColor: '#F44336' },
        { label: 'Sensitivity',  bg: 'rgba(255,152,0,0.25)',   text: '#E65100', bordered: true, borderColor: '#FF9800' },
        { label: 'Personal data',bg: 'rgba(156,39,176,0.25)',  text: '#9C27B0', bordered: true, borderColor: '#9C27B0' },
        { label: 'Irrelevant',   bg: 'rgba(96,125,139,0.25)',  text: '#607D8B', bordered: true, borderColor: '#607D8B' },
      ]},
    ],
  },
  {
    id: 'gantt',
    title: 'Gantt segments',
    where: 'dashboard-mfe · GanttItem',
    note: 'segment.backgroundColor and segment.textColor — server-driven. Map server enum → Halo tokens at the adapter layer.',
    rows: [{ heading: 'Timeline states · [200] bg + [800] text', chips: [
      { label: 'Not started', bg: moondust[200],   text: moondust[800]   },
      { label: 'In progress', bg: tanzanite[200],  text: tanzanite[800]  },
      { label: 'Completed',   bg: jade[200],       text: jade[800]       },
      { label: 'At risk',     bg: amber[200],      text: amber[800]      },
      { label: 'Delayed',     bg: ruby[200],       text: ruby[800]       },
      { label: 'Blocked',     bg: ruby[200],       text: ruby[800]       },
    ]}],
  },
  {
    id: 'change-history',
    title: 'Change history',
    where: 'change-history-mfe · change-history.chip.component',
    note: 'chipColors.color and chipColors.fontColor — server-driven change type enum. Map enum → Halo tokens at the adapter layer.',
    rows: [{ heading: 'Change types · [200] bg + [800] text', chips: [
      { label: 'Added',      bg: jade[200],       text: jade[800]       },
      { label: 'Removed',    bg: ruby[200],       text: ruby[800]       },
      { label: 'Modified',   bg: tanzanite[200],  text: tanzanite[800]  },
      { label: 'Permission', bg: amethyst[200],   text: amethyst[800]   },
      { label: 'Status',     bg: amber[200],      text: amber[800]      },
      { label: 'Metadata',   bg: moondust[200],   text: moondust[800]   },
    ]}],
  },
  {
    id: 'qanda-columns',
    title: 'Q&A custom columns',
    where: 'qanda-mfe · SingleSelectRenderer, AdditionalDetailsPanel',
    note: 'getOptionColor(palette, colorIndex) cycles through the accessibleColors dark ramp (0–9). White text. Index-cycled dark chips — keep [600]/[700] + white per rule.',
    rows: [{ heading: 'colorIndex 0–9 · dark ramp — keep as-is', chips: [
      { label: 'Option 0', bg: citrine[700],   text: '#fff' },
      { label: 'Option 1', bg: amber[700],     text: '#fff' },
      { label: 'Option 2', bg: ruby[700],      text: '#fff' },
      { label: 'Option 3', bg: purpurite[600], text: '#fff' },
      { label: 'Option 4', bg: amethyst[600],  text: '#fff' },
      { label: 'Option 5', bg: tanzanite[600], text: '#fff' },
      { label: 'Option 6', bg: topaz[600],     text: '#fff' },
      { label: 'Option 7', bg: turquoise[600], text: '#fff' },
      { label: 'Option 8', bg: jade[600],      text: '#fff' },
      { label: 'Option 9', bg: moondust[600],  text: '#fff' },
    ]}],
  },
  {
    id: 'qanda-question-status',
    title: 'Q&A question status',
    where: 'qanda-mfe · StatusChip',
    note: 'Dynamic by status value. Map status enum → Halo semantic tokens.',
    rows: [{ heading: 'Question statuses · [200] bg + [800] text', chips: [
      { label: 'In progress', bg: tanzanite[200], text: tanzanite[800] },
      { label: 'Answered',    bg: jade[200],      text: jade[800]      },
      { label: 'Unanswered',  bg: moondust[200],  text: moondust[800]  },
      { label: 'Deleted',     bg: ruby[200],      text: ruby[800]      },
    ]}],
  },
  {
    id: 'qanda-settings-status',
    title: 'Q&A settings statuses',
    where: 'qanda-mfe · statusColumnCellRenderer',
    note: 'Dynamic by status enum (ACTIVE, DEACTIVE, EXPIRED, INVITED, DRAFT). Map enum → Halo semantic tokens.',
    rows: [{ heading: 'User / workflow statuses · [200] bg + [800] text', chips: [
      { label: 'Active',   bg: jade[200],      text: jade[800]      },
      { label: 'Deactive', bg: moondust[200],  text: moondust[800]  },
      { label: 'Expired',  bg: ruby[200],      text: ruby[800]      },
      { label: 'Invited',  bg: tanzanite[200], text: tanzanite[800] },
      { label: 'Draft',    bg: amber[200],     text: amber[800]     },
    ]}],
  },
  {
    id: 'users-online',
    title: 'Users online status',
    where: 'context-overview-mfe · UsersOnlineGrid',
    note: 'backgroundColor dynamic by presence status. Map status → Halo semantic tokens.',
    rows: [{ heading: 'Presence states · [200] bg + [800] text', chips: [
      { label: 'Online',  bg: jade[200],      text: jade[800]      },
      { label: 'Away',    bg: amber[200],     text: amber[800]     },
      { label: 'Busy',    bg: ruby[200],      text: ruby[800]      },
      { label: 'Offline', bg: moondust[200],  text: moondust[800]  },
    ]}],
  },
  {
    id: 'trackers',
    title: 'Trackers tags',
    where: 'trackers-mfe · TrackerChip',
    note: 'Dynamic backgroundColor prop from tracker configuration. Falls back to action.selected when unset.',
    rows: [{ heading: 'Example tracker configurations · [200] bg + [800] text', chips: [
      { label: 'Finance review', bg: topaz[200],     text: topaz[800]     },
      { label: 'Legal',          bg: ruby[200],      text: ruby[800]      },
      { label: 'Tax',            bg: jade[200],      text: jade[800]      },
      { label: 'IT review',      bg: tanzanite[200], text: tanzanite[800] },
      { label: 'High priority',  bg: amber[200],     text: amber[800]     },
      { label: 'Completed',      bg: moondust[200],  text: moondust[800]  },
    ]}],
  },
];

// ── Shared note styles ─────────────────────────────────────────────────────────
const noteBoxSx = {
  mt: 2, p: 1.5, bgcolor: 'background.paperAlt', borderRadius: 1,
  borderLeft: `3px solid ${moondust[300]}`,
};
const recBoxSx = {
  mt: 2, p: 1.5, bgcolor: '#FFF8F0', borderRadius: 1,
  border: `1px solid ${amber[300]}`,
};

// ── Main component ─────────────────────────────────────────────────────────────

export default function ChipColorReference() {
  const theme = useTheme();

  const PALETTE_CHIPS = [
    { label: 'action.selected',     bg: theme.palette.action.selected,           token: 'action.selected',          repos: 'apps-common-mfe (doc-compare, e-sig, watermark, convert, doc-translation)' },
    { label: 'action.hover',        bg: theme.palette.action.hover,              token: 'action.hover',             repos: 'various hover states' },
    { label: 'action.disabledBg',   bg: theme.palette.action.disabledBackground, token: 'action.disabledBackground',repos: 'company-links-mfe disabled chip' },
    { label: 'background.paper',    bg: theme.palette.background.paper,          token: 'background.paper',         repos: 'apps-common-mfe ApplicationChip; grata CompanyChip (un-added)' },
    { label: 'background.paperAlt', bg: theme.palette.background.paperAlt,       token: 'background.paperAlt',      repos: 'folder-recommendations-mfe AttachmentChipButton; mcp-chat-mfe SelectedMetadataChips' },
    { label: 'primary.light',       bg: theme.palette.primary.light,             token: 'primary.light',            repos: 'ai-search-mfe CategoriesCellRenderer (count chip); Datasite-Mobile DocumentCategoryChip' },
    { label: 'primary.main',        bg: theme.palette.primary.main,              token: 'primary.main',             repos: 'grata CompanyChip (added); redaction-grid-mfe TrialChip (dark)' },
    { label: 'secondary.main',      bg: theme.palette.secondary.main,            token: 'secondary.main',           repos: 'folder-recommendations-mfe FolderTreeEditor' },
    { label: 'secondary.light',     bg: theme.palette.secondary.light,           token: 'secondary.light',          repos: 'documents-mfe uncategorized chip (dark mode)' },
    { label: 'divider',             bg: theme.palette.divider,                   token: 'divider',                  repos: 'ai-search-mfe ParentFolderChip' },
    { label: 'error.main (border)', bg: theme.palette.error.main,                token: 'error.main',               repos: 'folder-recommendations-mfe EditableField (removed item border + text)' },
  ];

  const ALPHA_CHIPS = [
    { label: 'alpha(primary, 0.14)',   bg: alpha(theme.palette.primary.main, 0.14),    token: 'alpha(primary.main, 0.14)',    repos: 'activities-mfe ContactsRenderer' },
    { label: 'alpha(error, 0.15)',     bg: alpha(theme.palette.error.main, 0.15),      token: 'alpha(error.main, 0.15)',      repos: 'qanda-mfe PriorityChip' },
    { label: 'rgba(0,0,0,0.08)',       bg: 'rgba(0,0,0,0.08)',                         token: 'rgba(0,0,0,0.08)  →  action.selected', repos: 'inbox-mfe InputEmail — hardcoded, use action.selected' },
    { label: 'lighten(secondary,0.8)', bg: lighten(theme.palette.secondary.main, 0.8), token: 'lighten(secondary.main, 0.8)', repos: 'documents-mfe UserTranslationsRenderer' },
    { label: 'lighten(secondary,0.9)', bg: lighten(theme.palette.secondary.main, 0.9), token: 'lighten(secondary.main, 0.9)', repos: 'documents-mfe uncategorized chip (light)' },
    { label: 'lighten(primary,0.8)',   bg: lighten(theme.palette.primary.main, 0.8),   token: 'lighten(primary.main, 0.8)',   repos: 'internal-tools-app AcronymColumnRenderer, CapabilityColumnRenderer, OfferingColumnRenderer' },
  ];

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto', p: 4 }}>

      {/* Page header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
          Chip color reference
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Full token mapping for MUI Chip across the Datasite platform — 118 instances, 35 repos.
          Hover any chip for the full token path.
        </Typography>
      </Box>

      {/* ══════════════════════════════════════════════════
          §1 · MUI SEMANTIC PALETTE
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="1 · MUI semantic palette"
          subtitle="Use the color prop and let the theme resolve the value. Never hardcode these."
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600, display: 'block', mb: 1.5 }}>
            filled (default variant)
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {SEMANTIC_CHIPS.map(({ label, color }) => (
              <Tooltip key={label} title={`<Chip color="${color}" />`} placement="top">
                <Chip label={label} color={color} size="small" />
              </Tooltip>
            ))}
          </Stack>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 600, display: 'block', mb: 1.5 }}>
            outlined
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {SEMANTIC_CHIPS.map(({ label, color }) => (
              <Tooltip key={label} title={`<Chip color="${color}" variant="outlined" />`} placement="top">
                <Chip label={label} color={color} variant="outlined" size="small" />
              </Tooltip>
            ))}
          </Stack>
        </Box>

        {/* Default chip recommendation */}
        <Box sx={recBoxSx}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: amber[700], display: 'block', mb: 1, fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Recommendation · Default chip
          </Typography>
          <Stack direction="row" spacing={2} alignItems="flex-start" flexWrap="wrap" useFlexGap>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 0.75, fontSize: '0.6rem' }}>
                Current (MUI default → grey[300])
              </Typography>
              <Chip label="Default" color="default" size="small" />
            </Box>
            <Typography variant="caption" sx={{ color: 'text.disabled', alignSelf: 'center' }}>→</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 0.75, fontSize: '0.6rem' }}>
                Should be · moondust[200] bg + moondust[800] text
              </Typography>
              <Chip label="Default" size="small"
                sx={{ backgroundColor: moondust[200], color: moondust[800], fontWeight: 500 }} />
            </Box>
          </Stack>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1.5, fontSize: '0.63rem', lineHeight: 1.5 }}>
            Fix: add <code style={{ background: moondust[100], padding: '1px 4px', borderRadius: 3 }}>colorDefault</code> to <code style={{ background: moondust[100], padding: '1px 4px', borderRadius: 3 }}>MuiChip.styleOverrides</code> in <code style={{ background: moondust[100], padding: '1px 4px', borderRadius: 3 }}>theme.ts</code>:
            <br />
            <code style={{ fontFamily: 'monospace', fontSize: '0.6rem', color: moondust[600] }}>
              colorDefault: {'{ backgroundColor: moondust[200], color: moondust[800] }'}
            </code>
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §2 · ACCESSIBLE COLOR PAIRS
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="2 · Accessible color pairs"
          subtitle="Category chips, data-viz labels, product type badges. Dark: [600]–[700] + white text. Light: [200] bg + [800] text. Citrine exception: text [700] ⚠."
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '72px 1fr 1fr', gap: 2, alignItems: 'start' }}>
          <Box />
          <ColHeader label="Strong (dark bg · white text)" />
          <ColHeader label="Light ([200] bg · [800] text)" />
          {ACCESSIBLE_PAIRS.map(({ name, dark, light, usedIn }) => (
            <React.Fragment key={name}>
              <Typography variant="body2" sx={{ pt: 0.5, fontWeight: 500 }}>{name}</Typography>
              <TokenChip label={name} bg={dark.bg}  textColor="#ffffff"         token={dark.token}  hex={dark.bg}  />
              <TokenChip label={name} bg={light.bg} textColor={light.textColor} token={light.token} hex={light.bg} />
              {/* usedIn attribution — spans full row */}
              <Typography
                variant="caption"
                sx={{
                  gridColumn: '1 / -1',
                  color: 'text.disabled',
                  fontSize: '0.6rem',
                  lineHeight: 1.4,
                  pb: 1,
                  borderBottom: `1px solid ${moondust[100]}`,
                  '&:last-of-type': { borderBottom: 'none' },
                }}
              >
                <Box component="span" sx={{ fontWeight: 600, color: 'text.secondary', mr: 0.5 }}>Used in:</Box>
                {usedIn}
              </Typography>
            </React.Fragment>
          ))}
        </Box>
        <Box sx={noteBoxSx}>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            <strong>Validation needed:</strong> Confirm each family is used for the correct semantic purpose before finalising.
            Dark chips (strong) should only appear where the [600] shade meets WCAG AA against its background.
            Light chips ([200]+[800]) replace any remaining [100]+moondust[900] usages across codebases.
            Citrine light text uses [700] — never [800] — per the contrast exception.
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §3 · GREYSCALE / MOONDUST RAMP
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="3 · Greyscale / Moondust ramp"
          subtitle="Large cluster across qanda-mfe, documents-mfe, redaction-app, internal-tools-app using theme.palette.grey[N]"
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '52px 120px 1fr', gap: 2, alignItems: 'center' }}>
          <ColHeader label="Stop" />
          <ColHeader label="Chip" />
          <ColHeader label="Used in (audit)" />
          {GREYSCALE_ROWS.map(({ step, bg, hex, usedIn }) => (
            <React.Fragment key={step}>
              <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                [{step}]
              </Typography>
              <TokenChip label={`grey[${step}]`} bg={bg} textColor={isLightColor(bg) ? moondust[800] : '#ffffff'} token={`moondust[${step}]`} hex={hex} />
              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.63rem', lineHeight: 1.4 }}>
                {usedIn}
              </Typography>
            </React.Fragment>
          ))}
        </Box>
        <Box sx={recBoxSx}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: amber[700], display: 'block', mb: 0.75, fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Recommendation
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            Consolidate to three moondust levels:
            <br />• <strong>Actionable chips</strong> → <code>moondust[200]</code> bg + <code>moondust[800]</code> text (most cases)
            <br />• <strong>Informational / read-only</strong> → outlined: <code>moondust[600]</code> border + text, transparent bg
            <br />• <strong>Primary action only</strong> → <code>moondust[600]</code> or <code>moondust[700]</code> solid if chip IS the primary action in context
            <br />Shades [50], [100], [300]–[500], [700] should not be new chip backgrounds — migrate to [200] or [600] as appropriate.
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §4 · PALETTE-DERIVED CHIPS
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="4 · Palette-derived chips"
          subtitle="Chips using theme.palette.* paths via sx — token-correct but may not follow the [200]+[800] shade rule"
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {PALETTE_CHIPS.map(({ label, bg, token, repos }) => (
            <PaletteChip key={token} label={label} bg={bg} token={token} repos={repos} />
          ))}
        </Box>
        <Box sx={recBoxSx}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: amber[700], display: 'block', mb: 0.75, fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Recommendation
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            Review each palette path against the [200]+[800] rule:
            <br />• <code>action.selected</code>, <code>action.hover</code> — these compute to very light values; consider replacing with <code>moondust[200]</code> + <code>moondust[800]</code> for explicit control.
            <br />• <code>background.paper</code>, <code>background.paperAlt</code> — near-white; fine for subtle unselected chips but not for filled solid chips.
            <br />• <code>primary.light</code>, <code>secondary.light</code> — check if [200] gemstone is a more semantically appropriate replacement.
            <br />• <code>action.hoverAlt</code> / <code>secondary.selected</code> (non-bridge) → map to <code>action.hover</code> / <code>action.selected</code>.
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §5 · ALPHA & LIGHTEN PATTERNS
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="5 · Alpha & lighten patterns"
          subtitle="Chips using MUI alpha() or lighten() helpers on palette values"
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {ALPHA_CHIPS.map(({ label, bg, token, repos }) => (
            <PaletteChip key={token} label={label} bg={bg} token={token} repos={repos} />
          ))}
        </Box>
        <Box sx={recBoxSx}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: amber[700], display: 'block', mb: 0.75, fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Recommendation
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            Each of these can likely be replaced with a flat <code>moondust[200]</code> bg + <code>moondust[800]</code> text chip — confirm intent per usage:
            <br />• <code>alpha(primary, 0.14)</code> and <code>rgba(0,0,0,0.08)</code> both resolve to a near-<code>moondust[200]</code> value — swap directly.
            <br />• <code>alpha(error, 0.15)</code> — if the chip is conveying error state, use <code>ruby[200]</code> + <code>ruby[800]</code> instead.
            <br />• <code>lighten(secondary, 0.8/0.9)</code> and <code>lighten(primary, 0.8)</code> — evaluate whether a gemstone [200] family is the right semantic replacement.
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §6 · PUBLISHING STATUS
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="6 · Publishing status"
          subtitle="src: ds-halo-design-tokens.ts → chips.published / .unpublished / .partialPublished · Light mode only — dark mode TBD"
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr', gap: 2, alignItems: 'start' }}>
          {/* Column headers */}
          <Box />
          <Box sx={{ p: 1.5, bgcolor: moondust[100], borderRadius: 1, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Current (codebase)
            </Typography>
          </Box>
          <Box sx={{ p: 1.5, bgcolor: amber[100], borderRadius: 1, textAlign: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: amber[800], fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Suggested
            </Typography>
          </Box>

          {/* Rows */}
          {PUBLISHING_COMPARISON.map(({ label, current, suggested }) => (
            <React.Fragment key={label}>
              <Typography variant="body2" sx={{ pt: 1.5, fontWeight: 500, alignSelf: 'start' }}>
                {label}
              </Typography>
              {/* Current */}
              <ComparisonCell
                chipLabel={label}
                chipBg={current.bg}
                chipText={current.text}
                tokenLine={`bg: ${current.token}`}
                hexLine={`${current.hex}  ·  text moondust[900]`}
              />
              {/* Suggested */}
              <ComparisonCell
                chipLabel={label}
                chipBg={suggested.bg}
                chipText={suggested.text}
                tokenLine={`bg: ${suggested.token}  ·  text: ${suggested.textToken}`}
                hexLine={`${suggested.hex}  ·  text ${suggested.textHex}`}
              />
            </React.Fragment>
          ))}
        </Box>
        <Box sx={noteBoxSx}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Use <code>sx</code> with explicit token values — not the MUI <code>color</code> prop.
            These are not mapped to MUI palette roles. Dark mode values to be reviewed separately.
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §7 · AUDIT: HARDCODED HEX → RECOMMENDED TOKEN
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="7 · Audit: hardcoded hex → recommended token"
          subtitle="Hardcoded hex values from the codebase mapped to canonical Halo tokens. Info/active blue chips (Assigned, Document category, Key insight) → tanzanite[200] + tanzanite[800]."
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
          {HARDCODED_PATTERNS.map((p) => (
            <AuditCard key={p.label} {...p} />
          ))}
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §8 · DYNAMIC / USER-DATA-DRIVEN
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 5 }}>
        <SectionHeader
          title="8 · Dynamic / user-data-driven"
          subtitle="Colors come from server data or user config. Simulated below with representative values."
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {DYNAMIC_SIMULATIONS.map((sim) => (
            <DynamicSimCard key={sim.id} {...sim} />
          ))}
        </Box>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ══════════════════════════════════════════════════
          §9 · PRODUCT BRAND CHIPS
      ══════════════════════════════════════════════════ */}
      <Box sx={{ mb: 4 }}>
        <SectionHeader
          title="9 · Product brand chips"
          subtitle="Blueflame AI, OfferingTypeMap, and ProductColorMap — product-defined brand colors. Do not remap to Halo gem tokens."
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {PRODUCT_CHIPS.map(({ label, bg, text, where }) => (
            <Tooltip key={`${label}-${bg}`} title={`${bg}  ·  ${where}`} placement="top">
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
                <Chip label={label} size="small"
                  sx={{ backgroundColor: bg, color: text, fontWeight: 500, cursor: 'default' }} />
                <Typography variant="caption"
                  sx={{ color: 'text.disabled', fontFamily: 'monospace', fontSize: '0.6rem' }}>
                  {bg}
                </Typography>
              </Box>
            </Tooltip>
          ))}
        </Box>
        <Box sx={noteBoxSx}>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            <strong>Rule:</strong> Source values from DS custom theme variables — never hardcode hex.
            Do not remap to Halo gemstone tokens. These colors are brand-defined and must remain consistent
            across all products regardless of the Halo token ramp.
          </Typography>
        </Box>
      </Box>

    </Box>
  );
}
