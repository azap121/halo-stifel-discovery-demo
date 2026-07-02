import {
  faArrowTrendUp,
  faChartPie,
  faChartSimple,
  faChevronDown,
  faCircleInfo,
  faEnvelopeOpen,
  faFileChartColumn,
  faFileSlash,
  faFolderOpen,
  faLanguage,
  faRotate,
  faScissors,
  faShield,
  faSliders,
  faTableList,
  faTriangleExclamation,
  faUpload,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { faFlag } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Chip,
  Grid,
  Link,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { createContext, useContext, useState, type DragEvent, type ReactNode } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import { HaloButton, HaloDivider, HaloTab, HaloTabs } from '~/theme/halo/components';
import {
  amber,
  amethyst,
  citrine,
  emerald,
  jade,
  moondust,
  peridot,
  purpurite,
  ruby,
  tanzanite,
  topaz,
  turquoise,
} from '~/theme/halo/theme';

// ── Palette configs ───────────────────────────────────────────────────────────

// Option A — 600 shades (citrine 700 per WCAG exception)
const dvPaletteA = [
  purpurite[600], peridot[600], tanzanite[600], citrine[700],
  turquoise[600], amethyst[600], jade[600],     amber[600],
  emerald[600],   ruby[600],    topaz[600],     moondust[600],
];

const semA = {
  notStarted: moondust[600],
  inProgress: tanzanite[600],
  draft:      turquoise[600],
  complete:   jade[600],
  revisit:    citrine[700],
  urgent:     amber[600],
  track:      moondust[300],
};

// Option B — 500 shades (citrine 600 per same exception rule)
const dvPaletteB = [
  purpurite[500], peridot[500], tanzanite[500], citrine[600],
  turquoise[500], amethyst[500], jade[500],     amber[500],
  emerald[500],   ruby[500],    topaz[500],     moondust[500],
];

const semB = {
  notStarted: moondust[500],
  inProgress: tanzanite[500],
  draft:      turquoise[500],
  complete:   jade[500],
  revisit:    citrine[600],
  urgent:     amber[500],
  track:      moondust[300],
};

// Option C — same layout as A, custom dv palette on the 3 categorical widgets
const dvPaletteC = [
  turquoise[600],  // 1 — was purpurite[600]
  tanzanite[300],  // 2 — was peridot[600]
  tanzanite[600],  // 3 — unchanged
  turquoise[300],  // 4 — was citrine[700]
  amber[300],      // 5 — was turquoise[600]
  amethyst[600],   // 6 — unchanged
  ruby[700],       // 7 — was jade[600]
  amber[600],      // 8–12 unchanged
  emerald[600],
  ruby[600],
  topaz[600],
  moondust[600],
];

// ── Palette context ───────────────────────────────────────────────────────────

interface PaletteConfig {
  dv: string[];
  sem: typeof semA;
}

const PaletteContext = createContext<PaletteConfig>({ dv: dvPaletteA, sem: semA });
function usePalette() { return useContext(PaletteContext); }

// ── Shared primitives ─────────────────────────────────────────────────────────

interface WidgetCardProps {
  title: string;
  filter?: string;
  filter2?: string;
  children: ReactNode;
  action?: ReactNode;
}

function WidgetCard({ title, filter, filter2, children, action }: WidgetCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderColor: 'divider',
      }}>
      <Stack sx={{ px: 2, pt: 1.75, pb: 0.5 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" gap={0.75}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
              {title}
            </Typography>
            <Tooltip title="Widget information" arrow placement="top">
              <Box component="span" sx={{ color: 'text.disabled', lineHeight: 0, cursor: 'default' }}>
                <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 11 }} />
              </Box>
            </Tooltip>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.5}>
            {action}
            {filter && (
              <HaloButton
                variant="text"
                size="small"
                endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
                sx={{ px: 0.75, py: 0.25, minWidth: 0, fontSize: '0.7rem' }}>
                {filter}
              </HaloButton>
            )}
            {filter2 && (
              <HaloButton
                variant="text"
                size="small"
                endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
                sx={{ px: 0.75, py: 0.25, minWidth: 0, fontSize: '0.7rem' }}>
                {filter2}
              </HaloButton>
            )}
          </Stack>
        </Stack>
      </Stack>
      <Stack sx={{ px: 2, pb: 2, flex: 1, gap: 1 }}>
        {children}
      </Stack>
    </Paper>
  );
}

function HBar({ label, value, max, color }: {
  label: string; value: number; max: number; color: string;
}) {
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Typography noWrap sx={{ width: 84, fontSize: '0.7rem', color: 'text.secondary', flexShrink: 0 }}>
        {label}
      </Typography>
      <Box sx={{ flex: 1, height: 8, bgcolor: 'background.defaultAlt', overflow: 'hidden' }}>
        <Box sx={{ width: `${Math.round((value / max) * 100)}%`, height: '100%', bgcolor: color }} />
      </Box>
      <Typography sx={{ width: 28, fontSize: '0.7rem', color: 'text.secondary', textAlign: 'right', flexShrink: 0 }}>
        {value}
      </Typography>
    </Stack>
  );
}

function StackedHBar({ label, segments }: {
  label: string;
  segments: { value: number; color: string }[];
}) {
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Typography noWrap sx={{ width: 84, fontSize: '0.7rem', color: 'text.secondary', flexShrink: 0 }}>
        {label}
      </Typography>
      <Stack direction="row" sx={{ flex: 1, height: 8, bgcolor: 'background.defaultAlt', gap: '2px' }}>
        {segments.map((seg, i) => (
          <Box key={i} sx={{ flex: seg.value, height: '100%', bgcolor: seg.color }} />
        ))}
      </Stack>
    </Stack>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.5}>
      <Box sx={{ width: 10, height: 10, bgcolor: color, border: '1px solid', borderColor: 'divider', flexShrink: 0 }} />
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{label}</Typography>
    </Stack>
  );
}

function DonutChart({ segments }: {
  segments: { value: number; color: string; label: string }[];
}) {
  const [hovered, setHovered] = useState<{ label: string; value: number } | null>(null);
  const size = 180;
  const outerR = 90;
  const innerR = 74;
  const cx = size / 2;
  const cy = size / 2;
  const total = segments.reduce((s, x) => s + x.value, 0);
  let cumAngle = -Math.PI / 2;
  const paths = segments.map((seg, i) => {
    const angle = (seg.value / total) * 2 * Math.PI;
    const x1 = cx + outerR * Math.cos(cumAngle);
    const y1 = cy + outerR * Math.sin(cumAngle);
    cumAngle += angle;
    const x2 = cx + outerR * Math.cos(cumAngle);
    const y2 = cy + outerR * Math.sin(cumAngle);
    const large = angle > Math.PI ? 1 : 0;
    return (
      <path
        key={i}
        d={`M ${cx} ${cy} L ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} Z`}
        fill={seg.color}
        stroke={moondust[50]}
        strokeWidth={2}
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHovered({ label: seg.label, value: seg.value })}
        onMouseLeave={() => setHovered(null)}
      />
    );
  });
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
        {paths}
      </svg>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: innerR * 2,
          height: innerR * 2,
          borderRadius: '50%',
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}>
        <Stack alignItems="center" gap={0.25}>
          {hovered ? (
            <>
              <Typography variant="body1" sx={{ textAlign: 'center', px: 1 }}>
                {hovered.label}
              </Typography>
              <Typography variant="h6">{hovered.value}</Typography>
            </>
          ) : (
            <>
              <Typography variant="body1">Total</Typography>
              <Typography variant="h6">{total}</Typography>
            </>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

// ── Widget 1: Document Actions ────────────────────────────────────────────────

function DocumentActions() {
  return (
    <WidgetCard title="Document Actions">
      <Stack direction="row" alignItems="center" justifyContent="center" gap={4} sx={{ flex: 1, py: 2 }}>
        <Stack alignItems="center" gap={0.5}>
          <Typography variant="h2" sx={{ color: 'text.primary', lineHeight: 1 }}>
            24
          </Typography>
          <Typography variant="caption" color="text.primary">Inbox</Typography>
        </Stack>
        <HaloDivider orientation="vertical" sx={{ height: 76, alignSelf: 'center' }} />
        <Stack alignItems="center" gap={0.5}>
          <Typography variant="h2" sx={{ color: 'text.primary', lineHeight: 1 }}>
            11
          </Typography>
          <Typography variant="caption" color="text.primary">Action Required</Typography>
        </Stack>
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 2: Tracker Upload Progress ─────────────────────────────────────────

const trackerData = [
  { label: 'Finance',      complete: 60, inProgress: 25, open: 10, blank: 5 },
  { label: 'Human Res.',   complete: 70, inProgress: 15, open: 10, blank: 5 },
  { label: 'Legal',        complete: 50, inProgress: 30, open: 15, blank: 5 },
  { label: 'Research a.',  complete: 40, inProgress: 35, open: 20, blank: 5 },
  { label: 'Comms',        complete: 55, inProgress: 25, open: 15, blank: 5 },
  { label: 'Environ.',     complete: 35, inProgress: 40, open: 20, blank: 5 },
  { label: 'Overestima.',  complete: 65, inProgress: 20, open: 10, blank: 5 },
];

function TrackerUploadProgress() {
  const { sem } = usePalette();
  return (
    <WidgetCard title="Tracker Upload Progress" filter="Fileroom A">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {trackerData.map(({ label, complete, inProgress, open, blank }) => (
          <StackedHBar
            key={label}
            label={label}
            segments={[
              { value: complete,    color: sem.complete },
              { value: inProgress,  color: sem.inProgress },
              { value: open,        color: sem.notStarted },
              { value: blank,       color: sem.track },
            ]}
          />
        ))}
      </Stack>
      <Stack direction="row" gap={1.5} flexWrap="wrap">
        <LegendDot color={sem.complete}   label="Complete" />
        <LegendDot color={sem.inProgress} label="In Progress" />
        <LegendDot color={sem.notStarted} label="Open" />
        <LegendDot color={sem.track}      label="Blank" />
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 3: Empty Folders ────────────────────────────────────────────────────

function EmptyFoldersWidget() {
  return (
    <WidgetCard title="Empty Folders" filter="All Locations">
      <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, py: 1 }}>
        <Typography variant="h2" sx={{ lineHeight: 1, mb: 1 }}>
          24
        </Typography>
        <Link href="#" underline="hover" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
          Empty Folders
        </Link>
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 4: Placeholders ─────────────────────────────────────────────────────

function PlaceholdersWidget() {
  return (
    <WidgetCard title="Placeholders" filter="All Locations">
      <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, py: 1 }}>
        <Typography variant="h2" sx={{ lineHeight: 1, mb: 1 }}>
          15
        </Typography>
        <Link href="#" underline="hover" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
          Placeholders
        </Link>
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 5: Project Volume ───────────────────────────────────────────────────

function ProjectVolume() {
  return (
    <WidgetCard title="Project Volume" filter="All Locations">
      <Stack direction="row" alignItems="center" justifyContent="center" sx={{ flex: 1 }}>
        <Stack alignItems="center" sx={{ flex: 1 }}>
          <Typography variant="h2" sx={{ color: 'text.primary', lineHeight: 1, mb: 0.5 }}>
            2k
          </Typography>
          <Typography variant="caption" color="text.primary">Documents</Typography>
        </Stack>
        <HaloDivider orientation="vertical" sx={{ height: 76, alignSelf: 'center' }} />
        <Stack alignItems="center" sx={{ flex: 1 }}>
          <Typography variant="h2" sx={{ color: 'text.primary', lineHeight: 1, mb: 0.5 }}>
            1k
          </Typography>
          <Typography variant="caption" color="text.primary">Folders</Typography>
        </Stack>
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 6: Documents by Folder ─────────────────────────────────────────────

const folderData = [
  { label: 'Finance',     value: 420 },
  { label: 'Human Res.',  value: 280 },
  { label: 'Legal',       value: 245 },
  { label: 'Research a.', value: 190 },
  { label: 'Comms',       value: 165 },
  { label: 'Environ.',    value: 140 },
  { label: 'Overestima.', value: 95 },
];

function DocumentsByFolder() {
  const { dv } = usePalette();
  const max = folderData[0].value;
  return (
    <WidgetCard title="Documents by Folder" filter="Fileroom A">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {folderData.map(({ label, value }, i) => (
          <HBar key={label} label={label} value={value} max={max} color={dv[i]} />
        ))}
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 7: Documents by Language ───────────────────────────────────────────

const languageData = [
  { label: 'English',    value: 850 },
  { label: 'French',     value: 320 },
  { label: 'Spanish',    value: 280 },
  { label: 'Portuguese', value: 195 },
  { label: 'Italian',    value: 140 },
  { label: 'German',     value: 110 },
  { label: 'Danish',     value: 75 },
];

function DocumentsByLanguage() {
  const { dv } = usePalette();
  const max = languageData[0].value;
  return (
    <WidgetCard title="Documents by Language" filter="Fileroom A">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {languageData.map(({ label, value }, i) => (
          <HBar key={label} label={label} value={value} max={max} color={dv[i]} />
        ))}
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 8: Invitation Status ───────────────────────────────────────────────

function InvitationStatus() {
  const { sem } = usePalette();
  const segments = [
    { value: 58, color: sem.complete,   label: 'Accepted' },
    { value: 24, color: sem.inProgress, label: 'Viewed' },
    { value: 11, color: sem.notStarted, label: 'Pending' },
    { value: 7,  color: sem.urgent,     label: 'Declined' },
  ];
  return (
    <WidgetCard title="Invitation Status" filter="All Roles">
      <Stack alignItems="center" sx={{ flex: 1 }}>
        <DonutChart segments={segments} />
      </Stack>
      {/* alert hidden for now */}
    </WidgetCard>
  );
}

// ── Widget 9: Users by Language ───────────────────────────────────────────────

function UsersByLanguage() {
  const { dv } = usePalette();
  const segments = [
    { value: 55, color: dv[0], label: 'English' },
    { value: 20, color: dv[1], label: 'French' },
    { value: 15, color: dv[2], label: 'Spanish' },
    { value: 7,  color: dv[3], label: 'German' },
    { value: 3,  color: dv[4], label: 'Other' },
  ];
  return (
    <WidgetCard title="Users by Language" filter="All Roles">
      <Stack alignItems="center" sx={{ flex: 1 }}>
        <DonutChart segments={segments} />
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 10: Documents Redacted ─────────────────────────────────────────────

const redactedData = [
  { label: 'Finance',      redacted: 35, newEdits: 8,  marked: 42, draft: 15 },
  { label: 'Estates',      redacted: 22, newEdits: 5,  marked: 30, draft: 20 },
  { label: 'Product-led.', redacted: 18, newEdits: 4,  marked: 25, draft: 30 },
  { label: 'Research a.',  redacted: 28, newEdits: 6,  marked: 38, draft: 18 },
  { label: 'Comms',        redacted: 15, newEdits: 3,  marked: 20, draft: 35 },
  { label: 'Environ.',     redacted: 12, newEdits: 2,  marked: 15, draft: 40 },
  { label: 'Overestima.',  redacted: 48, newEdits: 12, marked: 55, draft: 10 },
];

function DocumentsRedacted() {
  const { sem } = usePalette();
  return (
    <WidgetCard title="Documents Redacted" filter="Fileroom A">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {redactedData.map(({ label, redacted, newEdits, marked, draft }) => (
          <StackedHBar
            key={label}
            label={label}
            segments={[
              { value: redacted,  color: sem.complete },
              { value: newEdits,  color: sem.revisit },
              { value: marked,    color: sem.inProgress },
              { value: draft,     color: sem.draft },
            ]}
          />
        ))}
      </Stack>
      <Stack direction="row" gap={1.5} flexWrap="wrap">
        <LegendDot color={sem.complete}   label="Redacted" />
        <LegendDot color={sem.revisit}    label="Redacted + New Edits" />
        <LegendDot color={sem.inProgress} label="Marked for Redaction" />
        <LegendDot color={sem.draft}      label="Draft" />
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 11: Documents Published ────────────────────────────────────────────

const publishedData = [
  { label: 'Finance',     published: 380, unpublished: 40 },
  { label: 'Human Res.',  published: 240, unpublished: 40 },
  { label: 'Legal',       published: 195, unpublished: 50 },
  { label: 'Research a.', published: 140, unpublished: 50 },
  { label: 'Comms',       published: 120, unpublished: 45 },
  { label: 'Environ.',    published: 95,  unpublished: 45 },
  { label: 'Overestima.', published: 60,  unpublished: 35 },
];

function DocumentsPublished() {
  const { sem } = usePalette();
  return (
    <WidgetCard title="Documents Published" filter="Fileroom A">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {publishedData.map(({ label, published, unpublished }) => (
          <StackedHBar
            key={label}
            label={label}
            segments={[
              { value: published,   color: sem.inProgress },
              { value: unpublished, color: sem.notStarted },
            ]}
          />
        ))}
      </Stack>
      <Stack direction="row" gap={1.5}>
        <LegendDot color={sem.inProgress} label="Published" />
        <LegendDot color={sem.notStarted} label="Not Published" />
      </Stack>
    </WidgetCard>
  );
}

// ── Widget 12: Permissions Overview ───────────────────────────────────────────

const permissionsData = [
  { label: 'Microsoft',    visible: 85, notVisible: 15 },
  { label: 'Amazon',       visible: 72, notVisible: 28 },
  { label: 'X (Twitter)',  visible: 68, notVisible: 32 },
  { label: 'Proctor & G.', visible: 55, notVisible: 45 },
  { label: 'DrDoctor',     visible: 48, notVisible: 52 },
  { label: 'Meta (Face.',  visible: 42, notVisible: 58 },
];

function PermissionsOverview() {
  const { sem } = usePalette();
  return (
    <WidgetCard title="Permissions Overview" filter="Fileroom A" filter2="Published">
      <Stack gap={0.75} sx={{ flex: 1, justifyContent: 'center' }}>
        {permissionsData.map(({ label, visible, notVisible }) => (
          <StackedHBar
            key={label}
            label={label}
            segments={[
              { value: visible,    color: sem.inProgress },
              { value: notVisible, color: sem.notStarted },
            ]}
          />
        ))}
      </Stack>
      <Stack direction="row" gap={1.5}>
        <LegendDot color={sem.inProgress} label="Visible" />
        <LegendDot color={sem.notStarted} label="Not Visible" />
      </Stack>
    </WidgetCard>
  );
}

// ── Page header ───────────────────────────────────────────────────────────────

function DashboardPageHeader() {
  return (
    <Box sx={{ px: 4, py: 2, bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>Project Apollo</Typography>
          <Chip
            label="Pre-launch"
            size="small"
            sx={{ bgcolor: 'background.alertInfo', color: tanzanite[700], fontWeight: 600, fontSize: '0.7rem', height: 22, border: `1px solid ${tanzanite[200]}` }}
          />
        </Stack>
        <Stack direction="row" alignItems="center" gap={0.5}>
          <HaloButton variant="text" size="small" startIcon={<FontAwesomeIcon icon={faArrowTrendUp} style={{ fontSize: 13 }} />} sx={{ fontSize: '0.8rem' }}>
            Suggest &amp; Vote
          </HaloButton>
          <HaloButton variant="text" size="small" startIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13 }} />} sx={{ fontSize: '0.8rem' }}>
            Show Me Around
          </HaloButton>
          <HaloButton variant="text" size="small" startIcon={<FontAwesomeIcon icon={faRotate} style={{ fontSize: 13 }} />} sx={{ fontSize: '0.8rem' }}>
            Reset Filters
          </HaloButton>
          <HaloButton variant="text" size="small" endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />} sx={{ fontSize: '0.8rem' }}>
            Custom View
          </HaloButton>
          <HaloButton
            variant="text"
            size="small"
            startIcon={<FontAwesomeIcon icon={faSliders} style={{ fontSize: 13 }} />}
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />}
            sx={{ fontSize: '0.8rem' }}>
            Manage Overview
          </HaloButton>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Draggable widget grid ─────────────────────────────────────────────────────

const WIDGET_IDS = [
  'doc-actions', 'tracker', 'empty-folders', 'placeholders',
  'project-volume', 'docs-by-folder', 'docs-by-language', 'invitation-status',
  'users-by-language', 'docs-redacted', 'docs-published', 'permissions',
] as const;

type WidgetId = typeof WIDGET_IDS[number];

const WIDGET_MAP: Record<WidgetId, () => ReactNode> = {
  'doc-actions':       () => <DocumentActions />,
  'tracker':           () => <TrackerUploadProgress />,
  'empty-folders':     () => <EmptyFoldersWidget />,
  'placeholders':      () => <PlaceholdersWidget />,
  'project-volume':    () => <ProjectVolume />,
  'docs-by-folder':    () => <DocumentsByFolder />,
  'docs-by-language':  () => <DocumentsByLanguage />,
  'invitation-status': () => <InvitationStatus />,
  'users-by-language': () => <UsersByLanguage />,
  'docs-redacted':     () => <DocumentsRedacted />,
  'docs-published':    () => <DocumentsPublished />,
  'permissions':       () => <PermissionsOverview />,
};

function DraggableWidgetGrid({ order, onReorder }: {
  order: WidgetId[];
  onReorder: (next: WidgetId[]) => void;
}) {
  const [dragSrc, setDragSrc] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  function onDragStart(i: number) { setDragSrc(i); }

  function onDragOver(e: DragEvent, i: number) {
    e.preventDefault();
    setDragOver(prev => prev === i ? prev : i);
  }

  function onDrop(toIdx: number) {
    if (dragSrc !== null && dragSrc !== toIdx) {
      const next = [...order];
      const [moved] = next.splice(dragSrc, 1);
      next.splice(toIdx, 0, moved);
      onReorder(next);
    }
    setDragSrc(null);
    setDragOver(null);
  }

  function onDragEnd() {
    setDragSrc(null);
    setDragOver(null);
  }

  return (
    <Grid container spacing={2}>
      {order.map((id, i) => (
        <Grid
          key={id}
          item
          xs={12}
          sm={6}
          md={3}
          draggable
          onDragStart={() => onDragStart(i)}
          onDragOver={(e) => onDragOver(e as unknown as DragEvent, i)}
          onDrop={() => onDrop(i)}
          onDragEnd={onDragEnd}
          sx={{
            cursor: dragSrc === i ? 'grabbing' : 'grab',
            opacity: dragSrc === i ? 0.45 : 1,
            outline: dragOver === i && dragSrc !== i ? '2px solid' : 'none',
            outlineColor: 'primary.main',
            outlineOffset: '-1px',
            borderRadius: 2,
            transition: 'opacity 0.15s',
          }}
        >
          {WIDGET_MAP[id]()}
        </Grid>
      ))}
    </Grid>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function DashboardColors() {
  const [tab, setTab] = useState(0);
  const [order, setOrder] = useState<WidgetId[]>([...WIDGET_IDS]);

  return (
    <DatasitePrototypeShell productMode="diligence">
      <DashboardPageHeader />

      <Box sx={{ px: 3 }}>
        <HaloTabs value={tab} onChange={setTab}>
          <HaloTab label="Option A" />
          <HaloTab label="Option B" />
          <HaloTab label="Option C" />
        </HaloTabs>
      </Box>

      <Box sx={{ p: 3 }}>
        {tab === 0 && (
          <PaletteContext.Provider value={{ dv: dvPaletteA, sem: semA }}>
            <DraggableWidgetGrid order={order} onReorder={setOrder} />
          </PaletteContext.Provider>
        )}
        {tab === 1 && (
          <PaletteContext.Provider value={{ dv: dvPaletteB, sem: semB }}>
            <DraggableWidgetGrid order={order} onReorder={setOrder} />
          </PaletteContext.Provider>
        )}
        {tab === 2 && (
          <PaletteContext.Provider value={{ dv: dvPaletteC, sem: semB }}>
            <DraggableWidgetGrid order={order} onReorder={setOrder} />
          </PaletteContext.Provider>
        )}
      </Box>
    </DatasitePrototypeShell>
  );
}
