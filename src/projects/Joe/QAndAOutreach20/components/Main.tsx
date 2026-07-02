/**
 * Q&A — main page UI.
 *
 * Halo-themed React + MUI port of the Outreach 2.0 Q&A UX spec, aligned
 * to the conventions established by BuyerSourcingOutreach and
 * OutreachBakeoffPrepHalo (small grey label + big project name + inline
 * stats with dot separators; outlined FilterButton + HaloMenu popovers;
 * dark animated bulk action bar; stickyHeader table with text.secondary
 * body cells; flex-column layout with scrolling table body and a sticky
 * footer; right-anchored detail drawer with fullscreen toggle and
 * paperAlt section cards).
 */
import {
  faArrowDownToLine,
  faChevronLeft,
  faChevronRight,
  faCheck,
  faChevronDown,
  faCompress,
  faExpand,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faPaperclip,
  faPaperPlane,
  faPlus,
  faRecycle,
  faRotateLeft,
  faUpload,
  faUser,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { amber, moondust } from '~/theme/halo/theme';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  HaloButton,
  HaloChip,
  HaloIconButton,
  HaloMenu,
  HaloSnackbar,
  HaloTextField,
} from '~/theme/halo/components';
import {
  type AISuggestion,
  type Attachment,
  type AttachmentKind,
  BUYERS,
  type BuyerQuestion,
  CURRENT_USER_ID,
  type FAQ,
  type QuestionStatus,
  SEED_BUYER_QUESTIONS_DATA,
  SEED_FAQS_DATA,
  type ThreadEntry,
  USERS,
  WORKFLOW_STAGES,
  type WorkflowStage,
  attentionAvailableCount,
  buyerById,
  buyerName,
  defaultBuyerQuestionSort,
  fmtDateLong,
  relativeTimeLabel,
  stageRank,
  userById,
  userFullName,
  userInitials,
} from '../data';

// ── Chip styling helpers ───────────────────────────────────────────────────
// Halo is monochromatic with restrained accent. Status and stage chips use
// outlined variants on muted brand tones — enough differentiation to scan,
// no traffic-light loudness.

function statusChipProps(s: QuestionStatus) {
  if (s === 'Open') return { color: 'info' as const, variant: 'outlined' as const };
  return { color: 'success' as const, variant: 'outlined' as const };
}

// Workflow stage badges: monochrome outlined for everywhere. The stage value
// already carries semantic weight; loud color would compete with status.
const STAGE_CHIP_PROPS = {
  color: 'default' as const,
  variant: 'outlined' as const,
};

// ── HaloSelect-equivalent styling for MUI Selects ────────────────────────
// HaloSelect (the Halo wrapper) is closed — its options-only API doesn't
// let us inject Divider children or custom MenuItem content. We mirror
// HaloSelect's exact sx here and apply it to the underlying MUI Select so
// the result is visually identical to Halo's component while still
// allowing custom menu content (avatars, chips, dividers).
const HALO_SELECT_SX = (theme: any) => ({
  bgcolor: 'background.paper',
  minHeight: '36px',
  borderRadius: `${theme.shape.borderRadius}px`,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: alpha(moondust[900], 0.23),
    borderRadius: `${theme.shape.borderRadius}px`,
  },
  '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
    borderColor: 'text.primary',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: alpha(moondust[900], 0.5),
    borderWidth: '2px',
  },
  '& .MuiSelect-select': {
    fontFamily: theme.typography.fontFamily,
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: '24px',
    letterSpacing: '0.15px',
    color: 'text.primary',
    py: '6px',
    pl: '8px',
    pr: '32px !important',
  },
  // Chevron positioning — parent-scoped selector beats MUI's default
  // `.MuiSelect-icon { top: calc(50% - .5em) }` on specificity.
  '& .MuiSelect-icon': {
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    transition: 'transform 200ms ease',
    color: 'text.secondary',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
  },
  '& .MuiSelect-iconOpen': {
    transform: 'translateY(-50%) rotate(180deg)',
  },
});

const HALO_SELECT_MENU_PROPS = {
  PaperProps: {
    elevation: 0,
    sx: (theme: any) => ({
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: `${theme.shape.borderRadius}px`,
      mt: '2px',
      maxHeight: 360,
      '& .MuiList-root': { pt: '4px', pb: '8px' },
      '& .MuiMenuItem-root': {
        fontFamily: theme.typography.fontFamily,
        fontSize: '0.875rem',
        fontWeight: 400,
        lineHeight: '24px',
        letterSpacing: '0.17px',
        color: 'text.primary',
        px: '16px',
        py: '8px',
        '&:hover': { bgcolor: 'action.hover' },
        '&.Mui-selected': {
          bgcolor: 'action.selected',
          '&:hover': { bgcolor: 'divider' },
        },
      },
    }),
  },
};

// Leaf chevron component — positioning + rotation are handled by the
// parent's HALO_SELECT_SX rule (`& .MuiSelect-icon { ... }`), where
// descendant specificity reliably beats MUI's default styles.
function ChevronDownIcon(props: { className?: string }) {
  return (
    <Box component="span" className={props.className} sx={{ pointerEvents: 'none' }}>
      <FontAwesomeIcon icon={faChevronDown} />
    </Box>
  );
}

// ── Sort & filter state types ──────────────────────────────────────────────

type TableMode = 'buyer' | 'faq';

type BuyerSortKey =
  | 'default'
  | 'attention'
  | 'description'
  | 'buyer'
  | 'stage'
  | 'status'
  | 'responses'
  | 'lastActivity'
  | 'assignee';
interface BuyerSortState {
  key: BuyerSortKey;
  dir: 'asc' | 'desc';
}
const DEFAULT_BUYER_SORT: BuyerSortState = { key: 'default', dir: 'asc' };

type FaqSortKey = 'question' | 'stage' | 'createdAt' | 'viewerCount' | 'reporter';
interface FaqSortState {
  key: FaqSortKey;
  dir: 'asc' | 'desc';
}
const DEFAULT_FAQ_SORT: FaqSortState = { key: 'createdAt', dir: 'desc' };

interface BuyerFilters {
  search: string;
  attention: Set<'true' | 'false'>;
  buyers: Set<string>;
  stages: Set<WorkflowStage>; // workflow stage the question was posed at
  status: Set<QuestionStatus>;
  assignees: Set<string>; // user id or 'unassigned'
}
const DEFAULT_BUYER_FILTERS = (): BuyerFilters => ({
  search: '',
  attention: new Set(),
  buyers: new Set(),
  stages: new Set(),
  status: new Set<QuestionStatus>(['Open']),
  assignees: new Set<string>([CURRENT_USER_ID, 'unassigned']),
});

interface FaqFilters {
  search: string;
  stages: Set<WorkflowStage>;
  reporters: Set<string>;
}
const DEFAULT_FAQ_FILTERS = (): FaqFilters => ({
  search: '',
  stages: new Set(),
  reporters: new Set(),
});

// ── Static option lists ────────────────────────────────────────────────────

const ATTENTION_OPTIONS = [
  { value: 'true', label: 'Requires attention' },
  { value: 'false', label: "Doesn't require attention" },
] as const;

const STATUS_OPTIONS: QuestionStatus[] = ['Open', 'Closed'];

const SELLERS = USERS.filter((u) => u.team === 'seller');

// Buyer filter dropdown: alphabetical by company name.
const SORTED_BUYERS = [...BUYERS].sort((a, b) => a.name.localeCompare(b.name));

// Assignee filter dropdown order:
//   current user → divider → Unassigned → divider → rest alphabetical.
// Sentinel string 'divider' is filtered before mapping to items; the
// FilterListMenu re-injects a <Divider /> after current user and after
// 'unassigned' via its `dividerAfter` prop.
const ASSIGNEE_FILTER_ORDERED_IDS: string[] = [
  CURRENT_USER_ID,
  'divider',
  'unassigned',
  'divider',
  ...SELLERS.filter((u) => u.id !== CURRENT_USER_ID)
    .sort((a, b) => userFullName(a).localeCompare(userFullName(b)))
    .map((u) => u.id),
];
const REPORTER_OPTIONS = [
  CURRENT_USER_ID,
  ...SELLERS.filter((u) => u.id !== CURRENT_USER_ID)
    .map((u) => u.id)
    .sort((a, b) => {
      const ua = SELLERS.find((u) => u.id === a)!;
      const ub = SELLERS.find((u) => u.id === b)!;
      return userFullName(ua).localeCompare(userFullName(ub));
    }),
];

// ── Main page ─────────────────────────────────────────────────────────────

interface MainProps {
  onAttentionCountChange?: (count: number) => void;
}

export default function QandA({ onAttentionCountChange }: MainProps) {
  const theme = useTheme();

  const [mode, setMode] = useState<TableMode>('buyer');
  const [questions, setQuestions] = useState<BuyerQuestion[]>(SEED_BUYER_QUESTIONS_DATA);
  const [faqs, setFaqs] = useState<FAQ[]>(SEED_FAQS_DATA);

  const [buyerFilters, setBuyerFilters] = useState<BuyerFilters>(DEFAULT_BUYER_FILTERS);
  const [faqFilters, setFaqFilters] = useState<FaqFilters>(DEFAULT_FAQ_FILTERS);

  const [buyerSort, setBuyerSort] = useState<BuyerSortState>(DEFAULT_BUYER_SORT);
  const [faqSort, setFaqSort] = useState<FaqSortState>(DEFAULT_FAQ_SORT);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [panelQuestionId, setPanelQuestionId] = useState<string | null>(null);
  const [panelFaqId, setPanelFaqId] = useState<string | null>(null);
  const [panelDraftFaq, setPanelDraftFaq] = useState<FAQ | null>(null);
  // When non-null, the FAQ / Buyer-question panel splits and shows the
  // attachment viewer on the right. The drawer also forces full-width
  // while viewing. Each panel uses its own state since only one is open
  // at a time.
  const [viewingAttachmentId, setViewingAttachmentId] = useState<string | null>(null);
  const [viewingBuyerAttachmentId, setViewingBuyerAttachmentId] = useState<string | null>(null);
  const [addingFaq, setAddingFaq] = useState(false);
  const [addingFaqFull, setAddingFaqFull] = useState(false);
  // Drafted attachments + current viewer attachment for the Add-FAQ drawer.
  // Lifted to the parent so the drawer width can react to attachment-open
  // and fullscreen state in exactly the same way as the buyer-question
  // and FAQ-edit drawers.
  const [newFaqAttachments, setNewFaqAttachments] = useState<Attachment[]>([]);
  const [viewingNewFaqAttachmentId, setViewingNewFaqAttachmentId] = useState<
    string | null
  >(null);
  const [panelFull, setPanelFull] = useState(false);

  // Filter dropdown anchors — one per filter
  const [attAnchor, setAttAnchor] = useState<HTMLElement | null>(null);
  const [buyerAnchor, setBuyerAnchor] = useState<HTMLElement | null>(null);
  const [buyerStageAnchor, setBuyerStageAnchor] = useState<HTMLElement | null>(null);
  const [statusAnchor, setStatusAnchor] = useState<HTMLElement | null>(null);
  const [assigneeAnchor, setAssigneeAnchor] = useState<HTMLElement | null>(null);
  const [stageAnchor, setStageAnchor] = useState<HTMLElement | null>(null);
  const [reporterAnchor, setReporterAnchor] = useState<HTMLElement | null>(null);

  const [snack, setSnack] = useState<{ msg: string; action?: string; undo?: () => void } | null>(
    null,
  );

  // ── Filter + sort pipelines ───────────────────────────────────────────────
  const visibleQuestions = useMemo(() => {
    let rows = questions;
    if (buyerFilters.search.trim()) {
      const q = buyerFilters.search.trim().toLowerCase();
      rows = rows.filter((r) => r.description.toLowerCase().includes(q));
    }
    if (buyerFilters.attention.size > 0) {
      rows = rows.filter((r) =>
        buyerFilters.attention.has(r.requiresAttention ? 'true' : 'false'),
      );
    }
    if (buyerFilters.buyers.size > 0) {
      rows = rows.filter((r) => buyerFilters.buyers.has(r.buyerId));
    }
    if (buyerFilters.stages.size > 0) {
      rows = rows.filter((r) => buyerFilters.stages.has(r.buyerStageAtReport));
    }
    if (buyerFilters.status.size > 0) {
      rows = rows.filter((r) => buyerFilters.status.has(r.status));
    }
    if (buyerFilters.assignees.size > 0) {
      rows = rows.filter((r) =>
        buyerFilters.assignees.has(r.assigneeId ?? 'unassigned'),
      );
    }
    return [...rows].sort((a, b) => sortBuyerRows(a, b, buyerSort));
  }, [questions, buyerFilters, buyerSort]);

  const visibleFaqs = useMemo(() => {
    let rows = faqs;
    if (faqFilters.search.trim()) {
      const q = faqFilters.search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.question.toLowerCase().includes(q) || r.answer.toLowerCase().includes(q),
      );
    }
    if (faqFilters.stages.size > 0) {
      rows = rows.filter((r) => faqFilters.stages.has(r.stage));
    }
    if (faqFilters.reporters.size > 0) {
      rows = rows.filter((r) => faqFilters.reporters.has(r.reporterId));
    }
    return [...rows].sort((a, b) => sortFaqRows(a, b, faqSort));
  }, [faqs, faqFilters, faqSort]);

  // Header stats
  const totalQuestions = questions.length;
  const attentionCount = attentionAvailableCount(questions);
  const openCount = questions.filter((q) => q.status === 'Open').length;
  const faqCount = faqs.length;

  useEffect(() => {
    onAttentionCountChange?.(attentionCount);
  }, [attentionCount, onAttentionCountChange]);

  // ── Sort handlers ─────────────────────────────────────────────────────────
  function clickBuyerHeader(key: Exclude<BuyerSortKey, 'default'>) {
    setBuyerSort((cur) => {
      if (cur.key === key) {
        return { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' };
      }
      const desc: Array<typeof key> = ['attention', 'responses', 'lastActivity'];
      return { key, dir: desc.includes(key) ? 'desc' : 'asc' };
    });
  }
  function clickFaqHeader(key: FaqSortKey) {
    setFaqSort((cur) => {
      if (cur.key === key) {
        return { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' };
      }
      const desc: FaqSortKey[] = ['createdAt', 'viewerCount'];
      return { key, dir: desc.includes(key) ? 'desc' : 'asc' };
    });
  }

  // ── Filter toggles ────────────────────────────────────────────────────────
  function toggleSetValue<T extends string>(set: Set<T>, value: T): Set<T> {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  }

  function clearAllBuyerFilters() {
    // Clear to a fully unfiltered state — same as Buyer Sourcing's behaviour.
    // Defaults (Status=Open, Assignee=me/Unassigned) only apply on first
    // load via DEFAULT_BUYER_FILTERS; once the user clears, nothing filters
    // the table.
    setBuyerFilters({
      search: '',
      attention: new Set(),
      buyers: new Set(),
      stages: new Set(),
      status: new Set(),
      assignees: new Set(),
    });
  }
  function clearAllFaqFilters() {
    setFaqFilters(DEFAULT_FAQ_FILTERS());
  }

  // Visible only when at least one filter is actively narrowing the table —
  // mirrors Buyer Sourcing's `anyFilter` semantics.
  const anyBuyerFilter =
    !!buyerFilters.search ||
    buyerFilters.attention.size > 0 ||
    buyerFilters.buyers.size > 0 ||
    buyerFilters.stages.size > 0 ||
    buyerFilters.status.size > 0 ||
    buyerFilters.assignees.size > 0;

  const anyFaqFilter =
    !!faqFilters.search || faqFilters.stages.size > 0 || faqFilters.reporters.size > 0;

  // ── Mode switching — clear selection when leaving buyer table ────────────
  function changeMode(next: TableMode) {
    if (next === mode) return;
    setMode(next);
    setSelected(new Set());
  }

  // ── Selection ─────────────────────────────────────────────────────────────
  const visibleIds = visibleQuestions.map((q) => q.id);
  const selectedVisible = visibleIds.filter((id) => selected.has(id));
  const allSelected =
    mode === 'buyer' && visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  const someSelected = mode === 'buyer' && selectedVisible.length > 0 && !allSelected;

  function toggleRowSelect(id: string) {
    setSelected((cur) => toggleSetValue(cur, id));
  }
  function toggleAll() {
    setSelected((cur) => {
      const next = new Set(cur);
      if (allSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────
  function patchQuestion(id: string, patch: Partial<BuyerQuestion>) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  }
  function patchQuestions(ids: string[], patch: Partial<BuyerQuestion>) {
    const idSet = new Set(ids);
    setQuestions((prev) => prev.map((q) => (idSet.has(q.id) ? { ...q, ...patch } : q)));
  }
  function patchFaq(id: string, patch: Partial<FAQ>) {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function openQuestionPanel(q: BuyerQuestion) {
    setPanelQuestionId(q.id);
  }
  function closeQuestionPanel() {
    setPanelQuestionId(null);
    setPanelFull(false);
    setViewingBuyerAttachmentId(null);
  }
  function openFaqPanel(f: FAQ) {
    setPanelFaqId(f.id);
    setPanelDraftFaq(f);
  }
  function closeFaqPanel() {
    setPanelFaqId(null);
    setPanelDraftFaq(null);
    setPanelFull(false);
    setViewingAttachmentId(null);
  }

  const currentPanelQuestion = panelQuestionId
    ? questions.find((q) => q.id === panelQuestionId) ?? null
    : null;

  function toggleQuestionStatus(q: BuyerQuestion) {
    const next: QuestionStatus = q.status === 'Open' ? 'Closed' : 'Open';
    const ts = new Date().toISOString();
    patchQuestion(q.id, {
      status: next,
      lastActivityAt: ts,
      requiresAttention: next === 'Open' ? q.requiresAttention : false,
    });
    setSnack({ msg: next === 'Closed' ? 'Question closed' : 'Question reopened' });
  }

  function sendResponse(q: BuyerQuestion, body: string, attachments: Attachment[]) {
    const entry: ThreadEntry = {
      id: `t-${q.id}-${q.thread.length + 1}`,
      authorId: CURRENT_USER_ID,
      authorTeam: 'seller',
      body,
      attachments: attachments.length > 0 ? attachments : undefined,
      submittedAt: new Date().toISOString(),
    };
    patchQuestion(q.id, {
      thread: [entry, ...q.thread],
      lastActivityAt: entry.submittedAt,
      requiresAttention: false,
    });
    setSnack({ msg: 'Response sent to buyer' });
  }

  const currentPanelFaq = panelFaqId
    ? faqs.find((f) => f.id === panelFaqId) ?? null
    : null;
  const faqPanelHasEdits =
    !!panelDraftFaq &&
    !!currentPanelFaq &&
    JSON.stringify(panelDraftFaq) !== JSON.stringify(currentPanelFaq);

  function saveFaqPanel() {
    if (!panelFaqId || !panelDraftFaq) return;
    patchFaq(panelFaqId, panelDraftFaq);
    setSnack({ msg: 'FAQ updated' });
  }

  function createFaq(faq: Omit<FAQ, 'id' | 'createdAt' | 'reporterId' | 'viewerCount'>) {
    const created: FAQ = {
      ...faq,
      id: `f-${faqs.length + 1}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      reporterId: CURRENT_USER_ID,
      viewerCount: 0,
    };
    setFaqs((prev) => [created, ...prev]);
    setSnack({ msg: 'FAQ added' });
  }

  // ── Bulk operations ───────────────────────────────────────────────────────
  function bulkSetStatus(status: QuestionStatus) {
    const ids = [...selected].filter((id) => visibleIds.includes(id));
    if (!ids.length) return;
    patchQuestions(ids, { status });
    setSelected(new Set());
    setSnack({
      msg: `${ids.length} question${ids.length === 1 ? '' : 's'} marked ${status.toLowerCase()}`,
    });
  }
  function bulkSetAssignee(assigneeId: string | null) {
    const ids = [...selected].filter((id) => visibleIds.includes(id));
    if (!ids.length) return;
    patchQuestions(ids, { assigneeId });
    setSelected(new Set());
    setSnack({
      msg: `${ids.length} question${ids.length === 1 ? '' : 's'} reassigned`,
    });
  }

  // Outlined-button sx for the dark bulk-action bar — extracted so the four
  // buttons share one definition instead of repeating the same alpha() calls.
  const bulkBarOutlinedSx = {
    color: 'common.white',
    borderColor: alpha(theme.palette.common.white, 0.4),
    '&:hover': {
      borderColor: 'common.white',
      bgcolor: alpha(theme.palette.common.white, 0.08),
    },
  } as const;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        bgcolor: 'background.default',
      }}
    >
      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 4, pt: 2.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={3}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 400,
                letterSpacing: 0.4,
                color: 'text.secondary',
                mb: 0.5,
              }}
            >
              Q&amp;A
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontSize: 24,
                fontWeight: 600,
                lineHeight: 1.334,
                color: 'text.primary',
                m: 0,
              }}
            >
              Helios Climate Systems
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mt: 1, flexWrap: 'wrap', color: 'text.secondary' }}
            >
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>
                  {totalQuestions}
                </Box>{' '}
                buyer questions
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>
                ·
              </Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>
                  {openCount}
                </Box>{' '}
                open
              </Typography>
              <Typography variant="body2" sx={{ color: 'divider' }}>
                ·
              </Typography>
              <Typography variant="body2">
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 400 }}>
                  {faqCount}
                </Box>{' '}
                FAQs
              </Typography>
              {attentionCount > 0 && (
                <>
                  <Typography variant="body2" sx={{ color: 'divider' }}>
                    ·
                  </Typography>
                  <HaloChip
                    color="warning"
                    label={`${attentionCount} require attention`}
                    onClick={() => {
                      // Clear all other filters, then constrain to the
                      // exact set the badge counts: every open question
                      // that requires attention, regardless of assignee,
                      // so the filtered table tally matches the chip.
                      setBuyerFilters({
                        search: '',
                        attention: new Set(['true']),
                        buyers: new Set(),
                        stages: new Set(),
                        status: new Set<QuestionStatus>(['Open']),
                        assignees: new Set<string>(),
                      });
                      setMode('buyer');
                      setSnack({
                        msg: `Filtered to ${attentionCount} questions requiring attention`,
                      });
                    }}
                    sx={{ cursor: 'pointer', height: 28, fontSize: 13 }}
                  />
                </>
              )}
            </Stack>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />}
              onClick={() => setSnack({ msg: 'Exported to Excel' })}
            >
              Export to Excel
            </Button>
            {mode === 'faq' && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
                onClick={() => setAddingFaq(true)}
              >
                Add FAQ
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* ── MODE TABS ──────────────────────────────────────────────────── */}
      <Box sx={{ flexShrink: 0, px: 4, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={mode}
          onChange={(_, v: TableMode) => changeMode(v)}
          sx={{ '& .MuiTab-root': { textTransform: 'none', fontSize: 14, minHeight: 48 } }}
        >
          <Tab value="buyer" label={`Buyer questions (${totalQuestions})`} />
          <Tab value="faq" label={`FAQs (${faqCount})`} />
        </Tabs>
      </Box>

      {/* ── FILTER ROW ─────────────────────────────────────────────────── */}
      {mode === 'buyer' ? (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ flexShrink: 0, px: 4, py: 2, flexWrap: 'wrap', gap: 1 }}
        >
          <HaloTextField
            placeholder="Search questions"
            value={buyerFilters.search}
            onChange={(v) => setBuyerFilters((f) => ({ ...f, search: v }))}
            sx={{ width: 320 }}
            startAdornment={
              <Box sx={{ color: 'text.secondary', display: 'flex', mr: 1 }}>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </Box>
            }
            endAdornment={
              buyerFilters.search ? (
                <IconButton
                  size="small"
                  onClick={() => setBuyerFilters((f) => ({ ...f, search: '' }))}
                  sx={{ color: 'text.secondary' }}
                >
                  <FontAwesomeIcon icon={faXmark} size="xs" />
                </IconButton>
              ) : undefined
            }
          />
          <FilterButton
            label="Attention"
            count={buyerFilters.attention.size}
            onClick={(e) => setAttAnchor(e.currentTarget)}
          />
          <FilterButton
            label="Buyer"
            count={buyerFilters.buyers.size}
            onClick={(e) => setBuyerAnchor(e.currentTarget)}
          />
          <FilterButton
            label="Stage"
            count={buyerFilters.stages.size}
            onClick={(e) => setBuyerStageAnchor(e.currentTarget)}
          />
          <FilterButton
            label="Status"
            count={buyerFilters.status.size}
            onClick={(e) => setStatusAnchor(e.currentTarget)}
          />
          <FilterButton
            label="Assigned to"
            count={buyerFilters.assignees.size}
            onClick={(e) => setAssigneeAnchor(e.currentTarget)}
          />
          <Box sx={{ flex: 1 }} />
          {anyBuyerFilter && (
            <Button
              variant="text"
              color="inherit"
              startIcon={<FontAwesomeIcon icon={faXmark} />}
              onClick={clearAllBuyerFilters}
            >
              Clear Filters
            </Button>
          )}
        </Stack>
      ) : (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ flexShrink: 0, px: 4, py: 2, flexWrap: 'wrap', gap: 1 }}
        >
          <HaloTextField
            placeholder="Search FAQs"
            value={faqFilters.search}
            onChange={(v) => setFaqFilters((f) => ({ ...f, search: v }))}
            sx={{ width: 320 }}
            startAdornment={
              <Box sx={{ color: 'text.secondary', display: 'flex', mr: 1 }}>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </Box>
            }
            endAdornment={
              faqFilters.search ? (
                <IconButton
                  size="small"
                  onClick={() => setFaqFilters((f) => ({ ...f, search: '' }))}
                  sx={{ color: 'text.secondary' }}
                >
                  <FontAwesomeIcon icon={faXmark} size="xs" />
                </IconButton>
              ) : undefined
            }
          />
          <FilterButton
            label="Stage"
            count={faqFilters.stages.size}
            onClick={(e) => setStageAnchor(e.currentTarget)}
          />
          <FilterButton
            label="Author"
            count={faqFilters.reporters.size}
            onClick={(e) => setReporterAnchor(e.currentTarget)}
          />
          <Box sx={{ flex: 1 }} />
          {anyFaqFilter && (
            <Button
              variant="text"
              color="inherit"
              startIcon={<FontAwesomeIcon icon={faXmark} />}
              onClick={clearAllFaqFilters}
            >
              Clear Filters
            </Button>
          )}
        </Stack>
      )}

      {/* ── FILTER MENUS ───────────────────────────────────────────────── */}
      <FilterListMenu
        anchorEl={attAnchor}
        onClose={() => setAttAnchor(null)}
        items={ATTENTION_OPTIONS.map((o) => ({
          value: o.value,
          label: o.label,
          count: questions.filter((q) => (q.requiresAttention ? 'true' : 'false') === o.value)
            .length,
        }))}
        selected={buyerFilters.attention}
        onToggle={(v) =>
          setBuyerFilters((f) => ({
            ...f,
            attention: toggleSetValue(f.attention, v as 'true' | 'false'),
          }))
        }
        onClear={() => setBuyerFilters((f) => ({ ...f, attention: new Set() }))}
      />
      <FilterListMenu
        anchorEl={buyerAnchor}
        onClose={() => setBuyerAnchor(null)}
        items={SORTED_BUYERS.map((b) => ({
          value: b.id,
          label: b.name,
          count: questions.filter((q) => q.buyerId === b.id).length,
        }))}
        selected={buyerFilters.buyers}
        onToggle={(v) =>
          setBuyerFilters((f) => ({ ...f, buyers: toggleSetValue(f.buyers, v) }))
        }
        onClear={() => setBuyerFilters((f) => ({ ...f, buyers: new Set() }))}
      />
      <FilterListMenu
        anchorEl={buyerStageAnchor}
        onClose={() => setBuyerStageAnchor(null)}
        items={WORKFLOW_STAGES.map((s) => ({
          value: s,
          label: s,
          count: questions.filter((q) => q.buyerStageAtReport === s).length,
        }))}
        selected={buyerFilters.stages}
        onToggle={(v) =>
          setBuyerFilters((f) => ({
            ...f,
            stages: toggleSetValue(f.stages, v as WorkflowStage),
          }))
        }
        onClear={() => setBuyerFilters((f) => ({ ...f, stages: new Set() }))}
      />
      <FilterListMenu
        anchorEl={statusAnchor}
        onClose={() => setStatusAnchor(null)}
        items={STATUS_OPTIONS.map((s) => ({
          value: s,
          label: s,
          count: questions.filter((q) => q.status === s).length,
        }))}
        selected={buyerFilters.status}
        onToggle={(v) =>
          setBuyerFilters((f) => ({
            ...f,
            status: toggleSetValue(f.status, v as QuestionStatus),
          }))
        }
        onClear={() => setBuyerFilters((f) => ({ ...f, status: new Set() }))}
      />
      <FilterListMenu
        anchorEl={assigneeAnchor}
        onClose={() => setAssigneeAnchor(null)}
        items={ASSIGNEE_FILTER_ORDERED_IDS.filter((id) => id !== 'divider').map(
          (id) => {
            if (id === 'unassigned') {
              return {
                value: 'unassigned',
                label: 'Unassigned',
                count: questions.filter((q) => q.assigneeId === null).length,
              };
            }
            const u = SELLERS.find((u) => u.id === id)!;
            return {
              value: id,
              label:
                id === CURRENT_USER_ID
                  ? `${userFullName(u)} (you)`
                  : userFullName(u),
              count: questions.filter((q) => q.assigneeId === id).length,
            };
          },
        )}
        dividerAfter={[CURRENT_USER_ID, 'unassigned']}
        selected={buyerFilters.assignees}
        onToggle={(v) =>
          setBuyerFilters((f) => ({ ...f, assignees: toggleSetValue(f.assignees, v) }))
        }
        onClear={() => setBuyerFilters((f) => ({ ...f, assignees: new Set() }))}
      />
      <FilterListMenu
        anchorEl={stageAnchor}
        onClose={() => setStageAnchor(null)}
        items={WORKFLOW_STAGES.map((s) => ({
          value: s,
          label: s,
          count: faqs.filter((f) => f.stage === s).length,
        }))}
        selected={faqFilters.stages}
        onToggle={(v) =>
          setFaqFilters((f) => ({
            ...f,
            stages: toggleSetValue(f.stages, v as WorkflowStage),
          }))
        }
        onClear={() => setFaqFilters((f) => ({ ...f, stages: new Set() }))}
      />
      <FilterListMenu
        anchorEl={reporterAnchor}
        onClose={() => setReporterAnchor(null)}
        items={REPORTER_OPTIONS.map((id) => {
          const u = SELLERS.find((u) => u.id === id)!;
          return {
            value: id,
            label:
              id === CURRENT_USER_ID
                ? `${userFullName(u)} (you)`
                : userFullName(u),
            count: faqs.filter((f) => f.reporterId === id).length,
          };
        })}
        dividerAfter={[CURRENT_USER_ID]}
        selected={faqFilters.reporters}
        onToggle={(v) =>
          setFaqFilters((f) => ({ ...f, reporters: toggleSetValue(f.reporters, v) }))
        }
        onClear={() => setFaqFilters((f) => ({ ...f, reporters: new Set() }))}
      />

      {/* ── BULK ACTION BAR ────────────────────────────────────────────── */}
      <Box
        sx={{
          flexShrink: 0,
          overflow: 'hidden',
          maxHeight: mode === 'buyer' && selectedVisible.length > 0 ? 52 : 0,
          transition: 'max-height 200ms ease-out',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 4, height: 52 }}>
          <Typography variant="body2" sx={{ fontWeight: 400 }}>
            {selectedVisible.length} {selectedVisible.length === 1 ? 'question' : 'questions'}{' '}
            selected
          </Typography>
          <Stack direction="row" spacing={1}>
            <HaloButton size="small" variant="outlined" sx={bulkBarOutlinedSx} onClick={() => bulkSetStatus('Closed')}>
              Close
            </HaloButton>
            <HaloButton size="small" variant="outlined" sx={bulkBarOutlinedSx} onClick={() => bulkSetStatus('Open')}>
              Reopen
            </HaloButton>
            <HaloButton size="small" variant="outlined" sx={bulkBarOutlinedSx} onClick={() => bulkSetAssignee(CURRENT_USER_ID)}>
              Assign to me
            </HaloButton>
            <HaloButton size="small" variant="outlined" sx={bulkBarOutlinedSx} onClick={() => bulkSetAssignee(null)}>
              Unassign
            </HaloButton>
          </Stack>
          <Box sx={{ flex: 1 }} />
          <HaloButton
            size="small"
            onClick={() => setSelected(new Set())}
            sx={{ color: 'common.white' }}
          >
            Clear selection
          </HaloButton>
        </Stack>
      </Box>

      {/* ── TABLE BODY ─────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflow: 'auto', bgcolor: 'background.default' }}>
        {mode === 'buyer' ? (
          <BuyerTable
            rows={visibleQuestions}
            sort={buyerSort}
            onSort={clickBuyerHeader}
            allSelected={allSelected}
            someSelected={someSelected}
            onToggleAll={toggleAll}
            selected={selected}
            onToggleRow={toggleRowSelect}
            onOpenRow={openQuestionPanel}
          />
        ) : (
          <FaqTable
            rows={visibleFaqs}
            sort={faqSort}
            onSort={clickFaqHeader}
            onOpenRow={openFaqPanel}
          />
        )}
      </Box>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{
          flexShrink: 0,
          px: 4,
          py: 1.25,
          borderTop: 1,
          borderColor: 'divider',
          fontSize: 13,
          color: 'text.secondary',
        }}
      >
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          {mode === 'buyer'
            ? `${visibleQuestions.length} of ${totalQuestions} questions shown`
            : `${visibleFaqs.length} of ${faqCount} FAQs shown`}
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 13 }}>
          {mode === 'buyer' ? buyerSortLabel(buyerSort) : faqSortLabel(faqSort)}
        </Typography>
      </Stack>

      {/* ── BUYER QUESTION DRAWER ──────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!currentPanelQuestion}
        onClose={closeQuestionPanel}
        PaperProps={{
          sx: {
            width:
              panelFull || viewingBuyerAttachmentId !== null ? '100vw' : 720,
            maxWidth: '100vw',
            transition: 'width 220ms ease-out',
          },
        }}
      >
        {currentPanelQuestion && (
          <BuyerQuestionPanel
            question={currentPanelQuestion}
            fullscreen={panelFull}
            onToggleFullscreen={() => setPanelFull((v) => !v)}
            onClose={closeQuestionPanel}
            onToggleStatus={() => toggleQuestionStatus(currentPanelQuestion)}
            onSendResponse={(body, attachments) =>
              sendResponse(currentPanelQuestion, body, attachments)
            }
            onUpdateQuestion={(patch) =>
              patchQuestion(currentPanelQuestion.id, patch)
            }
            viewingAttachmentId={viewingBuyerAttachmentId}
            onViewAttachment={setViewingBuyerAttachmentId}
          />
        )}
      </Drawer>

      {/* ── FAQ DRAWER ─────────────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={!!currentPanelFaq}
        onClose={closeFaqPanel}
        PaperProps={{
          sx: {
            width: panelFull || viewingAttachmentId !== null ? '100vw' : 720,
            maxWidth: '100vw',
            transition: 'width 220ms ease-out',
          },
        }}
      >
        {currentPanelFaq && panelDraftFaq && (
          <FaqPanel
            faq={currentPanelFaq}
            draft={panelDraftFaq}
            onChange={setPanelDraftFaq}
            fullscreen={panelFull}
            onToggleFullscreen={() => setPanelFull((v) => !v)}
            onClose={closeFaqPanel}
            hasEdits={faqPanelHasEdits}
            onSave={saveFaqPanel}
            viewingAttachmentId={viewingAttachmentId}
            onViewAttachment={setViewingAttachmentId}
          />
        )}
      </Drawer>

      {/* ── ADD FAQ DRAWER ─────────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={addingFaq}
        onClose={() => {
          setAddingFaq(false);
          setAddingFaqFull(false);
          setNewFaqAttachments([]);
          setViewingNewFaqAttachmentId(null);
        }}
        PaperProps={{
          sx: {
            width:
              addingFaqFull || viewingNewFaqAttachmentId !== null
                ? '100vw'
                : 720,
            maxWidth: '100vw',
            transition: 'width 220ms ease-out',
          },
        }}
      >
        {addingFaq && (
          <AddFaqPanel
            fullscreen={addingFaqFull}
            onToggleFullscreen={() => setAddingFaqFull((v) => !v)}
            attachments={newFaqAttachments}
            onAttachmentsChange={setNewFaqAttachments}
            viewingAttachmentId={viewingNewFaqAttachmentId}
            onViewAttachment={setViewingNewFaqAttachmentId}
            onCancel={() => {
              setAddingFaq(false);
              setAddingFaqFull(false);
              setNewFaqAttachments([]);
              setViewingNewFaqAttachmentId(null);
            }}
            onSave={(faq) => {
              createFaq(faq);
              setAddingFaq(false);
              setAddingFaqFull(false);
              setNewFaqAttachments([]);
              setViewingNewFaqAttachmentId(null);
            }}
          />
        )}
      </Drawer>

      {/* ── SNACKBAR ───────────────────────────────────────────────────── */}
      <HaloSnackbar
        open={!!snack}
        onClose={() => setSnack(null)}
        message={snack?.msg ?? ''}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

// ── BUYER TABLE ────────────────────────────────────────────────────────────

interface BuyerTableProps {
  rows: BuyerQuestion[];
  sort: BuyerSortState;
  onSort: (k: Exclude<BuyerSortKey, 'default'>) => void;
  allSelected: boolean;
  someSelected: boolean;
  onToggleAll: () => void;
  selected: Set<string>;
  onToggleRow: (id: string) => void;
  onOpenRow: (q: BuyerQuestion) => void;
}
function BuyerTable({
  rows,
  sort,
  onSort,
  allSelected,
  someSelected,
  onToggleAll,
  selected,
  onToggleRow,
  onOpenRow,
}: BuyerTableProps) {
  if (rows.length === 0) {
    return <EmptyTable message="No questions match these filters" />;
  }
  return (
    <Table
      size="small"
      stickyHeader
      sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}
    >
      <TableHead>
        <TableRow>
          <TableCell padding="checkbox" sx={{ pl: 3, bgcolor: 'background.default' }}>
            <Checkbox
              size="small"
              checked={allSelected}
              indeterminate={someSelected}
              onChange={onToggleAll}
            />
          </TableCell>
          <SortHeader<Exclude<BuyerSortKey, 'default'>>
            label=""
            k="attention"
            sort={sort}
            onClick={onSort}
            width={48}
            tooltip="Sort by attention flag"
          />
          <SortHeader<Exclude<BuyerSortKey, 'default'>> label="Question" k="description" sort={sort} onClick={onSort} />
          <SortHeader<Exclude<BuyerSortKey, 'default'>> label="Buyer" k="buyer" sort={sort} onClick={onSort} />
          <SortHeader<Exclude<BuyerSortKey, 'default'>> label="Stage" k="stage" sort={sort} onClick={onSort} />
          <SortHeader<Exclude<BuyerSortKey, 'default'>> label="Status" k="status" sort={sort} onClick={onSort} />
          <SortHeader<Exclude<BuyerSortKey, 'default'>>
            label="Responses"
            k="responses"
            sort={sort}
            onClick={onSort}
            align="right"
          />
          <SortHeader<Exclude<BuyerSortKey, 'default'>>
            label="Last activity"
            k="lastActivity"
            sort={sort}
            onClick={onSort}
          />
          <SortHeader<Exclude<BuyerSortKey, 'default'>>
            label="Assignee"
            k="assignee"
            sort={sort}
            onClick={onSort}
            align="center"
          />
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((q) => {
          const buyer = buyerById(q.buyerId);
          const assignee = userById(q.assigneeId);
          const isSel = selected.has(q.id);
          return (
            <TableRow
              key={q.id}
              hover
              selected={isSel}
              onClick={() => onOpenRow(q)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell
                padding="checkbox"
                sx={{ pl: 3 }}
                onClick={(e) => e.stopPropagation()}
              >
                <Checkbox size="small" checked={isSel} onChange={() => onToggleRow(q.id)} />
              </TableCell>
              <TableCell align="center" sx={{ width: 48 }}>
                <AttentionFlag value={q.requiresAttention} />
              </TableCell>
              <TableCell sx={{ maxWidth: 480 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: q.requiresAttention ? 400 : 300,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {q.description}
                </Typography>
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Typography variant="body2" sx={{ fontWeight: 400 }}>
                  {buyer?.name ?? '—'}
                </Typography>
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <HaloChip
                  label={q.buyerStageAtReport}
                  size="small"
                  {...STAGE_CHIP_PROPS}
                  sx={{ height: 22 }}
                />
              </TableCell>
              <TableCell>
                <HaloChip
                  label={q.status}
                  size="small"
                  {...statusChipProps(q.status)}
                  sx={{ height: 22 }}
                />
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', pr: 4 }}>
                {q.thread.length}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {relativeTimeLabel(q.lastActivityAt)}
              </TableCell>
              <TableCell align="center">
                {/* Box wrapper because Avatar is display: flex — text-align
                    on the cell doesn't centre it. */}
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <AssigneeAvatar user={assignee} />
                </Box>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

// ── FAQ TABLE ─────────────────────────────────────────────────────────────

interface FaqTableProps {
  rows: FAQ[];
  sort: FaqSortState;
  onSort: (k: FaqSortKey) => void;
  onOpenRow: (f: FAQ) => void;
}
function FaqTable({ rows, sort, onSort, onOpenRow }: FaqTableProps) {
  if (rows.length === 0) {
    return <EmptyTable message="No FAQs match these filters" />;
  }
  return (
    <Table
      size="small"
      stickyHeader
      sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}
    >
      <TableHead>
        <TableRow>
          <SortHeader<FaqSortKey>
            label="Question"
            k="question"
            sort={sort}
            onClick={onSort}
            paddingLeftPx={24}
          />
          <SortHeader<FaqSortKey> label="Visible from stage" k="stage" sort={sort} onClick={onSort} />
          <SortHeader<FaqSortKey> label="Created" k="createdAt" sort={sort} onClick={onSort} />
          <SortHeader<FaqSortKey>
            label="Viewers"
            k="viewerCount"
            sort={sort}
            onClick={onSort}
            align="right"
          />
          <SortHeader<FaqSortKey>
            label="Author"
            k="reporter"
            sort={sort}
            onClick={onSort}
            align="center"
          />
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((f) => {
          const reporter = userById(f.reporterId);
          return (
            <TableRow key={f.id} hover onClick={() => onOpenRow(f)} sx={{ cursor: 'pointer' }}>
              <TableCell sx={{ pl: 3, maxWidth: 560, color: 'text.primary' }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 400,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.question}
                </Typography>
              </TableCell>
              <TableCell>
                <HaloChip
                  label={f.stage}
                  size="small"
                  {...STAGE_CHIP_PROPS}
                  sx={{ height: 22 }}
                />
              </TableCell>
              <TableCell sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}>
                {relativeTimeLabel(f.createdAt)}
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', pr: 4 }}>
                {f.viewerCount}
              </TableCell>
              <TableCell align="center">
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <AssigneeAvatar user={reporter} />
                </Box>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────

function EmptyTable({ message }: { message: string }) {
  return (
    <Stack alignItems="center" sx={{ py: 10, color: 'text.secondary', textAlign: 'center' }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: 'background.paperAlt',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
        }}
      >
        <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 28 }} />
      </Box>
      <Typography variant="h6" sx={{ color: 'text.primary' }}>
        {message}
      </Typography>
      <Typography variant="body2" sx={{ maxWidth: 360, mt: 0.5 }}>
        Try clearing one or more filters, or adjust your search to see more results.
      </Typography>
    </Stack>
  );
}

// ── Sortable column header (per-prototype convention) ─────────────────────

interface SortHeaderProps<K extends string> {
  label: string;
  k: K;
  sort: { key: K | 'default'; dir: 'asc' | 'desc' };
  onClick: (k: K) => void;
  align?: 'left' | 'center' | 'right';
  width?: number;
  paddingLeftPx?: number;
  tooltip?: string;
}
function SortHeader<K extends string>({
  label,
  k,
  sort,
  onClick,
  align,
  width,
  paddingLeftPx,
  tooltip,
}: SortHeaderProps<K>) {
  const isActive = sort.key === k;
  const content = (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ display: 'inline-flex' }}>
      <span>{label}</span>
      {isActive && (
        <Box component="span" sx={{ fontSize: 12, color: 'text.secondary' }}>
          {sort.dir === 'asc' ? '↑' : '↓'}
        </Box>
      )}
    </Stack>
  );
  return (
    <TableCell
      onClick={() => onClick(k)}
      align={align}
      sx={{
        cursor: 'pointer',
        userSelect: 'none',
        bgcolor: 'background.default',
        color: 'text.primary',
        fontWeight: 600,
        width,
        pl: paddingLeftPx ? `${paddingLeftPx}px` : undefined,
        pr: align === 'right' ? 4 : undefined,
        '&:hover': { color: 'primary.main' },
      }}
    >
      {tooltip ? (
        <Tooltip title={tooltip} arrow placement="top">
          <Box component="span" sx={{ display: 'inline-flex' }}>
            {content}
          </Box>
        </Tooltip>
      ) : (
        content
      )}
    </TableCell>
  );
}

// ── Filter button & menu (BuyerSourcing convention) ───────────────────────

function FilterButton({
  label,
  count,
  onClick,
}: {
  label: string;
  count?: number;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const active = count !== undefined && count > 0;
  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={onClick}
      endIcon={<FontAwesomeIcon icon={faChevronDown} />}
      sx={{
        minWidth: 110,
        justifyContent: 'space-between',
        fontWeight: 300,
        color: 'text.primary',
        borderColor: active ? 'primary.main' : undefined,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <span>{label}</span>
        {active && (
          <HaloChip
            size="small"
            variant="outlined"
            color="primary"
            label={String(count)}
          />
        )}
      </Stack>
    </Button>
  );
}

interface FilterListItem {
  value: string;
  label: string;
  count: number;
}
function FilterListMenu({
  anchorEl,
  onClose,
  items,
  selected,
  onToggle,
  onClear,
  dividerAfter = [],
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  items: FilterListItem[];
  selected: Set<string>;
  onToggle: (v: string) => void;
  onClear: () => void;
  /** Values after which to render a horizontal divider. */
  dividerAfter?: string[];
}) {
  return (
    <HaloMenu anchorEl={anchorEl} open={!!anchorEl} onClose={onClose}>
      <Box sx={{ minWidth: 260, maxHeight: 420, overflowY: 'auto', py: 0.5 }}>
        {items.map((it) => (
          <Box key={it.value}>
            <Box
              onClick={() => onToggle(it.value)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 2,
                py: 1,
                minHeight: 36,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Checkbox size="small" checked={selected.has(it.value)} sx={{ p: 0 }} />
              <Typography variant="body2" sx={{ flex: 1, fontWeight: 300 }}>
                {it.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {it.count}
              </Typography>
            </Box>
            {dividerAfter.includes(it.value) && <Divider sx={{ my: 0.5 }} />}
          </Box>
        ))}
        {selected.size > 0 && (
          <Box sx={{ borderTop: 1, borderColor: 'divider', mt: 0.5, pt: 0.5, px: 1 }}>
            <Button size="small" onClick={onClear} sx={{ color: 'text.primary' }}>
              Clear
            </Button>
          </Box>
        )}
      </Box>
    </HaloMenu>
  );
}

// ── BUYER QUESTION DETAIL PANEL ────────────────────────────────────────────

interface BuyerQuestionPanelProps {
  question: BuyerQuestion;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
  onToggleStatus: () => void;
  onSendResponse: (body: string, attachments: Attachment[]) => void;
  onUpdateQuestion: (patch: Partial<BuyerQuestion>) => void;
  viewingAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}
function BuyerQuestionPanel({
  question,
  fullscreen,
  onToggleFullscreen,
  onClose,
  onToggleStatus,
  onSendResponse,
  onUpdateQuestion,
  viewingAttachmentId,
  onViewAttachment,
}: BuyerQuestionPanelProps) {
  const buyer = buyerById(question.buyerId);
  const contact = userById(question.buyerContactId);
  const [responseBody, setResponseBody] = useState('');
  const [responseAttachments, setResponseAttachments] = useState<Attachment[]>([]);
  const [responseDragOver, setResponseDragOver] = useState(false);
  const [aiDismissed, setAiDismissed] = useState(false);
  // Tracks whether the user clicked "Use this answer" rather than
  // "Dismiss". Once used, the suggestion is consumed — the AI bubble is
  // gone AND the dismiss-restore button never appears.
  const [aiUsed, setAiUsed] = useState(false);
  const canRespond = question.status === 'Open' && question.requiresAttention;

  // Draft state for the assignee + status pickers — committed via the
  // footer Save button. Reset whenever the panel switches to a different
  // question OR whenever the underlying question is patched externally
  // (e.g. the footer Close/Reopen button flips status).
  const [draftAssigneeId, setDraftAssigneeId] = useState<string | null>(
    question.assigneeId,
  );
  const [draftStatus, setDraftStatus] = useState<QuestionStatus>(question.status);
  useEffect(() => {
    setDraftAssigneeId(question.assigneeId);
    setDraftStatus(question.status);
  }, [question.id, question.assigneeId, question.status]);
  const panelHasEdits =
    draftAssigneeId !== question.assigneeId || draftStatus !== question.status;
  function saveQuestionEdits() {
    if (!panelHasEdits) return;
    onUpdateQuestion({ assigneeId: draftAssigneeId, status: draftStatus });
  }

  // Thread display variant — cycled by the recycle button on the original
  // question card. Three options:
  //   • accordion  — collapsible cards, latest-first (the established
  //                  scan-friendly default).
  //   • bubbles    — chat-style, side-aligned by team, chronological.
  //   • transcript — chronological rows with hairline dividers, no chrome.
  const THREAD_VIEWS = ['cards', 'timeline', 'bubbles'] as const;
  type ThreadView = (typeof THREAD_VIEWS)[number];
  const [threadView, setThreadView] = useState<ThreadView>('bubbles');
  const THREAD_VIEW_LABEL: Record<ThreadView, string> = {
    cards: 'Cards view',
    timeline: 'Timeline view',
    bubbles: 'Conversation view',
  };
  function cycleThreadView() {
    const idx = THREAD_VIEWS.indexOf(threadView);
    setThreadView(THREAD_VIEWS[(idx + 1) % THREAD_VIEWS.length]);
  }

  // Mock-add a response attachment (real "search for file" would open a
  // file picker; drag-and-drop would inspect the drop event — for this
  // prototype both paths just generate a credible filename).
  function addResponseAttachment() {
    const n = responseAttachments.length + 1;
    const kinds: AttachmentKind[] = ['pdf', 'word', 'excel', 'ppt'];
    const kind = kinds[(responseAttachments.length + 1) % kinds.length];
    const ext = kind === 'word' ? 'docx' : kind === 'excel' ? 'xlsx' : kind === 'ppt' ? 'pptx' : 'pdf';
    setResponseAttachments((prev) => [
      ...prev,
      {
        id: `a-resp-${Date.now()}-${n}`,
        name: `Response-Attachment-${n}.${ext}`,
        kind,
        sizeKb: 240,
      },
    ]);
  }
  function removeResponseAttachment(id: string) {
    const remaining = responseAttachments.filter((a) => a.id !== id);
    setResponseAttachments(remaining);
    if (viewingAttachmentId === id) {
      // Recompute the flat list with the removed entry gone, then jump
      // the viewer onto the next attachment in panel order (or close it
      // and force fullscreen if nothing else is available).
      const nextAll: Attachment[] = [
        ...(question.attachments ?? []),
        ...remaining,
        ...question.thread.flatMap((e) => e.attachments ?? []),
      ];
      const removedIndex = allAttachments.findIndex((a) => a.id === id);
      if (nextAll.length > 0) {
        const nextIndex = Math.min(removedIndex, nextAll.length - 1);
        onViewAttachment(nextAll[nextIndex].id);
      } else {
        onViewAttachment(null);
        if (!fullscreen) onToggleFullscreen();
      }
    }
  }

  // Flat list of every attachment the viewer can step through, in the
  // order they appear in the panel:
  //   1. Original-question attachments (top of body)
  //   2. Pending response-composer attachments (middle, not yet sent)
  //   3. Thread-entry attachments (bottom, latest first)
  // Pending response attachments live only in component state — they slot
  // into prev / next so the admin can preview before sending.
  const allAttachments: Attachment[] = [
    ...(question.attachments ?? []),
    ...responseAttachments,
    ...question.thread.flatMap((e) => e.attachments ?? []),
  ];
  const viewerIndex = allAttachments.findIndex((a) => a.id === viewingAttachmentId);
  const currentAttachment = viewerIndex >= 0 ? allAttachments[viewerIndex] : null;
  const [zoom, setZoom] = useState(100);
  useEffect(() => {
    setZoom(100);
  }, [viewingAttachmentId]);
  function goPrevAttachment() {
    if (viewerIndex > 0) onViewAttachment(allAttachments[viewerIndex - 1].id);
  }
  function goNextAttachment() {
    if (viewerIndex >= 0 && viewerIndex < allAttachments.length - 1) {
      onViewAttachment(allAttachments[viewerIndex + 1].id);
    }
  }

  // Shared composer internals (textfield + pending attachments + action
  // row). Pulled out so the boxed accordion / transcript variant and the
  // sticky-full-width bubbles variant can share state without duplicating
  // markup.
  const composerInner = canRespond ? (
    <Stack spacing={1.5}>
      {/* Borderless multiline HaloTextField — types directly on the
          surrounding composer background. The composer container owns the
          outer border, so we hide the field's own outline. */}
      <HaloTextField
        value={responseBody}
        onChange={setResponseBody}
        placeholder="Draft a response to the buyer…"
        multiline
        minRows={2}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-root': {
            p: 0,
            bgcolor: 'transparent',
            '& fieldset': { border: 'none' },
            '&:hover fieldset, &.Mui-focused fieldset': { border: 'none' },
          },
          '& .MuiOutlinedInput-input': {
            p: 0,
          },
        }}
      />
      {responseAttachments.length > 0 && (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {responseAttachments.map((a) => (
            <AttachmentChip
              key={a.id}
              attachment={a}
              active={a.id === viewingAttachmentId}
              onClick={() => onViewAttachment(a.id)}
              onRemove={() => removeResponseAttachment(a.id)}
            />
          ))}
        </Stack>
      )}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Button
            size="small"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faPaperclip} style={{ fontSize: 13 }} />}
            onClick={addResponseAttachment}
            sx={{ color: 'text.secondary' }}
          >
            Attach files
          </Button>
          {/* "AI Suggestion" button — only when the user has dismissed the
              AI bubble. Clicking restores the AI suggestion in the chat.
              Subtle one-shot reveal on mount so the button settles into
              position rather than blinking in. */}
          {question.aiSuggestion && aiDismissed && !aiUsed && (
            <Button
              size="small"
              color="inherit"
              onClick={() => {
                // Restore the AI recommendation bubble in the chat —
                // don't populate the textarea.
                setAiDismissed(false);
              }}
              startIcon={
                // Single SVG with both circle + star rendered in the
                // same coordinate space — eliminates CSS-positioning
                // drift. Star path (27-unit viewBox) is scaled by 11/27
                // and translated so its bounding box sits dead-centre
                // in a 16-unit container.
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  style={{ display: 'block', flexShrink: 0 }}
                >
                  <circle cx="8" cy="8" r="8" fill={amber[600]} />
                  <path
                    transform="translate(2.5 2.5) scale(0.40741)"
                    d="M26.82 13.1288C18.18 13.0725 13.9388 8.84252 13.8825 0.191265V0H13.1287V0.191265C13.0725 8.83126 8.83125 13.0725 0.191248 13.1288H0V13.8825H0.191248C8.83125 13.9387 13.0725 18.18 13.1287 26.82V27.0113H13.8825V26.82C13.9388 18.18 18.18 13.9387 26.82 13.8825H27.0112V13.1288H26.82Z"
                    fill="white"
                  />
                </svg>
              }
              sx={{
                color: 'text.secondary',
                textTransform: 'none',
                // Refined entrance — a short horizontal slide from the left
                // (where Attach files sits) plus a soft de-blur and fade,
                // using Material's emphasised-easing curve. Slower than
                // the surrounding microinteractions, deliberately calm.
                animation: 'aiBtnEnter 460ms cubic-bezier(0.2, 0, 0, 1) 1',
                transformOrigin: 'left center',
                '@keyframes aiBtnEnter': {
                  '0%': {
                    opacity: 0,
                    transform: 'translateX(-14px)',
                    filter: 'blur(2px)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'translateX(0)',
                    filter: 'blur(0)',
                  },
                },
              }}
            >
              AI Suggestion
            </Button>
          )}
        </Stack>
        <Button
          variant="contained"
          color="primary"
          disabled={!responseBody.trim()}
          startIcon={<FontAwesomeIcon icon={faPaperPlane} style={{ fontSize: 13 }} />}
          onClick={() => {
            onSendResponse(responseBody.trim(), responseAttachments);
            setResponseBody('');
            setResponseAttachments([]);
          }}
        >
          Send response
        </Button>
      </Stack>
    </Stack>
  ) : null;

  // Boxed composer for Cards / Timeline views. AI suggestion no longer
  // renders here — it lives natively in each thread view. The composer's
  // action row keeps the "AI Suggestion" restore button via composerInner.
  const composerBlock = canRespond ? (
    <Box
      onDragOver={(e) => {
        e.preventDefault();
        setResponseDragOver(true);
      }}
      onDragLeave={() => setResponseDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setResponseDragOver(false);
        addResponseAttachment();
      }}
      sx={{
        p: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        outline: responseDragOver ? '2px dashed' : 'none',
        outlineColor: 'primary.main',
        outlineOffset: -4,
      }}
    >
      {composerInner}
    </Box>
  ) : null;

  // Bare composer for the bubbles view — no SectionTitle, no card chrome,
  // no horizontal inset. The AI suggestion has been moved out of here and
  // into the bubbles thread itself (see ThreadBubblesView).
  const composerBlockBare = canRespond ? (
    <Box
      onDragOver={(e) => {
        e.preventDefault();
        setResponseDragOver(true);
      }}
      onDragLeave={() => setResponseDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setResponseDragOver(false);
        addResponseAttachment();
      }}
      sx={{
        p: 2,
        outline: responseDragOver ? '2px dashed' : 'none',
        outlineColor: 'primary.main',
        outlineOffset: -8,
      }}
    >
      {composerInner}
    </Box>
  ) : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box
        sx={{
          flexShrink: 0,
          px: 3,
          pt: 2.25,
          pb: 1.75,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flexWrap: 'nowrap' }}>
              <Typography
                variant="h6"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontWeight: 600,
                  lineHeight: 1.35,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {question.description}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                mt: 0.75,
                flexWrap: 'nowrap',
                overflow: 'hidden',
                '& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
              }}
            >
              {threadView === 'bubbles' ? (
                <>
                  {/* Organisation, Submitted by, Submitted date, Status —
                      no dot separators; spread evenly via space-between. */}
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    {buyer?.name ?? '—'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    {contact ? userFullName(contact) : 'Unknown contact'}
                  </Typography>
                  <Tooltip title={fmtDateLong(question.submittedAt)} arrow placement="top">
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', fontSize: 13, cursor: 'help' }}
                    >
                      {relativeTimeLabel(question.submittedAt)}
                    </Typography>
                  </Tooltip>
                  <HaloChip
                    label={question.status}
                    size="small"
                    {...statusChipProps(question.status)}
                    sx={{ height: 20 }}
                  />
                </>
              ) : (
                <>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    {buyer?.name ?? '—'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    {contact ? userFullName(contact) : 'Unknown contact'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    {question.buyerStageAtReport}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  <Tooltip title={fmtDateLong(question.submittedAt)} arrow placement="top">
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', fontSize: 13, cursor: 'help' }}
                    >
                      Submitted {relativeTimeLabel(question.submittedAt)}
                    </Typography>
                  </Tooltip>
                  <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <AssigneeAvatar
                      user={userById(question.assigneeId) ?? null}
                      size={18}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                      {question.assigneeId
                        ? question.assigneeId === CURRENT_USER_ID
                          ? `${userFullName(userById(question.assigneeId)!)} (you)`
                          : userFullName(userById(question.assigneeId)!)
                        : 'Unassigned'}
                    </Typography>
                  </Stack>
                </>
              )}
              {question.requiresAttention && (
                <>
                  {threadView !== 'bubbles' && (
                    <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  )}
                  <HaloChip
                    size="small"
                    color="warning"
                    label="Requires attention"
                    sx={{ height: 20 }}
                  />
                </>
              )}
            </Stack>
          </Box>
          <Stack direction="row" spacing={0.5}>
            <Tooltip title={`Cycle thread view · ${THREAD_VIEW_LABEL[threadView]}`}>
              <HaloIconButton size="small" onClick={cycleThreadView}>
                <FontAwesomeIcon icon={faRecycle} fontSize={14} />
              </HaloIconButton>
            </Tooltip>
            {/* Header collapse button. While an attachment is being viewed
                it doubles as the "close viewer" affordance — matching the
                FAQ panel pattern. */}
            <Tooltip
              title={
                viewingAttachmentId !== null
                  ? 'Close attachment viewer'
                  : fullscreen
                    ? 'Collapse panel'
                    : 'Expand panel'
              }
            >
              <HaloIconButton
                size="small"
                onClick={() => {
                  if (viewingAttachmentId !== null) {
                    onViewAttachment(null);
                  } else {
                    onToggleFullscreen();
                  }
                }}
              >
                <FontAwesomeIcon
                  icon={viewingAttachmentId !== null || fullscreen ? faCompress : faExpand}
                />
              </HaloIconButton>
            </Tooltip>
            <HaloIconButton size="small" onClick={onClose} aria-label="Close">
              <FontAwesomeIcon icon={faXmark} />
            </HaloIconButton>
          </Stack>
        </Stack>
      </Box>

      {/* Body — two columns when an attachment is being viewed (or the
          bubbles panel is expanded, which pre-mounts the viewer pane
          on the LEFT to avoid jumpiness when an attachment is then
          opened). */}
      <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* LEFT pane: bubbles-only attachment viewer or its placeholder.
            Renders when the panel is expanded OR an attachment is open. */}
        {threadView === 'bubbles' && (fullscreen || currentAttachment) && (
          <Box
            sx={{
              flex: 1,
              // The viewer pane is itself a column flex container, and the
              // MockDocumentPage inside has a 900px min-height. Without
              // minHeight: 0 the default min-height: auto on this flex item
              // lets the doc push it past the body's available height — the
              // overflow then bubbles up through the panel root and the
              // Drawer Paper (overflow: auto) starts scrolling the whole
              // panel. minHeight: 0 + overflow: hidden contain it so only
              // the inner canvas (overflow: auto) scrolls.
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRight: 1,
              borderColor: 'divider',
            }}
          >
            {currentAttachment ? (
              <AttachmentViewer
                attachment={currentAttachment}
                zoom={zoom}
                onZoomChange={setZoom}
                onPrev={viewerIndex > 0 ? goPrevAttachment : undefined}
                onNext={
                  viewerIndex < allAttachments.length - 1
                    ? goNextAttachment
                    : undefined
                }
                indexLabel={`${viewerIndex + 1} of ${allAttachments.length}`}
              />
            ) : (
              <AttachmentViewerEmptyState />
            )}
          </Box>
        )}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            // Bubbles view holds an internal scrollable chat card; the body
            // itself doesn't scroll. Every other view scrolls the whole body.
            overflowY: threadView === 'bubbles' ? 'hidden' : 'auto',
            p: 3,
            borderRight:
              threadView !== 'bubbles' && currentAttachment ? 1 : 0,
            borderColor: 'divider',
          }}
        >
        {threadView === 'bubbles' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            {/* Assignee quick-edit field. Status is now shown as a chip
                in the header meta strip (read-only, driven by the
                footer Close / Reopen button). */}
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
              <Box sx={{ flex: '0 0 calc(50% - 8px)', minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 400,
                    letterSpacing: 0.4,
                    color: 'text.secondary',
                    mb: 0.5,
                  }}
                >
                  Assignee
                </Typography>
                <InlineAssigneePicker
                  value={draftAssigneeId}
                  onChange={setDraftAssigneeId}
                />
              </Box>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            {/* Scrollable chat card */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paperAlt',
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              <ThreadBubblesView
                question={question}
                entries={question.thread}
                activeAttachmentId={viewingAttachmentId}
                onViewAttachment={onViewAttachment}
                composerSlot={composerBlockBare}
                aiSuggestion={
                  canRespond && question.aiSuggestion && !aiDismissed
                    ? question.aiSuggestion
                    : null
                }
                onUseAISuggestion={() => {
                  if (!question.aiSuggestion) return;
                  setResponseBody((b) =>
                    b
                      ? `${b}\n\n${question.aiSuggestion!.body}`
                      : question.aiSuggestion!.body,
                  );
                  // "Use this answer" consumes the suggestion — hide
                  // both the bubble and the restore button.
                  setAiDismissed(true);
                  setAiUsed(true);
                }}
                onDismissAISuggestion={() => setAiDismissed(true)}
              />
            </Box>
          </Box>
        ) : (
          <Stack spacing={3}>
            {/* Response composer — sits above the thread in both
                Cards and Timeline variants. */}
            {composerBlock}

            {/* Thread — Cards or Timeline. Original question + AI
                suggestion are rendered as native first-class entries
                inside each view, not as separate blocks above. */}
            <Box>
              <SectionTitle>
                Thread{' '}
                <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                  · {question.thread.length} response{question.thread.length === 1 ? '' : 's'} ·
                  {' '}
                  {THREAD_VIEW_LABEL[threadView]}
                </Box>
              </SectionTitle>
              {threadView === 'cards' && (
                <ThreadCardsView
                  question={question}
                  entries={question.thread}
                  activeAttachmentId={viewingAttachmentId}
                  onViewAttachment={onViewAttachment}
                  aiSuggestion={
                    canRespond && question.aiSuggestion && !aiDismissed
                      ? question.aiSuggestion
                      : null
                  }
                  onUseAISuggestion={() => {
                    if (!question.aiSuggestion) return;
                    setResponseBody((b) =>
                      b
                        ? `${b}\n\n${question.aiSuggestion!.body}`
                        : question.aiSuggestion!.body,
                    );
                    setAiDismissed(true);
                    setAiUsed(true);
                  }}
                  onDismissAISuggestion={() => setAiDismissed(true)}
                />
              )}
              {threadView === 'timeline' && (
                <ThreadTimelineView
                  question={question}
                  entries={question.thread}
                  activeAttachmentId={viewingAttachmentId}
                  onViewAttachment={onViewAttachment}
                  aiSuggestion={
                    canRespond && question.aiSuggestion && !aiDismissed
                      ? question.aiSuggestion
                      : null
                  }
                  onUseAISuggestion={() => {
                    if (!question.aiSuggestion) return;
                    setResponseBody((b) =>
                      b
                        ? `${b}\n\n${question.aiSuggestion!.body}`
                        : question.aiSuggestion!.body,
                    );
                    setAiDismissed(true);
                    setAiUsed(true);
                  }}
                  onDismissAISuggestion={() => setAiDismissed(true)}
                />
              )}
            </Box>
          </Stack>
        )}
        </Box>

        {/* RIGHT-side viewer for Cards / Timeline only — bubbles renders
            its viewer on the LEFT (above). */}
        {threadView !== 'bubbles' && currentAttachment && (
          <AttachmentViewer
            attachment={currentAttachment}
            zoom={zoom}
            onZoomChange={setZoom}
            onPrev={viewerIndex > 0 ? goPrevAttachment : undefined}
            onNext={
              viewerIndex < allAttachments.length - 1 ? goNextAttachment : undefined
            }
            indexLabel={`${viewerIndex + 1} of ${allAttachments.length}`}
          />
        )}
      </Box>

      {/* Footer — three buttons (mirrors Task Manager's panel):
            • Left: status toggle (Close question / Reopen question), instant
            • Right: Cancel + Save, disabled until the assignee / status
                     pickers have unsaved changes */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1.5}
        sx={{
          flexShrink: 0,
          px: 3,
          py: 1.75,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paperAlt',
        }}
      >
        {question.status === 'Open' ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<FontAwesomeIcon icon={faCheck} />}
            onClick={() => {
              // Status flip + close the panel — user has resolved the
              // question, no reason to stay on it.
              onToggleStatus();
              onClose();
            }}
            sx={{ textTransform: 'none' }}
          >
            Close question
          </Button>
        ) : (
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faRotateLeft} />}
            onClick={onToggleStatus}
            sx={{
              textTransform: 'none',
              borderColor: 'divider',
              color: 'text.primary',
            }}
          >
            Reopen question
          </Button>
        )}
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="text"
            color="inherit"
            disabled={!panelHasEdits}
            onClick={onClose}
            sx={{ textTransform: 'none' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            disabled={!panelHasEdits}
            onClick={saveQuestionEdits}
            sx={{ textTransform: 'none' }}
          >
            Save
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Inline pickers used in the question / FAQ panels ──────────────────────

function InlineAssigneePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  // Current user → divider → Unassigned → divider → rest alphabetical.
  return (
    <Select
      value={value ?? 'unassigned'}
      onChange={(e) =>
        onChange(e.target.value === 'unassigned' ? null : (e.target.value as string))
      }
      size="small"
      fullWidth
      IconComponent={ChevronDownIcon}
      sx={HALO_SELECT_SX}
      MenuProps={HALO_SELECT_MENU_PROPS}
      renderValue={(v) => {
        if (v === 'unassigned') {
          return (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Unassigned
            </Typography>
          );
        }
        const u = SELLERS.find((u) => u.id === v);
        if (!u) return null;
        return (
          <Typography variant="body2">
            {u.id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u)}
          </Typography>
        );
      }}
    >
      {ASSIGNEE_FILTER_ORDERED_IDS.map((id, i) => {
        if (id === 'divider') return <Divider key={`d-${i}`} sx={{ my: 0.5 }} />;
        if (id === 'unassigned') {
          return (
            <MenuItem key="unassigned" value="unassigned">
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Unassigned
              </Typography>
            </MenuItem>
          );
        }
        const u = SELLERS.find((u) => u.id === id)!;
        return (
          <MenuItem key={id} value={id}>
            <Typography variant="body2">
              {u.id === CURRENT_USER_ID ? `${userFullName(u)} (you)` : userFullName(u)}
            </Typography>
          </MenuItem>
        );
      })}
    </Select>
  );
}


function InlineStagePicker({
  value,
  onChange,
}: {
  value: WorkflowStage;
  onChange: (v: WorkflowStage) => void;
}) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value as WorkflowStage)}
      size="small"
      fullWidth
      IconComponent={ChevronDownIcon}
      sx={HALO_SELECT_SX}
      MenuProps={HALO_SELECT_MENU_PROPS}
      renderValue={(v) => <Typography variant="body2">{v as string}</Typography>}
    >
      {WORKFLOW_STAGES.map((s) => (
        <MenuItem key={s} value={s}>
          <Typography variant="body2">{s}</Typography>
        </MenuItem>
      ))}
    </Select>
  );
}

// ── Thread view: Cards ─────────────────────────────────────────────────────
// Reading-oriented variant. Each response is a self-contained card with
// full content visible (no collapsing). The original question sits as a
// distinctive primary-accented card at the top of the stack and the AI
// suggestion (when available) renders as a dedicated card just below.
// Responses follow in reverse chronological order (latest first).

function ThreadCardsView({
  question,
  entries,
  activeAttachmentId,
  onViewAttachment,
  aiSuggestion,
  onUseAISuggestion,
  onDismissAISuggestion,
}: {
  question: BuyerQuestion;
  entries: ThreadEntry[];
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
  aiSuggestion?: AISuggestion | null;
  onUseAISuggestion?: () => void;
  onDismissAISuggestion?: () => void;
}) {
  // Stored latest-first, render latest-first (matches the "newest at top"
  // reading model for response cards).
  const sorted = entries;
  const contact = userById(question.buyerContactId);
  const askedBy = contact ? userFullName(contact) : 'Unknown';
  return (
    <Stack spacing={1.5} useFlexGap>
      {/* Original question — pinned to the top, primary left-accent. */}
      <Box
        sx={{
          position: 'relative',
          p: 2,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderLeft: '3px solid',
          borderLeftColor: 'primary.main',
          borderRadius: 1,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1 }}>
          <Typography
            variant="caption"
            sx={{
              letterSpacing: 0.4,
              color: 'primary.main',
              fontWeight: 500,
              textTransform: 'uppercase',
              fontSize: 11,
            }}
          >
            Original question
          </Typography>
          <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {askedBy} (Buyer)
          </Typography>
          <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
          <Tooltip title={fmtDateLong(question.submittedAt)} arrow placement="top">
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', cursor: 'help' }}
            >
              {relativeTimeLabel(question.submittedAt)}
            </Typography>
          </Tooltip>
        </Stack>
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 400,
            lineHeight: 1.55,
            color: 'text.primary',
            whiteSpace: 'pre-wrap',
          }}
        >
          {question.description}
        </Typography>
        {question.attachments && question.attachments.length > 0 && (
          <Stack
            direction="row"
            spacing={1}
            sx={{ mt: 1.5 }}
            flexWrap="wrap"
            useFlexGap
          >
            {question.attachments.map((a) => (
              <AttachmentChip
                key={a.id}
                attachment={a}
                active={a.id === activeAttachmentId}
                onClick={() => onViewAttachment(a.id)}
              />
            ))}
          </Stack>
        )}
      </Box>

      {/* AI suggestion — sits just below the original question (above any
          responses) so it's prominent without being mistaken for a real
          participant message. */}
      {aiSuggestion && onUseAISuggestion && onDismissAISuggestion && (
        <AISuggestionInlineCard
          suggestion={aiSuggestion}
          onUse={onUseAISuggestion}
          onDismiss={onDismissAISuggestion}
        />
      )}

      {/* Response cards (latest first). */}
      {sorted.map((entry) => (
        <ResponseCard
          key={entry.id}
          entry={entry}
          activeAttachmentId={activeAttachmentId}
          onViewAttachment={onViewAttachment}
        />
      ))}
    </Stack>
  );
}

function ResponseCard({
  entry,
  activeAttachmentId,
  onViewAttachment,
}: {
  entry: ThreadEntry;
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}) {
  const isSeller = entry.authorTeam === 'seller';
  const author = userById(entry.authorId);
  const name = author ? userFullName(author) : 'Unknown';
  return (
    <Box
      sx={{
        p: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{ mb: 1.25 }}
      >
        {isSeller ? (
          <AssigneeAvatar user={author} size={24} />
        ) : (
          <BuyerContactAvatar name={name} size={24} />
        )}
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }} noWrap>
          {name}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {isSeller ? 'Deal team' : 'Buyer'}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Tooltip title={fmtDateLong(entry.submittedAt)} arrow placement="top">
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', cursor: 'help' }}
          >
            {relativeTimeLabel(entry.submittedAt)}
          </Typography>
        </Tooltip>
      </Stack>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 300,
          lineHeight: 1.6,
          color: 'text.primary',
          whiteSpace: 'pre-wrap',
        }}
      >
        {entry.body}
      </Typography>
      {entry.attachments && entry.attachments.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 1.5 }}
          flexWrap="wrap"
          useFlexGap
        >
          {entry.attachments.map((a) => (
            <AttachmentChip
              key={a.id}
              attachment={a}
              active={a.id === activeAttachmentId}
              onClick={() => onViewAttachment(a.id)}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}

// AI suggestion card used by the Cards + Timeline variants. Compact
// version of the AI bubble — Halo-AI mark + headline + body + source +
// Use this answer / Dismiss actions. No animation; the views these sit
// in are reading-oriented rather than chat-oriented.

function AISuggestionInlineCard({
  suggestion,
  onUse,
  onDismiss,
}: {
  suggestion: AISuggestion;
  onUse: () => void;
  onDismiss: () => void;
}) {
  return (
    <Box
      sx={{
        p: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderLeft: `3px solid ${amber[600]}`,
        borderRadius: 1,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 16 16"
          style={{ display: 'block', flexShrink: 0 }}
        >
          <circle cx="8" cy="8" r="8" fill={amber[600]} />
          <path
            transform="translate(2.5 2.5) scale(0.40741)"
            d="M26.82 13.1288C18.18 13.0725 13.9388 8.84252 13.8825 0.191265V0H13.1287V0.191265C13.0725 8.83126 8.83125 13.0725 0.191248 13.1288H0V13.8825H0.191248C8.83125 13.9387 13.0725 18.18 13.1287 26.82V27.0113H13.8825V26.82C13.9388 18.18 18.18 13.9387 26.82 13.8825H27.0112V13.1288H26.82Z"
            fill="white"
          />
        </svg>
        <Typography
          variant="caption"
          sx={{
            letterSpacing: 0.4,
            color: 'text.primary',
            fontWeight: 500,
            textTransform: 'uppercase',
            fontSize: 11,
          }}
        >
          AI suggestion
        </Typography>
      </Stack>
      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
        {suggestion.headline}
      </Typography>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 300,
          lineHeight: 1.55,
          color: 'text.primary',
          whiteSpace: 'pre-wrap',
          mt: 0.75,
        }}
      >
        {suggestion.body}
      </Typography>
      {suggestion.source && (
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', display: 'block', mt: 0.75 }}
        >
          Source: {suggestion.source}
        </Typography>
      )}
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <Button
          size="small"
          variant="contained"
          color="primary"
          onClick={onUse}
          sx={{ textTransform: 'none' }}
        >
          Use this answer
        </Button>
        <Button
          size="small"
          color="inherit"
          onClick={onDismiss}
          sx={{ textTransform: 'none', color: 'text.secondary' }}
        >
          Dismiss
        </Button>
      </Stack>
    </Box>
  );
}

// ── Thread view: conversation bubbles ──────────────────────────────────────
// Chat convention: chronological top-to-bottom, scrollable paperAlt
// container with its own scroll context. All bubbles are left-aligned
// inside the container — the team is signalled by fill colour rather than
// side alignment. Deal team uses paper/default (with a 1px divider border
// for definition against the paperAlt scroll bg); buyer uses primary fill
// with primary.contrastText. Composer (passed in as `composerSlot`) sits
// at the bottom inside the scroll container, and the container auto-scrolls
// to that position on mount so the prompt is always immediately visible.

function ThreadBubblesView({
  question,
  entries,
  activeAttachmentId,
  onViewAttachment,
  composerSlot,
  aiSuggestion,
  onUseAISuggestion,
  onDismissAISuggestion,
}: {
  question: BuyerQuestion;
  entries: ThreadEntry[];
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
  composerSlot?: React.ReactNode;
  /** When non-null, an AI suggestion bubble is rendered at the bottom of
   *  the bubbles stack, just before the sticky composer. */
  aiSuggestion?: AISuggestion | null;
  onUseAISuggestion?: () => void;
  onDismissAISuggestion?: () => void;
}) {
  // Stored latest-first; render chronological so the bubbles read top-down
  // as a real conversation does, with the composer pinned at the bottom.
  const chronological = [...entries].reverse();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // Tracks whether the user was at (or near) the bottom of the chat
  // before the most recent layout change. We use this to decide whether
  // to re-pin on resize: pinning is only friendly when the user was
  // already reading the latest — never yank them away from older
  // content they scrolled up to.
  const atBottomRef = useRef(true);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const pinToBottom = () => {
      el.scrollTop = el.scrollHeight;
    };
    const updateAtBottom = () => {
      atBottomRef.current =
        el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    };
    el.addEventListener('scroll', updateAtBottom, { passive: true });
    // The chat reflows whenever the drawer width animates (opening an
    // attachment widens the panel to 100vw) or the viewer pane mounts
    // beside the thread — both grow scrollHeight while leaving scrollTop
    // pinned to its old value, which strands the user mid-conversation.
    // A ResizeObserver on the scroll container and its inner content
    // catches every layout change and re-pins to bottom (deferred a
    // frame so the new layout is fully committed before we measure).
    let raf = 0;
    const ro = new ResizeObserver(() => {
      if (!atBottomRef.current) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(pinToBottom);
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild as Element);
    // Initial pin — sit at the bottom on mount.
    raf = requestAnimationFrame(pinToBottom);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', updateAtBottom);
      ro.disconnect();
    };
  }, []);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Scrollable bubbles area. */}
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          bgcolor: 'background.paperAlt',
          p: 3,
          // Chat convention — bubbles pin to the bottom of the scroll
          // area so short conversations sit right above the composer
          // and long ones scroll up off the top. Flex column + margin-top
          // auto on the first child achieves the same effect as
          // column-reverse without the keyboard/accessibility caveats.
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Stack spacing={5} useFlexGap sx={{ mt: 'auto' }}>
          {/* Original question — primary bubble at the very top, the seed
              of the conversation. */}
          <OriginalQuestionBubble
            question={question}
            activeAttachmentId={activeAttachmentId}
            onViewAttachment={onViewAttachment}
          />
          {chronological.map((entry) => (
            <BubbleRow
              key={entry.id}
              entry={entry}
              activeAttachmentId={activeAttachmentId}
              onViewAttachment={onViewAttachment}
            />
          ))}
          {aiSuggestion && onUseAISuggestion && onDismissAISuggestion && (
            <AIBubbleRow
              suggestion={aiSuggestion}
              onUse={onUseAISuggestion}
              onDismiss={onDismissAISuggestion}
            />
          )}
        </Stack>
      </Box>
      {/* Sticky composer pinned to the bottom of the chat card. The bare
          composer block brings its own padding, so the wrapper itself is
          edge-to-edge with just a top divider against the bubbles above. */}
      {composerSlot && (
        <Box
          sx={{
            flexShrink: 0,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          {composerSlot}
        </Box>
      )}
    </Box>
  );
}

function BubbleRow({
  entry,
  activeAttachmentId,
  onViewAttachment,
}: {
  entry: ThreadEntry;
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}) {
  const isSeller = entry.authorTeam === 'seller';
  const author = userById(entry.authorId);
  const name = author ? userFullName(author) : 'Unknown';
  return (
    <Stack direction="row" sx={{ justifyContent: 'flex-start' }}>
      <Stack
        spacing={0.75}
        sx={{
          width: '100%',
          alignItems: 'stretch',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {isSeller ? (
            <AssigneeAvatar user={author} size={20} />
          ) : (
            <BuyerContactAvatar name={name} size={20} />
          )}
          <Typography
            variant="caption"
            sx={{ color: 'text.primary', fontSize: 12, fontWeight: 500 }}
          >
            {name}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontSize: 12 }}
          >
            · {isSeller ? 'Deal team' : 'Buyer'} · {relativeTimeLabel(entry.submittedAt)}
          </Typography>
        </Stack>
        {/* Body — deal team sits directly on the paperAlt base; buyer
            gets a paper/default card with a subtle border. */}
        {isSeller ? (
          <Box>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 300,
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
                color: 'text.primary',
              }}
            >
              {entry.body}
            </Typography>
            {entry.attachments && entry.attachments.length > 0 && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ mt: 1 }}
                flexWrap="wrap"
                useFlexGap
              >
                {entry.attachments.map((a) => (
                  <AttachmentChip
                    key={a.id}
                    attachment={a}
                    active={a.id === activeAttachmentId}
                    onClick={() => onViewAttachment(a.id)}
                  />
                ))}
              </Stack>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              px: 2,
              py: 1.25,
              borderRadius: '4px',
              bgcolor: 'background.paper',
            }}
          >
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 300,
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
                color: 'text.primary',
              }}
            >
              {entry.body}
            </Typography>
            {entry.attachments && entry.attachments.length > 0 && (
              <Stack
                direction="row"
                spacing={1}
                sx={{ mt: 1 }}
                flexWrap="wrap"
                useFlexGap
              >
                {entry.attachments.map((a) => (
                  <AttachmentChip
                    key={a.id}
                    attachment={a}
                    active={a.id === activeAttachmentId}
                    onClick={() => onViewAttachment(a.id)}
                  />
                ))}
              </Stack>
            )}
          </Box>
        )}
      </Stack>
    </Stack>
  );
}

// AI suggestion — rendered as the last bubble in the chat (just above
// the sticky composer) when one is available. Styled like a deal-team
// bubble but with a sparkles glyph instead of an avatar and a primary
// "AI suggestion" label so it reads as assistance rather than a real
// participant message.

function AIBubbleRow({
  suggestion,
  onUse,
  onDismiss,
}: {
  suggestion: AISuggestion;
  onUse: () => void;
  onDismiss: () => void;
}) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'flex-start' }}>
      <Stack
        spacing={0.75}
        sx={{ width: '100%', alignItems: 'stretch' }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* Datasite AI mark — same orange + sparkle treatment used in
              the global top-right of the app shell, sized down to match
              the avatar slot. The inner sparkle spins once on mount
              (panel open + suggestion present) as a brief
              attention-getter, then settles back to rest. */}
          <Box
            sx={{
              width: 20,
              height: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              bgcolor: amber[600],
              flexShrink: 0,
              lineHeight: 0,
            }}
          >
            {/* Inline SVG (bypassing FontAwesomeIcon) — the path is the
                canonical 27x27 Halo AI sparkle from faAiSparkle, scaled to
                the avatar slot. The wrapper span owns the one-shot spin
                so the rotation pivots around the inner viewBox center. */}
            <Box
              component="span"
              sx={{
                display: 'block',
                lineHeight: 0,
                // Two full rotations over a slightly longer window —
                // visually faster angular velocity AND a longer run.
                animation: 'aiSparkleSpin 1200ms cubic-bezier(0.4, 0, 0.2, 1) 1',
                transformOrigin: 'center',
                '@keyframes aiSparkleSpin': {
                  '0%':   { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(720deg)' },
                },
              }}
            >
              <svg
                width={14}
                height={14}
                viewBox="0 0 27 27"
                fill="none"
                style={{ display: 'block' }}
              >
                <path
                  d="M26.82 13.1288C18.18 13.0725 13.9388 8.84252 13.8825 0.191265V0H13.1287V0.191265C13.0725 8.83126 8.83125 13.0725 0.191248 13.1288H0V13.8825H0.191248C8.83125 13.9387 13.0725 18.18 13.1287 26.82V27.0113H13.8825V26.82C13.9388 18.18 18.18 13.9387 26.82 13.8825H27.0112V13.1288H26.82Z"
                  fill="white"
                />
              </svg>
            </Box>
          </Box>
          <Typography
            variant="caption"
            sx={{ color: 'text.primary', fontSize: 12, fontWeight: 500 }}
          >
            AI suggestion
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontSize: 12 }}
          >
            · just now
          </Typography>
        </Stack>
        <Box
          sx={(theme) => ({
            px: 2,
            py: 1.5,
            borderRadius: '4px',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            // One-shot text shimmer on the headline + body. Uses
            // background-clip:text with a moving lighter band that
            // sweeps across once, then settles back to text.primary.
            '& .ai-shimmer-text': {
              background: `linear-gradient(110deg, ${theme.palette.text.primary} 35%, ${alpha(theme.palette.text.primary, 0.35)} 50%, ${theme.palette.text.primary} 65%)`,
              backgroundSize: '300% 100%',
              backgroundPosition: '100% center',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'aiContentShimmer 1500ms cubic-bezier(0.4, 0, 0.2, 1) 1 forwards',
            },
            '@keyframes aiContentShimmer': {
              '0%':   { backgroundPosition: '100% center' },
              '100%': { backgroundPosition: '0% center' },
            },
          })}
        >
          <Typography
            variant="body2"
            className="ai-shimmer-text"
            sx={{ fontWeight: 500, color: 'text.primary' }}
          >
            {suggestion.headline}
          </Typography>
          <Typography
            className="ai-shimmer-text"
            sx={{
              fontSize: 14,
              fontWeight: 300,
              lineHeight: 1.55,
              color: 'text.primary',
              whiteSpace: 'pre-wrap',
              mt: 0.75,
            }}
          >
            {suggestion.body}
          </Typography>
          {suggestion.source && (
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', display: 'block', mt: 0.75 }}
            >
              Source: {suggestion.source}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
            <Button
              size="small"
              variant="contained"
              color="primary"
              onClick={onUse}
              sx={{ textTransform: 'none' }}
            >
              Use this answer
            </Button>
            <Button
              size="small"
              color="inherit"
              onClick={onDismiss}
              sx={{ textTransform: 'none', color: 'text.secondary' }}
            >
              Dismiss
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Stack>
  );
}

// Original question — a special-case bubble at the very top of the
// conversation. Always rendered in primary (Halo blue) to signal "this
// is the prompt the entire thread is responding to". Authored by the
// buyer contact who submitted the question.

function OriginalQuestionBubble({
  question,
  activeAttachmentId,
  onViewAttachment,
}: {
  question: BuyerQuestion;
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}) {
  const contact = userById(question.buyerContactId);
  const name = contact ? userFullName(contact) : 'Unknown';
  return (
    <Stack direction="row" sx={{ justifyContent: 'flex-start' }}>
      <Stack
        spacing={0.75}
        sx={{ width: '100%', alignItems: 'stretch' }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <BuyerContactAvatar name={name} size={20} />
          <Typography
            variant="caption"
            sx={{ color: 'text.primary', fontSize: 12, fontWeight: 500 }}
          >
            {name}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontSize: 12 }}
          >
            · Buyer · {relativeTimeLabel(question.submittedAt)}
          </Typography>
        </Stack>
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderRadius: '4px',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 400,
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
              color: 'text.primary',
            }}
          >
            {question.description}
          </Typography>
          {question.attachments && question.attachments.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ mt: 1 }}
              flexWrap="wrap"
              useFlexGap
            >
              {question.attachments.map((a) => (
                <AttachmentChip
                  key={a.id}
                  attachment={a}
                  active={a.id === activeAttachmentId}
                  onClick={() => onViewAttachment(a.id)}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Stack>
  );
}

// ── Thread view: Timeline ──────────────────────────────────────────────────
// Activity-log convention: vertical timeline with a left rail of node
// markers connected by a hairline. Chronological top-to-bottom (oldest →
// newest). Original question is the timeline's starting event with a
// primary-coloured node; AI suggestion (when available) appears as the
// last event before the composer with an amber AI mark.

function ThreadTimelineView({
  question,
  entries,
  activeAttachmentId,
  onViewAttachment,
  aiSuggestion,
  onUseAISuggestion,
  onDismissAISuggestion,
}: {
  question: BuyerQuestion;
  entries: ThreadEntry[];
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
  aiSuggestion?: AISuggestion | null;
  onUseAISuggestion?: () => void;
  onDismissAISuggestion?: () => void;
}) {
  // Stored latest-first; render chronological so the timeline reads
  // top-to-bottom from oldest to newest.
  const chronological = [...entries].reverse();
  const contact = userById(question.buyerContactId);
  const askedBy = contact ? userFullName(contact) : 'Unknown';
  // Total "events" on the timeline: original Q + responses + (maybe) AI.
  const totalEvents =
    1 + chronological.length + (aiSuggestion ? 1 : 0);
  let idx = 0;
  return (
    <Box>
      {/* Original question — first event. */}
      <TimelineEvent
        index={idx++}
        total={totalEvents}
        node="primary"
        marker={null}
        title={
          <>
            <Typography
              variant="caption"
              sx={{
                letterSpacing: 0.4,
                color: 'primary.main',
                fontWeight: 500,
                textTransform: 'uppercase',
                fontSize: 11,
              }}
            >
              Original question
            </Typography>
            <Typography variant="caption" sx={{ color: 'divider', mx: 1 }}>·</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {askedBy} (Buyer)
            </Typography>
          </>
        }
        timestamp={question.submittedAt}
        body={question.description}
        bodyWeight={400}
        attachments={question.attachments}
        activeAttachmentId={activeAttachmentId}
        onViewAttachment={onViewAttachment}
      />
      {/* Responses. */}
      {chronological.map((entry) => {
        const isSeller = entry.authorTeam === 'seller';
        const author = userById(entry.authorId);
        const name = author ? userFullName(author) : 'Unknown';
        return (
          <TimelineEvent
            key={entry.id}
            index={idx++}
            total={totalEvents}
            node={isSeller ? 'seller' : 'buyer'}
            marker={
              isSeller ? (
                <AssigneeAvatar user={author} size={24} />
              ) : (
                <BuyerContactAvatar name={name} size={24} />
              )
            }
            title={
              <>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, color: 'text.primary' }}
                  noWrap
                >
                  {name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'divider', mx: 1 }}>·</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {isSeller ? 'Deal team' : 'Buyer'}
                </Typography>
              </>
            }
            timestamp={entry.submittedAt}
            body={entry.body}
            attachments={entry.attachments}
            activeAttachmentId={activeAttachmentId}
            onViewAttachment={onViewAttachment}
          />
        );
      })}
      {/* AI suggestion — last event on the timeline. */}
      {aiSuggestion && onUseAISuggestion && onDismissAISuggestion && (
        <TimelineEvent
          index={idx++}
          total={totalEvents}
          node="ai"
          marker={null}
          title={
            <Typography
              variant="caption"
              sx={{
                letterSpacing: 0.4,
                color: 'text.primary',
                fontWeight: 500,
                textTransform: 'uppercase',
                fontSize: 11,
              }}
            >
              AI suggestion
            </Typography>
          }
          timestamp={new Date().toISOString()}
          body={null}
          aiInline={{
            suggestion: aiSuggestion,
            onUse: onUseAISuggestion,
            onDismiss: onDismissAISuggestion,
          }}
          activeAttachmentId={activeAttachmentId}
          onViewAttachment={onViewAttachment}
        />
      )}
    </Box>
  );
}

// A single event row on the timeline. Renders the left rail node + the
// connecting line (hidden on the first/last node ends) + the content
// column.

function TimelineEvent({
  index,
  total,
  node,
  marker,
  title,
  timestamp,
  body,
  bodyWeight = 300,
  attachments,
  aiInline,
  activeAttachmentId,
  onViewAttachment,
}: {
  index: number;
  total: number;
  node: 'primary' | 'seller' | 'buyer' | 'ai';
  /** Optional avatar/icon to render inside the rail (instead of a dot). */
  marker: React.ReactNode | null;
  title: React.ReactNode;
  timestamp: string;
  body: string | null;
  bodyWeight?: number;
  attachments?: Attachment[];
  aiInline?: {
    suggestion: AISuggestion;
    onUse: () => void;
    onDismiss: () => void;
  };
  activeAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const nodeColor =
    node === 'primary' ? 'primary.main' : node === 'ai' ? amber[600] : 'text.secondary';
  return (
    <Box sx={{ display: 'flex', minHeight: 64 }}>
      {/* Left rail */}
      <Box
        sx={{
          flexShrink: 0,
          width: 32,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        {/* Connecting line above */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: '1px',
            bgcolor: 'divider',
            visibility: isFirst ? 'hidden' : 'visible',
            // Clip to top of node when first event has its node at top
            ...(isFirst ? { top: 14 } : {}),
            ...(isLast ? { bottom: '50%' } : {}),
          }}
        />
        {/* Node marker */}
        <Box
          sx={{
            mt: marker ? 1 : 1.25,
            position: 'relative',
            zIndex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {marker ?? (
            node === 'ai' ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 16 16"
                style={{ display: 'block' }}
              >
                <circle cx="8" cy="8" r="8" fill={amber[600]} />
                <path
                  transform="translate(2.5 2.5) scale(0.40741)"
                  d="M26.82 13.1288C18.18 13.0725 13.9388 8.84252 13.8825 0.191265V0H13.1287V0.191265C13.0725 8.83126 8.83125 13.0725 0.191248 13.1288H0V13.8825H0.191248C8.83125 13.9387 13.0725 18.18 13.1287 26.82V27.0113H13.8825V26.82C13.9388 18.18 18.18 13.9387 26.82 13.8825H27.0112V13.1288H26.82Z"
                  fill="white"
                />
              </svg>
            ) : (
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: nodeColor,
                  border: '2px solid',
                  borderColor: 'background.paper',
                  boxShadow: '0 0 0 1px currentColor',
                  color: nodeColor,
                }}
              />
            )
          )}
        </Box>
      </Box>

      {/* Content column */}
      <Box sx={{ flex: 1, minWidth: 0, pb: isLast ? 0 : 2.5, pt: 1 }}>
        <Stack direction="row" alignItems="center" sx={{ mb: 0.75, flexWrap: 'wrap' }}>
          {title}
          <Box sx={{ flex: 1 }} />
          <Tooltip title={fmtDateLong(timestamp)} arrow placement="top">
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', cursor: 'help' }}
            >
              {relativeTimeLabel(timestamp)}
            </Typography>
          </Tooltip>
        </Stack>
        {body !== null && (
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: bodyWeight,
              lineHeight: 1.6,
              color: 'text.primary',
              whiteSpace: 'pre-wrap',
            }}
          >
            {body}
          </Typography>
        )}
        {attachments && attachments.length > 0 && (
          <Stack
            direction="row"
            spacing={1}
            sx={{ mt: 1.25 }}
            flexWrap="wrap"
            useFlexGap
          >
            {attachments.map((a) => (
              <AttachmentChip
                key={a.id}
                attachment={a}
                active={a.id === activeAttachmentId}
                onClick={() => onViewAttachment(a.id)}
              />
            ))}
          </Stack>
        )}
        {aiInline && (
          <Box sx={{ mt: 1 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: 'text.primary' }}
            >
              {aiInline.suggestion.headline}
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 300,
                lineHeight: 1.55,
                color: 'text.primary',
                whiteSpace: 'pre-wrap',
                mt: 0.5,
              }}
            >
              {aiInline.suggestion.body}
            </Typography>
            {aiInline.suggestion.source && (
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block', mt: 0.75 }}
              >
                Source: {aiInline.suggestion.source}
              </Typography>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={aiInline.onUse}
                sx={{ textTransform: 'none' }}
              >
                Use this answer
              </Button>
              <Button
                size="small"
                color="inherit"
                onClick={aiInline.onDismiss}
                sx={{ textTransform: 'none', color: 'text.secondary' }}
              >
                Dismiss
              </Button>
            </Stack>
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── FAQ DETAIL PANEL ───────────────────────────────────────────────────────

interface FaqPanelProps {
  faq: FAQ;
  draft: FAQ;
  onChange: (next: FAQ) => void;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
  hasEdits: boolean;
  onSave: () => void;
  /** When non-null, the attachment with this id is being viewed. */
  viewingAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
}
function FaqPanel({
  faq,
  draft,
  onChange,
  fullscreen,
  onToggleFullscreen,
  onClose,
  hasEdits,
  onSave,
  viewingAttachmentId,
  onViewAttachment,
}: FaqPanelProps) {
  const reporter = userById(faq.reporterId);
  const attachments = draft.attachments ?? [];
  const currentIndex = attachments.findIndex((a) => a.id === viewingAttachmentId);
  const currentAttachment = currentIndex >= 0 ? attachments[currentIndex] : null;
  const [zoom, setZoom] = useState(100);
  const [dragOver, setDragOver] = useState(false);

  // Reset zoom when the viewed attachment changes.
  useEffect(() => {
    setZoom(100);
  }, [viewingAttachmentId]);

  function addMockAttachment() {
    const n = attachments.length + 1;
    const kinds: AttachmentKind[] = ['pdf', 'word', 'excel', 'ppt'];
    const kind = kinds[(attachments.length + 1) % kinds.length];
    const ext = kind === 'word' ? 'docx' : kind === 'excel' ? 'xlsx' : kind === 'ppt' ? 'pptx' : 'pdf';
    const newAtt: Attachment = {
      id: `a-new-${Date.now()}`,
      name: `New-Attachment-${n}.${ext}`,
      kind,
      sizeKb: 240,
    };
    onChange({ ...draft, attachments: [...attachments, newAtt] });
  }
  function removeAttachment(id: string) {
    const remaining = attachments.filter((a) => a.id !== id);
    onChange({ ...draft, attachments: remaining });
    if (viewingAttachmentId === id) {
      if (remaining.length > 0) {
        // Switch to the next attachment in the list (or the new last one
        // if we removed the final entry) so the panel stays at full
        // width with the viewer still open.
        const nextIndex = Math.min(currentIndex, remaining.length - 1);
        onViewAttachment(remaining[nextIndex].id);
      } else {
        // No attachments left to view — close the viewer but force the
        // panel into fullscreen so it doesn't snap back to 720.
        onViewAttachment(null);
        if (!fullscreen) onToggleFullscreen();
      }
    }
  }
  function goPrev() {
    if (currentIndex > 0) onViewAttachment(attachments[currentIndex - 1].id);
  }
  function goNext() {
    if (currentIndex >= 0 && currentIndex < attachments.length - 1) {
      onViewAttachment(attachments[currentIndex + 1].id);
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box
        sx={{
          flexShrink: 0,
          px: 3,
          pt: 2.25,
          pb: 1.75,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ flexWrap: 'nowrap' }}>
              <Typography
                variant="h6"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontWeight: 600,
                  lineHeight: 1.35,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {faq.question}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                mt: 0.75,
                flexWrap: 'nowrap',
                overflow: 'hidden',
                '& > *': { flexShrink: 0, whiteSpace: 'nowrap' },
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                Visible from {faq.stage}
              </Typography>
              <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
              <Tooltip title={fmtDateLong(faq.createdAt)} arrow placement="top">
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontSize: 13, cursor: 'help' }}
                >
                  Created {relativeTimeLabel(faq.createdAt)}
                </Typography>
              </Tooltip>
              {reporter && (
                <>
                  <Typography variant="caption" sx={{ color: 'divider' }}>·</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 13 }}>
                    By {userFullName(reporter)}
                  </Typography>
                </>
              )}
              {/* Viewers chip always sits at the end of the meta strip,
                  to the right of "By {author}". Stays in this position
                  whether the panel is half or fully expanded. */}
              <HaloChip
                label={`${faq.viewerCount} viewer${faq.viewerCount === 1 ? '' : 's'}`}
                size="small"
                {...STAGE_CHIP_PROPS}
                sx={{ flexShrink: 0, height: 20 }}
              />
            </Stack>
          </Box>
          <Stack direction="row" spacing={0.5}>
            {/* Header collapse button. While an attachment is being viewed
                it doubles as the "close viewer" affordance — the right-hand
                viewer no longer has its own close button. */}
            <Tooltip
              title={
                viewingAttachmentId !== null
                  ? 'Close attachment viewer'
                  : fullscreen
                    ? 'Collapse panel'
                    : 'Expand panel'
              }
            >
              <HaloIconButton
                size="small"
                onClick={() => {
                  if (viewingAttachmentId !== null) {
                    onViewAttachment(null);
                  } else {
                    onToggleFullscreen();
                  }
                }}
              >
                <FontAwesomeIcon
                  icon={viewingAttachmentId !== null || fullscreen ? faCompress : faExpand}
                />
              </HaloIconButton>
            </Tooltip>
            <HaloIconButton size="small" onClick={onClose}>
              <FontAwesomeIcon icon={faXmark} />
            </HaloIconButton>
          </Stack>
        </Stack>
      </Box>

      {/* Body — viewer pane on the LEFT (pre-mounted whenever the panel is
          expanded so opening an attachment doesn't jump the layout), form
          fields on the RIGHT. Mirrors the buyer-question bubbles variant. */}
      <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {(fullscreen || currentAttachment) && (
          <Box
            sx={{
              flex: 1,
              // Same flexbox-min-content guard as the buyer panel — the
              // MockDocumentPage has a 900px min-height and would push the
              // flex chain past the body height without minHeight: 0 +
              // overflow: hidden.
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRight: 1,
              borderColor: 'divider',
            }}
          >
            {currentAttachment ? (
              <AttachmentViewer
                attachment={currentAttachment}
                zoom={zoom}
                onZoomChange={setZoom}
                onPrev={currentIndex > 0 ? goPrev : undefined}
                onNext={
                  currentIndex < attachments.length - 1 ? goNext : undefined
                }
                indexLabel={`${currentIndex + 1} of ${attachments.length}`}
              />
            ) : (
              <AttachmentViewerEmptyState />
            )}
          </Box>
        )}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            overflowY: 'auto',
            p: 3,
          }}
        >
          <Stack spacing={3}>
            <Box>
              <SectionTitle>Question</SectionTitle>
              <HaloTextField
                value={draft.question}
                onChange={(v) => onChange({ ...draft, question: v })}
                multiline
                minRows={2}
                fullWidth
              />
            </Box>
            <Box>
              <SectionTitle>Answer</SectionTitle>
              <HaloTextField
                value={draft.answer}
                onChange={(v) => onChange({ ...draft, answer: v })}
                multiline
                minRows={6}
                fullWidth
              />
            </Box>
            <Box>
              <SectionTitle>Visible from stage</SectionTitle>
              <Box sx={{ maxWidth: 280 }}>
                <InlineStagePicker
                  value={draft.stage}
                  onChange={(v) => onChange({ ...draft, stage: v })}
                />
              </Box>
            </Box>
            <Box>
              <SectionTitle>Attachments</SectionTitle>
              {attachments.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                  {attachments.map((a) => (
                    <AttachmentChip
                      key={a.id}
                      attachment={a}
                      active={a.id === viewingAttachmentId}
                      onClick={() => onViewAttachment(a.id)}
                      onRemove={() => removeAttachment(a.id)}
                    />
                  ))}
                </Stack>
              )}
              <Box
                onClick={addMockAttachment}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  addMockAttachment();
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 2,
                  py: 2,
                  border: '1px dashed',
                  borderColor: dragOver ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  bgcolor: dragOver ? 'action.hover' : 'background.paperAlt',
                  cursor: 'pointer',
                  transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{ color: 'text.secondary', display: 'flex' }}>
                  <FontAwesomeIcon icon={faUpload} fontSize={16} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 400 }}>
                    Drop files here or click to browse
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    PDF, Word, Excel, PowerPoint
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Stack>
        </Box>
      </Box>

      {/* Footer — persistent Cancel + Save, both disabled until edits */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        spacing={1.5}
        sx={{
          flexShrink: 0,
          px: 3,
          py: 1.75,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paperAlt',
        }}
      >
        <Button
          variant="text"
          color="inherit"
          disabled={!hasEdits}
          onClick={onClose}
          sx={{ textTransform: 'none' }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!hasEdits}
          onClick={onSave}
          sx={{ textTransform: 'none' }}
        >
          Save
        </Button>
      </Stack>
    </Box>
  );
}

// ── ADD FAQ PANEL ─────────────────────────────────────────────────────────

function AddFaqPanel({
  fullscreen,
  onToggleFullscreen,
  attachments,
  onAttachmentsChange,
  viewingAttachmentId,
  onViewAttachment,
  onCancel,
  onSave,
}: {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  attachments: Attachment[];
  onAttachmentsChange: (attachments: Attachment[]) => void;
  viewingAttachmentId: string | null;
  onViewAttachment: (id: string | null) => void;
  onCancel: () => void;
  onSave: (faq: Omit<FAQ, 'id' | 'createdAt' | 'reporterId' | 'viewerCount'>) => void;
}) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [stage, setStage] = useState<WorkflowStage>('NDA Signed');
  const [dragOver, setDragOver] = useState(false);
  const [zoom, setZoom] = useState(100);
  useEffect(() => {
    setZoom(100);
  }, [viewingAttachmentId]);

  const currentIndex = attachments.findIndex((a) => a.id === viewingAttachmentId);
  const currentAttachment = currentIndex >= 0 ? attachments[currentIndex] : null;

  function addMockAttachment() {
    const n = attachments.length + 1;
    const kinds: AttachmentKind[] = ['pdf', 'word', 'excel', 'ppt'];
    const kind = kinds[(attachments.length + 1) % kinds.length];
    const ext = kind === 'word' ? 'docx' : kind === 'excel' ? 'xlsx' : kind === 'ppt' ? 'pptx' : 'pdf';
    onAttachmentsChange([
      ...attachments,
      {
        id: `a-newfaq-${Date.now()}`,
        name: `New-Attachment-${n}.${ext}`,
        kind,
        sizeKb: 240,
      },
    ]);
  }
  function removeAttachment(id: string) {
    const remaining = attachments.filter((a) => a.id !== id);
    onAttachmentsChange(remaining);
    if (viewingAttachmentId === id) {
      if (remaining.length > 0) {
        const nextIndex = Math.min(currentIndex, remaining.length - 1);
        onViewAttachment(remaining[nextIndex].id);
      } else {
        // Last attachment removed — close the viewer but keep the panel
        // in fullscreen so it doesn't snap back to 720px.
        onViewAttachment(null);
        if (!fullscreen) onToggleFullscreen();
      }
    }
  }
  function goPrev() {
    if (currentIndex > 0) onViewAttachment(attachments[currentIndex - 1].id);
  }
  function goNext() {
    if (currentIndex >= 0 && currentIndex < attachments.length - 1) {
      onViewAttachment(attachments[currentIndex + 1].id);
    }
  }

  const canSave = question.trim().length > 0 && answer.trim().length > 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box
        sx={{
          flexShrink: 0,
          px: 3,
          pt: 2.25,
          pb: 1.75,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        {/* Live-updates from the question field below so typing flows into
            the panel title. Falls back to "Add a new FAQ" while empty.
            Same primary-text styling as the edit-FAQ panel header. */}
        <Tooltip
          title={question.trim().length > 50 ? question.trim() : ''}
          placement="bottom-start"
        >
          <Typography
            variant="h6"
            sx={{
              flex: 1,
              minWidth: 0,
              fontWeight: 600,
              lineHeight: 1.35,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {question.trim() || 'Add a new FAQ'}
          </Typography>
        </Tooltip>
        <Tooltip
          title={
            viewingAttachmentId !== null
              ? 'Close attachment viewer'
              : fullscreen
                ? 'Collapse panel'
                : 'Expand panel'
          }
        >
          <HaloIconButton
            size="small"
            onClick={() => {
              if (viewingAttachmentId !== null) {
                onViewAttachment(null);
              } else {
                onToggleFullscreen();
              }
            }}
          >
            <FontAwesomeIcon
              icon={viewingAttachmentId !== null || fullscreen ? faCompress : faExpand}
            />
          </HaloIconButton>
        </Tooltip>
        <HaloIconButton size="small" onClick={onCancel}>
          <FontAwesomeIcon icon={faXmark} />
        </HaloIconButton>
      </Box>

      {/* Body — viewer pane on the LEFT (pre-mounted whenever the panel
          is expanded so opening an attachment doesn't jump the layout),
          form fields on the RIGHT. Mirrors the buyer-question and
          edit-FAQ panels. */}
      <Box sx={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {(fullscreen || currentAttachment) && (
          <Box
            sx={{
              flex: 1,
              // Same minHeight: 0 + overflow: hidden guard as the other
              // viewer wrappers — the MockDocumentPage has a 900px
              // min-height that would otherwise push the flex chain
              // past the body height and trigger the Drawer Paper's
              // overflow:auto, scrolling the whole panel.
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRight: 1,
              borderColor: 'divider',
            }}
          >
            {currentAttachment ? (
              <AttachmentViewer
                attachment={currentAttachment}
                zoom={zoom}
                onZoomChange={setZoom}
                onPrev={currentIndex > 0 ? goPrev : undefined}
                onNext={
                  currentIndex < attachments.length - 1 ? goNext : undefined
                }
                indexLabel={`${currentIndex + 1} of ${attachments.length}`}
              />
            ) : (
              <AttachmentViewerEmptyState />
            )}
          </Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0, overflowY: 'auto', p: 3 }}>
          <Stack spacing={3}>
            <Box>
              <SectionTitle>Question</SectionTitle>
              <HaloTextField
                value={question}
                onChange={setQuestion}
                placeholder="What question is being answered?"
                multiline
                minRows={2}
                fullWidth
              />
            </Box>
            <Box>
              <SectionTitle>Answer</SectionTitle>
              <HaloTextField
                value={answer}
                onChange={setAnswer}
                placeholder="Draft the FAQ response. This will be visible to buyers from the stage you select."
                multiline
                minRows={6}
                fullWidth
              />
            </Box>
            <Box>
              <SectionTitle>Visible from stage</SectionTitle>
              <Box sx={{ maxWidth: 280 }}>
                <InlineStagePicker value={stage} onChange={setStage} />
              </Box>
            </Box>
            <Box>
              <SectionTitle>Attachments</SectionTitle>
              {attachments.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
                  {attachments.map((a) => (
                    <AttachmentChip
                      key={a.id}
                      attachment={a}
                      active={a.id === viewingAttachmentId}
                      onClick={() => onViewAttachment(a.id)}
                      onRemove={() => removeAttachment(a.id)}
                    />
                  ))}
                </Stack>
              )}
              <Box
                onClick={addMockAttachment}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  addMockAttachment();
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 2,
                  py: 2,
                  border: '1px dashed',
                  borderColor: dragOver ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  bgcolor: dragOver ? 'action.hover' : 'background.paperAlt',
                  cursor: 'pointer',
                  transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{ color: 'text.secondary', display: 'flex' }}>
                  <FontAwesomeIcon icon={faUpload} fontSize={16} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 400 }}>
                    Drop files here or click to browse
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    PDF, Word, Excel, PowerPoint
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Stack>
        </Box>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        spacing={1}
        sx={{
          flexShrink: 0,
          px: 3,
          py: 1.75,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'background.paperAlt',
        }}
      >
        <Button variant="outlined" color="inherit" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!canSave}
          onClick={() =>
            onSave({
              question: question.trim(),
              answer: answer.trim(),
              stage,
              attachments,
            })
          }
        >
          Save FAQ
        </Button>
      </Stack>
    </Box>
  );
}


function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      sx={{
        fontSize: 12,
        fontWeight: 400,
        letterSpacing: 0.4,
        color: 'text.secondary',
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );
}

// ── Avatars ───────────────────────────────────────────────────────────────

function AssigneeAvatar({
  user,
  size = 24,
}: {
  user: (typeof USERS)[number] | null;
  size?: number;
}) {
  if (!user) return <UnassignedAvatar size={size} />;
  return (
    <Tooltip title={userFullName(user)}>
      <Avatar
        sx={{
          width: size,
          height: size,
          fontSize: size <= 22 ? 10 : 11,
          fontWeight: 500,
          bgcolor: user.avatarColor,
          color: 'common.white',
          letterSpacing: 0.5,
        }}
      >
        {userInitials(user)}
      </Avatar>
    </Tooltip>
  );
}

function UnassignedAvatar({ size = 24 }: { size?: number }) {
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

function BuyerContactAvatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name
    .split(' ')
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2);
  return (
    <Tooltip title={name}>
      <Avatar
        sx={{
          width: size,
          height: size,
          fontSize: size <= 24 ? 10 : 11,
          fontWeight: 500,
          bgcolor: 'transparent',
          color: 'text.primary',
          border: 1,
          borderColor: 'divider',
          letterSpacing: 0.5,
        }}
      >
        {initials}
      </Avatar>
    </Tooltip>
  );
}

// ── Attention flag ─────────────────────────────────────────────────────────

function AttentionFlag({ value }: { value: boolean }) {
  if (value) {
    return (
      <Tooltip title="Requires attention">
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: 'warning.main',
          }}
        />
      </Tooltip>
    );
  }
  // No flag rendered when the question doesn't require attention — the
  // empty cell speaks for itself.
  return <Box component="span" sx={{ display: 'inline-block', width: 8, height: 8 }} />;
}

// ── Attachment viewer ──────────────────────────────────────────────────────

// Empty state shown in the LEFT viewer pane when the bubbles panel is
// expanded but no attachment has been opened yet. Pre-mounted so that
// clicking an attachment doesn't cause a column to slide into existence.

function AttachmentViewerEmptyState() {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.paperAlt',
        p: 4,
      }}
    >
      <Stack alignItems="center" spacing={1.5} sx={{ color: 'text.secondary' }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 1,
            borderColor: 'divider',
          }}
        >
          <FontAwesomeIcon icon={faFileLines} style={{ fontSize: 22 }} />
        </Box>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          No attachment selected
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', textAlign: 'center', maxWidth: 280 }}
        >
          Click any attachment in the conversation to preview it here.
        </Typography>
      </Stack>
    </Box>
  );
}

interface AttachmentViewerProps {
  attachment: Attachment;
  zoom: number;
  onZoomChange: (z: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  indexLabel: string;
}
function AttachmentViewer({
  attachment,
  zoom,
  onZoomChange,
  onPrev,
  onNext,
  indexLabel,
}: AttachmentViewerProps) {
  const icon = attachmentIcon(attachment.kind);
  const zoomOut = () => onZoomChange(Math.max(50, zoom - 25));
  const zoomIn = () => onZoomChange(Math.min(200, zoom + 25));

  return (
    <Box
      sx={{
        flex: 1,
        // Mirrors the left-pane wrapper guard: the MockDocumentPage inside
        // sets a 900px min-height, and without minHeight: 0 the default
        // flex min-height: auto refuses to shrink below content, breaking
        // the parent flex chain.
        minHeight: 0,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paperAlt',
      }}
    >
      {/* Toolbar */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          flexShrink: 0,
          px: 2,
          py: 1.25,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Tooltip title="Previous attachment">
          <span>
            <HaloIconButton size="small" disabled={!onPrev} onClick={onPrev}>
              <FontAwesomeIcon icon={faChevronLeft} fontSize={13} />
            </HaloIconButton>
          </span>
        </Tooltip>
        <Tooltip title="Next attachment">
          <span>
            <HaloIconButton size="small" disabled={!onNext} onClick={onNext}>
              <FontAwesomeIcon icon={faChevronRight} fontSize={13} />
            </HaloIconButton>
          </span>
        </Tooltip>

        <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 0, mx: 1 }}>
          <Box sx={{ color: 'text.secondary', display: 'flex' }}>
            <FontAwesomeIcon icon={icon} fontSize={14} />
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 400,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {attachment.name}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', flexShrink: 0 }}>
            {indexLabel}
          </Typography>
        </Stack>

        <Tooltip title="Zoom out">
          <span>
            <HaloIconButton size="small" disabled={zoom <= 50} onClick={zoomOut}>
              <FontAwesomeIcon icon={faMagnifyingGlassMinus} fontSize={13} />
            </HaloIconButton>
          </span>
        </Tooltip>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            minWidth: 40,
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {zoom}%
        </Typography>
        <Tooltip title="Zoom in">
          <span>
            <HaloIconButton size="small" disabled={zoom >= 200} onClick={zoomIn}>
              <FontAwesomeIcon icon={faMagnifyingGlassPlus} fontSize={13} />
            </HaloIconButton>
          </span>
        </Tooltip>
        <Tooltip title="Download">
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faArrowDownToLine} fontSize={13} />
          </HaloIconButton>
        </Tooltip>
      </Stack>

      {/* Canvas — scrollable mock page that scales with zoom. */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 4,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <MockDocumentPage attachment={attachment} zoom={zoom} />
      </Box>
    </Box>
  );
}

// Stylised placeholder for the open document — looks like a page from the
// file type. Not real content; deliberately generic so the demo conveys
// the interaction without misrepresenting any real document.
function MockDocumentPage({ attachment, zoom }: { attachment: Attachment; zoom: number }) {
  const scale = zoom / 100;
  const baseWidth = 720;
  return (
    <Box
      sx={{
        width: baseWidth * scale,
        flexShrink: 0,
        bgcolor: 'common.white',
        border: 1,
        borderColor: 'divider',
        boxShadow: (t) => `0 2px 8px ${alpha(t.palette.text.primary, 0.06)}`,
        p: 6,
        minHeight: 900 * scale,
        transition: 'width 150ms ease-out',
      }}
    >
      <Stack spacing={2}>
        <Typography
          variant="h6"
          sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.35 }}
        >
          {attachment.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {attachment.kind.toUpperCase()} preview · Helios Climate Systems
        </Typography>
        {attachment.kind === 'excel' ? <MockSpreadsheet /> : <MockProse />}
      </Stack>
    </Box>
  );
}

function MockProse() {
  const paragraphs = [
    'This document forms part of the data-room materials issued under NDA. It is provided to assist the recipient in evaluating the opportunity and should be read in conjunction with the Confidential Information Memorandum.',
    'Defined terms used herein have the meanings ascribed to them in the relevant transaction documents. Where a term is used inconsistently between this document and the CIM, the CIM definition prevails.',
    'Recurring revenue is defined as contracted subscription, support, and managed-service revenue under contracts of 12+ months. One-off implementation and professional-service fees are excluded from this metric.',
    'A reconciliation between management accounts and audited financial statements is set out in Appendix B. Material adjustments are accompanied by explanatory commentary; immaterial reclassifications are not separately disclosed.',
    'The contents of this document are confidential and may not be reproduced, distributed, or disclosed to any third party without the prior written consent of the seller and its advisers.',
  ];
  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      {paragraphs.map((p, i) => (
        <Typography
          key={i}
          sx={{
            fontSize: 13,
            lineHeight: 1.7,
            color: 'text.primary',
            fontWeight: 300,
          }}
        >
          {p}
        </Typography>
      ))}
    </Stack>
  );
}

function MockSpreadsheet() {
  const headers = ['Period', 'ARR (£m)', 'NDR', 'Logos', 'Comment'];
  const rows = [
    ['Q1 FY24', '38.4', '108%', '412', 'Strong renewals'],
    ['Q2 FY24', '41.9', '111%', '438', 'Two large upsells'],
    ['Q3 FY24', '44.2', '109%', '451', 'One mid-market churn'],
    ['Q4 FY24', '47.6', '112%', '479', 'Anchor renewal closed'],
    ['Q1 FY25', '51.0', '113%', '498', 'Pricing change effective'],
    ['Q2 FY25', '54.8', '114%', '519', 'Cohort expansion'],
  ];
  return (
    <Box
      sx={{
        mt: 1,
        border: 1,
        borderColor: 'divider',
        '& .row': { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)' },
        '& .cell': {
          px: 1.25,
          py: 0.75,
          borderRight: 1,
          borderColor: 'divider',
          fontSize: 12,
          color: 'text.primary',
          '&:last-of-type': { borderRight: 0 },
        },
      }}
    >
      <Box
        className="row"
        sx={{ bgcolor: 'background.paperAlt', borderBottom: 1, borderColor: 'divider' }}
      >
        {headers.map((h) => (
          <Box key={h} className="cell" sx={{ fontWeight: 500 }}>
            {h}
          </Box>
        ))}
      </Box>
      {rows.map((r, i) => (
        <Box
          key={i}
          className="row"
          sx={{
            borderBottom: i < rows.length - 1 ? 1 : 0,
            borderColor: 'divider',
            '& .cell': { fontVariantNumeric: 'tabular-nums' },
          }}
        >
          {r.map((c, j) => (
            <Box key={j} className="cell">
              {c}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

// ── Attachment chip ────────────────────────────────────────────────────────

function AttachmentChip({
  attachment,
  onClick,
  onRemove,
  active,
}: {
  attachment: Attachment;
  onClick?: () => void;
  onRemove?: () => void;
  active?: boolean;
}) {
  const icon = attachmentIcon(attachment.kind);
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      onClick={onClick}
      sx={{
        px: 1,
        py: 0.5,
        border: 1,
        borderColor: active ? 'primary.main' : 'divider',
        borderRadius: 1,
        bgcolor: active ? 'action.selected' : 'background.paper',
        maxWidth: 280,
        color: 'text.primary',
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
      }}
    >
      <Box sx={{ color: 'text.secondary', display: 'flex' }}>
        <FontAwesomeIcon icon={icon} fontSize={14} />
      </Box>
      <Typography
        variant="caption"
        sx={{
          color: 'text.primary',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {attachment.name}
      </Typography>
      {onRemove && (
        <Tooltip title="Remove">
          <Box
            component="span"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              onRemove();
            }}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              ml: 0.25,
              width: 18,
              height: 18,
              borderRadius: '50%',
              color: 'text.secondary',
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
            }}
          >
            <FontAwesomeIcon icon={faXmark} fontSize={11} />
          </Box>
        </Tooltip>
      )}
    </Stack>
  );
}

function attachmentIcon(kind: AttachmentKind) {
  switch (kind) {
    case 'excel':
      return faFileExcel;
    case 'pdf':
      return faFilePdf;
    case 'word':
      return faFileWord;
    case 'ppt':
      return faFilePowerpoint;
    default:
      return faFileLines;
  }
}

// ── Sort helpers ──────────────────────────────────────────────────────────

function sortBuyerRows(
  a: BuyerQuestion,
  b: BuyerQuestion,
  sort: BuyerSortState,
): number {
  if (sort.key === 'default') return defaultBuyerQuestionSort(a, b);
  const mult = sort.dir === 'asc' ? 1 : -1;
  if (sort.key === 'attention') {
    if (a.requiresAttention === b.requiresAttention) return defaultBuyerQuestionSort(a, b);
    return mult * (a.requiresAttention ? -1 : 1);
  }
  if (sort.key === 'description') {
    return mult * a.description.localeCompare(b.description);
  }
  if (sort.key === 'buyer') {
    return mult * buyerName(a.buyerId).localeCompare(buyerName(b.buyerId));
  }
  if (sort.key === 'stage') {
    return mult * (stageRank(a.buyerStageAtReport) - stageRank(b.buyerStageAtReport));
  }
  if (sort.key === 'status') {
    return mult * a.status.localeCompare(b.status);
  }
  if (sort.key === 'responses') {
    return mult * (a.thread.length - b.thread.length);
  }
  if (sort.key === 'lastActivity') {
    return (
      mult * (new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime())
    );
  }
  if (sort.key === 'assignee') {
    if (a.assigneeId == null && b.assigneeId == null) return 0;
    if (a.assigneeId == null) return 1;
    if (b.assigneeId == null) return -1;
    const ua = USERS.find((u) => u.id === a.assigneeId)!;
    const ub = USERS.find((u) => u.id === b.assigneeId)!;
    return mult * userFullName(ua).localeCompare(userFullName(ub));
  }
  return 0;
}

function sortFaqRows(a: FAQ, b: FAQ, sort: FaqSortState): number {
  const mult = sort.dir === 'asc' ? 1 : -1;
  if (sort.key === 'question') {
    return mult * a.question.localeCompare(b.question);
  }
  if (sort.key === 'stage') {
    return mult * (stageRank(a.stage) - stageRank(b.stage));
  }
  if (sort.key === 'createdAt') {
    return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
  if (sort.key === 'viewerCount') {
    return mult * (a.viewerCount - b.viewerCount);
  }
  if (sort.key === 'reporter') {
    const ua = USERS.find((u) => u.id === a.reporterId);
    const ub = USERS.find((u) => u.id === b.reporterId);
    return mult * (ua ? userFullName(ua) : '').localeCompare(ub ? userFullName(ub) : '');
  }
  return 0;
}

function buyerSortLabel(s: BuyerSortState): string {
  if (s.key === 'default') {
    return 'Sorted by Attention → Anchor → Priority → Stage → Last activity';
  }
  const labels: Record<Exclude<BuyerSortKey, 'default'>, string> = {
    attention: 'Attention',
    description: 'Question',
    buyer: 'Buyer',
    stage: 'Stage',
    status: 'Status',
    responses: 'Responses',
    lastActivity: 'Last activity',
    assignee: 'Assignee',
  };
  const numericKey =
    s.key === 'responses' || s.key === 'lastActivity' || s.key === 'stage';
  const dir =
    s.dir === 'asc'
      ? numericKey
        ? 'low to high'
        : 'A→Z'
      : numericKey
        ? 'high to low'
        : 'Z→A';
  return `Sorted by ${labels[s.key]} (${dir})`;
}

function faqSortLabel(s: FaqSortState): string {
  const labels: Record<FaqSortKey, string> = {
    question: 'Question',
    stage: 'Stage',
    createdAt: 'Created',
    viewerCount: 'Viewers',
    reporter: 'Reporter',
  };
  const dir =
    s.dir === 'asc'
      ? s.key === 'viewerCount' || s.key === 'createdAt'
        ? 'low to high'
        : 'A→Z'
      : s.key === 'viewerCount' || s.key === 'createdAt'
        ? 'high to low'
        : 'Z→A';
  return `Sorted by ${labels[s.key]} (${dir})`;
}
