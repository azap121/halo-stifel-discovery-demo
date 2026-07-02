import { useMemo, useState } from 'react';
import {
  faAngleLeft,
  faArrowPointer,
  faChevronDown,
  faChevronUp,
  faCloudArrowDown,
  faArrowRight,
  faCirclePlay,
  faFilePdf,
  faMagnifyingGlass,
  faObjectGroup,
  faCopy,
  faPalette,
  faPlus,
  faHighlighter,
  faLightbulb,
  faListCheck,
  faTrashCan,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { faCheck } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  ClickAwayListener,
  IconButton,
  InputAdornment,
  Popper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { HaloAlert, HaloButton } from '~/theme/halo/components';
import { moondust, ruby } from '~/theme/halo/theme';
import { DatasitePrototypeShell, homeNavItems } from '~/shared';
import { appLogos } from '~/assets/app-logos';
import AppHeader, { type RedactVersion } from './AppHeader';

// ── Nav: Home shell with Marketplace selected ────────────────────────────────
const marketplaceNav = homeNavItems.map((item) => ({
  ...item,
  active: item.label === 'Marketplace',
}));

// ── Constants ────────────────────────────────────────────────────────────────

const FILE_NAME = 'Project_Falcon_Q4_Memo.pdf';
const REDACTED_FILE_NAME = FILE_NAME.replace('.pdf', '_Redacted.pdf');

const CROSS_SELL_APPS: { key: string; label: string }[] = [
  { key: 'watermark', label: 'Watermark' },
  { key: 'translate', label: 'Translate' },
  { key: 'doc-comparison', label: 'Compare' },
  { key: 'convert-excel', label: 'Convert to Excel' },
  { key: 'esignature', label: 'Fill & Sign' },
];

const REDACTION_COLORS = [
  '#1A1A18', '#FFFFFF', '#D95E36', '#1B5FBE', '#4F9B47',
  '#F2C84B', '#B23E94', '#2A8C7A', '#6B2A30', '#1E3A5F',
];

// ── Mock document content — three pages of placeholder text ─────────────────

interface DocPage {
  number: number;
  title?: string;
  paragraphs: string[];
}

const LOREM_PARAGRAPH =
  'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry’s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.';

const PAGES: DocPage[] = [
  {
    number: 1,
    title: 'Project Falcon — Q4 Memo',
    paragraphs: [
      LOREM_PARAGRAPH + ' For inquiries about this memo, contact editor@projectfalcon.com.',
      LOREM_PARAGRAPH,
      LOREM_PARAGRAPH,
      LOREM_PARAGRAPH,
    ],
  },
  {
    number: 2,
    paragraphs: [
      LOREM_PARAGRAPH,
      LOREM_PARAGRAPH,
      LOREM_PARAGRAPH + ' Reach out via ma-team@datasite.com for follow-ups.',
      LOREM_PARAGRAPH,
    ],
  },
  {
    number: 3,
    paragraphs: [
      LOREM_PARAGRAPH + ' Questions? Email redact-help@example.com.',
      LOREM_PARAGRAPH,
      LOREM_PARAGRAPH,
    ],
  },
];

// ── Redaction types ──────────────────────────────────────────────────────────

type SearchHit = {
  id: string;
  kind: 'search';
  page: number;
  paragraphIndex: number;
  start: number;
  end: number;
  text: string;
};
type TextRedaction = {
  id: string;
  kind: 'text';
  page: number;
  paragraphIndex: number;
  start: number;
  end: number;
  text: string;
  createdAt: Date;
};
type RegionRedaction = {
  id: string;
  kind: 'region';
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  createdAt: Date;
};
type Redaction = SearchHit | TextRedaction | RegionRedaction;

// ── Helpers ──────────────────────────────────────────────────────────────────

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findSearchHits(searchTerm: string): SearchHit[] {
  const trimmed = searchTerm.trim();
  if (!trimmed) return [];
  const out: SearchHit[] = [];
  PAGES.forEach((page) => {
    page.paragraphs.forEach((p, pi) => {
      const re = new RegExp(escapeRegex(trimmed), 'gi');
      let m: RegExpExecArray | null;
      let i = 0;
      while ((m = re.exec(p)) !== null) {
        out.push({
          id: `search-p${page.number}-pg${pi}-${i++}`,
          kind: 'search',
          page: page.number,
          paragraphIndex: pi,
          start: m.index,
          end: m.index + m[0].length,
          text: m[0],
        });
        if (m.index === re.lastIndex) re.lastIndex += 1;
      }
    });
  });
  return out;
}

function formatTime(d: Date) {
  const month = d.toLocaleString('en-US', { month: 'short' });
  const day = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = ((hours + 11) % 12) + 1;
  return `${month} ${day}, ${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

let textIdCounter = 0;
let regionIdCounter = 0;

// ── Inline redaction mark ────────────────────────────────────────────────────

function RedactionMark({
  id,
  text,
  color,
  isSelected,
  onClick,
}: {
  id: string;
  text: string;
  color?: string;
  isSelected: boolean;
  onClick: (anchor: HTMLElement) => void;
}) {
  // Always show red outline by default. If a color has been chosen for this item,
  // hovering previews how the final redaction will look (solid color bar).
  return (
    <Box
      component="span"
      data-redaction-id={id}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onClick(e.currentTarget as HTMLElement); }}
      sx={{
        display: 'inline',
        position: 'relative',
        px: 0.25,
        mx: '-2px',
        borderRadius: '2px',
        cursor: 'pointer',
        border: '1px solid',
        borderColor: ruby[600],
        bgcolor: isSelected ? alpha(ruby[600], 0.22) : alpha(ruby[600], 0.08),
        color: 'text.primary',
        transition: 'background-color 120ms, color 120ms, border-color 120ms',
        '&:hover': color
          ? { bgcolor: color, color: color, borderColor: color }
          : { bgcolor: alpha(ruby[600], 0.22) },
      }}
    >
      {text}
    </Box>
  );
}

// ── Region overlay ───────────────────────────────────────────────────────────

function RegionOverlay({
  region,
  color,
  isSelected,
  onSelect,
}: {
  region: RegionRedaction;
  color?: string;
  isSelected: boolean;
  onSelect: (anchor: HTMLElement) => void;
}) {
  return (
    <Box
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onSelect(e.currentTarget as HTMLElement); }}
      sx={{
        position: 'absolute',
        left: region.x,
        top: region.y,
        width: region.width,
        height: region.height,
        cursor: 'pointer',
        borderRadius: '2px',
        border: '1.5px solid',
        borderColor: ruby[600],
        bgcolor: isSelected ? alpha(ruby[600], 0.18) : alpha(ruby[600], 0.06),
        transition: 'background-color 120ms, border-color 120ms',
        zIndex: 2,
        '&:hover': color
          ? { bgcolor: color, borderColor: color }
          : { bgcolor: alpha(ruby[600], 0.18) },
      }}
    />
  );
}

// ── Document page rendering ──────────────────────────────────────────────────

interface ParagraphSpan {
  start: number;
  end: number;
  id: string;
  color?: string;
  isSelected: boolean;
}

function buildParagraphSpans(
  paragraphText: string,
  page: number,
  paragraphIndex: number,
  searchTerm: string,
  textRedactions: TextRedaction[],
  removedIds: Set<string>,
  colorById: Record<string, string>,
  selectedId: string | null,
): ParagraphSpan[] {
  const spans: ParagraphSpan[] = [];
  const trimmed = searchTerm.trim();
  if (trimmed) {
    const re = new RegExp(escapeRegex(trimmed), 'gi');
    let m: RegExpExecArray | null;
    let i = 0;
    while ((m = re.exec(paragraphText)) !== null) {
      const id = `search-p${page}-pg${paragraphIndex}-${i++}`;
      if (!removedIds.has(id)) {
        spans.push({
          start: m.index,
          end: m.index + m[0].length,
          id,
          color: colorById[id],
          isSelected: selectedId === id,
        });
      }
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
  }
  textRedactions
    .filter((r) => r.page === page && r.paragraphIndex === paragraphIndex && !removedIds.has(r.id))
    .forEach((r) => {
      spans.push({
        start: r.start,
        end: r.end,
        id: r.id,
        color: colorById[r.id],
        isSelected: selectedId === r.id,
      });
    });

  // Sort, then drop overlaps (keep first).
  spans.sort((a, b) => a.start - b.start);
  const out: ParagraphSpan[] = [];
  for (const s of spans) {
    if (out.length === 0 || s.start >= out[out.length - 1].end) out.push(s);
  }
  return out;
}

function renderParagraph(
  text: string,
  spans: ParagraphSpan[],
  onSelectMark: (id: string, anchor: HTMLElement) => void,
) {
  if (spans.length === 0) return text;
  const out: React.ReactNode[] = [];
  let cursor = 0;
  spans.forEach((s, idx) => {
    if (s.start > cursor) out.push(<span key={`t-${idx}`}>{text.slice(cursor, s.start)}</span>);
    out.push(
      <RedactionMark
        key={s.id}
        id={s.id}
        text={text.slice(s.start, s.end)}
        color={s.color}
        isSelected={s.isSelected}
        onClick={(anchor) => onSelectMark(s.id, anchor)}
      />
    );
    cursor = s.end;
  });
  if (cursor < text.length) out.push(<span key="t-end">{text.slice(cursor)}</span>);
  return <>{out}</>;
}

interface DocumentSheetProps {
  page: DocPage;
  searchTerm: string;
  textRedactions: TextRedaction[];
  regionRedactions: RegionRedaction[];
  removedIds: Set<string>;
  colorById: Record<string, string>;
  selectedId: string | null;
  mode: 'cursor' | 'region';
  autoMark?: boolean;
  drawingRect: { page: number; x: number; y: number; width: number; height: number } | null;
  onSelectMark: (id: string, anchor: HTMLElement) => void;
  onSelectRegion: (id: string, anchor: HTMLElement) => void;
  onPageMouseDown: (page: number, e: React.MouseEvent<HTMLDivElement>) => void;
  onClearSelection: () => void;
}

function DocumentSheet({
  page,
  searchTerm,
  textRedactions,
  regionRedactions,
  removedIds,
  colorById,
  selectedId,
  mode,
  autoMark,
  drawingRect,
  onSelectMark,
  onSelectRegion,
  onPageMouseDown,
  onClearSelection,
}: DocumentSheetProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const pageRegions = regionRedactions.filter((r) => r.page === page.number && !removedIds.has(r.id));
  const previewRect = drawingRect && drawingRect.page === page.number ? drawingRect : null;

  return (
    <Box
      data-page-surface={page.number}
      onMouseDown={(e) => {
        if (autoMark) {
          // Auto-detect: empty surface → region drag; over text → let browser select.
          if (e.target === e.currentTarget) {
            onClearSelection();
            onPageMouseDown(page.number, e);
          }
        } else {
          if (e.target === e.currentTarget && mode === 'cursor') onClearSelection();
          if (mode === 'region') onPageMouseDown(page.number, e);
        }
      }}
      sx={{
        width: 600,
        bgcolor: isDark ? moondust[900] : '#ffffff',
        borderRadius: '4px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        flexShrink: 0,
        position: 'relative',
        py: 6,
        px: 7,
        cursor: autoMark ? 'auto' : (mode === 'region' ? 'crosshair' : 'default'),
        userSelect: autoMark || mode === 'cursor' ? 'text' : 'none',
      }}
    >
      {page.title && (
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: 17,
            fontWeight: 600,
            color: 'text.primary',
            textDecoration: 'underline',
            mb: 3,
          }}
        >
          {page.title}
        </Typography>
      )}
      <Stack spacing={2}>
        {page.paragraphs.map((p, i) => {
          const spans = buildParagraphSpans(
            p, page.number, i, searchTerm, textRedactions, removedIds, colorById, selectedId,
          );
          return (
            <Typography
              key={i}
              component="p"
              data-page={page.number}
              data-paragraph={i}
              sx={{ fontSize: 11, lineHeight: 1.65, color: 'text.primary' }}
            >
              {renderParagraph(p, spans, onSelectMark)}
            </Typography>
          );
        })}
      </Stack>

      {/* Regions */}
      {pageRegions.map((r) => (
        <RegionOverlay
          key={r.id}
          region={r}
          color={colorById[r.id]}
          isSelected={selectedId === r.id}
          onSelect={(anchor) => onSelectRegion(r.id, anchor)}
        />
      ))}

      {/* Live drawing rectangle */}
      {previewRect && (
        <Box
          sx={{
            position: 'absolute',
            left: previewRect.x,
            top: previewRect.y,
            width: previewRect.width,
            height: previewRect.height,
            border: '1.5px dashed',
            borderColor: ruby[600],
            bgcolor: alpha(ruby[600], 0.1),
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />
      )}
    </Box>
  );
}

// ── Left panel — search + redaction list grouped by page ────────────────────

function ItemIcon({ kind }: { kind: 'search' | 'text' | 'region' }) {
  if (kind === 'region') {
    return (
      <Box sx={{
        width: 32, height: 26, borderRadius: '3px', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
      }}>
        <Box sx={{ width: 14, height: 12, borderRadius: '2px', bgcolor: ruby[600] }} />
      </Box>
    );
  }
  // text / search
  return (
    <Box sx={{
      width: 32, height: 26, borderRadius: '3px', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: '1px dashed', borderColor: ruby[600], bgcolor: alpha(ruby[600], 0.08),
    }}>
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: ruby[600], lineHeight: 1 }}>T</Typography>
    </Box>
  );
}

function ItemRow({
  kind,
  title,
  subtitle,
  onRemove,
}: {
  kind: 'search' | 'text' | 'region';
  title: React.ReactNode;
  subtitle: string;
  onRemove: () => void;
}) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1.25}
      sx={{
        p: 1.25,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <ItemIcon kind={kind} />
      <Stack sx={{ flex: 1, minWidth: 0 }} spacing={0.25}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500, color: 'text.primary', lineHeight: 1.3,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}
        >
          {title}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.2 }}>
          {subtitle}
        </Typography>
      </Stack>
      <IconButton size="small" sx={{ p: 0.5, alignSelf: 'flex-start' }} onClick={onRemove}>
        <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
      </IconButton>
    </Stack>
  );
}

function RedactionPanel({
  searchTerm,
  onSearchChange,
  redactions,
  removedIds,
  onRemoveItem,
  expandedPages,
  onTogglePage,
  showFileAlert,
  onDismissFileAlert,
}: {
  searchTerm: string;
  onSearchChange: (v: string) => void;
  redactions: Redaction[];
  removedIds: Set<string>;
  onRemoveItem: (id: string) => void;
  expandedPages: Set<number>;
  onTogglePage: (page: number) => void;
  showFileAlert: boolean;
  onDismissFileAlert: () => void;
}) {
  const theme = useTheme();
  const [inputValue, setInputValue] = useState(searchTerm);

  const submitSearch = () => { if (inputValue !== searchTerm) onSearchChange(inputValue); };
  const clearSearch = () => { setInputValue(''); onSearchChange(''); };

  const visible = redactions.filter((r) => !removedIds.has(r.id));
  const byPage = useMemo(() => {
    const map = new Map<number, Redaction[]>();
    visible.forEach((r) => {
      const arr = map.get(r.page) ?? [];
      arr.push(r);
      map.set(r.page, arr);
    });
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [visible]);

  const nowLabel = useMemo(() => formatTime(new Date()), []);

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      borderRadius: '16px',
      p: 3,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      height: '100%',
      overflow: 'hidden',
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Chip
          size="small"
          label="Unlimited redactions"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
        />
        <IconButton size="small">
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      {showFileAlert && (
        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }} onClick={onDismissFileAlert}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          {FILE_NAME}
        </HaloAlert>
      )}

      <TextField
        size="small"
        placeholder="Search document"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') submitSearch(); }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <IconButton size="small" sx={{ p: 0.5 }} onClick={submitSearch} aria-label="Search">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: theme.palette.text.secondary }} />
              </IconButton>
            </InputAdornment>
          ),
          endAdornment: inputValue ? (
            <InputAdornment position="end">
              <IconButton size="small" sx={{ p: 0.5 }} onClick={clearSearch} aria-label="Clear search">
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{ flexShrink: 0 }}
      />

      <Stack direction="row" alignItems="center" gap={1} sx={{ flexShrink: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
          Marked for Redaction
        </Typography>
        <Chip
          size="small"
          label={visible.length}
          sx={{
            height: 20, minWidth: 24,
            bgcolor: 'action.selected', color: 'text.secondary',
            fontSize: 11, fontWeight: 500,
            '& .MuiChip-label': { px: 0.75 },
          }}
        />
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, mx: -1, px: 1 }}>
        <Stack spacing={1.5}>
          {byPage.map(([pageNumber, items]) => {
            const isExpanded = expandedPages.has(pageNumber);
            return (
              <Box key={pageNumber}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  onClick={() => onTogglePage(pageNumber)}
                  sx={{ cursor: 'pointer', py: 0.5 }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                    Page {pageNumber}
                  </Typography>
                  <IconButton size="small" sx={{ p: 0.5 }}>
                    <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />
                  </IconButton>
                </Stack>

                {isExpanded && (
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    {items.map((r) => {
                      if (r.kind === 'region') {
                        return (
                          <ItemRow
                            key={r.id}
                            kind="region"
                            title="Region redaction"
                            subtitle={`Guest · ${formatTime((r as RegionRedaction).createdAt)}`}
                            onRemove={() => onRemoveItem(r.id)}
                          />
                        );
                      }
                      const created = r.kind === 'text' ? formatTime((r as TextRedaction).createdAt) : nowLabel;
                      return (
                        <ItemRow
                          key={r.id}
                          kind={r.kind}
                          title={r.text}
                          subtitle={`Guest · ${created}`}
                          onRemove={() => onRemoveItem(r.id)}
                        />
                      );
                    })}
                  </Stack>
                )}
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}

// ── Right panel — document viewer ───────────────────────────────────────────

function DocumentViewer({
  searchTerm,
  searchHits,
  textRedactions,
  regionRedactions,
  removedIds,
  colorById,
  autoMark,
  onAddTextRedaction,
  onAddRegionRedaction,
  onRemoveItem,
  setColorForId,
  onDownload,
  onAddHits,
}: {
  searchTerm: string;
  searchHits: SearchHit[];
  textRedactions: TextRedaction[];
  regionRedactions: RegionRedaction[];
  removedIds: Set<string>;
  colorById: Record<string, string>;
  autoMark?: boolean;
  onAddTextRedaction: (r: TextRedaction) => void;
  onAddRegionRedaction: (r: RegionRedaction) => void;
  onRemoveItem: (id: string) => void;
  setColorForId: (id: string, color: string) => void;
  onDownload?: () => void;
  onAddHits?: (hits: SearchHit[]) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toolbarAnchor, setToolbarAnchor] = useState<HTMLElement | null>(null);
  const [colorPickerAnchor, setColorPickerAnchor] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<'cursor' | 'region'>('cursor');
  const [drawState, setDrawState] = useState<{
    page: number; startX: number; startY: number; rect: { x: number; y: number; width: number; height: number };
  } | null>(null);

  const handleSelectId = (id: string, anchor: HTMLElement) => {
    setSelectedId(id);
    setToolbarAnchor(anchor);
    setColorPickerAnchor(null);
  };

  const clearSelection = () => {
    setSelectedId(null);
    setToolbarAnchor(null);
    setColorPickerAnchor(null);
  };

  // ── Region drawing ────────────────────────────────────────────────────────
  const handlePageMouseDown = (page: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (!autoMark && mode !== 'region') return;
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;
    setDrawState({ page, startX, startY, rect: { x: startX, y: startY, width: 0, height: 0 } });

    const onMove = (ev: MouseEvent) => {
      const nx = ev.clientX - rect.left;
      const ny = ev.clientY - rect.top;
      const x = Math.min(startX, nx);
      const y = Math.min(startY, ny);
      const width = Math.abs(nx - startX);
      const height = Math.abs(ny - startY);
      setDrawState({ page, startX, startY, rect: { x, y, width, height } });
    };
    const onUp = (ev: MouseEvent) => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      const nx = ev.clientX - rect.left;
      const ny = ev.clientY - rect.top;
      const x = Math.min(startX, nx);
      const y = Math.min(startY, ny);
      const width = Math.abs(nx - startX);
      const height = Math.abs(ny - startY);
      setDrawState(null);
      if (width > 6 && height > 6) {
        regionIdCounter += 1;
        onAddRegionRedaction({
          id: `region-${regionIdCounter}`,
          kind: 'region',
          page,
          x, y, width, height,
          createdAt: new Date(),
        });
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // ── Text selection capture ───────────────────────────────────────────────
  const handleAreaMouseUp = () => {
    if (!autoMark && mode !== 'cursor') return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    let node: Node | null = range.startContainer;
    let paragraphEl: HTMLElement | null = null;
    while (node && node !== document.body) {
      if (node instanceof HTMLElement && node.dataset.paragraph !== undefined) {
        paragraphEl = node;
        break;
      }
      node = node.parentNode;
    }
    if (!paragraphEl) return;
    if (!paragraphEl.contains(range.endContainer)) return;

    const before = document.createRange();
    before.setStart(paragraphEl, 0);
    before.setEnd(range.startContainer, range.startOffset);
    const start = before.toString().length;
    const text = range.toString();
    if (!text.trim()) return;

    // In autoMark mode: find every occurrence of the selected text across
    // the whole document and mark them all in one shot.
    if (autoMark && onAddHits) {
      const hits = findSearchHits(text.trim());
      if (hits.length > 0) onAddHits(hits);
      sel.removeAllRanges();
      return;
    }

    const page = Number(paragraphEl.dataset.page);
    const paragraphIndex = Number(paragraphEl.dataset.paragraph);

    textIdCounter += 1;
    onAddTextRedaction({
      id: `text-${textIdCounter}`,
      kind: 'text',
      page, paragraphIndex,
      start, end: start + text.length,
      text,
      createdAt: new Date(),
    });
    sel.removeAllRanges();
  };

  const totalVisible =
    searchHits.filter((r) => !removedIds.has(r.id)).length +
    textRedactions.filter((r) => !removedIds.has(r.id)).length +
    regionRedactions.filter((r) => !removedIds.has(r.id)).length;
  const downloadEnabled = totalVisible > 0;

  // Region-only: copy the selected region's box to every other page.
  const isRegionSelected = Boolean(selectedId && selectedId.startsWith('region-'));
  const canCopyAcrossPages = isRegionSelected && PAGES.length > 1;

  const handleCopyAcrossPages = () => {
    const source = regionRedactions.find((r) => r.id === selectedId);
    if (!source) return;
    PAGES.forEach((page) => {
      if (page.number === source.page) return;
      regionIdCounter += 1;
      onAddRegionRedaction({
        id: `region-${regionIdCounter}`,
        kind: 'region',
        page: page.number,
        x: source.x,
        y: source.y,
        width: source.width,
        height: source.height,
        createdAt: new Date(),
      });
    });
    clearSelection();
  };

  return (
    <Box sx={{
      bgcolor: 'background.paperAlt',
      borderRadius: '16px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        sx={{
          px: 2.5,
          height: 58,
          flexShrink: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          borderRadius: '16px 16px 0 0',
        }}
      >
        <Chip
          size="small"
          label="Uploaded Document"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
        />
        <Button
          size="small"
          endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
          sx={{
            textTransform: 'none', color: 'text.secondary',
            bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
            borderRadius: '4px', px: 1, minWidth: 0, fontSize: 12,
          }}
        >
          100%
        </Button>

        {/* Tool mode buttons — hidden when autoMark is on */}
        {!autoMark && (
          <>
            <Box sx={{ width: 8 }} />
            <Tooltip title="Select & highlight text">
              <IconButton
                size="small"
                onClick={() => { setMode('cursor'); clearSelection(); }}
                sx={{
                  borderRadius: '4px',
                  bgcolor: mode === 'cursor' ? 'action.selected' : 'transparent',
                  color: mode === 'cursor' ? 'text.primary' : 'text.secondary',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <FontAwesomeIcon icon={faArrowPointer} style={{ fontSize: 13 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Draw a region to redact">
              <IconButton
                size="small"
                onClick={() => { setMode('region'); clearSelection(); }}
                sx={{
                  borderRadius: '4px',
                  bgcolor: mode === 'region' ? 'action.selected' : 'transparent',
                  color: mode === 'region' ? 'text.primary' : 'text.secondary',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <FontAwesomeIcon icon={faObjectGroup} style={{ fontSize: 13 }} />
              </IconButton>
            </Tooltip>
          </>
        )}

        <Box sx={{ flex: 1 }} />
        <HaloButton
          variant="contained"
          size="small"
          disabled={!downloadEnabled}
          startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}
          onClick={onDownload}
        >
          Redact &amp; Download
        </HaloButton>
      </Stack>

      <ClickAwayListener onClickAway={clearSelection}>
        <Stack
          alignItems="center"
          spacing={3}
          sx={{ flex: 1, overflowY: 'auto', py: 3, px: 2 }}
          onMouseUp={handleAreaMouseUp}
        >
          {PAGES.map((page) => (
            <DocumentSheet
              key={page.number}
              page={page}
              searchTerm={searchTerm}
              textRedactions={textRedactions}
              regionRedactions={regionRedactions}
              removedIds={removedIds}
              colorById={colorById}
              selectedId={selectedId}
              mode={mode}
              autoMark={autoMark}
              drawingRect={drawState ? { page: drawState.page, ...drawState.rect } : null}
              onSelectMark={handleSelectId}
              onSelectRegion={handleSelectId}
              onPageMouseDown={handlePageMouseDown}
              onClearSelection={clearSelection}
            />
          ))}

          {/* Floating toolbar */}
          <Popper
            open={Boolean(toolbarAnchor && selectedId)}
            anchorEl={toolbarAnchor}
            placement="bottom"
            modifiers={[{ name: 'offset', options: { offset: [0, 6] } }]}
            sx={{ zIndex: 1300 }}
          >
            <Box
              onMouseDown={(e) => e.stopPropagation()}
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                overflow: 'hidden',
              }}
            >
              <IconButton
                size="small"
                aria-label="Change color"
                onClick={(e) => {
                  e.stopPropagation();
                  setColorPickerAnchor(
                    colorPickerAnchor ? null : (e.currentTarget as HTMLElement)
                  );
                }}
                sx={{ borderRadius: 0, width: 32, height: 32 }}
              >
                <FontAwesomeIcon icon={faPalette} style={{ fontSize: 13 }} />
              </IconButton>
              <Box sx={{ width: '1px', height: 20, bgcolor: 'divider' }} />
              {canCopyAcrossPages && (
                <>
                  <Tooltip title="Copy to all pages">
                    <IconButton
                      size="small"
                      aria-label="Copy region to all pages"
                      onClick={(e) => { e.stopPropagation(); handleCopyAcrossPages(); }}
                      sx={{ borderRadius: 0, width: 32, height: 32 }}
                    >
                      <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13 }} />
                    </IconButton>
                  </Tooltip>
                  <Box sx={{ width: '1px', height: 20, bgcolor: 'divider' }} />
                </>
              )}
              <IconButton
                size="small"
                aria-label="Remove redaction"
                onClick={(e) => {
                  e.stopPropagation();
                  if (selectedId) onRemoveItem(selectedId);
                  clearSelection();
                }}
                sx={{ borderRadius: 0, width: 32, height: 32 }}
              >
                <FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 13 }} />
              </IconButton>
            </Box>
          </Popper>

          {/* Color picker */}
          <Popper
            open={Boolean(colorPickerAnchor && selectedId)}
            anchorEl={colorPickerAnchor}
            placement="bottom-start"
            modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
            sx={{ zIndex: 1400 }}
          >
            <Box
              onMouseDown={(e) => e.stopPropagation()}
              sx={{
                p: 1.5,
                width: 184,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1 }}>
                Color
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.75 }}>
                {REDACTION_COLORS.map((hex) => {
                  const current = selectedId ? colorById[selectedId] : undefined;
                  const isPicked = current === hex;
                  return (
                    <Box
                      key={hex}
                      onClick={() => { if (selectedId) setColorForId(selectedId, hex); }}
                      sx={{
                        width: 28, height: 28,
                        borderRadius: '6px',
                        bgcolor: hex,
                        cursor: 'pointer',
                        border: isPicked ? '2px solid' : '1px solid',
                        borderColor: isPicked ? 'text.primary' : 'rgba(0,0,0,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: hex === '#FFFFFF' ? 'common.black' : 'common.white',
                      }}
                    >
                      {isPicked && <FontAwesomeIcon icon={faCheck} style={{ fontSize: 11 }} />}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Popper>
        </Stack>
      </ClickAwayListener>
    </Box>
  );
}

// ── Configuration Mode v1 ────────────────────────────────────────────────────

function ConfigurationModeV1() {
  const [searchTerm, setSearchTerm] = useState('');
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [colorById, setColorById] = useState<Record<string, string>>({});
  const [expandedPages, setExpandedPages] = useState<Set<number>>(() => new Set([1, 2, 3]));
  const [showFileAlert, setShowFileAlert] = useState(true);
  const [textRedactions, setTextRedactions] = useState<TextRedaction[]>([]);
  const [regionRedactions, setRegionRedactions] = useState<RegionRedaction[]>([]);

  const searchHits = useMemo(() => findSearchHits(searchTerm), [searchTerm]);

  // Combined list for the left panel (sorted: page → kind order → start position)
  const allRedactions = useMemo<Redaction[]>(() => {
    const list: Redaction[] = [...searchHits, ...textRedactions, ...regionRedactions];
    list.sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      const orderA = a.kind === 'text' ? 0 : a.kind === 'search' ? 1 : 2;
      const orderB = b.kind === 'text' ? 0 : b.kind === 'search' ? 1 : 2;
      if (orderA !== orderB) return orderA - orderB;
      // Sort by created time / position
      if (a.kind === 'region' && b.kind === 'region') return a.createdAt.getTime() - b.createdAt.getTime();
      if ('start' in a && 'start' in b) return a.start - b.start;
      return 0;
    });
    return list;
  }, [searchHits, textRedactions, regionRedactions]);

  const handleSearchChange = (v: string) => {
    setSearchTerm(v);
    // Clear search-related removals/colors when search term changes.
    setRemovedIds((prev) => {
      const next = new Set<string>();
      prev.forEach((id) => { if (!id.startsWith('search-')) next.add(id); });
      return next;
    });
    setColorById((prev) => {
      const next: Record<string, string> = {};
      Object.entries(prev).forEach(([id, c]) => { if (!id.startsWith('search-')) next[id] = c; });
      return next;
    });
  };

  const togglePage = (page: number) => {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  };

  const removeItem = (id: string) => setRemovedIds((prev) => new Set(prev).add(id));
  const setColorForId = (id: string, color: string) => setColorById((prev) => ({ ...prev, [id]: color }));

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      <RedactionPanel
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        redactions={allRedactions}
        removedIds={removedIds}
        onRemoveItem={removeItem}
        expandedPages={expandedPages}
        onTogglePage={togglePage}
        showFileAlert={showFileAlert}
        onDismissFileAlert={() => setShowFileAlert(false)}
      />
      <DocumentViewer
        searchTerm={searchTerm}
        searchHits={searchHits}
        textRedactions={textRedactions}
        regionRedactions={regionRedactions}
        removedIds={removedIds}
        colorById={colorById}
        onAddTextRedaction={(r) => setTextRedactions((prev) => [...prev, r])}
        onAddRegionRedaction={(r) => setRegionRedactions((prev) => [...prev, r])}
        onRemoveItem={removeItem}
        setColorForId={setColorForId}
      />
    </Box>
  );
}

// ── Configuration Mode v2 — tabbed left panel ───────────────────────────────

function RedactionPanelV2({
  searchTerm,
  onSearchChange,
  redactions,
  removedIds,
  onRemoveItem,
  expandedPages,
  onTogglePage,
  showFileAlert,
  onDismissFileAlert,
}: {
  searchTerm: string;
  onSearchChange: (v: string) => void;
  redactions: Redaction[];
  removedIds: Set<string>;
  onRemoveItem: (id: string) => void;
  expandedPages: Set<number>;
  onTogglePage: (page: number) => void;
  showFileAlert: boolean;
  onDismissFileAlert: () => void;
}) {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [inputValue, setInputValue] = useState(searchTerm);

  const submitSearch = () => { if (inputValue !== searchTerm) onSearchChange(inputValue); };
  const clearSearch = () => { setInputValue(''); onSearchChange(''); };

  const visible = redactions.filter((r) => !removedIds.has(r.id));
  const byPage = useMemo(() => {
    const map = new Map<number, Redaction[]>();
    visible.forEach((r) => {
      const arr = map.get(r.page) ?? [];
      arr.push(r);
      map.set(r.page, arr);
    });
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [visible]);

  const nowLabel = useMemo(() => formatTime(new Date()), []);

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      borderRadius: '16px',
      p: 3,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      height: '100%',
      overflow: 'hidden',
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Chip
          size="small"
          label="Unlimited redactions"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
        />
        <IconButton size="small">
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      {showFileAlert && (
        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }} onClick={onDismissFileAlert}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          {FILE_NAME}
        </HaloAlert>
      )}

      <Tabs
        value={activeTab}
        onChange={(_, v) => setActiveTab(v)}
        sx={{ minHeight: 'auto', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
      >
        <Tab
          icon={<FontAwesomeIcon icon={faHighlighter} style={{ fontSize: 12 }} />}
          iconPosition="start"
          label={`Marked items${visible.length ? ` (${visible.length})` : ''}`}
          sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
        />
        <Tab
          icon={<FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12 }} />}
          iconPosition="start"
          label="Search"
          sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
        />
      </Tabs>

      {/* Tab 0: Marked items list */}
      {activeTab === 0 && (
        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, mx: -1, px: 1 }}>
          {byPage.length === 0 ? (
            <Box sx={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              py: 3, px: 2, textAlign: 'center',
              flexShrink: 0,
            }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '50%',
                bgcolor: 'action.selected',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'text.secondary', mb: 1.5,
              }}>
                <FontAwesomeIcon icon={faHighlighter} style={{ fontSize: 18 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                No items marked yet
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.5 }}>
                Search the document or highlight content to mark for redaction
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'none' }}
                onClick={() => setActiveTab(1)}
              >
                Search document
              </Button>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {byPage.map(([pageNumber, items]) => {
                const isExpanded = expandedPages.has(pageNumber);
                return (
                  <Box key={pageNumber}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      onClick={() => onTogglePage(pageNumber)}
                      sx={{ cursor: 'pointer', py: 0.5 }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        Page {pageNumber}
                      </Typography>
                      <IconButton size="small" sx={{ p: 0.5 }}>
                        <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />
                      </IconButton>
                    </Stack>

                    {isExpanded && (
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {items.map((r) => {
                          if (r.kind === 'region') {
                            return (
                              <ItemRow
                                key={r.id}
                                kind="region"
                                title="Region redaction"
                                subtitle={`Guest · ${formatTime((r as RegionRedaction).createdAt)}`}
                                onRemove={() => onRemoveItem(r.id)}
                              />
                            );
                          }
                          const created = r.kind === 'text' ? formatTime((r as TextRedaction).createdAt) : nowLabel;
                          return (
                            <ItemRow
                              key={r.id}
                              kind={r.kind}
                              title={r.text}
                              subtitle={`Guest · ${created}`}
                              onRemove={() => onRemoveItem(r.id)}
                            />
                          );
                        })}
                      </Stack>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      )}

      {/* Tab 1: Search */}
      {activeTab === 1 && (
        <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
          <TextField
            size="small"
            placeholder="Search document"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') submitSearch(); }}
            autoFocus
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconButton size="small" sx={{ p: 0.5 }} onClick={submitSearch} aria-label="Search">
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: theme.palette.text.secondary }} />
                  </IconButton>
                </InputAdornment>
              ),
              endAdornment: inputValue ? (
                <InputAdornment position="end">
                  <IconButton size="small" sx={{ p: 0.5 }} onClick={clearSearch} aria-label="Clear search">
                    <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Press Enter to find matches across the document. Matches appear under <strong>Marked items</strong>.
          </Typography>
        </Stack>
      )}
    </Box>
  );
}

function ConfigurationModeV2() {
  const [searchTerm, setSearchTerm] = useState('');
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [colorById, setColorById] = useState<Record<string, string>>({});
  const [expandedPages, setExpandedPages] = useState<Set<number>>(() => new Set([1, 2, 3]));
  const [showFileAlert, setShowFileAlert] = useState(true);
  const [textRedactions, setTextRedactions] = useState<TextRedaction[]>([]);
  const [regionRedactions, setRegionRedactions] = useState<RegionRedaction[]>([]);

  const searchHits = useMemo(() => findSearchHits(searchTerm), [searchTerm]);

  const allRedactions = useMemo<Redaction[]>(() => {
    const list: Redaction[] = [...searchHits, ...textRedactions, ...regionRedactions];
    list.sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      const orderA = a.kind === 'text' ? 0 : a.kind === 'search' ? 1 : 2;
      const orderB = b.kind === 'text' ? 0 : b.kind === 'search' ? 1 : 2;
      if (orderA !== orderB) return orderA - orderB;
      if (a.kind === 'region' && b.kind === 'region') return a.createdAt.getTime() - b.createdAt.getTime();
      if ('start' in a && 'start' in b) return a.start - b.start;
      return 0;
    });
    return list;
  }, [searchHits, textRedactions, regionRedactions]);

  const handleSearchChange = (v: string) => {
    setSearchTerm(v);
    setRemovedIds((prev) => {
      const next = new Set<string>();
      prev.forEach((id) => { if (!id.startsWith('search-')) next.add(id); });
      return next;
    });
    setColorById((prev) => {
      const next: Record<string, string> = {};
      Object.entries(prev).forEach(([id, c]) => { if (!id.startsWith('search-')) next[id] = c; });
      return next;
    });
  };

  const togglePage = (page: number) => {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  };

  const removeItem = (id: string) => setRemovedIds((prev) => new Set(prev).add(id));
  const setColorForId = (id: string, color: string) => setColorById((prev) => ({ ...prev, [id]: color }));

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      <RedactionPanelV2
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        redactions={allRedactions}
        removedIds={removedIds}
        onRemoveItem={removeItem}
        expandedPages={expandedPages}
        onTogglePage={togglePage}
        showFileAlert={showFileAlert}
        onDismissFileAlert={() => setShowFileAlert(false)}
      />
      <DocumentViewer
        searchTerm={searchTerm}
        searchHits={searchHits}
        textRedactions={textRedactions}
        regionRedactions={regionRedactions}
        removedIds={removedIds}
        colorById={colorById}
        onAddTextRedaction={(r) => setTextRedactions((prev) => [...prev, r])}
        onAddRegionRedaction={(r) => setRegionRedactions((prev) => [...prev, r])}
        onRemoveItem={removeItem}
        setColorForId={setColorForId}
      />
    </Box>
  );
}

// ── Configuration Mode v3 — direct marking on doc + staged search ───────────

// Pattern detectors — real regex matchers run against the document.
// The doc has 3 emails injected, no CCs, and no phone numbers, so out of the
// box: Email returns matches, Credit card + Phone trigger the empty state.
const V3_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Credit card', regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g },
  { label: 'Phone',       regex: /\b(?:\(\d{3}\)\s?|\d{3}[-.\s])\d{3}[-.\s]?\d{4}\b/g },
  { label: 'Email',       regex: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi },
];

function findRegexHits(re: RegExp): SearchHit[] {
  const out: SearchHit[] = [];
  PAGES.forEach((page) => {
    page.paragraphs.forEach((p, pi) => {
      const localRe = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      let m: RegExpExecArray | null;
      let i = 0;
      while ((m = localRe.exec(p)) !== null) {
        out.push({
          id: `pattern-p${page.number}-pg${pi}-${i++}`,
          kind: 'search',
          page: page.number,
          paragraphIndex: pi,
          start: m.index,
          end: m.index + m[0].length,
          text: m[0],
        });
        if (m.index === localRe.lastIndex) localRe.lastIndex += 1;
      }
    });
  });
  return out;
}

function getHitSnippet(hit: SearchHit) {
  const para = PAGES[hit.page - 1]?.paragraphs[hit.paragraphIndex] ?? '';
  const radius = 30;
  const beforeStart = Math.max(0, hit.start - radius);
  const afterEnd = Math.min(para.length, hit.end + radius);
  return {
    prefix: beforeStart > 0 ? '…' : '',
    before: para.slice(beforeStart, hit.start),
    match: hit.text,
    after: para.slice(hit.end, afterEnd),
    suffix: afterEnd < para.length ? '…' : '',
  };
}

// ── Post-download success screen ──────────────────────────────────────────────

function DownloadSuccessScreen({ onNewRedaction }: { onNewRedaction: () => void }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      {/* ── Left panel — matches AppUploadLayout left column ── */}
      <Stack spacing={2} sx={{ height: '100%', overflow: 'hidden' }}>

        {/* Uploader card — success state inside dropzone */}
        <Box sx={{ bgcolor: 'background.paper', borderRadius: '16px', p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Chip
              size="small"
              label="Unlimited redactions"
              sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
            />
            <IconButton size="small">
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
            </IconButton>
          </Stack>

          {/* Dropzone — reuses same dashed border style, success content inside */}
          <Box sx={{
            minHeight: 240,
            border: `1.5px dashed ${theme.palette.text.primary}`,
            borderRadius: 2,
            bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2,
          }}>
            <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 240 }}>
              <Box sx={{
                width: 44, height: 44, borderRadius: '50%',
                border: '2px solid', borderColor: 'success.main',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'success.main',
              }}>
                <FontAwesomeIcon icon={faCheck} style={{ fontSize: 18 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {FILE_NAME.replace('.pdf', '')} redacted.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
                onClick={onNewRedaction}
                sx={{ textTransform: 'none' }}
              >
                New redaction
              </Button>
              <Typography variant="caption" color="text.secondary">
                Drag and drop a PDF file up to 50MB
              </Typography>
            </Stack>
          </Box>

        </Box>

        {/* Enhance your document — matches "More M&A tools" card */}
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRadius: '16px', p: 3 }}>
          <Stack spacing={0.5} sx={{ mb: 2, flexShrink: 0 }}>
            <Typography variant="subtitle1">Enhance your document</Typography>
            <Stack direction="row" alignItems="center" spacing={0.5} flexWrap="wrap" useFlexGap>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Open</Typography>
              <FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 11, color: theme.palette.error.main }} />
              <Typography variant="caption" sx={{ fontWeight: 500 }}>{REDACTED_FILE_NAME}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>in:</Typography>
            </Stack>
          </Stack>
          <Stack spacing={1.5} sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
            {CROSS_SELL_APPS.map(({ key, label }) => {
              const src = appLogos[key as keyof typeof appLogos];
              return (
                <Box
                  key={key}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 2,
                    p: 1, borderRadius: 2,
                    bgcolor: isDark ? moondust[800] : moondust[50],
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  {src && (
                    <Box component="img" src={src} alt={label}
                      sx={{ width: 40, height: 40, borderRadius: 1, objectFit: 'contain', flexShrink: 0 }}
                    />
                  )}
                  <Typography variant="subtitle2">{label}</Typography>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Stack>

      {/* ── Right panel — Diligence upsell ── */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        overflow: 'hidden',
      }}>
        {/* Diligence badge */}
        <Chip
          size="small"
          icon={
            appLogos['diligence']
              ? <Box component="img" src={appLogos['diligence']} alt="" sx={{ width: 16, height: 16, borderRadius: '3px', objectFit: 'contain', ml: '6px !important' }} />
              : undefined
          }
          label="Diligence"
          sx={{ alignSelf: 'flex-start', fontWeight: 500, bgcolor: 'action.selected', color: 'text.primary', pl: 0.25 }}
        />

        {/* Upsell copy */}
        <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700, maxWidth: 440, lineHeight: 1.3 }}>
            Redaction at scale with Diligence
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 400, lineHeight: 1.7 }}>
            Datasite's premium Redaction helps you redact 40% faster with Redaction AI to automatically recognize terms and more than 100 commonly redacted data types.
          </Typography>
          <HaloButton
            variant="contained"
            endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 13 }} />}
          >
            Get started
          </HaloButton>
        </Stack>

        {/* Video placeholder — 16:9, fits remaining space without overflow */}
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{
            height: '100%',
            aspectRatio: '16 / 9',
            maxWidth: '100%',
            borderRadius: 3,
            bgcolor: isDark ? moondust[800] : moondust[100],
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
          }}>
          <Box sx={{
            width: 56, height: 56, borderRadius: '50%',
            bgcolor: alpha(theme.palette.text.primary, 0.1),
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FontAwesomeIcon icon={faCirclePlay} style={{ fontSize: 32, color: theme.palette.text.secondary }} />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Demo video</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function RedactionPanelV3({
  redactions,
  removedIds,
  onRemoveItem,
  expandedPages,
  onTogglePage,
  showFileAlert,
  onDismissFileAlert,
  onAddHits,
}: {
  redactions: Redaction[];
  removedIds: Set<string>;
  onRemoveItem: (id: string) => void;
  expandedPages: Set<number>;
  onTogglePage: (page: number) => void;
  showFileAlert: boolean;
  onDismissFileAlert: () => void;
  onAddHits: (hits: SearchHit[]) => void;
}) {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [activePill, setActivePill] = useState<string | null>(null);
  const [pendingHits, setPendingHits] = useState<SearchHit[]>([]);
  const [selectedPendingIds, setSelectedPendingIds] = useState<Set<string>>(new Set());

  const runSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setPendingHits([]);
      setSelectedPendingIds(new Set());
      return;
    }
    const hits = findSearchHits(trimmed);
    setPendingHits(hits);
    setSelectedPendingIds(new Set());
  };

  const submitTextSearch = () => {
    setActivePill(null);
    runSearch(inputValue);
  };

  const handlePillClick = (label: string) => {
    const pattern = V3_PATTERNS.find((p) => p.label === label);
    if (!pattern) return;
    if (activePill === label) {
      setActivePill(null);
      setPendingHits([]);
      setSelectedPendingIds(new Set());
      return;
    }
    setActivePill(label);
    setInputValue('');
    const hits = findRegexHits(pattern.regex);
    setPendingHits(hits);
    setSelectedPendingIds(new Set());
  };

  const clearSearch = () => {
    setInputValue('');
    setActivePill(null);
    setPendingHits([]);
    setSelectedPendingIds(new Set());
  };

  const toggleResult = (id: string) => {
    setSelectedPendingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedPendingIds.size === pendingHits.length) {
      setSelectedPendingIds(new Set());
    } else {
      setSelectedPendingIds(new Set(pendingHits.map((h) => h.id)));
    }
  };

  const addToReview = () => {
    const toAdd = pendingHits.filter((h) => selectedPendingIds.has(h.id));
    if (toAdd.length === 0) return;
    onAddHits(toAdd);
    clearSearch();
    setActiveTab(1);
  };

  const visible = redactions.filter((r) => !removedIds.has(r.id));
  const byPage = useMemo(() => {
    const map = new Map<number, Redaction[]>();
    visible.forEach((r) => {
      const arr = map.get(r.page) ?? [];
      arr.push(r);
      map.set(r.page, arr);
    });
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [visible]);

  const nowLabel = useMemo(() => formatTime(new Date()), []);
  const allSelected = pendingHits.length > 0 && selectedPendingIds.size === pendingHits.length;
  const someSelected = selectedPendingIds.size > 0 && selectedPendingIds.size < pendingHits.length;

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      borderRadius: '16px',
      p: 3,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      height: '100%',
      overflow: 'hidden',
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Chip
          size="small"
          label="Unlimited redactions"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
        />
        <IconButton size="small">
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      {showFileAlert && (
        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }} onClick={onDismissFileAlert}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          {FILE_NAME}
        </HaloAlert>
      )}

      <Tabs
        value={activeTab}
        onChange={(_, v) => setActiveTab(v)}
        sx={{ minHeight: 'auto', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
      >
        <Tab
          icon={<FontAwesomeIcon icon={faHighlighter} style={{ fontSize: 12 }} />}
          iconPosition="start"
          label="Mark"
          sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
        />
        <Tab
          icon={<FontAwesomeIcon icon={faListCheck} style={{ fontSize: 12 }} />}
          iconPosition="start"
          label={`Review${visible.length ? ` (${visible.length})` : ''}`}
          sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
        />
      </Tabs>

      {/* Tab 0: Mark — search + pattern pills + staged results */}
      {activeTab === 0 && (
        <Stack spacing={1.5} sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ flexShrink: 0 }}>
            <FontAwesomeIcon icon={faLightbulb} style={{ fontSize: 13, marginTop: 2, opacity: 0.6 }} />
            <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.4 }}>
              You can also highlight text or drag a region directly on the document to mark it manually.
            </Typography>
          </Stack>
          <TextField
            size="small"
            placeholder="Search document"
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); if (activePill) setActivePill(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter') submitTextSearch(); }}
            autoFocus
            sx={{ flexShrink: 0 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconButton size="small" sx={{ p: 0.5 }} onClick={submitTextSearch} aria-label="Search">
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13, color: theme.palette.text.secondary }} />
                  </IconButton>
                </InputAdornment>
              ),
              endAdornment: (inputValue || activePill) ? (
                <InputAdornment position="end">
                  <IconButton size="small" sx={{ p: 0.5 }} onClick={clearSearch} aria-label="Clear search">
                    <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          {/* Pattern pills */}
          <Stack direction="row" alignItems="center" sx={{ flexShrink: 0, flexWrap: 'wrap', gap: 0.75 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', mr: 0.5 }}>
              Common patterns:
            </Typography>
            {V3_PATTERNS.map((p) => {
              const isActive = activePill === p.label;
              return (
                <Chip
                  key={p.label}
                  size="small"
                  label={p.label}
                  onClick={() => handlePillClick(p.label)}
                  sx={{
                    bgcolor: isActive ? 'primary.main' : 'action.selected',
                    color: isActive ? 'primary.contrastText' : 'text.primary',
                    fontWeight: isActive ? 500 : 400,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: isActive ? 'primary.dark' : 'action.hover' },
                  }}
                />
              );
            })}
          </Stack>

          {/* Empty state — universal: applies to both pattern and free-text searches */}
          {pendingHits.length === 0 && (activePill || inputValue) && (
            <Box sx={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              py: 3, px: 2, textAlign: 'center', flexShrink: 0,
            }}>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                No results found
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Try a different search term or pick a pattern.
              </Typography>
            </Box>
          )}

          {/* Results */}
          {pendingHits.length > 0 && (
            <>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ flexShrink: 0 }}
              >
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Checkbox
                    size="small"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleSelectAll}
                    sx={{ p: 0.5 }}
                  />
                  <Typography variant="body2" sx={{ color: 'text.primary' }}>
                    Select all
                  </Typography>
                </Stack>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={selectedPendingIds.size === 0}
                  onClick={addToReview}
                  sx={{ textTransform: 'none' }}
                >
                  Add to Review
                </Button>
              </Stack>

              <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, mx: -1, px: 1 }}>
                <Stack spacing={1}>
                  {pendingHits.map((hit) => {
                    const checked = selectedPendingIds.has(hit.id);
                    const snippet = getHitSnippet(hit);
                    return (
                      <Stack
                        key={hit.id}
                        direction="row"
                        alignItems="flex-start"
                        spacing={1}
                        onClick={() => toggleResult(hit.id)}
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: checked ? 'action.selected' : 'background.paper',
                          cursor: 'pointer',
                        }}
                      >
                        <Checkbox
                          size="small"
                          checked={checked}
                          onChange={() => toggleResult(hit.id)}
                          onClick={(e) => e.stopPropagation()}
                          sx={{ p: 0.5, mt: -0.25 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              color: 'text.primary', lineHeight: 1.4,
                              display: '-webkit-box', WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            }}
                          >
                            {snippet.prefix}{snippet.before}
                            <Box component="span" sx={{ bgcolor: alpha(ruby[600], 0.18), borderRadius: '2px', px: 0.25 }}>
                              {snippet.match}
                            </Box>
                            {snippet.after}{snippet.suffix}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Page {hit.page}
                          </Typography>
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>
            </>
          )}
        </Stack>
      )}

      {/* Tab 1: Review list (confirmed marks) */}
      {activeTab === 1 && (
        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, mx: -1, px: 1 }}>
          {byPage.length === 0 ? (
            <Box sx={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              py: 3, px: 2, textAlign: 'center',
              flexShrink: 0,
            }}>
              <Box sx={{
                width: 40, height: 40, borderRadius: '50%',
                bgcolor: 'action.selected',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'text.secondary', mb: 1.5,
              }}>
                <FontAwesomeIcon icon={faListCheck} style={{ fontSize: 18 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 2 }}>
                No items marked yet
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faHighlighter} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'none' }}
                onClick={() => setActiveTab(0)}
              >
                Mark items
              </Button>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {byPage.map(([pageNumber, items]) => {
                const isExpanded = expandedPages.has(pageNumber);
                return (
                  <Box key={pageNumber}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      onClick={() => onTogglePage(pageNumber)}
                      sx={{ cursor: 'pointer', py: 0.5 }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        Page {pageNumber}
                      </Typography>
                      <IconButton size="small" sx={{ p: 0.5 }}>
                        <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 11 }} />
                      </IconButton>
                    </Stack>

                    {isExpanded && (
                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {items.map((r) => {
                          if (r.kind === 'region') {
                            return (
                              <ItemRow
                                key={r.id}
                                kind="region"
                                title="Region redaction"
                                subtitle={`Guest · ${formatTime((r as RegionRedaction).createdAt)}`}
                                onRemove={() => onRemoveItem(r.id)}
                              />
                            );
                          }
                          const created = r.kind === 'text' ? formatTime((r as TextRedaction).createdAt) : nowLabel;
                          return (
                            <ItemRow
                              key={r.id}
                              kind={r.kind}
                              title={r.text}
                              subtitle={`Guest · ${created}`}
                              onRemove={() => onRemoveItem(r.id)}
                            />
                          );
                        })}
                      </Stack>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      )}

    </Box>
  );
}

function ConfigurationModeV3() {
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [colorById, setColorById] = useState<Record<string, string>>({});
  const [expandedPages, setExpandedPages] = useState<Set<number>>(() => new Set([1, 2, 3]));
  const [showFileAlert, setShowFileAlert] = useState(true);
  const [textRedactions, setTextRedactions] = useState<TextRedaction[]>([]);
  const [regionRedactions, setRegionRedactions] = useState<RegionRedaction[]>([]);
  const [showDownloadSuccess, setShowDownloadSuccess] = useState(false);

  // V3: doc preview shows ONLY confirmed marks (no live search overlays).
  const allRedactions = useMemo<Redaction[]>(() => {
    const list: Redaction[] = [...textRedactions, ...regionRedactions];
    list.sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      const orderA = a.kind === 'text' ? 0 : 1;
      const orderB = b.kind === 'text' ? 0 : 1;
      if (orderA !== orderB) return orderA - orderB;
      if (a.kind === 'region' && b.kind === 'region') return a.createdAt.getTime() - b.createdAt.getTime();
      if ('start' in a && 'start' in b) return a.start - b.start;
      return 0;
    });
    return list;
  }, [textRedactions, regionRedactions]);

  const togglePage = (page: number) => {
    setExpandedPages((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  };

  const removeItem = (id: string) => setRemovedIds((prev) => new Set(prev).add(id));
  const setColorForId = (id: string, color: string) => setColorById((prev) => ({ ...prev, [id]: color }));

  const addHits = (hits: SearchHit[]) => {
    const newRedactions: TextRedaction[] = hits.map((h) => {
      textIdCounter += 1;
      return {
        id: `text-${textIdCounter}`,
        kind: 'text',
        page: h.page,
        paragraphIndex: h.paragraphIndex,
        start: h.start,
        end: h.end,
        text: h.text,
        createdAt: new Date(),
      };
    });
    setTextRedactions((prev) => [...prev, ...newRedactions]);
  };

  if (showDownloadSuccess) {
    return (
      <DownloadSuccessScreen onNewRedaction={() => setShowDownloadSuccess(false)} />
    );
  }

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      <RedactionPanelV3
        redactions={allRedactions}
        removedIds={removedIds}
        onRemoveItem={removeItem}
        expandedPages={expandedPages}
        onTogglePage={togglePage}
        showFileAlert={showFileAlert}
        onDismissFileAlert={() => setShowFileAlert(false)}
        onAddHits={addHits}
      />
      <DocumentViewer
        searchTerm=""
        searchHits={[]}
        textRedactions={textRedactions}
        regionRedactions={regionRedactions}
        removedIds={removedIds}
        colorById={colorById}
        autoMark
        onAddTextRedaction={(r) => setTextRedactions((prev) => [...prev, r])}
        onAddRegionRedaction={(r) => setRegionRedactions((prev) => [...prev, r])}
        onRemoveItem={removeItem}
        setColorForId={setColorForId}
        onDownload={() => setShowDownloadSuccess(true)}
        onAddHits={addHits}
      />
    </Box>
  );
}

// ── Root component ───────────────────────────────────────────────────────────

export default function RapidRedact() {
  const [version, setVersion] = useState<RedactVersion>('v3');

  return (
    <DatasitePrototypeShell productMode="home" navItems={marketplaceNav}>
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box sx={{ px: 3, pt: 3, flexShrink: 0, bgcolor: 'background.paperAlt' }}>
          <AppHeader
            logoKey="rapid-redact"
            name="Redact"
            version={version}
            onVersionChange={setVersion}
          />
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, px: 3, pb: 3, overflow: 'hidden', bgcolor: 'background.paperAlt' }}>
          {version === 'v1' ? <ConfigurationModeV1 /> : version === 'v2' ? <ConfigurationModeV2 /> : <ConfigurationModeV3 />}
        </Box>
      </Box>
    </DatasitePrototypeShell>
  );
}
