import {
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faBars,
  faBolt,
  faArrowDownToLine,
  faArrowRight,
  faBarsStaggered,
  faChartColumn,
  faChevronDown,
  faCircleCheck,
  faCircleDot,
  faCircleQuestion,
  faMessageQuestion,
  faClockRotateLeft,
  faComment,
  faFile,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faFilePowerpoint,
  faFileWord,
  faFileZipper,
  faTriangleExclamation,
  faFolder,
  faFolderOpen,
  faGripHorizontal,
  faList,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faPaperclip,
  faPen,
  faCheck,
  faImage,
  faSitemap,
  faSliders,
  faSortAmountDown,
  faSidebar,
  faExpandWide,
  faCompressWide,
  faLanguage,
  faCopy,
  faStar,
  faSparkles,
  faTrash,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AiAssistantSvg from '~/assets/ai-assistant-icon.svg';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import DatasiteLogoCircleSvg from '~/assets/datasite-logo-circle.svg';
import SubmitButtonSvg from '~/assets/submit-button.svg';
import DiligenceBlockSvg from '~/assets/diligence-block.svg';
import {
  Badge,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  InputAdornment,
  InputBase,
  LinearProgress,
  Link,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Popover,
  Select,
  SelectChangeEvent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DatasiteAppSwitcher, DatasitePrototypeShell } from '~/shared';
import {
  type FileType,
  type ViewMode,
  type Page,
  type ViewerDoc,
  type AnnotationThreadEntry,
  type Annotation,
  type DashDoc,
  type DashTreeNode,
  type DashFolderNode,
  type DashDocLeaf,
  type DocFile,
  type FolderNode,
  type SortBy,
  type SidecarDocRef,
  type SidecarMessage,
  type Scenario,
  type DealSize,
  SMALL_DEAL_DOCS,
  BIG_DEAL_DOCS,
  BIG_DEAL_ACTIVE_IDS,
  BIG_DEAL_TREE,
  categoryMeta,
  getDashDocIds,
  DASH_TREE,
  ACTIVE_READ_DOC_IDS,
  FILE_ICON_MAP,
  FILE_COLOR_MAP,
  DOCS,
  FOLDER_TREE,
  TYPE_COLORS,
  RICH_TEXT_CONTENT,
  FALLBACK_PARAGRAPHS,
  getRichTextParagraphs,
  addedAtToSortKey,
  getDocIndexMap,
  PEOPLE,
  aiAnswerFor,
  CANNED_AI_RESPONSES,
  getNextCannedResponse,
  BIG_DEAL_SEED_ANNOTATIONS,
  SEED_ANNOTATIONS,
} from './data';

function HighlightedText({ text, highlight }: { text: string; highlight?: string | null }) {
  if (!highlight) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <Box
        component="span"
        data-highlight="true"
        sx={{
          bgcolor: 'warning.light',
          borderRadius: 0.375,
          px: 0.375,
          py: 0.125,
          boxDecorationBreak: 'clone',
        }}
      >
        {text.slice(idx, idx + highlight.length)}
      </Box>
      {text.slice(idx + highlight.length)}
    </>
  );
}

function RichTextPage({ docName, pageNum, highlightText }: { docName: string; pageNum: number; highlightText?: string | null }) {
  const allParagraphs = getRichTextParagraphs(docName, pageNum);

  // When a highlight is active, find which paragraph contains it and center
  // the visible slice on that paragraph so it's always within the page bounds.
  // Without a highlight, show the first 3 paragraphs as normal.
  let paragraphs = allParagraphs.slice(0, 3);
  if (highlightText) {
    const lower = highlightText.toLowerCase();
    const matchIdx = allParagraphs.findIndex(p => p.toLowerCase().includes(lower));
    if (matchIdx !== -1) {
      const start = Math.max(0, matchIdx - 1);
      paragraphs = allParagraphs.slice(start, start + 3);
    }
  }

  return (
    <Box>
      {pageNum === 1 && (
        <Box sx={{ mb: 2.5, pb: 1.5, borderBottom: '2px solid', borderBottomColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: 13, lineHeight: 1.3, mb: 0.5, color: 'text.primary' }}>
            {docName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').trim()}
          </Typography>
          <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>
            Project Lighthouse · Confidential Due Diligence Material
          </Typography>
        </Box>
      )}
      <Stack spacing={2}>
        {paragraphs.map((para, i) => (
          <Typography key={i} sx={{ fontSize: 11.5, lineHeight: 1.7, color: 'text.primary', textAlign: 'justify' }}>
            <HighlightedText text={para} highlight={highlightText} />
          </Typography>
        ))}
      </Stack>
    </Box>
  );
}

// ── Document viewer ───────────────────────────────────────────────────────────

function DocPreviewContent({ doc, page, highlightText }: { doc: ViewerDoc; page: number; highlightText?: string | null }) {
  const title = doc.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ').replace(/\s+v\d+\s*/gi, ' ').trim();

  if (doc.fileType === 'excel') {
    const rows = ['Revenue', 'COGS', 'Gross Profit', 'EBITDA', 'Net Income', 'Cash Flow'];
    const cols = ['FY2023', 'FY2024', 'FY2025E'];
    const vals = [['$124M', '$138M', '$155M'], ['$48M', '$52M', '$57M'], ['$76M', '$86M', '$98M'], ['$31M', '$37M', '$44M'], ['$18M', '$22M', '$28M'], ['$24M', '$29M', '$35M']];
    return (
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: 13, mb: 2, color: 'text.primary' }}>{title}</Typography>
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 0.5, overflow: 'hidden' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '140px repeat(3, 1fr)' }}>
            <Box sx={{ p: 0.75, bgcolor: 'grey.100', borderRight: '1px solid', borderRightColor: 'divider', borderBottom: '1px solid', borderBottomColor: 'divider' }} />
            {cols.map(c => (
              <Box key={c} sx={{ p: 0.75, bgcolor: 'grey.100', borderRight: '1px solid', borderRightColor: 'divider', borderBottom: '1px solid', borderBottomColor: 'divider', textAlign: 'right' }}>
                <Typography sx={{ fontSize: 10, fontWeight: 600, color: 'text.secondary' }}>{c}</Typography>
              </Box>
            ))}
            {rows.map((row, i) => (
              <>
                <Box key={`${row}-label`} sx={{ p: 0.75, borderRight: '1px solid', borderRightColor: 'divider', borderBottom: '1px solid', borderBottomColor: 'divider', bgcolor: i % 2 ? 'grey.50' : 'transparent' }}>
                  <Typography sx={{ fontSize: 10, color: 'text.primary' }}>{row}</Typography>
                </Box>
                {vals[i].map((v, j) => (
                  <Box key={`${row}-${j}`} sx={{ p: 0.75, borderRight: '1px solid', borderRightColor: 'divider', borderBottom: '1px solid', borderBottomColor: 'divider', bgcolor: i % 2 ? 'grey.50' : 'transparent', textAlign: 'right' }}>
                    <Typography sx={{ fontSize: 10, color: 'text.secondary' }}>{v}</Typography>
                  </Box>
                ))}
              </>
            ))}
          </Box>
        </Box>
      </Box>
    );
  }

  if (doc.fileType === 'powerpoint') {
    const lineWidths = [100, 100, 100, 72, 100, 100, 85, 100, 100, 60, 100, 100, 88, 100, 74, 100, 100, 55];
    return (
      <Box>
        <Box sx={{ bgcolor: 'grey.900', borderRadius: 1, p: 3, mb: 3, minHeight: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: 'common.white', lineHeight: 1.3, mb: 0.75 }}>{title}</Typography>
          <Typography sx={{ fontSize: 11, color: 'grey.400' }}>Project Lighthouse · Confidential</Typography>
        </Box>
        <Stack spacing={1.5}>
          {['Overview & objectives', 'Financial performance', 'Market position', 'Strategic initiatives'].map((point, i) => (
            <Stack key={i} direction="row" spacing={1.25} alignItems="flex-start">
              <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: 'grey.900', mt: 0.8, flexShrink: 0 }} />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 11, fontWeight: 600, mb: 0.5, color: 'text.primary' }}>{point}</Typography>
                <Box sx={{ height: 7, bgcolor: 'grey.200', borderRadius: 0.5, width: `${lineWidths[(i * 3) % lineWidths.length]}%` }} />
              </Box>
            </Stack>
          ))}
        </Stack>
        <Typography sx={{ fontSize: 9, color: 'text.disabled', mt: 3 }}>Slide {page} of {doc.pages}</Typography>
      </Box>
    );
  }

  // PDF, Word, and other — use rich text
  return <RichTextPage docName={doc.name} pageNum={page} highlightText={highlightText} />;
}

function DocumentViewer({ doc, onClose, width, annotations, setAnnotations, pendingHighlight, onHighlightDone, pendingPage, onPageDone, onQuickSummary, onNavigateToQuestion, onPageChange, hideAskQuestion }: {
  doc: ViewerDoc;
  onClose: () => void;
  width?: number;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  pendingHighlight?: string | null;
  onHighlightDone?: () => void;
  pendingPage?: number | null;
  onPageDone?: () => void;
  onQuickSummary?: (docName: string, summaryText: string, fileType: FileType) => void;
  onNavigateToQuestion?: (questionId: string) => void;
  onPageChange?: (page: number) => void;
  hideAskQuestion?: boolean;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  useEffect(() => {
    onPageChange?.(currentPage);
  }, [currentPage]); // eslint-disable-line react-hooks/exhaustive-deps
  const [zoom, setZoom] = useState(100); // 100 = fit-to-width; +/– adjusts relative to fit
  const [canvasWidth, setCanvasWidth] = useState(520);
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showAskPanel, setShowAskPanel] = useState(false);
  const [askText, setAskText] = useState('');
  const [askCategory, setAskCategory] = useState('');
  const [askHighPriority, setAskHighPriority] = useState(false);
  const [askSubmitted, setAskSubmitted] = useState(false);
  const askInputRef = useRef<HTMLInputElement | null>(null);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const docQuestionCount = annotations.filter(a => a.type === 'question' && a.docId === doc.id).length;
  const thumbnailStripRef = useRef<HTMLDivElement | null>(null);

  const DOC_SUMMARIES: Record<string, string> = {
    'Q1 2026 Financial Model — Final.xlsx': 'Revenue grew 18% YoY to $42.3M with EBITDA margins expanding to 24%, driven by strong SaaS renewals. The model assumes continued ARR growth of 22% through FY2027 with no material capex requirements.',
    'Management Presentation v2.pptx': 'Covers the company\'s go-to-market strategy, competitive positioning, and 5-year growth roadmap. Key highlights include 94% gross retention, $180M TAM, and two pipeline enterprise deals expected to close in Q2.',
    'Revenue Recognition Policy.pdf': 'Outlines ASC 606 compliance for multi-element SaaS arrangements, with SSP determined using the adjusted market assessment approach. Management applies a 30-day grace period for contract modifications that may warrant reassessment.',
    'IT Security Assessment Summary.docx': 'Third-party assessment identified two medium-severity findings around endpoint management and MFA enforcement gaps, both with remediation plans in progress. No critical vulnerabilities were flagged; SOC 2 Type II audit is scheduled for Q3.',
    'Employment Agreement Template.docx': 'Standard executive agreement with 12-month non-compete, 6-month severance, and double-trigger acceleration on equity. IP assignment clause is broad and covers work done outside normal hours.',
    'EBITDA Bridge 2023–2025.xlsx': 'EBITDA improved from $4.1M to $10.8M over the period, with gross margin expansion (+6pts) and headcount efficiency as the primary drivers. The bridge highlights $2.2M in one-time restructuring costs that should be excluded from run-rate analysis.',
    'Customer Contract — Acme Corp.pdf': 'Three-year MSA with a $1.2M TCV, including a $400K implementation fee and $800K in annual SaaS fees. The agreement includes a 30-day payment clause and a unilateral termination-for-convenience right for the customer after year one.',
    'Market Share Analysis.pdf': 'Company holds an estimated 8% share of its core vertical with room to expand into two adjacent segments currently underserved by incumbents. Analyst consensus places the addressable opportunity at $180–220M over the next three years.',
    'HR Org Chart v3.pdf': 'Current headcount of 214 FTEs across 6 functions; Engineering and Sales account for 61% of total. Three VP-level roles are open, and the CTO position has been vacant for 4 months following a planned departure.',
    'Tax Structuring Analysis — Draft.pdf': 'Preliminary analysis identifies $3.4M in NOL carryforwards set to expire in 2026 and a potential Section 382 limitation triggered by the proposed transaction. Draft status — management is finalizing with outside counsel before sharing.',
    'Board Presentation Q4 2025.pptx': 'Summarizes Q4 performance against plan, approves the 2026 operating budget, and introduces the M&A readiness initiative. Board approved $5M in additional R&D investment and requested a revised cap table analysis ahead of the next meeting.',
    'Software License Inventory.xlsx': 'Catalogs 47 active software licenses with a combined annual spend of $1.1M. Eleven licenses are under-utilized (< 40% seat usage) representing $290K in potential savings, and two agreements lack auto-renewal notification clauses.',
  };

  const handleQuickSummary = () => {
    if (showSummary) { setShowSummary(false); return; }
    setSummaryLoading(true);
    setShowSummary(true);
    setTimeout(() => setSummaryLoading(false), 900);
    const summaryText = DOC_SUMMARIES[doc.name] ?? 'This document covers key deal-related information. Open it for the full context.';
    onQuickSummary?.(doc.name, summaryText, doc.fileType);
  };
  const totalPages = doc.pages || 1;
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Track current page from scroll position
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onScroll = () => {
      let closest = 0;
      let minDist = Infinity;
      pageRefs.current.forEach((el, i) => {
        if (!el) return;
        const dist = Math.abs(el.getBoundingClientRect().top - canvas.getBoundingClientRect().top);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      setCurrentPage(closest + 1);
    };
    canvas.addEventListener('scroll', onScroll, { passive: true });
    return () => canvas.removeEventListener('scroll', onScroll);
  }, []);

  // Keep the active thumbnail visible when the page changes
  useEffect(() => {
    const strip = thumbnailStripRef.current;
    if (!strip || !showThumbnails) return;
    const BASE_W = 520;
    const THUMB_H = Math.round(Math.round(BASE_W * 297 / 210) * (80 / BASE_W));
    const GAP = 8; // gap between thumbnails (1 spacing unit = 8px)
    const LABEL_H = 14;
    const ITEM_H = THUMB_H + LABEL_H + GAP;
    const scrollEl = strip.firstElementChild as HTMLElement | null;
    if (!scrollEl) return;
    const targetTop = (currentPage - 1) * ITEM_H;
    const visibleTop = scrollEl.scrollTop;
    const visibleBot = visibleTop + scrollEl.clientHeight;
    if (targetTop < visibleTop + 8 || targetTop + ITEM_H > visibleBot - 8) {
      scrollEl.scrollTo({ top: targetTop - scrollEl.clientHeight / 2 + ITEM_H / 2, behavior: 'smooth' });
    }
  }, [currentPage, showThumbnails]);

  // Track canvas width so the page scales to fill the viewer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(entries => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setCanvasWidth(w);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Step 1 — copy incoming highlight into local state and clear the parent's pending flag.
  //           This triggers a re-render that commits the <span data-highlight> to the DOM.
  useEffect(() => {
    if (!pendingHighlight) return;
    setActiveHighlight(pendingHighlight);
    onHighlightDone?.();
  }, [pendingHighlight, onHighlightDone]);

  // Step 2 — runs AFTER the re-render that added the highlight span.
  //           At this point querySelector is guaranteed to find the element.
  useEffect(() => {
    if (!activeHighlight) return;
    const timer = setTimeout(() => {
      const mark = canvasRef.current?.querySelector('[data-highlight="true"]') as HTMLElement | null;
      mark?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
    return () => clearTimeout(timer);
  }, [activeHighlight]);

  const scrollToPage = (page: number) => {
    pageRefs.current[page - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Jump to a specific page when opened from a Lana doc ref
  useEffect(() => {
    if (!pendingPage) return;
    const timer = setTimeout(() => {
      scrollToPage(pendingPage);
      onPageDone?.();
    }, 80);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPage]);


  return (
    <Box sx={{
      ...(width ? { width, flexShrink: 0 } : { flex: 1, minWidth: 0 }),
      borderColor: 'divider',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      bgcolor: 'background.paper',
    }}>
      {/* Quick summary banner */}
      <Collapse in={showSummary} sx={{ flexShrink: 0 }}>
        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'primary.light', bgcolor: 'grey.50', display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
          <Box sx={{ fontSize: 11, color: 'primary.main', mt: '2px', flexShrink: 0, display: 'flex' }}><FontAwesomeIcon icon={faSparkles} /></Box>
          {summaryLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={11} sx={{ color: 'primary.main' }} />
              <Typography sx={{ fontSize: 12, color: 'text.secondary', fontStyle: 'italic' }}>Summarizing…</Typography>
            </Box>
          ) : (
            <Typography sx={{ fontSize: 12, color: 'text.primary', lineHeight: 1.6, flex: 1 }}>
              {DOC_SUMMARIES[doc.name] ?? 'This document covers key deal-related information. Open it for the full context.'}
            </Typography>
          )}
          <IconButton size="small" onClick={() => setShowSummary(false)} sx={{ p: '2px', color: 'text.disabled', flexShrink: 0, mt: '-2px' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
          </IconButton>
        </Box>
      </Collapse>

      {/* Inline ask-a-question panel */}
      {!hideAskQuestion && <Collapse in={showAskPanel} sx={{ flexShrink: 0 }}>

        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
          {askSubmitted ? (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ color: 'success.main', fontSize: 13, display: 'flex' }}>
                <FontAwesomeIcon icon={faCheck} />
              </Box>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', flex: 1 }}>
                Question submitted for <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>{doc.name}</Box>. The deal team will respond in Q&amp;A.
              </Typography>
              <IconButton size="small" onClick={() => setShowAskPanel(false)} sx={{ p: '2px', color: 'text.disabled', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
              </IconButton>
            </Stack>
          ) : (
            <Stack spacing={1}>
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Box sx={{ fontSize: 11, color: 'primary.main', flexShrink: 0, display: 'flex' }}><FontAwesomeIcon icon={faCircleQuestion} /></Box>
                <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary', flex: 1 }}>
                  Ask a question about <Box component="span" sx={{ color: 'primary.main' }}>{doc.name}</Box>
                </Typography>
                <IconButton size="small" onClick={() => setShowAskPanel(false)} sx={{ p: '2px', color: 'text.disabled', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
                </IconButton>
              </Stack>
              <TextField
                inputRef={askInputRef}
                fullWidth
                multiline
                minRows={2}
                size="small"
                placeholder="Type your question here…"
                value={askText}
                onChange={e => setAskText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey && askText.trim()) {
                    e.preventDefault();
                    setAnnotations(prev => [{
                      id: `ann-${Date.now()}`, type: 'question' as const,
                      selectedText: '', note: askText.trim(),
                      page: currentPage, docId: doc.id, docName: doc.name,
                      category: askCategory || undefined,
                      highPriority: askHighPriority, answered: false,
                    }, ...prev]);
                    setAskSubmitted(true);
                    setAskText('');
                  }
                }}
                sx={{ mb: 1.5 }}
              />
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Select
                  size="small"
                  displayEmpty
                  value={askCategory}
                  onChange={(e: SelectChangeEvent) => setAskCategory(e.target.value)}
                  sx={{ minWidth: 160, fontSize: 12 }}
                >
                  <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Category (optional)…</MenuItem>
                  {Object.keys(categoryMeta).map(cat => (
                    <MenuItem key={cat} value={cat} sx={{ fontSize: 12 }}>{cat}</MenuItem>
                  ))}
                </Select>
                <Chip
                  label="High priority"
                  size="small"
                  onClick={() => setAskHighPriority(v => !v)}
                  sx={{
                    cursor: 'pointer', fontWeight: 600, fontSize: 11,
                    bgcolor: askHighPriority ? 'warning.main' : 'transparent',
                    color: askHighPriority ? 'warning.contrastText' : 'text.secondary',
                    border: '1px solid', borderColor: askHighPriority ? 'warning.main' : 'divider',
                  }}
                />
                <Box sx={{ flex: 1 }} />
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={!askText.trim()}
                  onClick={() => {
                    setAnnotations(prev => [{
                      id: `ann-${Date.now()}`, type: 'question' as const,
                      selectedText: '', note: askText.trim(),
                      page: currentPage, docId: doc.id, docName: doc.name,
                      category: askCategory || undefined,
                      highPriority: askHighPriority, answered: false,
                    }, ...prev]);
                    setAskSubmitted(true);
                    setAskText('');
                  }}
                  sx={{ fontSize: 11 }}
                >
                  Submit
                </Button>
              </Stack>
            </Stack>
          )}
        </Box>
      </Collapse>}

      {/* Toolbar */}
      <Stack direction="row" alignItems="center" spacing={0.25} sx={{ px: 0.75, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Tooltip title={showThumbnails ? 'Hide page thumbnails' : 'Show page thumbnails'}>
          <IconButton
            size="small"
            onClick={() => setShowThumbnails(v => !v)}
            sx={{ color: showThumbnails ? 'primary.main' : 'text.disabled', bgcolor: showThumbnails ? 'grey.50' : 'transparent' }}
          >
            <FontAwesomeIcon icon={faSidebar} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

        <Button
          size="small"
          startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 9 }} />}
          onClick={handleQuickSummary}
          sx={{ fontSize: 11, flexShrink: 0, py: 0.25, px: 1, color: showSummary ? 'primary.main' : 'text.secondary', bgcolor: showSummary ? 'grey.50' : 'transparent', '&:hover': { bgcolor: 'grey.50', color: 'primary.main' } }}
        >
          Quick summary
        </Button>

        {!hideAskQuestion && (
          <>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

            <Button
              size="small"
              startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 9 }} />}
              onClick={() => {
                setShowAskPanel(v => !v);
                setAskSubmitted(false);
                setAskText('');
                setAskCategory('');
                setAskHighPriority(false);
                setTimeout(() => askInputRef.current?.focus(), 120);
              }}
              sx={{ fontSize: 11, flexShrink: 0, py: 0.25, px: 1, color: showAskPanel ? 'primary.main' : 'text.secondary', bgcolor: showAskPanel ? 'grey.50' : 'transparent', '&:hover': { bgcolor: 'grey.50', color: 'primary.main' } }}
            >
              Ask a question
            </Button>

            {docQuestionCount > 0 && (() => {
              const firstDocQuestion = annotations.find(a => a.type === 'question' && a.docId === doc.id);
              return (
                <>
                  <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />
                  <Tooltip title={`${docQuestionCount} question${docQuestionCount !== 1 ? 's' : ''} — view in Q&A`} placement="bottom">
                    <Box
                      onClick={() => firstDocQuestion && onNavigateToQuestion?.(firstDocQuestion.id)}
                      sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 1, cursor: 'pointer', color: 'primary.main', '&:hover': { bgcolor: 'grey.50' }, flexShrink: 0 }}
                    >
                      <FontAwesomeIcon icon={faComment} style={{ fontSize: 13 }} />
                      <Box sx={{ position: 'absolute', top: 2, right: 2, fontSize: 9, fontWeight: 700, lineHeight: 1, px: 0.5, py: 0.125, borderRadius: 999, bgcolor: 'primary.main', color: 'common.white', minWidth: 14, textAlign: 'center', pointerEvents: 'none' }}>
                        {docQuestionCount}
                      </Box>
                    </Box>
                  </Tooltip>
                </>
              );
            })()}
          </>
        )}

        <Box sx={{ flex: 1 }} />

        <Button
          size="small"
          variant="outlined"
          endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 8 }} />}
          sx={{ fontSize: 10, py: 0.125, px: 1.5, minWidth: 0, borderColor: 'divider', color: 'text.secondary', lineHeight: 1.4, '& .MuiButton-endIcon': { ml: 0.375 } }}
        >
          Translation
        </Button>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Previous page">
          <span>
            <IconButton size="small" disabled={currentPage <= 1} onClick={() => scrollToPage(currentPage - 1)}>
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />
            </IconButton>
          </span>
        </Tooltip>
        <Typography variant="caption" sx={{ minWidth: 52, textAlign: 'center', color: 'text.secondary', fontSize: 11 }}>
          {currentPage} / {totalPages}
        </Typography>
        <Tooltip title="Next page">
          <span>
            <IconButton size="small" disabled={currentPage >= totalPages} onClick={() => scrollToPage(currentPage + 1)}>
              <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12 }} />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Zoom out">
          <IconButton size="small" onClick={() => setZoom(z => Math.max(25, z - 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassMinus} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Reset to fit width" placement="top">
          <Typography
            variant="caption"
            onClick={() => setZoom(100)}
            sx={{ minWidth: 34, textAlign: 'center', color: 'text.secondary', fontSize: 11, cursor: 'pointer', userSelect: 'none', '&:hover': { color: 'text.primary' } }}
          >
            {zoom}%
          </Typography>
        </Tooltip>
        <Tooltip title="Zoom in">
          <IconButton size="small" onClick={() => setZoom(z => Math.min(200, z + 10))}>
            <FontAwesomeIcon icon={faMagnifyingGlassPlus} style={{ fontSize: 12 }} />
          </IconButton>
        </Tooltip>


      </Stack>

      {/* Canvas row — thumbnail strip + main canvas */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden' }}>

      {/* Thumbnail strip */}
      <Box
        ref={thumbnailStripRef}
        sx={{
          width: showThumbnails ? 112 : 0,
          flexShrink: 0,
          overflow: 'hidden',
          transition: 'width 200ms cubic-bezier(0.4,0,0.2,1)',
          borderRight: showThumbnails ? '1px solid' : 'none',
          borderColor: 'divider',
          bgcolor: 'background.defaultAlt',
        }}
      >
        <Box sx={{ width: 112, height: '100%', overflow: 'auto', py: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          {Array.from({ length: totalPages }, (_, i) => {
            const BASE_W = 520;
            const BASE_H = Math.round(BASE_W * 297 / 210);
            const THUMB_W = 80;
            const thumbScale = THUMB_W / BASE_W;
            const thumbH = Math.round(BASE_H * thumbScale);
            const isActive = currentPage === i + 1;
            return (
              <Box
                key={i}
                onClick={() => scrollToPage(i + 1)}
                sx={{ flexShrink: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.375 }}
              >
                {/* Page frame */}
                <Box sx={{
                  width: THUMB_W, height: thumbH,
                  position: 'relative', overflow: 'hidden', flexShrink: 0,
                  borderRadius: '2px',
                  border: '1.5px solid',
                  borderColor: isActive ? 'primary.main' : 'divider',
                  boxShadow: isActive ? '0 0 0 2px' : 'none',
                  outline: isActive ? '2px solid' : 'none',
                  outlineColor: 'primary.main',
                  outlineOffset: '1px',
                  transition: 'border-color 150ms',
                  '&:hover': { borderColor: isActive ? 'primary.main' : 'primary.light' },
                }}>
                  <Box sx={{
                    position: 'absolute', top: 0, left: 0,
                    width: BASE_W, height: BASE_H,
                    transform: `scale(${thumbScale})`,
                    transformOrigin: 'top left',
                    bgcolor: 'background.paper',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}>
                    <Box sx={{ p: 4, height: '100%', overflow: 'hidden' }}>
                      <DocPreviewContent doc={doc} page={i + 1} highlightText={null} />
                    </Box>
                  </Box>
                </Box>
                {/* Page number */}
                <Typography sx={{ fontSize: 9, color: isActive ? 'primary.main' : 'text.disabled', fontWeight: isActive ? 600 : 400, lineHeight: 1 }}>
                  {i + 1}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Scrollable canvas — all pages stacked */}
      <Box
        ref={canvasRef}
        sx={{ flex: 1, overflow: 'auto', bgcolor: 'grey.200', py: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, userSelect: 'none' }}
      >
        {Array.from({ length: totalPages }, (_, i) => {
          const BASE_W  = 520;
          const BASE_H  = Math.round(BASE_W * 297 / 210); // A4 proportions
          const PAGE_MX = 24; // px each side inside the canvas (gap between page edge and canvas edge)
          const fitScale = Math.max(0.15, (canvasWidth - PAGE_MX * 2) / BASE_W);
          const scale    = fitScale * (zoom / 100);
          return (
            // Outer placeholder — provides the correctly-scaled layout footprint for scrolling
            <Box
              key={i}
              ref={(el) => { pageRefs.current[i] = el as HTMLDivElement | null; }}
              sx={{ width: Math.round(BASE_W * scale), height: Math.round(BASE_H * scale), flexShrink: 0, position: 'relative' }}
            >
              {/* Inner page — fixed intrinsic size, visually scaled via CSS transform */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: BASE_W,
                  height: BASE_H,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  bgcolor: 'background.paper',
                  boxShadow: 2,
                  borderRadius: 0.5,
                  p: 4,
                  overflow: 'hidden',
                }}
              >
                {/* Watermark */}
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden' }}>
                  <Box sx={{ transform: 'rotate(-30deg)', opacity: 0.055, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: 46, fontWeight: 900, color: 'common.black', letterSpacing: '0.04em', lineHeight: 1.1 }}>CONFIDENTIAL</Typography>
                    <Typography sx={{ fontSize: 34, fontWeight: 700, color: 'common.black', letterSpacing: '0.08em' }}>Datasite</Typography>
                  </Box>
                </Box>

                <DocPreviewContent doc={doc} page={i + 1} highlightText={activeHighlight} />

                <Typography sx={{ position: 'absolute', bottom: 10, right: 14, fontSize: 9, color: 'text.disabled' }}>
                  Page {i + 1} · For authorized recipients only
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      </Box>{/* end canvas row */}

    </Box>
  );
}

// ── Dashboard view ────────────────────────────────────────────────────────────

// DashDocRow is kept for reference; the tree view uses DashTreeDocRow instead
// @ts-ignore TS6133 — kept for reference
function DashDocRow({ doc, selected, onSelect, hasQuestions, isRead, forceNew, isComplete, onToggleComplete, rowRef }: { doc: DashDoc; selected: boolean; onSelect: (v: ViewerDoc) => void; hasQuestions: boolean; isRead: boolean; forceNew?: boolean; isComplete: boolean; onToggleComplete: () => void; rowRef?: (el: HTMLElement | null) => void }) {
  const showNew = (forceNew || doc.isNew) && !isRead;
  return (
    <TableRow
      ref={rowRef}
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      sx={(theme) => ({
        cursor: 'pointer',
        bgcolor: selected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
        '& .MuiTableCell-root:first-of-type': {
          boxShadow: selected ? `inset 3px 0 0 ${theme.palette.primary.main}` : 'none',
        },
        '&:hover': { bgcolor: selected ? alpha(theme.palette.primary.main, 0.12) : 'action.hover' },
        '& .MuiTableCell-root': { py: 1.25, fontSize: 13 },
      })}
    >
      {/* Completion toggle */}
      <TableCell sx={{ pl: 1.5, pr: 0.5, width: 28 }} onClick={e => { e.stopPropagation(); onToggleComplete(); }}>
        <Tooltip title={isComplete ? 'Mark incomplete' : 'Mark complete'} placement="right">
          <Box sx={{ cursor: 'pointer', fontSize: 15, color: isComplete ? 'success.main' : 'action.disabled', display: 'flex', alignItems: 'center', transition: 'color 150ms', '&:hover': { color: isComplete ? 'error.main' : 'success.main' } }}>
            <FontAwesomeIcon icon={faCircleCheck} />
          </Box>
        </Tooltip>
      </TableCell>
      <TableCell sx={{ pl: 1, pr: 1, width: 32 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: isRead ? 'transparent' : 'primary.main', transition: 'background-color 200ms' }} />
          <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 16 }}>
            <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
          </Box>
        </Stack>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2" sx={{ fontWeight: isRead ? 400 : 600 }}>{doc.name}</Typography>
          {showNew && <Chip label="New" size="small" sx={{ height: 16, fontSize: 10, fontWeight: 700, bgcolor: 'primary.main', color: 'primary.contrastText', px: 0.25 }} />}
          {hasQuestions && (
            <Tooltip title="Has questions">
              <Box sx={{ color: 'text.secondary', fontSize: 14, lineHeight: 1, display: 'flex', alignItems: 'center', opacity: 0.65 }}>
                <FontAwesomeIcon icon={faCircleQuestion} />
              </Box>
            </Tooltip>
          )}
        </Stack>
        <Typography variant="caption" color="text.disabled">{doc.pages} pages · {doc.sizeMb} MB</Typography>
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Box sx={{ color: 'text.disabled', fontSize: 11 }}><FontAwesomeIcon icon={faClockRotateLeft} /></Box>
          <Typography variant="caption" color="text.secondary">{doc.addedAt}</Typography>
        </Stack>
      </TableCell>
      <TableCell align="right" sx={{ pr: 2 }}>
        <Tooltip title="Download">
          <Box component="span" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: 'text.secondary', cursor: 'pointer', fontSize: 13, '&:hover': { color: 'text.primary' } }}>
            <FontAwesomeIcon icon={faArrowDownToLine} />
          </Box>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}

function DashTreeDocRow({ doc, docIndex, indent, selected, onSelect, isRead, isFavorite, rowRef, onContextMenu }: {
  doc: DashDoc; docIndex: string; indent: number; selected: boolean; onSelect: (v: ViewerDoc) => void;
  isRead: boolean;
  isFavorite?: boolean;
  rowRef?: (el: HTMLDivElement | null) => void;
  onContextMenu?: (e: React.MouseEvent, doc: DashDoc, docIndex: string) => void;
}) {
  const isUnread = !isRead && doc.isNew;
  return (
    <Box
      ref={rowRef}
      onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` })}
      onContextMenu={onContextMenu ? (e) => { e.preventDefault(); onContextMenu(e, doc, docIndex); } : undefined}
      sx={(theme) => ({
        display: 'flex', alignItems: 'center', gap: 0.75,
        pl: 1.5 + indent * 1.5, pr: 1.25, py: 0.5,
        cursor: 'pointer',
        bgcolor: selected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
        borderLeft: selected ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
        '&:hover': { bgcolor: selected ? alpha(theme.palette.primary.main, 0.08) : 'action.hover' },
        transition: 'background-color 120ms',
      })}
    >
      {/* Unread dot / favorite star — mutually exclusive, share the same slot */}
      <Box sx={{ width: 10, height: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {isFavorite ? (
          <Box sx={{ fontSize: 9, color: 'warning.main', display: 'flex', lineHeight: 1 }}>
            <FontAwesomeIcon icon={faStar} />
          </Box>
        ) : (
          <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: isUnread ? 'primary.main' : 'transparent', transition: 'background-color 200ms' }} />
        )}
      </Box>

      {/* File icon */}
      <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 12, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
      </Box>

      {/* Name */}
      <Typography sx={{
        fontSize: 12, flex: 1, minWidth: 0,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        fontWeight: isRead ? 400 : 500,
        color: selected ? 'primary.main' : isRead ? 'text.secondary' : 'text.primary',
      }}>
        {doc.name}
      </Typography>
    </Box>
  );
}

function DashTreeFolder({ node, depth, docs, selectedDocId, onSelect, readDocIds, favoriteDocIds, docRowRefs, filteredDocIds, onDocContextMenu }: {
  node: DashFolderNode; depth: number; docs: DashDoc[]; selectedDocId: string | null;
  onSelect: (v: ViewerDoc) => void;
  readDocIds: Set<string>;
  favoriteDocIds?: Set<string>;
  docRowRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  filteredDocIds?: Set<string> | null;
  onDocContextMenu?: (e: React.MouseEvent, doc: DashDoc, docIndex: string) => void;
}) {
  const allDocIds = getDashDocIds(node);
  const isEmpty = allDocIds.length === 0;

  // When a filter is active, auto-expand folders that have matches; otherwise remember user toggle
  const hasMatch = filteredDocIds ? allDocIds.some(id => filteredDocIds.has(id)) : true;
  const [open, setOpen] = useState(true);
  const isOpen = filteredDocIds ? hasMatch : open;

  // If filtering and this folder has no matching docs, hide it only if it also has content (empty folders always show)
  if (filteredDocIds && !hasMatch && !isEmpty) return null;

  const accentColor = node.category ? (categoryMeta[node.category]?.color ?? 'text.secondary') : 'text.secondary';

  const childProps = { docs, selectedDocId, onSelect, readDocIds, favoriteDocIds, docRowRefs, filteredDocIds, onDocContextMenu };

  return (
    <Box sx={{ opacity: isEmpty ? 0.45 : 1 }}>
      {/* Folder header row */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.625}
        onClick={() => { if (!filteredDocIds && !isEmpty) setOpen(o => !o); }}
        sx={{
          pl: 1.25 + depth * 1.5, pr: 1.25,
          py: depth === 0 ? 0.75 : 0.5,
          mt: depth === 0 ? 0.5 : 0,
          cursor: isEmpty ? 'default' : (filteredDocIds ? 'default' : 'pointer'),
          '&:hover': { bgcolor: isEmpty || filteredDocIds ? 'transparent' : 'action.hover' },
          transition: 'background-color 120ms',
          borderRadius: 0.5,
        }}
      >
        {/* Chevron */}
        <Box sx={{
          fontSize: 9, color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0,
          transition: 'transform 150ms',
          transform: (isOpen && !isEmpty) ? 'rotate(0deg)' : 'rotate(-90deg)',
          opacity: isEmpty ? 0 : 1,
        }}>
          <FontAwesomeIcon icon={faChevronDown} />
        </Box>
        {/* Label */}
        <Typography sx={{
          fontSize: depth === 0 ? 11 : 11,
          fontWeight: depth === 0 ? 600 : 500,
          flex: 1, minWidth: 0,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: depth === 0 ? 'text.primary' : 'text.secondary',
          letterSpacing: depth === 0 ? '0.01em' : 0,
        }}>
          {node.label}
        </Typography>
        {/* Doc count */}
        {!isEmpty && (
          <Typography sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0 }}>
            {allDocIds.length}
          </Typography>
        )}
      </Stack>

      {/* Children */}
      <Collapse in={isOpen}>
        {node.children.map(child =>
          child.kind === 'folder' ? (
            <DashTreeFolder key={child.id} node={child} depth={depth + 1} {...childProps} />
          ) : (
            // Hide doc rows that don't match the active filter
            filteredDocIds && !filteredDocIds.has(child.docId) ? null : (
              <DashTreeDocRow
                key={child.docId}
                doc={docs.find(d => d.id === child.docId)!}
                docIndex={child.index}
                indent={depth + 1}
                selected={selectedDocId === child.docId}
                onSelect={onSelect}
                isRead={readDocIds.has(child.docId)}
                isFavorite={favoriteDocIds?.has(child.docId)}
                rowRef={el => { docRowRefs.current[child.docId] = el; }}
                onContextMenu={onDocContextMenu}
              />
            )
          )
        )}
      </Collapse>
    </Box>
  );
}


function DashboardView({ selectedDocId, onSelect, annotations, readDocIds, favoriteDocIds, onToggleFavorite, scenario: _scenario, docs, tree, page, selectedQAId, onSelectQAId, newQAForm, setNewQAForm, leftRailOpen, onToggleLeftRail }: {
  selectedDocId: string | null;
  onSelect: (doc: ViewerDoc) => void;
  annotations: Annotation[];
  readDocIds: Set<string>;
  favoriteDocIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  scenario: Scenario;
  docs: DashDoc[];
  tree: DashFolderNode[];
  page: 'dashboard' | 'documents' | 'qa';
  selectedQAId?: string | null;
  onSelectQAId?: (id: string) => void;
  newQAForm?: { noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null;
  setNewQAForm?: React.Dispatch<React.SetStateAction<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>>;
  leftRailOpen: boolean;
  onToggleLeftRail: () => void;
}) {
  const docRowRefs = useRef<Record<string, HTMLElement | null>>({});
  const questionDocIds = new Set(annotations.filter(a => a.type === 'question').map(a => a.docId));

  // Context menu state
  type DocContextMenu = { mouseX: number; mouseY: number; doc: DashDoc; docIndex: string } | null;
  const [contextMenu, setContextMenu] = useState<DocContextMenu>(null);
  const handleDocContextMenu = (e: React.MouseEvent, doc: DashDoc, docIndex: string) => {
    setContextMenu({ mouseX: e.clientX, mouseY: e.clientY, doc, docIndex });
  };
  const closeContextMenu = () => setContextMenu(null);

  // Sort state
  const [sortBy, setSortBy] = useState<SortBy>('index');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [qaSort, setQaSort] = useState<'newest' | 'priority' | 'status'>('newest');

  // Q&A rail search (only active when page === 'qa')
  const [qaSearch, setQaSearch] = useState('');

  // Index category / sub-category filter state
  const [filterCat, setFilterCat]       = useState<string | null>(null);
  const [filterSubCat, setFilterSubCat] = useState<string | null>(null);

  // Index view: tree (folders + hierarchy) or flat (index numbers, no hierarchy)
  const [indexView, setIndexView] = useState<'tree' | 'flat'>('flat');

  // Stable doc-index map from tree structure (never changes with sort)
  const docIndexMap = useMemo(() => getDocIndexMap(tree), [tree]);

  // Derive categories present in docs (preserving categoryMeta order)
  const presentCats = Object.keys(categoryMeta).filter(cat => docs.some(d => d.category === cat));

  // Sub-cats available under the selected category
  const presentSubCats = filterCat
    ? [...new Set(docs.filter(d => d.category === filterCat).map(d => d.subCategory))].sort()
    : [];

  // Set of doc IDs that pass the current filter (used to prune the tree)
  const filteredDocIds: Set<string> | null = (filterCat || filterSubCat || showOnlyFavorites)
    ? new Set(docs.filter(d =>
        (!filterCat         || d.category    === filterCat) &&
        (!filterSubCat      || d.subCategory === filterSubCat) &&
        (!showOnlyFavorites || favoriteDocIds.has(d.id))
      ).map(d => d.id))
    : null; // null = show all

  // Flat sorted doc list (used when sort != 'index')
  const flatSortedDocs = useMemo(() => {
    let base = showOnlyFavorites ? docs.filter(d => favoriteDocIds.has(d.id)) : docs;
    if (filterCat)    base = base.filter(d => d.category    === filterCat);
    if (filterSubCat) base = base.filter(d => d.subCategory === filterSubCat);
    switch (sortBy) {
      case 'dateNewest': return [...base].sort((a, b) => addedAtToSortKey(a.addedAt) - addedAtToSortKey(b.addedAt));
      case 'dateOldest': return [...base].sort((a, b) => addedAtToSortKey(b.addedAt) - addedAtToSortKey(a.addedAt));
      case 'fileType':   return [...base].sort((a, b) => a.fileType.localeCompare(b.fileType) || a.name.localeCompare(b.name));
      case 'unread': {
        const unread = base.filter(d => !readDocIds.has(d.id));
        const read   = base.filter(d =>  readDocIds.has(d.id));
        return [...unread, ...read];
      }
      case 'name':  return [...base].sort((a, b) => a.name.localeCompare(b.name));
      default:      return base; // 'index' — each view handles index sorting itself
    }
  }, [docs, sortBy, readDocIds, favoriteDocIds, showOnlyFavorites, filterCat, filterSubCat]);

  // Progress stats — driven by read/unread
  const totalDocs  = docs.length;
  const readCount  = readDocIds.size;
  const pct        = totalDocs > 0 ? Math.round((readCount / totalDocs) * 100) : 0;

  // ── Card data ──────────────────────────────────────────────────────────────

  // Card 1 — Diligence Coverage: per-category read segments for the donut
  const coverageSegments = useMemo(() => presentCats.map(cat => {
    const catDocs = docs.filter(d => d.category === cat);
    return {
      label: cat,
      color: categoryMeta[cat]?.color ?? '#868684',
      total: catDocs.length,
      done:  catDocs.filter(d => readDocIds.has(d.id)).length,
    };
  }), [docs, readDocIds, presentCats]);

  // Workstream section rows for the diligence card
  const diligenceSections = coverageSegments.map(seg => ({
    label: seg.label,
    total: seg.total,
    reviewed: seg.done,
  }));

  const projectHeader = (
    <Box sx={{ px: 2, pt: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>Project Lighthouse</Typography>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.375, lineHeight: 1.3 }}>
          Apex Capital Partners
        </Typography>
      </Box>
      <Tooltip title="Hide panel" placement="right" arrow>
        <IconButton size="small" onClick={onToggleLeftRail} sx={{ mt: -0.25, mr: -0.5, color: 'text.disabled', flexShrink: 0, '&:hover': { color: 'text.primary' } }}>
          <FontAwesomeIcon icon={faAnglesLeft} style={{ fontSize: 11 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );

  // Collapsed strip — thin rail with just the expand toggle
  if (!leftRailOpen) {
    return (
      <Box sx={{ width: 36, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 1.75 }}>
        <Tooltip title="Show panel" placement="right" arrow>
          <IconButton size="small" onClick={onToggleLeftRail} sx={{ color: 'text.disabled', '&:hover': { color: 'text.primary' } }}>
            <FontAwesomeIcon icon={faAnglesRight} style={{ fontSize: 11 }} />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  if (page === 'qa') {
    const questions = annotations
      .filter(a => a.type === 'question')
      .filter(q => {
        if (!qaSearch) return true;
        const s = qaSearch.toLowerCase();
        return q.note.toLowerCase().includes(s) ||
          q.docName.toLowerCase().includes(s) ||
          (q.category ?? '').toLowerCase().includes(s);
      })
      .sort((a, b) => {
        if (qaSort === 'priority') {
          if (a.highPriority !== b.highPriority) return a.highPriority ? -1 : 1;
          if (a.answered !== b.answered) return a.answered ? 1 : -1;
          return 0;
        }
        if (qaSort === 'status') {
          if (a.answered !== b.answered) return a.answered ? 1 : -1;
          return 0;
        }
        // 'newest' — preserve insertion order (newest prepended = first in array)
        return 0;
      });

    return (
      <Box sx={{
        width: 280, flexShrink: 0, height: '100%',
        borderRight: '1px solid', borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {projectHeader}

        {/* Search + new question */}
        <Box sx={{ px: 1.5, pt: 1, pb: 0.875, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search questions…"
            value={qaSearch}
            onChange={e => setQaSearch(e.target.value)}
            slotProps={{ input: { sx: { fontSize: 12 } } }}
            sx={{ mb: 0.875 }}
          />
          <Button
            size="small"
            variant="contained"
            disableElevation
            fullWidth
            startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 10 }} />}
            onClick={() => setNewQAForm?.(f => f ? null : { noteText: '', category: '', highPriority: false, docId: '', docName: '' })}
            sx={{ fontSize: 11, textTransform: 'none', py: 0.5 }}
          >
            New question
          </Button>
        </Box>

        {/* Sort controls */}
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ px: 1.5, py: 0.625, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
          <Box sx={{ fontSize: 10, color: 'text.disabled', display: 'flex' }}>
            <FontAwesomeIcon icon={faSortAmountDown} />
          </Box>
          {(['newest', 'priority', 'status'] as const).map(opt => (
            <Box
              key={opt}
              onClick={() => setQaSort(opt)}
              sx={{
                fontSize: 10.5, fontWeight: qaSort === opt ? 600 : 400,
                color: qaSort === opt ? 'primary.main' : 'text.secondary',
                cursor: 'pointer', px: 0.75, py: 0.25, borderRadius: 0.75,
                bgcolor: qaSort === opt ? 'grey.50' : 'transparent',
                textTransform: 'capitalize',
                '&:hover': { bgcolor: 'action.hover' },
                transition: 'all 120ms',
              }}
            >
              {opt === 'newest' ? 'Newest' : opt === 'priority' ? 'Priority' : 'Status'}
            </Box>
          ))}
        </Stack>

        {/* Question list */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {questions.length === 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80 }}>
              <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>
                {qaSearch ? 'No matches.' : 'No questions yet.'}
              </Typography>
            </Box>
          ) : (
            questions.map(q => {
              const isSelected = selectedQAId === q.id;
              const catColor = q.category ? (categoryMeta[q.category]?.color ?? '#6A6A69') : '#6A6A69';
              return (
                <Box
                  key={q.id}
                  onClick={() => {
                    onSelectQAId?.(q.id);
                    if (newQAForm) setNewQAForm?.(null);
                  }}
                  sx={{
                    px: 1.5, py: 1, cursor: 'pointer',
                    borderLeft: '3px solid',
                    borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                    bgcolor: isSelected ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: isSelected ? 'action.selected' : 'action.hover' },
                    borderBottom: '1px solid', borderColor: 'divider',
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    {/* Question text */}
                    <Typography sx={{
                      fontSize: 12, fontWeight: q.answerUnread ? 600 : 500, lineHeight: 1.4,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      color: 'text.primary',
                    }}>
                      {q.note}
                    </Typography>

                    {/* Status row */}
                    <Stack direction="row" alignItems="center" spacing={0.625} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                      {/* Answered/unanswered chip */}
                      <Box component="span" sx={{
                        display: 'inline-flex', alignItems: 'center', gap: 0.375,
                        fontSize: 10, fontWeight: 600, px: 0.625, py: 0.125, borderRadius: 0.75,
                        bgcolor: q.answered ? 'success.light' : 'warning.light',
                        color: q.answered ? 'success.dark' : 'warning.dark',
                      }}>
                        <FontAwesomeIcon icon={q.answered ? faCircleCheck : faCircleDot} style={{ fontSize: 8 }} />
                        {q.answered ? 'Answered' : 'Awaiting'}
                      </Box>

                      {/* New answer badge */}
                      {q.answerUnread && (
                        <Box component="span" sx={{
                          display: 'inline-flex', alignItems: 'center', gap: 0.375,
                          fontSize: 10, fontWeight: 700, px: 0.625, py: 0.125, borderRadius: 0.75,
                          bgcolor: 'grey.50', color: 'primary.main',
                        }}>
                          New answer
                        </Box>
                      )}

                      {/* Category chip */}
                      {q.category && (
                        <Box component="span" sx={{
                          display: 'inline-block',
                          bgcolor: `${catColor}12`, px: 0.625, py: 0.125, borderRadius: 0.75,
                          fontSize: 10, color: catColor, fontWeight: 600,
                        }}>
                          {q.category}
                        </Box>
                      )}
                    </Stack>
                  </Box>
                </Box>
              );
            })
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{
      width: 280, flexShrink: 0, height: '100%', overflow: 'auto',
      borderRight: '1px solid', borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* Project header */}
      {projectHeader}

      {/* Compact progress widget */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {/* Small donut */}
          <Box sx={{ width: 56, height: 56, position: 'relative', flexShrink: 0 }}>
            {(() => {
              const R = 42, circ = 2 * Math.PI * R;
              const arcLen = (pct / 100) * circ;
              return (
                <>
                  <Box component="svg" viewBox="0 0 100 100"
                    sx={{ width: '100%', height: '100%', display: 'block', color: 'primary.main' }}>
                    <circle cx={50} cy={50} r={R} fill="none" stroke="#DBDAD7" strokeWidth={8} />
                    <circle cx={50} cy={50} r={R} fill="none" stroke="currentColor" strokeWidth={8}
                      strokeLinecap="round"
                      strokeDasharray={`${arcLen} ${circ - arcLen}`}
                      transform="rotate(-90, 50, 50)" />
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', lineHeight: 1 }}>{pct}%</Typography>
                  </Box>
                </>
              );
            })()}
          </Box>
          {/* Text */}
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 500, lineHeight: 1.35 }}>
              {diligenceSections.filter(s => s.reviewed === s.total && s.total > 0).length} of {diligenceSections.length} workstreams read
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* Index: chips + tree */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

        {/* INDEX label + view toggle + category chips */}
        <Box sx={{ px: 2, pt: 1.5, pb: 1, flexShrink: 0 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
              Index
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              {/* Sort select */}
              <Select
                variant="standard"
                size="small"
                value={sortBy}
                onChange={(e) => {
                  const next = e.target.value as SortBy;
                  setSortBy(next);
                  if (next !== 'index') setIndexView('flat');
                }}
                startAdornment={
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    <Box sx={{ display: 'flex', color: 'text.disabled', fontSize: 10 }}>
                      <FontAwesomeIcon icon={faSortAmountDown} />
                    </Box>
                  </InputAdornment>
                }
                disableUnderline
                sx={{
                  fontSize: 11,
                  color: sortBy !== 'index' ? 'primary.main' : 'text.secondary',
                  minWidth: 0,
                  bgcolor: sortBy !== 'index' ? 'grey.50' : 'transparent',
                  borderRadius: 0.75,
                  px: 0.5,
                  py: 0.25,
                }}
              >
                <MenuItem value="index">Index order</MenuItem>
                <MenuItem value="dateNewest">Newest first</MenuItem>
                <MenuItem value="dateOldest">Oldest first</MenuItem>
                <MenuItem value="fileType">File type</MenuItem>
                <MenuItem value="unread">Unread first</MenuItem>
                <MenuItem value="name">Name A–Z</MenuItem>
              </Select>
              {/* Tree / flat toggle */}
              <Stack direction="row" spacing={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 0.75, overflow: 'hidden' }}>
                {([
                  ['tree', faSitemap, 'Folder tree — browse by workstream structure'],
                  ['flat', faList,    'Flat list — all docs sorted by index number'],
                ] as const).map(([v, icon, tip]) => (
                  <Tooltip key={v} title={tip} placement="bottom" arrow enterDelay={600} enterNextDelay={600}>
                    <Box onClick={() => { setIndexView(v); if (v === 'tree') setSortBy('index'); }}
                      sx={{
                        px: 0.875, py: 0.375, cursor: 'pointer', display: 'flex', alignItems: 'center',
                        bgcolor: indexView === v ? 'action.selected' : 'transparent',
                        color: indexView === v ? 'text.primary' : 'text.disabled',
                        fontSize: 10,
                        borderRight: v === 'tree' ? '1px solid' : 'none',
                        borderColor: 'divider',
                        transition: 'background-color 120ms, color 120ms',
                        '&:hover': { bgcolor: indexView === v ? 'action.selected' : 'action.hover', color: 'text.primary' },
                      }}
                    >
                      <FontAwesomeIcon icon={icon} />
                    </Box>
                  </Tooltip>
                ))}
              </Stack>
            </Stack>
          </Stack>
          <Box sx={{ display: 'flex', gap: 0.625, flexWrap: 'wrap' }}>
            {favoriteDocIds.size > 0 && (
              <Box
                onClick={() => setShowOnlyFavorites(v => !v)}
                sx={{
                  display: 'inline-flex', alignItems: 'center', gap: 0.375,
                  px: 1, py: 0.25, borderRadius: 5, border: '1px solid',
                  borderColor: showOnlyFavorites ? 'warning.main' : 'warning.light',
                  bgcolor: showOnlyFavorites ? 'warning.main' : 'warning.light',
                  cursor: 'pointer', transition: 'all 140ms',
                  '&:hover': { borderColor: 'warning.main', bgcolor: showOnlyFavorites ? 'warning.main' : 'warning.light' },
                }}
              >
                {showOnlyFavorites && <Box sx={{ fontSize: 8, color: 'common.white', display: 'flex' }}><FontAwesomeIcon icon={faCheck} /></Box>}
                <Box sx={{ fontSize: 9, color: showOnlyFavorites ? 'common.white' : 'warning.dark', display: 'flex' }}>
                  <FontAwesomeIcon icon={faStar} />
                </Box>
                <Typography sx={{ fontSize: 10.5, fontWeight: showOnlyFavorites ? 700 : 500, color: showOnlyFavorites ? 'common.white' : 'warning.dark', lineHeight: 1.2 }}>
                  Favorites
                </Typography>
                <Typography sx={{ fontSize: 10, color: showOnlyFavorites ? 'common.white' : 'warning.dark', opacity: 0.75, lineHeight: 1.2 }}>
                  {favoriteDocIds.size}
                </Typography>
              </Box>
            )}
            {presentCats.map(cat => {
              const meta = categoryMeta[cat];
              const active = filterCat === cat;
              const dimmed = filterCat !== null && !active;
              return (
                <Box key={cat}
                  onClick={() => { if (active) { setFilterCat(null); setFilterSubCat(null); } else { setFilterCat(cat); setFilterSubCat(null); } }}
                  sx={theme => ({
                    display: 'inline-flex', alignItems: 'center', gap: 0.375,
                    px: 1, py: 0.25, borderRadius: 5, border: '1px solid',
                    borderColor: active ? meta.color : dimmed ? 'transparent' : alpha(meta.color, 0.22),
                    bgcolor: active ? meta.color : dimmed ? alpha(meta.color, 0.03) : alpha(meta.color, 0.06),
                    opacity: dimmed ? 0.45 : 1, cursor: 'pointer', transition: 'all 140ms',
                    '&:hover': { opacity: 1, borderColor: meta.color, bgcolor: active ? meta.color : alpha(meta.color, 0.13) },
                  })}
                >
                  {active && <Box sx={{ fontSize: 8, color: 'common.white', display: 'flex' }}><FontAwesomeIcon icon={faCheck} /></Box>}
                  <Typography sx={{ fontSize: 10.5, fontWeight: active ? 700 : 500, color: active ? 'common.white' : meta.color, lineHeight: 1.2 }}>
                    {cat}
                  </Typography>
                  <Typography sx={{ fontSize: 10, color: active ? 'common.white' : meta.color, opacity: 0.75, lineHeight: 1.2 }}>
                    {docs.filter(d => d.category === cat).length}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Sub-category chips */}
        {filterCat && presentSubCats.length > 0 && (
          <Box sx={{ px: 2, pb: 1, flexShrink: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {presentSubCats.map(sub => {
                const meta = categoryMeta[filterCat!];
                const active = filterSubCat === sub;
                const dimmed = filterSubCat !== null && !active;
                return (
                  <Box key={sub} onClick={() => setFilterSubCat(active ? null : sub)}
                    sx={theme => ({
                      display: 'inline-flex', alignItems: 'center', gap: 0.5,
                      px: 1, py: 0.25, borderRadius: 5, border: '1px solid',
                      borderColor: active ? meta.color : dimmed ? 'transparent' : alpha(meta.color, 0.19),
                      bgcolor: active ? meta.color : dimmed ? 'transparent' : alpha(meta.color, 0.05),
                      opacity: dimmed ? 0.4 : 1, cursor: 'pointer', transition: 'all 140ms',
                      '&:hover': { opacity: 1, borderColor: meta.color, bgcolor: active ? meta.color : alpha(meta.color, 0.11) },
                    })}
                  >
                    {active && <Box sx={{ fontSize: 8, color: 'common.white', display: 'flex' }}><FontAwesomeIcon icon={faCheck} /></Box>}
                    <Typography sx={{ fontSize: 10.5, fontWeight: active ? 700 : 400, color: active ? 'common.white' : 'text.secondary', lineHeight: 1.2 }}>{sub}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {/* Clear filter */}
        {(filterCat || showOnlyFavorites) && (
          <Box sx={{ px: 2, pb: 0.75, flexShrink: 0 }}>
            <Box onClick={() => { setFilterCat(null); setFilterSubCat(null); setShowOnlyFavorites(false); }}
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 10 }} />
              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>Clear filter</Typography>
            </Box>
          </Box>
        )}

        {/* Scrollable tree / flat list */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {indexView === 'flat' ? (() => {
            // When a non-index sort is active, defer to flatSortedDocs
            if (sortBy !== 'index' || showOnlyFavorites) {
              if (flatSortedDocs.length === 0) {
                return (
                  <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>No documents to show.</Typography>
                  </Box>
                );
              }
              return flatSortedDocs.map(doc => (
                <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                  selected={selectedDocId === doc.id} onSelect={onSelect}
                  isRead={readDocIds.has(doc.id)}
                  isFavorite={favoriteDocIds.has(doc.id)}
                  rowRef={el => { docRowRefs.current[doc.id] = el; }}
                  onContextMenu={handleDocContextMenu} />
              ));
            }
            // Default index sort
            const base = filteredDocIds
              ? docs.filter(d => filteredDocIds.has(d.id))
              : docs;
            const filtered = showOnlyFavorites ? base.filter(d => favoriteDocIds.has(d.id)) : base;
            const sorted = [...filtered].sort((a, b) => {
              const ai = docIndexMap.get(a.id) ?? '';
              const bi = docIndexMap.get(b.id) ?? '';
              // Numeric version sort: "1.2.3" → [1,2,3]
              const ap = ai.split('.').map(Number);
              const bp = bi.split('.').map(Number);
              for (let i = 0; i < Math.max(ap.length, bp.length); i++) {
                const diff = (ap[i] ?? 0) - (bp[i] ?? 0);
                if (diff !== 0) return diff;
              }
              return 0;
            });
            if (sorted.length === 0) {
              return (
                <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>No documents match this filter.</Typography>
                </Box>
              );
            }
            return sorted.map(doc => (
              <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                selected={selectedDocId === doc.id} onSelect={onSelect}
                isRead={readDocIds.has(doc.id)}
                isFavorite={favoriteDocIds.has(doc.id)}
                rowRef={el => { docRowRefs.current[doc.id] = el; }}
                onContextMenu={handleDocContextMenu} />
            ));
          })() : (sortBy !== 'index' || showOnlyFavorites) ? (
            flatSortedDocs.length === 0 ? (
              <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>No documents to show.</Typography>
              </Box>
            ) : (
              flatSortedDocs.map((doc) => (
                <DashTreeDocRow key={doc.id} doc={doc} docIndex={docIndexMap.get(doc.id) ?? '—'} indent={0}
                  selected={selectedDocId === doc.id} onSelect={onSelect}
                  isRead={readDocIds.has(doc.id)}
                  isFavorite={favoriteDocIds.has(doc.id)}
                  rowRef={el => { docRowRefs.current[doc.id] = el; }}
                  onContextMenu={handleDocContextMenu} />
              ))
            )
          ) : (
            filteredDocIds !== null && filteredDocIds.size === 0 ? (
              <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>No documents match this filter.</Typography>
              </Box>
            ) : (
              tree.map(node => (
                <DashTreeFolder key={node.id} node={node} depth={0} docs={docs}
                  selectedDocId={selectedDocId} onSelect={onSelect}
                  readDocIds={readDocIds} favoriteDocIds={favoriteDocIds}
                  docRowRefs={docRowRefs} filteredDocIds={filteredDocIds}
                  onDocContextMenu={handleDocContextMenu} />
              ))
            )
          )}
        </Box>

      </Box>

      {/* ── Right-click context menu ── */}
      <Menu
        open={Boolean(contextMenu)}
        onClose={closeContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
        slotProps={{ paper: { sx: { minWidth: 200, borderRadius: 1.5, boxShadow: 4 } } }}
      >
        {/* Doc name header */}
        <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
            {contextMenu?.doc.name}
          </Typography>
          <Typography sx={{ fontSize: 10, color: 'text.disabled', mt: 0.25 }}>
            Index {contextMenu?.docIndex}
          </Typography>
        </Box>
        <MenuItem
          onClick={() => {
            if (contextMenu) onToggleFavorite(contextMenu.doc.id);
            closeContextMenu();
          }}
          sx={{ py: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: contextMenu && favoriteDocIds.has(contextMenu.doc.id) ? 'warning.main' : 'text.secondary' }}>
            <FontAwesomeIcon icon={faStar} style={{ fontSize: 13 }} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13 }}>
            {contextMenu && favoriteDocIds.has(contextMenu.doc.id) ? 'Remove from favorites' : 'Mark as favorite'}
          </ListItemText>
        </MenuItem>
        <MenuItem onClick={closeContextMenu} sx={{ py: 1 }}>
          <ListItemIcon sx={{ minWidth: 32 }}>
            <FontAwesomeIcon icon={faLanguage} style={{ fontSize: 13 }} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Translate</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (contextMenu) {
              navigator.clipboard.writeText(`${contextMenu.docIndex} — ${contextMenu.doc.name}`);
            }
            closeContextMenu();
          }}
          sx={{ py: 1 }}
        >
          <ListItemIcon sx={{ minWidth: 32 }}>
            <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13 }} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: 13 }}>Copy name and index</ListItemText>
        </MenuItem>
      </Menu>

    </Box>
  );
}

// ── Documents page ────────────────────────────────────────────────────────────

function ListView({ docs, selectedDocId, onSelect }: { docs: DocFile[]; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  return (
    <Table size="small" sx={{ minWidth: 600 }}>
      <TableHead>
        <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', fontSize: 12, py: 1.25, bgcolor: 'background.defaultAlt' } }}>
          <TableCell sx={{ width: 36 }} />
          <TableCell>Name</TableCell>
          <TableCell>Section</TableCell>
          <TableCell>Size</TableCell>
          <TableCell>Updated</TableCell>
          <TableCell>By</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {docs.map((doc) => (
          <TableRow
            key={doc.id}
            onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
            sx={{ cursor: 'pointer', bgcolor: selectedDocId === doc.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selectedDocId === doc.id ? 'action.focus' : 'action.hover' }, '& td': { py: 1.25, fontSize: 13 } }}
          >
            <TableCell sx={{ pr: 0, pl: 2 }}>
              <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 18 }} />
            </TableCell>
            <TableCell>
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>{doc.name}</Typography>
              <Typography variant="caption" color="text.secondary">{doc.index}</Typography>
            </TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.section}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.size}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.updatedAt}</Typography></TableCell>
            <TableCell><Typography variant="body2" color="text.secondary">{doc.updatedBy}</Typography></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function GridView({ docs, selectedDocId, onSelect }: { docs: DocFile[]; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 2 }}>
      {docs.map((doc) => (
        <Card
          key={doc.id}
          variant="outlined"
          onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
          sx={{ borderRadius: 1, borderColor: selectedDocId === doc.id ? 'primary.main' : 'divider', borderWidth: selectedDocId === doc.id ? 2 : 1 }}
        >
          <CardActionArea sx={{ p: 2 }}>
            <Box sx={{ mb: 1.5 }}>
              <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 28 }} />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4, mb: 0.5, wordBreak: 'break-word', fontSize: 12 }}>{doc.name}</Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>{doc.folder}</Typography>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
              <Typography variant="caption" color="text.disabled">{doc.pages}p</Typography>
            </Stack>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}

function TreeNode({ node, level = 0, selectedDocId, onSelect }: { node: FolderNode; level?: number; selectedDocId: string | null; onSelect: (v: ViewerDoc) => void }) {
  const [open, setOpen] = useState(level === 0);
  const hasChildren = !!node.children?.length;
  const folderDocs = DOCS.filter(d => d.folder === node.name);

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} onClick={() => hasChildren && setOpen(o => !o)}
        sx={{ px: 2, py: 1, pl: 2 + level * 3, cursor: hasChildren ? 'pointer' : 'default', borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
        <Box sx={{ color: 'text.secondary', fontSize: 15, flexShrink: 0, display: 'flex' }}><FontAwesomeIcon icon={open && hasChildren ? faFolderOpen : faFolder} /></Box>
        <Typography variant="body2" sx={{ fontWeight: level === 0 ? 600 : 400, flex: 1 }}>{node.name}</Typography>
        <Chip label={node.count} size="small" sx={{ height: 18, fontSize: 11, '& .MuiChip-label': { px: 0.75 } }} />
      </Stack>
      {open && node.children?.map(child => <TreeNode key={child.id} node={child} level={level + 1} selectedDocId={selectedDocId} onSelect={onSelect} />)}
      {open && !hasChildren && folderDocs.map(doc => (
        <Stack key={doc.id} direction="row" alignItems="center" gap={1.5}
          onClick={() => onSelect({ id: doc.id, name: doc.name, fileType: doc.type, pages: doc.pages, size: doc.size })}
          sx={{ px: 2, py: 0.75, pl: 2 + (level + 1) * 3, borderRadius: 1, cursor: 'pointer', bgcolor: selectedDocId === doc.id ? 'action.selected' : 'transparent', '&:hover': { bgcolor: selectedDocId === doc.id ? 'action.focus' : 'action.hover' } }}
        >
          <FontAwesomeIcon icon={FILE_ICON_MAP[doc.type]} style={{ color: TYPE_COLORS[doc.type], fontSize: 13, flexShrink: 0 }} />
          <Typography variant="body2" sx={{ flex: 1, fontSize: 13 }}>{doc.name}</Typography>
          <Typography variant="caption" color="text.disabled">{doc.size}</Typography>
        </Stack>
      ))}
    </Box>
  );
}

function DocumentsView({ selectedDocId, onSelect }: { selectedDocId: string | null; onSelect: (doc: ViewerDoc) => void }) {
  const [view, setView]     = useState<ViewMode>('list');
  const [search, setSearch] = useState('');

  const filtered = DOCS.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.section.toLowerCase().includes(search.toLowerCase()) ||
    d.folder.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Box>
      <Box sx={{ px: 3, pt: 2, pb: 0.5 }}>
        <Breadcrumbs sx={{ fontSize: 12 }}>
          <Link underline="hover" color="text.secondary" href="#" sx={{ fontSize: 12 }}>Project Lighthouse</Link>
          <Typography color="text.primary" sx={{ fontSize: 12 }}>Documents</Typography>
        </Breadcrumbs>
      </Box>

      <Divider sx={{ mx: 3, mt: 1.5 }} />

      <Stack direction="row" alignItems="center" gap={1.5} sx={{ px: 3, py: 1.5, flexWrap: 'wrap' }}>
        <TextField
          size="small" placeholder="Search documents…" value={search}
          onChange={(e) => setSearch(e.target.value)} sx={{ width: 240 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Box sx={{ fontSize: 13, color: 'text.disabled', display: 'flex' }}><FontAwesomeIcon icon={faMagnifyingGlass} /></Box></InputAdornment> } }}
        />
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Sort"><IconButton size="small"><FontAwesomeIcon icon={faSortAmountDown} style={{ fontSize: 15 }} /></IconButton></Tooltip>
        <Tooltip title="Filter"><IconButton size="small"><FontAwesomeIcon icon={faSliders} style={{ fontSize: 15 }} /></IconButton></Tooltip>
        <Divider orientation="vertical" flexItem />
        <ToggleButtonGroup value={view} exclusive size="small" onChange={(_, v) => v && setView(v)} sx={{ '& .MuiToggleButton-root': { px: 1.25, py: 0.5, border: '1px solid', borderColor: 'divider' } }}>
          <ToggleButton value="list"><Tooltip title="List"><FontAwesomeIcon icon={faList} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
          <ToggleButton value="grid"><Tooltip title="Grid"><FontAwesomeIcon icon={faGripHorizontal} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
          <ToggleButton value="tree"><Tooltip title="Folder tree"><FontAwesomeIcon icon={faSitemap} style={{ fontSize: 13 }} /></Tooltip></ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      <Divider sx={{ mx: 3 }} />

      <Box sx={{ px: 3, py: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {view === 'tree' ? `${FOLDER_TREE.length} sections` : `${filtered.length} document${filtered.length !== 1 ? 's' : ''}`}
        </Typography>
      </Box>

      <Box sx={{ px: 3, pb: 4, overflowX: view === 'list' ? 'auto' : 'visible' }}>
        {view === 'list' && <ListView docs={filtered} selectedDocId={selectedDocId} onSelect={onSelect} />}
        {view === 'grid' && <GridView docs={filtered} selectedDocId={selectedDocId} onSelect={onSelect} />}
        {view === 'tree' && FOLDER_TREE.map(node => <TreeNode key={node.id} node={node} selectedDocId={selectedDocId} onSelect={onSelect} />)}
      </Box>
    </Box>
  );
}

// ── Q&A view ──────────────────────────────────────────────────────────────────

function QAView({
  annotations,
  setAnnotations,
  onOpenDoc,
  selectedId,
  onSelectId,
  newForm,
  setNewForm,
  docs,
  docIndexMap,
}: {
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  onOpenDoc: (docId: string, docName: string, selectedText: string) => void;
  selectedId: string | null;
  onSelectId?: (id: string) => void;
  newForm: { noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null;
  setNewForm: React.Dispatch<React.SetStateAction<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>>;
  docs?: DashDoc[];
  docIndexMap?: Map<string, string>;
}) {
  const handleSaveNew = () => {
    if (!newForm || !newForm.noteText.trim()) return;
    const newId = `ann-${Date.now()}`;
    const newAnnotation: Annotation = {
      id: newId,
      type: 'question',
      selectedText: '',
      note: newForm.noteText,
      page: 1,
      docId: newForm.docId,
      docName: newForm.docName,
      category: newForm.category || undefined,
      highPriority: newForm.highPriority,
      answered: false,
    };
    setAnnotations(prev => [newAnnotation, ...prev]);
    setNewForm(null);
    onSelectId?.(newId);
  };

  const [followUpText, setFollowUpText] = useState('');
  const [showFollowUp, setShowFollowUp] = useState(false);
  const followUpRef = useRef<HTMLInputElement | null>(null);

  // Reset follow-up panel when switching questions
  useEffect(() => {
    setShowFollowUp(false);
    setFollowUpText('');
  }, [selectedId]);

  const handleSubmitFollowUp = () => {
    const text = followUpText.trim();
    if (!text || !selectedId) return;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    setAnnotations(prev => prev.map(a =>
      a.id === selectedId
        ? { ...a, answered: false, thread: [...(a.thread ?? []), { role: 'reviewer' as const, author: 'Irwin Fletcher', date: today, text }] }
        : a
    ));
    setFollowUpText('');
    setShowFollowUp(false);
  };

  const q = selectedId ? annotations.find(a => a.id === selectedId) ?? null : null;
  const catColor = q?.category ? (categoryMeta[q.category]?.color ?? '#6A6A69') : '#6A6A69';

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', display: 'flex', flexDirection: 'column' }}>

      {/* New question form (shown above detail when open) */}
      <Collapse in={newForm !== null}>
        {newForm && (
          <Box sx={{ px: 3, py: 2, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <Stack direction="row" alignItems="center" sx={{ mb: 1.25 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>New question</Typography>
              <Box sx={{ flex: 1 }} />
              <IconButton size="small" onClick={() => setNewForm(null)} sx={{ color: 'text.disabled' }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 11 }} />
              </IconButton>
            </Stack>
            <TextField
              fullWidth
              multiline
              minRows={2}
              autoFocus
              size="small"
              placeholder="Ask the deal team a question about this transaction…"
              value={newForm.noteText}
              onChange={e => setNewForm(f => f ? { ...f, noteText: e.target.value } : f)}
              sx={{ mb: 1.5 }}
            />
            <Select
              size="small"
              displayEmpty
              value={newForm.docId}
              onChange={(e: SelectChangeEvent) => {
                const found = (docs ?? []).find(d => d.id === e.target.value);
                setNewForm(f => f ? { ...f, docId: e.target.value, docName: found?.name ?? '' } : f);
              }}
              sx={{ minWidth: 220, fontSize: 12, mb: 1.5 }}
            >
              <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Link a document (optional)…</MenuItem>
              {(docs ?? []).map(d => (
                <MenuItem key={d.id} value={d.id} sx={{ fontSize: 12 }}>{d.name}</MenuItem>
              ))}
            </Select>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Select
                size="small"
                displayEmpty
                value={newForm.category}
                onChange={(e: SelectChangeEvent) => setNewForm(f => f ? { ...f, category: e.target.value } : f)}
                sx={{ minWidth: 160, fontSize: 12 }}
              >
                <MenuItem value="" sx={{ fontSize: 12, color: 'text.disabled' }}>Category (optional)…</MenuItem>
                {Object.keys(categoryMeta).map(cat => (
                  <MenuItem key={cat} value={cat} sx={{ fontSize: 12 }}>{cat}</MenuItem>
                ))}
              </Select>
              <Chip
                label="High priority"
                size="small"
                onClick={() => setNewForm(f => f ? { ...f, highPriority: !f.highPriority } : f)}
                sx={{
                  cursor: 'pointer', fontWeight: 600, fontSize: 11,
                  bgcolor: newForm.highPriority ? 'warning.main' : 'transparent',
                  color: newForm.highPriority ? 'warning.contrastText' : 'text.secondary',
                  border: '1px solid', borderColor: newForm.highPriority ? 'warning.main' : 'divider',
                }}
              />
              <Box sx={{ flex: 1 }} />
              <Button size="small" onClick={() => setNewForm(null)} sx={{ fontSize: 11, color: 'text.secondary' }}>Cancel</Button>
              <Button
                size="small"
                variant="contained"
                disableElevation
                disabled={!newForm.noteText.trim()}
                onClick={handleSaveNew}
                sx={{ fontSize: 11 }}
              >
                Submit
              </Button>
            </Stack>
          </Box>
        )}
      </Collapse>

      {/* Detail area */}
      <Box sx={{ p: 3 }}>
        {!q ? null : (
          <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 3 }}>

            {/* Status + chips row */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <Chip
                label={q.answered ? 'Answered' : 'Awaiting response'}
                size="small"
                sx={{
                  fontSize: 11, fontWeight: 600,
                  bgcolor: q.answered ? 'success.light' : 'warning.light',
                  color: q.answered ? 'success.dark' : 'warning.dark',
                  border: '1px solid',
                  borderColor: q.answered ? 'success.light' : 'warning.light',
                }}
              />
              {q.category && (
                <Chip
                  label={q.category}
                  size="small"
                  sx={{ fontSize: 11, fontWeight: 600, bgcolor: `${catColor}12`, color: catColor, border: 'none' }}
                />
              )}
              {q.highPriority && (
                <Chip
                  label="High priority"
                  size="small"
                  sx={{
                    fontSize: 11, fontWeight: 600,
                    bgcolor: 'warning.light', color: 'warning.dark',
                    border: '1px solid', borderColor: 'warning.light',
                  }}
                />
              )}
            </Stack>

            {/* Full question text — hidden when thread contains it */}
            {!(q.thread && q.thread.length > 0) && (
              <Typography sx={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6, mb: 2 }}>
                {q.note}
              </Typography>
            )}

            {/* Doc link */}
            {q.docName && (
              <Tooltip title="Opens document" placement="top" arrow>
                <Stack
                  direction="row" alignItems="center" spacing={0.75}
                  onClick={() => onOpenDoc(q.docId, q.docName, '')}
                  sx={{ mb: 2, width: 'fit-content', cursor: 'pointer' }}
                >
                  <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex' }}><FontAwesomeIcon icon={faFile} /></Box>
                  {docIndexMap?.get(q.docId) && (
                    <Typography sx={{ fontSize: 11, color: 'text.disabled', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                      {docIndexMap.get(q.docId)}
                    </Typography>
                  )}
                  <Typography sx={{ fontSize: 12, color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}>
                    {q.docName}
                  </Typography>
                </Stack>
              </Tooltip>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Threaded conversation or single answer */}
            {q.thread && q.thread.length > 0 ? (
              <Stack spacing={2.5}>
                {q.thread.map((entry, i) => {
                  const isReviewer = entry.role === 'reviewer';
                  return (
                    <Box key={i}>
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                        <Box sx={{
                          width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          bgcolor: isReviewer ? 'grey.50' : 'success.light',
                          border: '1px solid', borderColor: isReviewer ? 'divider' : 'success.light',
                        }}>
                          <Typography sx={{ fontSize: 9, fontWeight: 700, color: isReviewer ? 'primary.main' : 'success.dark', lineHeight: 1 }}>
                            {entry.author.split(' ').map(w => w[0]).join('').slice(0, 2)}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary' }}>{entry.author}</Typography>
                        <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>·</Typography>
                        <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>{entry.date}</Typography>
                        <Box sx={{
                          fontSize: 10, fontWeight: 600, px: 0.75, py: 0.125, borderRadius: 0.5,
                          bgcolor: isReviewer ? 'grey.50' : 'success.light',
                          color: isReviewer ? 'primary.main' : 'success.dark',
                          ml: 'auto',
                        }}>
                          {isReviewer ? 'Reviewer' : 'Deal Team'}
                        </Box>
                      </Stack>
                      <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: 1.7, pl: 4 }}>
                        {entry.text}
                      </Typography>
                      {i < q.thread!.length - 1 && <Divider sx={{ mt: 2.5 }} />}
                    </Box>
                  );
                })}
              </Stack>
            ) : q.answered ? (
              <>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.75 }}>
                  Deal Team Response
                </Typography>
                <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: 1.6 }}>
                  {q.answer ?? 'Response provided. Review the referenced document for full context.'}
                </Typography>
              </>
            ) : (
              <Typography sx={{ fontSize: 13, color: 'text.disabled', fontStyle: 'italic' }}>
                Awaiting response from deal team…
              </Typography>
            )}

            {/* Follow-up section */}
            <Divider sx={{ mt: 2.5, mb: 2 }} />
            <Collapse in={showFollowUp}>
              <Stack spacing={1} sx={{ mb: 1.5 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50', border: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontSize: 9, fontWeight: 700, color: 'primary.main', lineHeight: 1 }}>IF</Typography>
                  </Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary' }}>Irwin Fletcher</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>· Follow-up</Typography>
                </Stack>
                <TextField
                  inputRef={followUpRef}
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  placeholder="Ask a follow-up question…"
                  value={followUpText}
                  onChange={e => setFollowUpText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && followUpText.trim()) { e.preventDefault(); handleSubmitFollowUp(); } }}
                  sx={{ ml: 4 }}
                />
                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  <Button size="small" onClick={() => { setShowFollowUp(false); setFollowUpText(''); }} sx={{ fontSize: 11, color: 'text.secondary' }}>Cancel</Button>
                  <Button size="small" variant="contained" disableElevation disabled={!followUpText.trim()} onClick={handleSubmitFollowUp} sx={{ fontSize: 11 }}>Submit</Button>
                </Stack>
              </Stack>
            </Collapse>
            {!showFollowUp && (
              <Button
                size="small"
                startIcon={<FontAwesomeIcon icon={faComment} style={{ fontSize: 10 }} />}
                onClick={() => { setShowFollowUp(true); setTimeout(() => followUpRef.current?.focus(), 80); }}
                sx={{ fontSize: 11, color: 'text.secondary', textTransform: 'none', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
              >
                Add follow-up
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}


function SearchDialog({
  open,
  onClose,
  docs,
  annotations,
  onSelectDoc,
  onSelectQuestion,
}: {
  open: boolean;
  onClose: () => void;
  docs: DashDoc[];
  annotations: Annotation[];
  onSelectDoc: (doc: ViewerDoc) => void;
  onSelectQuestion: (ann: Annotation) => void;
}) {
  const [query, setQuery]       = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset + focus on open
  useEffect(() => {
    if (open) {
      setQuery('');
      setAiAnswer(null);
      setAiThinking(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  // Mock AI answer — fires when query looks like a question
  useEffect(() => {
    const q = query.trim();
    if (!q) { setAiAnswer(null); setAiThinking(false); return; }
    const isQuestion = /\?$|^(what|how|why|when|who|is|are|does|do|can|will|has|have)\b/i.test(q);
    if (!isQuestion) { setAiAnswer(null); setAiThinking(false); return; }
    setAiThinking(true);
    setAiAnswer(null);
    const t = setTimeout(() => {
      setAiThinking(false);
      setAiAnswer(aiAnswerFor(q));
    }, 1100);
    return () => clearTimeout(t);
  }, [query]);

  const q = query.toLowerCase().trim();

  const docResults = !q ? [] : docs.filter(d =>
    d.name.toLowerCase().includes(q) ||
    d.category.toLowerCase().includes(q) ||
    d.subCategory.toLowerCase().includes(q)
  ).slice(0, 5);

  const qaResults = !q ? [] : annotations.filter(a =>
    a.type === 'question' && (
      a.note.toLowerCase().includes(q) ||
      a.selectedText.toLowerCase().includes(q) ||
      a.docName.toLowerCase().includes(q) ||
      (a.category ?? '').toLowerCase().includes(q)
    )
  ).slice(0, 3);

  const peopleResults = !q ? [] : PEOPLE.filter(
    p => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
  );

  const totalResults = docResults.length + qaResults.length + peopleResults.length;
  const hasAi = aiThinking || !!aiAnswer;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        sx: {
          width: 620, maxWidth: '90vw', maxHeight: '72vh',
          borderRadius: 2, overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          m: 0, position: 'fixed', top: '14vh',
        },
      }}
      sx={{
        '& .MuiDialog-container': { alignItems: 'flex-start', pt: 0 },
        '& .MuiBackdrop-root': { backdropFilter: 'blur(2px)', bgcolor: 'grey.900', opacity: 0.2 },
      }}
    >
      {/* ── Input row ──────────────────────────────────────────────────────── */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ color: 'text.secondary', fontSize: 15 }}>
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </Box>
          <InputBase
            inputRef={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
            placeholder="Search documents, Q&A, people…"
            sx={{ flex: 1, fontSize: 15 }}
          />
          <Box sx={{
            fontSize: 10, fontWeight: 500, color: 'text.disabled',
            bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider',
            px: 0.75, py: 0.25, borderRadius: 0.5, lineHeight: 1.6,
          }}>
            Esc
          </Box>
        </Stack>
      </Box>

      {/* ── Results body ───────────────────────────────────────────────────── */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>

        {/* Empty state */}
        {!q && (
          <Box sx={{ px: 3, py: 3.5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 12.5, color: 'text.disabled', lineHeight: 1.6 }}>
              Search across all documents, Q&amp;A, and people in Project Lighthouse
            </Typography>
            <Stack direction="row" justifyContent="center" spacing={1.5} sx={{ mt: 2 }}>
              {['Finance', 'Legal', 'Tax'].map(cat => (
                <Box
                  key={cat}
                  onClick={() => setQuery(cat)}
                  sx={theme => ({
                    fontSize: 11, fontWeight: 500, cursor: 'pointer',
                    color: categoryMeta[cat]?.color ?? theme.palette.text.secondary,
                    bgcolor: alpha(categoryMeta[cat]?.color ?? theme.palette.grey[500], 0.07),
                    px: 1, py: 0.4, borderRadius: 1,
                    border: '1px solid',
                    borderColor: alpha(categoryMeta[cat]?.color ?? theme.palette.grey[500], 0.19),
                    '&:hover': { bgcolor: alpha(categoryMeta[cat]?.color ?? theme.palette.grey[500], 0.13) },
                  })}
                >
                  {cat}
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        {/* No results */}
        {q && totalResults === 0 && !hasAi && (
          <Box sx={{ px: 3, py: 3, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              No results for <strong>"{query}"</strong>
            </Typography>
          </Box>
        )}

        {/* AI answer */}
        {hasAi && (
          <Box sx={{ mx: 2, mt: 2, mb: 0.5, px: 2, py: 1.5, bgcolor: 'grey.100', border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 11, color: 'primary.main' }}><FontAwesomeIcon icon={faSparkles} /></Box>
              <Typography sx={{ fontSize: 10, fontWeight: 700, color: 'primary.main', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Datasite AI
              </Typography>
            </Stack>
            {aiThinking ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <CircularProgress size={11} sx={{ color: 'primary.main' }} />
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Searching Project Lighthouse…</Typography>
              </Stack>
            ) : (
              <Typography sx={{ fontSize: 12.5, color: 'text.primary', lineHeight: 1.65 }}>{aiAnswer}</Typography>
            )}
          </Box>
        )}

        {/* Documents */}
        {docResults.length > 0 && (
          <Box sx={{ pt: hasAi ? 1.5 : 1.5, pb: 1 }}>
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Documents · {docResults.length}
            </Typography>
            {docResults.map(doc => (
              <Stack
                key={doc.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => {
                  onSelectDoc({ id: doc.id, name: doc.name, fileType: doc.fileType, pages: doc.pages, size: `${doc.sizeMb} MB` });
                  onClose();
                }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: FILE_COLOR_MAP[doc.fileType], fontSize: 14, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={FILE_ICON_MAP[doc.fileType]} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.name}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                    {doc.category} · {doc.subCategory}
                  </Typography>
                </Box>
                <Box sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faAngleRight} />
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {/* Q&A */}
        {qaResults.length > 0 && (
          <Box sx={{ pt: 1, pb: 1, borderTop: (docResults.length > 0 || hasAi) ? '1px solid' : 'none', borderColor: 'divider' }}>
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Q&amp;A · {qaResults.length}
            </Typography>
            {qaResults.map(ann => (
              <Stack
                key={ann.id}
                direction="row"
                alignItems="flex-start"
                spacing={1.5}
                onClick={() => { onSelectQuestion(ann); onClose(); }}
                sx={{ px: 2.5, py: 0.875, cursor: 'pointer', transition: 'background-color 100ms', '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{ color: 'primary.main', fontSize: 13, width: 18, display: 'flex', justifyContent: 'center', flexShrink: 0, mt: 0.25 }}>
                  <FontAwesomeIcon icon={faCircleQuestion} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {ann.note}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.25 }}>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ann.docName || 'No document'}
                    </Typography>
                    <Chip
                      size="small"
                      label={ann.answered ? 'Answered' : 'Awaiting'}
                      sx={{
                        height: 14, fontSize: 9, fontWeight: 600, flexShrink: 0,
                        bgcolor: ann.answered ? 'success.light' : 'action.hover',
                        color: ann.answered ? 'success.main' : 'text.secondary',
                        '& .MuiChip-label': { px: 0.5 },
                      }}
                    />
                  </Stack>
                </Box>
                <Box sx={{ fontSize: 10, color: 'text.disabled', flexShrink: 0, mt: 0.25 }}>
                  <FontAwesomeIcon icon={faAngleRight} />
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {/* People */}
        {peopleResults.length > 0 && (
          <Box sx={{ pt: 1, pb: 1, borderTop: (docResults.length > 0 || qaResults.length > 0 || hasAi) ? '1px solid' : 'none', borderColor: 'divider' }}>
            <Typography sx={{ px: 2.5, pb: 0.5, fontSize: 10, fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              People · {peopleResults.length}
            </Typography>
            {peopleResults.map(p => (
              <Stack
                key={p.id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ px: 2.5, py: 0.875, '&:hover': { bgcolor: 'action.hover' } }}
              >
                <Box sx={{
                  width: 28, height: 28, borderRadius: '50%',
                  bgcolor: 'primary.main', color: 'primary.contrastText',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700, flexShrink: 0,
                }}>
                  {p.initials}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{p.name}</Typography>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{p.role}</Typography>
                </Box>
              </Stack>
            ))}
          </Box>
        )}

        {q && (totalResults > 0 || hasAi) && <Box sx={{ height: 8 }} />}
      </Box>

      {/* ── Footer hint bar ─────────────────────────────────────────────────── */}
      <Box sx={{ px: 2.5, py: 1, borderTop: '1px solid', borderColor: 'divider', flexShrink: 0, bgcolor: 'background.defaultAlt' }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>
            {!q ? 'Type to search' : totalResults > 0 ? `${totalResults} result${totalResults !== 1 ? 's' : ''}` : 'No results'}
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.2, borderRadius: 0.5 }}>↵</Box>
            <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>open</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', px: 0.75, py: 0.2, borderRadius: 0.5 }}>Esc</Box>
            <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>close</Typography>
          </Stack>
        </Stack>
      </Box>
    </Dialog>
  );
}


function Sidecar({
  open, onToggle, expanded, onToggleExpand, currentDoc: _currentDoc, currentPage: _currentPage, scenario, docs: _docs, openDocs, onOpenDocAtPage, pendingQuery, onQueryConsumed, pendingQuickSummary, onQuickSummaryConsumed,
}: {
  open: boolean;
  onToggle: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
  currentDoc: ViewerDoc | null;
  currentPage: 'dashboard' | 'documents' | 'qa';
  scenario: Scenario;
  docs: DashDoc[];
  openDocs: ViewerDoc[];
  onOpenDocAtPage: (docName: string, page: number) => void;
  pendingQuery?: string | null;
  onQueryConsumed?: () => void;
  pendingQuickSummary?: { docName: string; summaryText: string; fileType: FileType } | null;
  onQuickSummaryConsumed?: () => void;
}) {
  const freshSeed: SidecarMessage[] = [
    {
      id: 'seed-ai-1',
      role: 'ai',
      text: "Hi — I'm your deal assistant for Project Lighthouse. I can summarize any document, answer questions across the whole data room, or flag anything worth a closer look. What would you like to know?",
    },
  ];

  const activeSeed: SidecarMessage[] = [
    {
      id: 'seed-ai-1',
      role: 'ai',
      text: "Hi — I'm your deal assistant for Project Lighthouse. I can summarize any document, answer questions across the whole data room, or flag anything worth a closer look. What would you like to know?",
    },
    {
      id: 'seed-user-1',
      role: 'user',
      text: "What's the revenue trend over the last three years?",
    },
    {
      id: 'seed-ai-2',
      role: 'ai',
      text: "Revenue has grown consistently — FY2023 to FY2025 shows a 34% CAGR driven primarily by enterprise subscription expansion. The EBITDA bridge highlights margin compression in FY2024 due to headcount investment, which has since recovered. ARR as of Q1 2026 stands at approximately $42M with net revenue retention above 115%.",
      docRefs: [{ name: 'EBITDA Bridge 2023–2025.xlsx', page: 5 }, { name: 'Q1 2026 Financial Model — Final.xlsx', page: 2 }],
    },
    {
      id: 'seed-user-2',
      role: 'user',
      text: "Is there anything concerning in the legal docs?",
    },
    {
      id: 'seed-ai-3',
      role: 'ai',
      text: "One item worth flagging: the Shareholder Agreement includes a right of first refusal clause that could complicate a clean acquisition. The IP Assignment Agreements appear complete for core technology but two contractor agreements from 2022 are missing countersignatures. Worth raising in Q&A.",
      docRefs: [{ name: 'Shareholder Agreement.pdf', page: 12 }, { name: 'IP Assignment Agreements.pdf', page: 5 }],
    },
  ];

  const [messages, setMessages] = useState<SidecarMessage[]>(
    scenario === 'fresh' ? freshSeed : activeSeed,
  );
  const [tokenUsed, setTokenUsed] = useState(scenario === 'fresh' ? 0 : 480);
  const tokenTotal = 500;
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  type UpgradeState = 'free' | 'limit-hit' | 'upgraded' | 'colleague-upgraded';
  const [upgradeState, setUpgradeState] = useState<UpgradeState>('free');
  const [checkingTeam, setCheckingTeam] = useState(false);

  // Reset when scenario changes
  useEffect(() => {
    if (scenario === 'fresh') {
      setMessages(freshSeed);
      setTokenUsed(0);
    } else {
      setMessages(activeSeed);
      setTokenUsed(480);
    }
    setUpgradeState('free');
    setCheckingTeam(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const suggestedPrompts = scenario === 'fresh'
    ? ['Summarize key financial highlights', 'Highlight change of control clause', 'Find PII data and suggest redactions']
    : ['Summarize the HR situation', "What's the customer concentration risk?"];

  const lastMessage = messages[messages.length - 1];
  const showSuggestedPrompts = lastMessage?.role === 'ai' && !lastMessage.thinking;

  const submitMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || upgradeState === 'limit-hit') return;
    // Auto-enter full-screen mode when a search/question is submitted
    if (!expanded) onToggleExpand();
    const userMsgId = `msg-${Date.now()}`;
    const thinkingId = `thinking-${Date.now() + 1}`;

    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: thinkingId, role: 'ai', text: '…', thinking: true },
    ]);
    setInputText('');

    setTimeout(() => {
      const canned = getNextCannedResponse();
      // Attach source citations from whichever docs are currently in context
      const sources: SidecarDocRef[] = canned.docRefs ?? (activeContextDocs.length > 0
        ? activeContextDocs
            .slice(0, 2)
            .map(d => ({ name: d.name, page: Math.max(1, Math.floor(Math.random() * Math.min(d.pages ?? 10, 10))) }))
        : []);
      setMessages(prev =>
        prev.map(m =>
          m.id === thinkingId
            ? { id: thinkingId, role: 'ai', text: canned.text, docRefs: sources }
            : m,
        ),
      );
      setTokenUsed(prev => {
        const next = Math.min(tokenTotal, prev + 1);
        if (next >= tokenTotal) setUpgradeState('limit-hit');
        return next;
      });
    }, 900);
  };

  const handleUpgrade = () => {
    setUpgradeState('upgraded');
    setMessages(prev => [...prev, {
      id: `sys-upgraded-${Date.now()}`,
      role: 'ai' as const,
      text: "You're all set — full access unlocked for Project Lighthouse. Everyone in the Apex Capital buyer group now has access too.",
    }]);
  };

  const handleCheckTeam = () => {
    setCheckingTeam(true);
    setTimeout(() => {
      setCheckingTeam(false);
      setUpgradeState('colleague-upgraded');
      setMessages(prev => [...prev, {
        id: `sys-colleague-${Date.now()}`,
        role: 'ai' as const,
        text: "Good news — Alex Greenwood at Apex Capital has already upgraded access for Project Lighthouse. You have full access as part of the Apex Capital group.",
      }]);
    }, 1800);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage(inputText);
    }
  };

  // Auto-submit a query injected from the top bar AI Search
  useEffect(() => {
    if (!pendingQuery) return;
    submitMessage(pendingQuery);
    onQueryConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuery]);

  // Submit a user message and inject a specific AI reply (used for Quick Summary)
  const submitMessageWithKnownReply = (
    text: string,
    reply: string,
    quickSummaryDoc?: { name: string; fileType: FileType },
  ) => {
    if (upgradeState === 'limit-hit') return;
    const userMsgId = `msg-${Date.now()}`;
    const thinkingId = `thinking-${Date.now() + 1}`;
    const replyId = `reply-${Date.now() + 2}`;
    setMessages(prev => [
      ...prev,
      { id: userMsgId, role: 'user' as const, text, quickSummaryDoc },
      { id: thinkingId, role: 'ai' as const, text: '…', thinking: true },
    ]);
    setTimeout(() => {
      setMessages(prev =>
        prev.map(m => m.id === thinkingId ? { id: replyId, role: 'ai' as const, text: reply } : m),
      );
      setTokenUsed(prev => {
        const next = Math.min(tokenTotal, prev + 1);
        if (next >= tokenTotal) setUpgradeState('limit-hit');
        return next;
      });
    }, 900);
  };

  // Auto-submit a Quick Summary query with the known summary text
  useEffect(() => {
    if (!pendingQuickSummary) return;
    submitMessageWithKnownReply(
      `Quick summary of "${pendingQuickSummary.docName}"`,
      pendingQuickSummary.summaryText,
      { name: pendingQuickSummary.docName, fileType: pendingQuickSummary.fileType },
    );
    onQuickSummaryConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuickSummary]);

  const tokenPct = Math.round((tokenUsed / tokenTotal) * 100);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const [excludedDocIds, setExcludedDocIds] = useState<Set<string>>(new Set());
  const activeContextDocs = openDocs.filter(d => !excludedDocIds.has(d.id));
  const toggleDocContext = (id: string) =>
    setExcludedDocIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const isFresh = messages.length <= 1 && messages[0]?.role === 'ai' && scenario === 'fresh';

  type PromptBadge = 'Assist' | 'Blueflame';
  const PROMPT_LIBRARY: Array<{ category: string; prompts: Array<{ title: string; description: string; badge: PromptBadge }> }> = [
    {
      category: 'Financial',
      prompts: [
        { title: 'Summarize key financial highlights', badge: 'Assist', description: 'Summarize the key financial highlights across all workstreams in this data room.' },
        { title: 'Revenue drivers & growth assumptions', badge: 'Assist', description: 'What are the main revenue drivers and growth assumptions underpinning the model?' },
        { title: 'Identify EBITDA red flags', badge: 'Blueflame', description: 'Identify any red flags in the EBITDA bridge or margin trends worth flagging to the deal team.' },
        { title: 'Net revenue retention benchmark', badge: 'Assist', description: 'What is the net revenue retention rate, and how does it compare to industry benchmarks?' },
        { title: 'Normalized EBITDA adjustments', badge: 'Blueflame', description: 'Are there any one-time items or adjustments that affect normalized EBITDA?' },
      ],
    },
    {
      category: 'Legal & Compliance',
      prompts: [
        { title: 'Key customer contract terms', badge: 'Assist', description: 'Summarize the key terms in the customer contracts, including renewal and termination clauses.' },
        { title: 'Change-of-control provisions', badge: 'Blueflame', description: 'Are there any change-of-control provisions I should be aware of across legal documents?' },
        { title: 'IP assignment clauses', badge: 'Assist', description: 'What IP assignment clauses are present in the employment and contractor agreements?' },
        { title: 'Termination-for-convenience rights', badge: 'Blueflame', description: 'Flag any termination-for-convenience rights held by customers that could affect deal value.' },
        { title: 'Non-compete & non-solicitation terms', badge: 'Assist', description: 'Summarize the non-compete and non-solicitation terms across employment agreements.' },
      ],
    },
    {
      category: 'Tax',
      prompts: [
        { title: 'NOL carryforwards & Section 382', badge: 'Blueflame', description: 'What are the NOL carryforwards and any Section 382 limitations that apply post-close?' },
        { title: 'Tax exposures in structuring analysis', badge: 'Blueflame', description: 'Are there any tax exposures identified in the structuring analysis worth flagging?' },
        { title: 'Tax structuring key findings', badge: 'Assist', description: 'Summarize the key findings from the tax structuring analysis across all jurisdictions.' },
      ],
    },
    {
      category: 'People & HR',
      prompts: [
        { title: 'Headcount & attrition rate', badge: 'Assist', description: 'What is the current headcount and trailing twelve-month attrition rate?' },
        { title: 'Executive gaps & key-person risk', badge: 'Blueflame', description: 'Are there any open executive positions or key-person dependencies that create deal risk?' },
        { title: 'Equity & compensation structure', badge: 'Assist', description: 'Summarize the equity and compensation structure for senior leadership and key employees.' },
        { title: 'Org chart headcount split', badge: 'Assist', description: 'What does the org chart reveal about the engineering vs. sales and G&A headcount split?' },
      ],
    },
    {
      category: 'IT & Security',
      prompts: [
        { title: 'IT security assessment summary', badge: 'Assist', description: 'Summarize the findings from the IT security assessment across all workstreams.' },
        { title: 'Critical & high-severity vulnerabilities', badge: 'Blueflame', description: 'Are there any critical or high-severity vulnerabilities flagged that remain open?' },
        { title: 'SOC 2 audit & remediation status', badge: 'Assist', description: 'What is the status of the SOC 2 audit and any open remediation plans?' },
      ],
    },
    {
      category: 'Artifacts',
      prompts: [
        { title: 'Draft IC memo executive summary', badge: 'Blueflame', description: 'Draft an executive summary of this data room suitable for an investment committee memo.' },
        { title: 'Follow-up questions for deal team', badge: 'Blueflame', description: 'Create a list of follow-up questions for the deal team based on gaps identified in the data room.' },
        { title: 'Generate risk register', badge: 'Blueflame', description: 'Generate a risk register with the top 5 issues across all workstreams, ranked by severity.' },
        { title: 'One-page diligence summary', badge: 'Assist', description: 'Write a concise one-page diligence summary suitable for sharing with a managing director.' },
      ],
    },
  ];
  const [selectedPromptTab, setSelectedPromptTab] = useState(PROMPT_LIBRARY[0].category);
  const promptTabsRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  // visuallyExpanded stays true during the exit animation so the shell keeps
  // position:absolute until the slide-out finishes, then snaps back to flex flow.
  const [visuallyExpanded, setVisuallyExpanded] = useState(expanded);
  const prevExpanded = useRef(expanded);

  // Runs after React commits the visuallyExpanded=false layout (position:relative,
  // width:468px). Only then is it safe to clear the inline transform that was
  // bridging the gap — the element is now off-screen at 468px so no visible snap.
  useEffect(() => {
    if (!visuallyExpanded && shellRef.current) {
      shellRef.current.style.transform = '';
    }
  }, [visuallyExpanded]);

  useEffect(() => {
    const wasExpanded = prevExpanded.current;
    prevExpanded.current = expanded;

    if (!shellRef.current) return;

    if (expanded && !wasExpanded) {
      // Expanding: switch layout first, then slide in from the right.
      setVisuallyExpanded(true);
      shellRef.current.animate(
        [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }],
        { duration: 240, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'none' }
      );
    } else if (!expanded && wasExpanded) {
      // Collapsing: slide out to the right, then release the absolute layout.
      const el = shellRef.current;
      const anim = el.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
        { duration: 220, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        // Hold element off-screen with inline style, then cancel the fill.
        // setVisuallyExpanded triggers a React commit; the sibling useEffect
        // clears the inline transform only after that commit — no flash.
        el.style.transform = 'translateX(100%)';
        anim.cancel();
        setVisuallyExpanded(false);
      };
    }
  }, [expanded]);

  return (
    <Box
      ref={shellRef}
      sx={{
        ...(open && visuallyExpanded
          ? { position: 'absolute', inset: 0, zIndex: 10 }
          : { ...(open ? { width: 468, flexShrink: 0 } : { width: 0, flexShrink: 0 }), transition: 'width 220ms ease-in-out' }
        ),
        overflow: 'hidden',
        borderLeft: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: open && visuallyExpanded ? 'absolute' : 'relative',
      }}
    >
      {/* Inner content — stretches when expanded, fixed 468px otherwise */}
      <Box sx={{ width: expanded ? '100%' : 468, display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* ── AI menu slide-over ── */}
        <Box sx={{
          position: 'absolute', inset: 0, zIndex: 20,
          bgcolor: 'background.paper',
          transform: menuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 220ms cubic-bezier(0.4,0,0.2,1)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Close */}
          <Box sx={{ px: 2, pt: 1.75, pb: 0.5, flexShrink: 0 }}>
            <Box
              onClick={() => setMenuOpen(false)}
              sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '6px', cursor: 'pointer', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </Box>
          </Box>

          {/* New Chat */}
          <Stack direction="row" alignItems="center" spacing={1}
            sx={{ px: 2, py: 1.25, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
            onClick={() => setMenuOpen(false)}
          >
            <Box sx={{ fontSize: 13, color: 'text.primary', width: 16, display: 'flex', justifyContent: 'center' }}>+</Box>
            <Typography sx={{ fontSize: 13, fontWeight: 500 }}>New Chat</Typography>
          </Stack>

          <Divider sx={{ mx: 2, my: 0.5 }} />

          {/* Agents */}
          <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.875} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 12, color: 'text.secondary', width: 16, display: 'flex', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faCircleDot} />
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.primary', letterSpacing: '0.01em' }}>Agents</Typography>
            </Stack>
            {['Propane (VDR interrogator)', 'Dataroom Admin (OBO)', 'Blueflame Research'].map(name => (
              <MenuItem key={name} onClick={() => setMenuOpen(false)} sx={{ fontSize: 13, pl: 3 }}>
                {name}
              </MenuItem>
            ))}
            <MenuItem sx={{ fontSize: 12, color: 'text.disabled', pl: 3, '&:hover': { color: 'text.secondary' } }}>
              View all
            </MenuItem>
          </Box>

          <Divider sx={{ mx: 2, my: 0.5 }} />

          {/* History */}
          <Box sx={{ px: 2, pt: 1.25, pb: 0.5 }}>
            <Stack direction="row" alignItems="center" spacing={0.875} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 12, color: 'text.secondary', width: 16, display: 'flex', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faClockRotateLeft} />
              </Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.primary', letterSpacing: '0.01em' }}>History</Typography>
            </Stack>
            {['Chat thread 1', 'Chat thread 2', 'Chat thread 3'].map(name => (
              <MenuItem key={name} onClick={() => setMenuOpen(false)} sx={{ fontSize: 13, pl: 3 }}>
                {name}
              </MenuItem>
            ))}
            <MenuItem sx={{ fontSize: 12, color: 'text.disabled', pl: 3, '&:hover': { color: 'text.secondary' } }}>
              View all
            </MenuItem>
          </Box>
        </Box>

        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={1}
          sx={{ px: 2, py: 1.125, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
        >
          <Box
            onClick={() => setMenuOpen(true)}
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
          >
            <FontAwesomeIcon icon={faBars} style={{ fontSize: 13 }} />
          </Box>
          <Box component="img" src={AiAssistantSvg} sx={{ width: 22, height: 22, display: 'block', flexShrink: 0 }} />
          <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1 }}>Datasite AI</Typography>
          {openDocs.length > 0 && (
            <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: 1 }}>
              · {activeContextDocs.length}/{openDocs.length} doc{openDocs.length !== 1 ? 's' : ''} in context
            </Typography>
          )}
          <Box sx={{ flex: 1 }} />
          {(upgradeState === 'upgraded' || upgradeState === 'colleague-upgraded') && (
            <Box sx={{ fontSize: 9, fontWeight: 700, color: 'success.main', bgcolor: 'success.light', border: '1px solid', borderColor: 'success.main', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: '0.05em', flexShrink: 0 }}>
              UNLOCKED
            </Box>
          )}
          {/* Prompt library icon */}
          <Tooltip title="Prompt library" placement="bottom" arrow>
            <Box
              onClick={() => setPromptLibraryOpen(true)}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={faBolt} style={{ fontSize: 13 }} />
            </Box>
          </Tooltip>
          {/* Expand / collapse */}
          <Tooltip title={expanded ? 'Collapse AI assistant' : 'Expand AI assistant'} placement="bottom" arrow>
            <Box
              onClick={onToggleExpand}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '4px', cursor: 'pointer', color: expanded ? 'primary.main' : 'text.secondary', flexShrink: 0, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}
            >
              <FontAwesomeIcon icon={expanded ? faCompressWide : faExpandWide} style={{ fontSize: 13 }} />
            </Box>
          </Tooltip>
        </Stack>

        {/* Full-screen notice — doc viewer hidden */}
        {expanded && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              px: 2, py: 0.875, flexShrink: 0,
              bgcolor: 'grey.100',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box sx={{ fontSize: 11, color: 'primary.main', display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faCompressWide} />
            </Box>
            <Typography sx={{ fontSize: 11.5, color: 'text.secondary', lineHeight: 1.4, flex: 1 }}>
              Document viewer is hidden in full screen mode.
            </Typography>
            <Box
              onClick={onToggleExpand}
              sx={{ fontSize: 11.5, color: 'primary.main', fontWeight: 600, cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap', '&:hover': { textDecoration: 'underline' } }}
            >
              Exit full screen
            </Box>
          </Stack>
        )}

        {/* Prompt Library — slide-over */}
        {true && (
          <Box sx={{
            position: 'absolute', inset: 0, zIndex: 20,
            bgcolor: 'background.paper',
            transform: promptLibraryOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 220ms cubic-bezier(0.4,0,0.2,1)',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}>

            {/* Title row */}
            <Stack direction="row" alignItems="center" sx={{ px: 2, pt: 2, pb: 1.5, flexShrink: 0 }}>
              <Typography sx={{ fontSize: 17, fontWeight: 600, flex: 1, lineHeight: 1.2 }}>Prompt library</Typography>
              <Box onClick={() => setPromptLibraryOpen(false)} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '6px', cursor: 'pointer', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </Box>
            </Stack>

            {/* Tab strip */}
            <Stack direction="row" alignItems="center" sx={{ flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Box onClick={() => { const el = promptTabsRef.current; if (el) el.scrollLeft -= 120; }} sx={{ px: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled', cursor: 'pointer', '&:hover': { color: 'text.primary' }, flexShrink: 0 }}>
                <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 12 }} />
              </Box>
              <Box ref={promptTabsRef} sx={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
                {PROMPT_LIBRARY.map(({ category }) => (
                  <Box
                    key={category}
                    onClick={() => setSelectedPromptTab(category)}
                    sx={{
                      px: 1.5, py: 1.25, cursor: 'pointer', flexShrink: 0,
                      borderBottom: '2px solid',
                      borderColor: selectedPromptTab === category ? 'text.primary' : 'transparent',
                      transition: 'border-color 150ms',
                    }}
                  >
                    <Typography sx={{ fontSize: 13, fontWeight: selectedPromptTab === category ? 600 : 400, color: selectedPromptTab === category ? 'text.primary' : 'text.secondary', whiteSpace: 'nowrap' }}>
                      {category}
                    </Typography>
                  </Box>
                ))}
              </Box>
              <Box onClick={() => { const el = promptTabsRef.current; if (el) el.scrollLeft += 120; }} sx={{ px: 0.5, display: 'flex', alignItems: 'center', color: 'text.disabled', cursor: 'pointer', '&:hover': { color: 'text.primary' }, flexShrink: 0 }}>
                <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 12 }} />
              </Box>
            </Stack>

            {/* Prompts for selected tab */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2.5 }}>
              {PROMPT_LIBRARY.filter(g => g.category === selectedPromptTab).map(({ category, prompts }) => (
                <Box key={category}>
                  <Typography sx={{ fontSize: 16, fontWeight: 600, mb: 2.5, lineHeight: 1.2 }}>{category}</Typography>
                  <Stack spacing={3}>
                    {prompts.map(({ title, description, badge }) => (
                      <Box key={title} onClick={() => { submitMessage(title); setPromptLibraryOpen(false); }} sx={{ cursor: 'pointer', '&:hover .prompt-title': { color: 'primary.main' } }}>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.75 }}>
                          <Typography className="prompt-title" sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3, transition: 'color 120ms' }}>
                            {title}
                          </Typography>
                          <Box sx={{
                            px: 0.875, py: 0.2, borderRadius: 0.75, flexShrink: 0,
                            bgcolor: 'grey.100',
                            color: 'primary.main',
                          }}>
                            <Typography sx={{ fontSize: 10, fontWeight: 500, lineHeight: 1.4 }}>{badge}</Typography>
                          </Box>
                        </Stack>
                        <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
                          {description}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Messages area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: isFresh ? 'center' : 'flex-start',
          }}
        >
          <Stack
            spacing={1.5}
            sx={{
              width: '100%',
              maxWidth: expanded ? 760 : '100%',
              mx: 'auto',
              px: expanded ? 5 : 1.5,
              pt: isFresh ? 0 : (expanded ? 5 : 1.5),
              pb: isFresh ? 0 : 1.5,
            }}
          >
          {isFresh ? (
            /* ── Empty / fresh state ── */
            <Stack alignItems="center" spacing={2} sx={{ px: 1, pb: 3 }}>
              <Box>
                <Typography sx={{ fontSize: 22, fontWeight: 500, color: 'text.primary', textAlign: 'center', lineHeight: 1.25 }}>
                  Hello, Irwin
                </Typography>
                <Typography sx={{ fontSize: 13, color: 'text.disabled', textAlign: 'center', mt: 0.5 }}>
                  Ask me anything!
                </Typography>
              </Box>
              <Stack spacing={0.75} sx={{ width: '100%' }}>
                {suggestedPrompts.map((prompt) => (
                  <Box
                    key={prompt}
                    onClick={() => submitMessage(prompt)}
                    sx={{
                      border: '1px solid', borderColor: 'divider', borderRadius: 5,
                      px: 1.5, py: 0.625, cursor: 'pointer', textAlign: 'center',
                      transition: 'background-color 120ms',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary', lineHeight: 1.4 }}>
                      {prompt}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          ) : (
            /* ── Active chat messages ── */
            <>
              {messages.map((msg) => (
                <Box key={msg.id}>
                  {msg.role === 'ai' ? (
                    <Stack direction="row" spacing={expanded ? 1.5 : 1} alignItems="flex-start">
                      <Box component="img" src={DatasiteLogoCircleSvg} sx={{ width: expanded ? 26 : 20, height: expanded ? 26 : 20, display: 'block', flexShrink: 0, mt: 0.25 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: expanded ? 16 : 13, lineHeight: 1.7, color: 'text.primary', fontStyle: msg.thinking ? 'italic' : 'normal', opacity: msg.thinking ? 0.45 : 1 }}>
                          {msg.text}
                        </Typography>
                        {msg.docRefs && msg.docRefs.length > 0 && (
                          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                            {msg.docRefs.map((ref) => (
                              <Tooltip key={ref.name} title={expanded ? `Open doc · exits full screen` : `Open · page ${ref.page}`} arrow placement="top">
                                <Box
                                  onClick={() => { onOpenDocAtPage(ref.name, ref.page); if (expanded) onToggleExpand(); }}
                                  sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, bgcolor: 'action.hover', borderRadius: 0.75, px: 0.75, py: 0.25, cursor: 'pointer', border: '1px solid transparent', '&:hover': { bgcolor: 'action.selected', borderColor: 'divider' }, transition: 'all 120ms' }}
                                >
                                  <FontAwesomeIcon icon={faFile} style={{ fontSize: 8 }} />
                                  <Typography sx={{ fontSize: 10, color: 'text.secondary', lineHeight: 1.2 }}>{ref.name}</Typography>
                                  <Typography sx={{ fontSize: 9, color: 'text.disabled' }}>p.{ref.page}</Typography>
                                </Box>
                              </Tooltip>
                            ))}
                          </Stack>
                        )}
                      </Box>
                    </Stack>
                  ) : (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      {msg.quickSummaryDoc ? (
                        /* Quick Summary bubble — label + file row */
                        <Box sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 1.25, pt: 0.75, pb: 0.875, maxWidth: '85%' }}>
                          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.625 }}>
                            <Box sx={{ fontSize: 9, color: 'primary.main', display: 'flex' }}>
                              <FontAwesomeIcon icon={faSparkles} />
                            </Box>
                            <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: 'text.secondary', lineHeight: 1 }}>
                              Quick Summary
                            </Typography>
                          </Stack>
                          <Stack direction="row" alignItems="center" spacing={0.625}>
                            <Box sx={{ color: FILE_COLOR_MAP[msg.quickSummaryDoc.fileType], fontSize: 11, display: 'flex', flexShrink: 0 }}>
                              <FontAwesomeIcon icon={FILE_ICON_MAP[msg.quickSummaryDoc.fileType]} />
                            </Box>
                            <Typography sx={{ fontSize: 12, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {msg.quickSummaryDoc.name}
                            </Typography>
                          </Stack>
                        </Box>
                      ) : (
                        <Box sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 1.5, py: 0.875, maxWidth: '85%' }}>
                          <Typography sx={{ fontSize: expanded ? 16 : 13, lineHeight: 1.7, color: 'text.primary' }}>{msg.text}</Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
              ))}

              {/* Inline suggested prompts after last AI turn — horizontal pills */}
              {showSuggestedPrompts && (
                <Stack direction="row" flexWrap="wrap" gap={0.625} sx={{ pl: 2.875 }}>
                  {suggestedPrompts.map((prompt) => (
                    <Box key={prompt} onClick={() => submitMessage(prompt)}
                      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 10, px: 1.125, py: 0.4, cursor: 'pointer', transition: 'background-color 120ms', '&:hover': { bgcolor: 'action.hover' } }}>
                      <Typography sx={{ fontSize: 11, lineHeight: 1.4, color: 'text.secondary', whiteSpace: 'nowrap' }}>{prompt}</Typography>
                    </Box>
                  ))}
                </Stack>
              )}

              {/* Upgrade card */}
              {upgradeState === 'limit-hit' && (
                <Box sx={{ border: '1px solid', borderColor: 'warning.light', borderRadius: 1.5, p: 1.5, bgcolor: 'warning.light', flexShrink: 0 }}>
                  <Stack spacing={1.25}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4 }}>
                      You've used all 500 free questions for Project Lighthouse
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.5 }}>
                      Unlock unlimited AI access for this deal. One purchase covers your entire buyer group at Apex Capital.
                    </Typography>
                    <Stack direction="row" alignItems="baseline" spacing={0.75}>
                      <Typography sx={{ fontSize: 16, fontWeight: 700, color: 'text.primary' }}>$49</Typography>
                      <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>for this deal · fixed price</Typography>
                    </Stack>
                    <Button variant="contained" size="small" fullWidth disableElevation onClick={handleUpgrade}
                      sx={{ textTransform: 'none', fontSize: 12, fontWeight: 600 }}>
                      Unlock this deal
                    </Button>
                    {checkingTeam ? (
                      <Typography sx={{ fontSize: 11, color: 'text.disabled', textAlign: 'center', fontStyle: 'italic' }}>Checking Apex Capital…</Typography>
                    ) : (
                      <Box onClick={handleCheckTeam} sx={{ textAlign: 'center', cursor: 'pointer' }}>
                        <Typography sx={{ fontSize: 11, color: 'primary.main', textDecoration: 'underline', textDecorationStyle: 'dotted' }}>
                          Check if my team has already upgraded
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </Box>
              )}
            </>
          )}

          <div ref={messagesEndRef} />
          </Stack>
        </Box>

        {/* Open docs context strip */}
        {openDocs.length > 0 && (
          <Box
            sx={{
              flexShrink: 0,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              pt: 0.875,
              pb: 1,
            }}
          >
            {/* Multi-doc comparison suggestions — bg stretches full width, content centered */}
            {openDocs.length > 1 && (
              <Box sx={{
                pb: 0.875, borderBottom: '1px solid', borderColor: 'divider',
                mt: -0.875, pt: 0.875, mb: 1,
                bgcolor: 'grey.100',
              }}>
                <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 1.25 }}>
                  <Typography sx={{ fontSize: 10, color: 'primary.main', fontWeight: 600, mb: 0.625 }}>
                    Compare across these documents
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                    {[
                      'Compare key financial figures',
                      'Identify conflicting numbers',
                      'Summarize each document',
                      'Find common entities & parties',
                    ].map(prompt => (
                      <Box
                        key={prompt}
                        onClick={() => submitMessage(prompt)}
                        sx={{
                          px: 0.875, py: 0.375, borderRadius: 1, cursor: 'pointer',
                          bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
                          '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                          transition: 'all 120ms',
                        }}
                      >
                        <Typography sx={{ fontSize: 10.5, color: 'text.secondary' }}>{prompt}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Box>
            )}

            {/* Centering wrapper for docs list */}
            <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 1.25 }}>

              {/* Project Lighthouse badge + open docs */}
              <Box sx={{ mb: 0.25 }}>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Box component="img" src={DiligenceBlockSvg} sx={{ width: 16, height: 16, display: 'block', flexShrink: 0 }} />
                  <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: 'text.primary', lineHeight: 1 }}>Project Lighthouse</Typography>
                  <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex', alignItems: 'center' }}>
                    <FontAwesomeIcon icon={faChevronDown} />
                  </Box>
                </Stack>
                <Stack spacing={0.25} sx={{ mt: 0.625, pl: '22px' }}>
                  {openDocs.map(d => {
                    const included = !excludedDocIds.has(d.id);
                    return (
                      <Tooltip key={d.id} title={included ? 'Remove from context' : 'Add to context'} placement="left" arrow>
                        <Stack
                          direction="row" alignItems="center" spacing={0.625}
                          onClick={() => toggleDocContext(d.id)}
                          sx={{ cursor: 'pointer', borderRadius: 0.75, px: 0.5, py: 0.25, mx: -0.5, transition: 'opacity 150ms', '&:hover': { bgcolor: 'action.hover', opacity: 1 } }}
                        >
                          <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 10, display: 'flex', flexShrink: 0, opacity: included ? 1 : 0.4, transition: 'opacity 150ms' }}>
                            <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                          </Box>
                          <Typography sx={{ fontSize: 11, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: included ? 1 : 0.4, fontStyle: included ? 'normal' : 'italic', transition: 'opacity 150ms, font-style 150ms' }}>
                            {d.name}
                          </Typography>
                        </Stack>
                      </Tooltip>
                    );
                  })}
                </Stack>
              </Box>

            </Box>
          </Box>
        )}

        {/* Quick-action buttons — shown when a doc is open and no conversation yet */}
        {openDocs.length > 0 && messages.length <= 1 && upgradeState !== 'limit-hit' && (
          <Box sx={{ px: expanded ? 0 : 1.5, pb: 0.75, flexShrink: 0 }}>
          <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 0 }}>
            <Stack direction="row" gap={0.75} flexWrap="wrap">
              {[
                { label: 'Summarize this doc', icon: faFileLines },
                { label: 'What should I flag?', icon: faTriangleExclamation },
              ].map(({ label, icon }) => (
                <Box
                  key={label}
                  onClick={() => submitMessage(label)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 0.625,
                    border: '1px solid', borderColor: 'divider', borderRadius: 1.5,
                    px: 1, py: 0.5, cursor: 'pointer',
                    transition: 'all 120ms',
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ color: 'primary.main', fontSize: 11, display: 'flex', flexShrink: 0 }}>
                    <FontAwesomeIcon icon={icon} />
                  </Box>
                  <Typography sx={{ fontSize: 11, color: 'text.secondary', whiteSpace: 'nowrap' }}>{label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
          </Box>
        )}

        {/* Credit usage bar */}
        {(upgradeState === 'free' || upgradeState === 'limit-hit') && (
          <Box sx={{ px: expanded ? 0 : 1.5, pt: 1, flexShrink: 0 }}>
          <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 0 }}>
            <LinearProgress
              variant="determinate"
              value={upgradeState === 'limit-hit' ? 100 : tokenPct}
              sx={{
                height: 2, borderRadius: 1, bgcolor: 'action.hover',
                '& .MuiLinearProgress-bar': {
                  bgcolor: upgradeState === 'limit-hit' ? 'error.main' : (tokenPct > 80 ? 'warning.main' : 'primary.main'),
                },
              }}
            />
            <Typography sx={{ fontSize: 10, color: upgradeState === 'limit-hit' ? 'error.main' : 'text.disabled', mt: 0.375, lineHeight: 1.4, fontWeight: upgradeState === 'limit-hit' ? 600 : 400 }}>
              {upgradeState === 'limit-hit' ? 'Free limit reached' : (
                <>
                  {tokenUsed} of {tokenTotal} free questions used ·{' '}
                  <Box component="span" onClick={() => setUpgradeState('limit-hit')} sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}>Upgrade</Box>
                </>
              )}
            </Typography>
          </Box>
          </Box>
        )}

        {/* Input area */}
        <Box sx={{ px: expanded ? 0 : 1.5, pb: 1, pt: 1, flexShrink: 0 }}>
        <Box sx={{ maxWidth: expanded ? 760 : '100%', mx: 'auto', px: expanded ? 5 : 0 }}>
          <TextField
            multiline
            maxRows={3}
            size="small"
            fullWidth
            disabled={upgradeState === 'limit-hit'}
            placeholder={upgradeState === 'limit-hit' ? 'Upgrade to continue asking questions' : 'Ask anything…'}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    <Box sx={{ fontSize: 12, color: 'text.disabled', display: 'flex' }}><FontAwesomeIcon icon={faPaperclip} /></Box>
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Box
                      onClick={() => submitMessage(inputText)}
                      sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: inputText.trim() && upgradeState !== 'limit-hit' ? 'pointer' : 'default',
                        opacity: inputText.trim() && upgradeState !== 'limit-hit' ? 1 : 0.4,
                        transition: 'opacity 150ms',
                        flexShrink: 0,
                        '&:hover': inputText.trim() && upgradeState !== 'limit-hit' ? { opacity: 0.75 } : {},
                      }}
                    >
                      <Box component="img" src={SubmitButtonSvg} sx={{ width: 28, height: 28, display: 'block' }} />
                    </Box>
                  </InputAdornment>
                ),
              },
              htmlInput: { style: { fontSize: expanded ? 14 : 12, lineHeight: 1.5 } },
            }}
          />
        </Box>
        </Box>

        {/* Footer */}
        <Box sx={{ pb: 1.25, flexShrink: 0, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 10, color: 'text.disabled' }}>
            Powered by Datasite AI. Always review for accuracy.
          </Typography>
        </Box>

      </Box>

      {/* Slide-in drawer */}
      {drawerOpen && (
        <Box
          sx={{
            position: 'absolute', inset: 0, zIndex: 10,
            bgcolor: 'background.paper',
            borderLeft: '1px solid', borderColor: 'divider',
            display: 'flex', flexDirection: 'column',
            animation: 'slideInDrawer 180ms ease-out',
            '@keyframes slideInDrawer': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
          }}
        >
          {/* Drawer header */}
          <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ px: 1.25, py: 1, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
            <IconButton size="small" onClick={() => setDrawerOpen(false)} sx={{ p: '5px', color: 'text.secondary' }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
            </IconButton>
          </Stack>

          <Box sx={{ flex: 1, overflow: 'auto', px: 1.5, py: 1.25 }}>

            {/* New Chat */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 0.875, cursor: 'pointer', '&:hover': { color: 'text.primary' } }} onClick={() => setDrawerOpen(false)}>
              <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex', transform: 'rotate(45deg)' }}><FontAwesomeIcon icon={faXmark} /></Box>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>New Chat</Typography>
            </Stack>

            <Divider sx={{ my: 1.25 }} />

            {/* Agents section */}
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex' }}><FontAwesomeIcon icon={faSitemap} /></Box>
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', letterSpacing: '0.02em' }}>Agents</Typography>
            </Stack>
            {['Propane (VDR interrogator)', 'Dataroom Admin (OBO)', 'Blueflame Research'].map(agent => (
              <MenuItem key={agent} sx={{ fontSize: 12.5, color: 'text.primary', py: 0.625, pl: 2, borderRadius: 0.75, minHeight: 'auto' }}>
                {agent}
              </MenuItem>
            ))}
            <MenuItem sx={{ fontSize: 12, color: 'text.disabled', pl: 2, pt: 0.25, minHeight: 'auto', '&:hover': { color: 'text.secondary', bgcolor: 'transparent' } }}>
              View all
            </MenuItem>

            <Divider sx={{ my: 1.25 }} />

            {/* History section */}
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex' }}><FontAwesomeIcon icon={faClockRotateLeft} /></Box>
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', letterSpacing: '0.02em' }}>History</Typography>
            </Stack>
            {['Revenue & EBITDA discussion', 'Legal docs review', 'HR org chart questions'].map(thread => (
              <MenuItem key={thread} sx={{ fontSize: 12.5, color: 'text.primary', py: 0.625, pl: 2, borderRadius: 0.75, minHeight: 'auto' }}>
                {thread}
              </MenuItem>
            ))}
            <MenuItem sx={{ fontSize: 12, color: 'text.disabled', pl: 2, pt: 0.25, minHeight: 'auto', '&:hover': { color: 'text.secondary', bgcolor: 'transparent' } }}>
              View all
            </MenuItem>

          </Box>
        </Box>
      )}
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────


export default function ReviewerXPVisual() {
  const [dealSize, setDealSize]           = useState<DealSize>('big');
  const [scenario, setScenario]           = useState<Scenario>('active');
  const [page, setPage]                   = useState<Page>('dashboard');
  const [openDocs, setOpenDocs]           = useState<ViewerDoc[]>([]);
  const [activeDocId, setActiveDocId]     = useState<string | null>(null);
  const [viewerWidth, setViewerWidth]     = useState(() => Math.round(window.innerWidth * 0.5));
  const [annotations, setAnnotations]     = useState<Annotation[]>(BIG_DEAL_SEED_ANNOTATIONS);
  const [pendingHighlight, setPendingHighlight] = useState<string | null>(null);
  const [pendingPage, setPendingPage]           = useState<number | null>(null);
  const [docPageMap, setDocPageMap] = useState<Record<string, number>>({});
  const dashboardSnapshot = useRef<{ openDocs: ViewerDoc[]; activeDocId: string | null; docPageMap: Record<string, number> } | null>(null);
  const qaSnapshot        = useRef<{ openDocs: ViewerDoc[]; activeDocId: string | null; docPageMap: Record<string, number> } | null>(null);
  const [readDocIds, setReadDocIds] = useState<Set<string>>(new Set(BIG_DEAL_ACTIVE_IDS));
  const [favoriteDocIds, setFavoriteDocIds]   = useState<Set<string>>(new Set<string>());
  const [searchOpen, setSearchOpen]           = useState(false);
  const [pendingQAId, setPendingQAId]         = useState<string | null>(null);
  const [selectedQAId, setSelectedQAId]       = useState<string | null>(null);
  const [newQAForm, setNewQAForm]             = useState<{ noteText: string; category: string; highPriority: boolean; docId: string; docName: string } | null>(null);
  const [blueflameOn, setBlueflameOn]         = useState(false);
  const [blueflameDialog, setBlueflameDialog] = useState(false);
  const [leftRailOpen, setLeftRailOpen]       = useState(true);
  const [sidecarOpen, setSidecarOpen]         = useState(true);
  const [sidecarExpanded, setSidecarExpanded] = useState(false);
  const [qaSplitPct, setQaSplitPct]           = useState(50);
  const qaSplitContainerRef = useRef<HTMLDivElement>(null);
  const qaSplitDragging = useRef(false);


  const [topBarQuery, setTopBarQuery]         = useState('');
  const [pendingSidecarQuery, setPendingSidecarQuery] = useState<string | null>(null);
  const [pendingQuickSummary, setPendingQuickSummary] = useState<{ docName: string; summaryText: string; fileType: FileType } | null>(null);
  const resizeStartX = useRef(0);
  const resizeStartW = useRef(0);

  // ── Tab overflow pill ──────────────────────────────────────────────────────
  const tabStripRef = useRef<HTMLDivElement>(null);
  const [hiddenTabCount, setHiddenTabCount] = useState(0);
  const [overflowAnchor, setOverflowAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const strip = tabStripRef.current;
    if (!strip) return;
    const measure = () => {
      const available = strip.clientWidth; // pr:48px already reserves pill space
      let hidden = 0;
      (Array.from(strip.children) as HTMLElement[]).forEach(el => {
        if (el.offsetLeft + el.offsetWidth > available) hidden++;
      });
      setHiddenTabCount(hidden);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(strip);
    return () => ro.disconnect();
  }, [openDocs]);

  // ⌘K opens the search dialog
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // When a jump-to-question is triggered (e.g. from search dialog), select that question
  useEffect(() => {
    if (!pendingQAId) return;
    setSelectedQAId(pendingQAId);
    setPendingQAId(null);
  }, [pendingQAId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Close the contextual doc viewer when a different question is selected
  useEffect(() => {
    setOpenDocs([]);
    setActiveDocId(null);
  }, [selectedQAId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Active doc set + tree for the current deal size
  const activeDocs = dealSize === 'big' ? BIG_DEAL_DOCS : SMALL_DEAL_DOCS;
  const activeTree = dealSize === 'big' ? BIG_DEAL_TREE : DASH_TREE;
  const activeDocIndexMap = useMemo(() => getDocIndexMap(activeTree), [activeTree]);

  const seedAnnotations = (size: DealSize) =>
    size === 'big' ? BIG_DEAL_SEED_ANNOTATIONS : SEED_ANNOTATIONS;

  const handleToggleFavorite = (id: string) => {
    setFavoriteDocIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const activeDoc = openDocs.find(d => d.id === activeDocId) ?? null;

  const switchDealSize = (next: DealSize) => {
    setDealSize(next);
    setScenario('active');
    setPage('dashboard');
    setOpenDocs([]);
    setActiveDocId(null);
    setPendingHighlight(null);
    setAnnotations(seedAnnotations(next));
    const activeIds = next === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_READ_DOC_IDS;
    setReadDocIds(new Set(activeIds));
    setFavoriteDocIds(new Set());
  };

  const switchScenario = (next: Scenario) => {
    setScenario(next);
    setPage('dashboard');
    setOpenDocs([]);
    setActiveDocId(null);
    setPendingHighlight(null);
    setAnnotations(next === 'active' ? seedAnnotations(dealSize) : []);
    const activeIds = dealSize === 'big' ? BIG_DEAL_ACTIVE_IDS : ACTIVE_READ_DOC_IDS;
    setReadDocIds(next === 'active' ? new Set(activeIds) : new Set());
    setFavoriteDocIds(new Set());
  };

  const handleSelectDoc = (doc: ViewerDoc) => {
    setOpenDocs(prev => prev.some(d => d.id === doc.id) ? prev : [...prev, doc]);
    setActiveDocId(doc.id);
    setReadDocIds(prev => new Set([...prev, doc.id]));
  };

  const handleCloseDoc = (id: string) => {
    const remaining = openDocs.filter(d => d.id !== id);
    setOpenDocs(remaining);
    if (activeDocId === id) {
      setActiveDocId(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
    }
  };

  const handleOpenDoc = (docId: string, _docName: string, selectedText: string) => {
    const dashDoc = activeDocs.find(d => d.id === docId);
    if (dashDoc) {
      handleSelectDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingHighlight(selectedText);
    }
  };

  const handleOpenDocAtPage = (docName: string, page: number) => {
    // Try exact name match first, fall back to first available doc
    const dashDoc = activeDocs.find(d => d.name === docName) ?? activeDocs[0];
    if (dashDoc) {
      handleSelectDoc({ id: dashDoc.id, name: dashDoc.name, fileType: dashDoc.fileType, pages: dashDoc.pages, size: `${dashDoc.sizeMb} MB` });
      setPendingPage(page);
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartColumn} size="sm" />, active: page === 'dashboard', onClick: () => {
      // Save Q&A doc state so we can restore it when the user comes back
      if (page === 'qa') qaSnapshot.current = { openDocs, activeDocId, docPageMap };
      // Restore the dashboard doc state
      if (dashboardSnapshot.current) {
        setOpenDocs(dashboardSnapshot.current.openDocs);
        setActiveDocId(dashboardSnapshot.current.activeDocId);
        if (dashboardSnapshot.current.activeDocId && dashboardSnapshot.current.docPageMap[dashboardSnapshot.current.activeDocId]) {
          setPendingPage(dashboardSnapshot.current.docPageMap[dashboardSnapshot.current.activeDocId]);
        }
      }
      setPage('dashboard');
    } },
    { label: 'Q&A',       icon: <FontAwesomeIcon icon={faComment} size="sm" />, active: page === 'qa',        onClick: () => {
      // Save dashboard doc state
      dashboardSnapshot.current = { openDocs, activeDocId, docPageMap };
      // Restore Q&A doc state if the user had a doc open there before
      if (qaSnapshot.current) {
        setOpenDocs(qaSnapshot.current.openDocs);
        setActiveDocId(qaSnapshot.current.activeDocId);
        if (qaSnapshot.current.activeDocId && qaSnapshot.current.docPageMap[qaSnapshot.current.activeDocId]) {
          setPendingPage(qaSnapshot.current.docPageMap[qaSnapshot.current.activeDocId]);
        }
      } else {
        setOpenDocs([]);
      }
      setPage('qa');
    } },
  ];

  return (
    <DatasitePrototypeShell
      navItems={navItems}
      productName="Diligence"
      user={{ name: 'Irwin Fletcher', initials: 'IF' }}
      hideNotifications
      projectName="Project Lighthouse"
      onSearch={() => setSearchOpen(true)}
      search={(
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%', maxWidth: 860 }}>
          {/* Search field */}
          <Stack direction="row" alignItems="center" sx={{ flex: 1, height: 32, border: '1px solid', borderColor: 'divider', borderRadius: '8px', bgcolor: 'background.paper', '&:focus-within': { borderColor: 'primary.dark' } }}>
            <Box sx={{ pl: '10px', pr: '6px', display: 'flex', alignItems: 'center', flexShrink: 0, color: 'text.disabled', fontSize: 13 }}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </Box>
            <InputBase
              value={topBarQuery}
              onChange={(e) => setTopBarQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && topBarQuery.trim()) {
                  setPendingSidecarQuery(topBarQuery.trim());
                  setSidecarOpen(true);
                  setTopBarQuery('');
                }
              }}
              placeholder="Ask or search anything..."
              sx={{ flex: 1, fontSize: 14 }}
            />
          </Stack>
          {/* AI Search pill */}
          <Box
            onClick={() => {
              if (!topBarQuery.trim()) return;
              setPendingSidecarQuery(topBarQuery.trim());
              setSidecarOpen(true);
              setTopBarQuery('');
            }}
            sx={{
              display: 'inline-flex', alignItems: 'center', gap: 0.75,
              px: 1.5, py: 0.625,
              border: '1.5px solid', borderColor: 'divider',
              borderRadius: 99, flexShrink: 0,
              cursor: 'pointer',
              transition: 'background-color 150ms, border-color 150ms',
              '&:hover': { bgcolor: 'grey.50', borderColor: 'primary.main' },
            }}
          >
            <Box component="img" src={AiAssistantSvg} sx={{ width: 15, height: 15, display: 'block', flexShrink: 0 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: 1, userSelect: 'none' }}>
              AI Search
            </Typography>
          </Box>
        </Stack>
      )}
      topBarActions={(
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* AI Assistant toggle */}
          <Box
            onClick={() => setSidecarOpen(o => !o)}
            sx={{
              width: 32, height: 32, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              opacity: sidecarOpen ? 1 : 0.55,
              transition: 'opacity 150ms',
              '&:hover': { opacity: 1 },
            }}
          >
            <Box component="img" src={AiAssistantSvg} sx={{ width: 28, height: 28, display: 'block' }} />
          </Box>
          <DatasiteAppSwitcher />
        </Stack>
      )}
      profileMenu={(
        <Paper elevation={3} sx={{ width: 240, borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
          {/* User row */}
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'common.white', lineHeight: 1 }}>IF</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>Irwin Fletcher</Typography>
              <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.3 }}>Apex Capital Partners</Typography>
            </Box>
          </Stack>

          <Stack spacing={0} sx={{ px: 1.5, py: 1.25 }}>
            {/* Deal size */}
            <Box sx={{ mb: 1.25 }}>
              <Typography sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', letterSpacing: '0.06em', textTransform: 'uppercase', mb: 0.75 }}>
                Deal size
              </Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}
                sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px', alignSelf: 'flex-start', display: 'inline-flex' }}>
                {(['small', 'big'] as DealSize[]).map((d) => (
                  <Button key={d} size="small" onClick={() => switchDealSize(d)} disableElevation
                    variant={dealSize === d ? 'contained' : 'text'}
                    sx={{ fontSize: 11, fontWeight: dealSize === d ? 600 : 400, px: 1.5, py: 0.4, minWidth: 0, textTransform: 'none', borderRadius: 0.75, color: dealSize === d ? undefined : 'text.secondary' }}
                  >
                    {d === 'small' ? 'SmallDeal' : 'BigDeal'}
                  </Button>
                ))}
              </Stack>
            </Box>

            {/* Scenario */}
            <Box sx={{ mb: 1.25 }}>
              <Typography sx={{ fontSize: 10, fontWeight: 600, color: 'text.disabled', letterSpacing: '0.06em', textTransform: 'uppercase', mb: 0.75 }}>
                Scenario
              </Typography>
              <Stack direction="row" alignItems="center" spacing={0.5}
                sx={{ bgcolor: 'action.hover', borderRadius: 1, p: '3px', display: 'inline-flex' }}>
                {(['fresh', 'active'] as Scenario[]).map((s) => (
                  <Button key={s} size="small" onClick={() => switchScenario(s)} disableElevation
                    variant={scenario === s ? 'contained' : 'text'}
                    sx={{ fontSize: 11, fontWeight: scenario === s ? 600 : 400, px: 1.5, py: 0.4, minWidth: 0, textTransform: 'none', borderRadius: 0.75, color: scenario === s ? undefined : 'text.secondary' }}
                  >
                    {s === 'fresh' ? 'NewReviewer' : '58% Reviewed'}
                  </Button>
                ))}
              </Stack>
            </Box>

            {/* Blueflame */}
            <Box sx={{ pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box component="img" src={AiAssistantSvg} sx={{ width: 16, height: 16, display: 'block', flexShrink: 0, opacity: blueflameOn ? 1 : 0.4 }} />
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: blueflameOn ? 'primary.main' : 'text.primary', lineHeight: 1.2 }}>Blueflame</Typography>
                    <Typography sx={{ fontSize: 10, color: 'text.disabled', lineHeight: 1.2 }}>AI subscription</Typography>
                  </Box>
                </Stack>
                <Box
                  onClick={() => { if (!blueflameOn) setBlueflameDialog(true); else setBlueflameOn(false); }}
                  sx={{ width: 28, height: 16, borderRadius: 8, flexShrink: 0, bgcolor: blueflameOn ? 'primary.main' : 'action.selected', position: 'relative', cursor: 'pointer', transition: 'background-color 200ms' }}
                >
                  <Box sx={{ position: 'absolute', top: 2, left: blueflameOn ? 12 : 2, width: 12, height: 12, borderRadius: '50%', bgcolor: 'common.white', transition: 'left 180ms', boxShadow: 1 }} />
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      )}
    >
      {/* Blueflame coming-soon dialog */}
      <Dialog open={blueflameDialog} onClose={() => { setBlueflameDialog(false); setBlueflameOn(false); }} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2, overflow: 'hidden' } }}>
        <Box sx={{ bgcolor: 'grey.900', px: 3, pt: 3, pb: 2.5 }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 1 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: 'grey.800', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 15 }} color="white" />
            </Box>
            <Typography sx={{ fontSize: 18, fontWeight: 700, color: 'common.white', lineHeight: 1.2 }}>Blueflame</Typography>
            <Box sx={{ fontSize: 9, fontWeight: 700, color: 'grey.400', bgcolor: 'grey.800', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: '0.06em', ml: 'auto', flexShrink: 0 }}>
              COMING SOON
            </Box>
          </Stack>
          <Typography sx={{ fontSize: 13, color: 'grey.300', lineHeight: 1.5 }}>
            Your AI-powered deal assistant — ask questions across every document, get instant summaries, and surface risks before they surface you.
          </Typography>
        </Box>
        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1 }}>
          <Stack spacing={1.5}>
            {[
              { label: 'Instant document Q&A', desc: 'Ask anything across all data room documents simultaneously.' },
              { label: 'Risk flagging',         desc: 'AI highlights anomalies, missing clauses, and deal risks.' },
              { label: 'Auto-generated summaries', desc: 'One-click workstream summaries ready to drop into your report.' },
            ].map(({ label, desc }) => (
              <Stack key={label} direction="row" spacing={1.25} alignItems="flex-start">
                <Box sx={{ mt: 0.25, width: 16, height: 16, borderRadius: '50%', bgcolor: 'grey.100', border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Box sx={{ fontSize: 7, color: 'primary.main', display: 'flex' }}><FontAwesomeIcon icon={faSparkles} /></Box>
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{label}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.4 }}>{desc}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </DialogContent>
        <Stack direction="row" justifyContent="flex-end" sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button size="small" variant="contained" disableElevation onClick={() => { setBlueflameDialog(false); setBlueflameOn(false); }}>
            Okay
          </Button>
        </Stack>
      </Dialog>
      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        docs={activeDocs}
        annotations={annotations}
        onSelectDoc={(doc) => { handleSelectDoc(doc); setPage('documents'); }}
        onSelectQuestion={(ann) => { setPage('qa'); setPendingQAId(ann.id); }}
      />
      <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

        {/* Left sidebar — always visible */}
        <DashboardView
          selectedDocId={activeDocId}
          onSelect={sidecarOpen && sidecarExpanded
            ? (doc) => { setOpenDocs(prev => prev.some(d => d.id === doc.id) ? prev : [...prev, doc]); setActiveDocId(doc.id); setReadDocIds(prev => new Set([...prev, doc.id])); }
            : handleSelectDoc}
          annotations={annotations}
          readDocIds={readDocIds}
          favoriteDocIds={favoriteDocIds}
          onToggleFavorite={handleToggleFavorite}
          scenario={scenario}
          docs={activeDocs}
          tree={activeTree}
          page={page}
          selectedQAId={selectedQAId}
          onSelectQAId={setSelectedQAId}
          newQAForm={newQAForm}
          setNewQAForm={setNewQAForm}
          leftRailOpen={leftRailOpen}
          onToggleLeftRail={() => setLeftRailOpen(v => !v)}
        />

        {/* Inner wrapper — sidecar's absolute overlay anchors here, left rail stays visible */}
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', position: 'relative', overflow: 'hidden' }}>

        {/* Center — doc viewer or page views; hidden when sidecar is expanded */}
        <Box sx={{ flex: 1, overflow: 'hidden', minWidth: 0, display: sidecarOpen && sidecarExpanded ? 'none' : 'flex', flexDirection: 'column' }}>
          {page === 'qa' && !selectedQAId && !newQAForm && openDocs.length === 0 ? (
            /* ── Q&A empty state ── */
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.defaultAlt', gap: 2 }}>
              <Box sx={{ color: 'text.disabled', fontSize: 32, display: 'flex' }}>
                <FontAwesomeIcon icon={faMessageQuestion} />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                  No question selected
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Select a question from the list or submit a new one.
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<FontAwesomeIcon icon={faCircleQuestion} style={{ fontSize: 10 }} />}
                onClick={() => setNewQAForm({ noteText: '', category: '', highPriority: false, docId: '', docName: '' })}
                sx={{ fontSize: 12, borderRadius: 5, px: 2, textTransform: 'none' }}
              >
                New question
              </Button>
            </Box>
          ) : page === 'qa' ? (
            /* ── Q&A: single scroll when no doc; 50/50 draggable split when doc is open ── */
            <Box ref={qaSplitContainerRef} sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', bgcolor: 'background.defaultAlt' }}>
              {/* Q&A thread */}
              <Box sx={{ height: openDocs.length > 0 && activeDoc ? `${qaSplitPct}%` : '100%', overflow: 'auto', flexShrink: 0 }}>
                <QAView
                  annotations={annotations}
                  setAnnotations={setAnnotations}
                  onOpenDoc={handleOpenDoc}
                  selectedId={selectedQAId}
                  onSelectId={setSelectedQAId}
                  newForm={newQAForm}
                  setNewForm={setNewQAForm}
                  docs={activeDocs}
                  docIndexMap={activeDocIndexMap}
                />
              </Box>

              {/* Draggable divider + doc viewer — only when a doc is open */}
              {openDocs.length > 0 && activeDoc && (<>
                {/* Drag handle */}
                <Box
                  onMouseDown={(e) => {
                    e.preventDefault();
                    qaSplitDragging.current = true;
                    const container = qaSplitContainerRef.current;
                    if (!container) return;
                    const onMove = (ev: MouseEvent) => {
                      if (!qaSplitDragging.current) return;
                      const rect = container.getBoundingClientRect();
                      const pct = Math.min(80, Math.max(20, ((ev.clientY - rect.top) / rect.height) * 100));
                      setQaSplitPct(pct);
                    };
                    const onUp = () => {
                      qaSplitDragging.current = false;
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  sx={{
                    flexShrink: 0, height: 5, cursor: 'row-resize',
                    bgcolor: 'divider',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    '&:hover, &:active': { bgcolor: 'primary.main' },
                    transition: 'background-color 120ms',
                    '&::after': { content: '""', display: 'block', width: 32, height: 2, borderRadius: 1, bgcolor: 'inherit', opacity: 0.5 },
                  }}
                />

                {/* Doc viewer panel */}
                <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}
                    sx={{ px: 1.5, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.defaultAlt', pt: '6px', pb: 0.875 }}>
                    <Box sx={{ color: FILE_COLOR_MAP[activeDoc.fileType], fontSize: 12, display: 'flex', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={FILE_ICON_MAP[activeDoc.fileType]} />
                    </Box>
                    <Typography sx={{ fontSize: 11, fontWeight: 600, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activeDoc.name}
                    </Typography>
                    <Box onClick={() => { setOpenDocs([]); setActiveDocId(null); }}
                      sx={{ flexShrink: 0, fontSize: 10, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                      <FontAwesomeIcon icon={faXmark} />
                    </Box>
                  </Stack>
                  <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <DocumentViewer
                      key={activeDocId ?? ''}
                      doc={activeDoc}
                      onClose={() => { setOpenDocs([]); setActiveDocId(null); }}
                      annotations={annotations}
                      setAnnotations={setAnnotations}
                      pendingHighlight={pendingHighlight}
                      onHighlightDone={() => setPendingHighlight(null)}
                      pendingPage={pendingPage}
                      onPageDone={() => setPendingPage(null)}
                      onPageChange={(p) => setDocPageMap(prev => ({ ...prev, [activeDoc.id]: p }))}
                      onQuickSummary={(docName, summaryText, fileType) => {
                        setPendingQuickSummary({ docName, summaryText, fileType });
                        setSidecarOpen(true);
                      }}
                      onNavigateToQuestion={(questionId) => {
                        setOpenDocs([]);
                        setActiveDocId(null);
                        setPage('qa');
                        setSelectedQAId(questionId);
                      }}
                      hideAskQuestion
                    />
                  </Box>
                </Box>
              </>)}
            </Box>
          ) : openDocs.length > 0 && activeDoc ? (
            /* ── Doc viewer (full center) ── */
            <>
              {/* Tab bar — outer clips, pill is absolute inside it */}
              <Box sx={{ flexShrink: 0, pt: '1px', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.defaultAlt', position: 'relative', overflow: 'hidden', display: 'flex' }}>
                {/* Tab strip — ref here so children are individual tabs; pr reserves pill space */}
                <Stack ref={tabStripRef} direction="row" sx={{ overflow: 'hidden', flexShrink: 0, width: hiddenTabCount > 0 ? 'calc(100% - 48px)' : '100%' }}>
                  {openDocs.map(d => {
                    const isActive = d.id === activeDocId;
                    return (
                      <Stack key={d.id} direction="row" alignItems="center" spacing={0.75}
                        onClick={() => setActiveDocId(d.id)}
                        sx={{ px: 1.25, py: 0.875, maxWidth: 180, flexShrink: 0, borderRight: '1px solid', borderColor: 'divider', cursor: 'pointer', bgcolor: isActive ? 'background.paper' : 'transparent', borderTop: '2px solid', borderTopColor: isActive ? 'primary.main' : 'transparent', '&:hover': { bgcolor: isActive ? 'background.paper' : 'action.hover' } }}
                      >
                        <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 12, flexShrink: 0, display: 'flex' }}>
                          <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                        </Box>
                        <Typography sx={{ fontSize: 11, fontWeight: isActive ? 600 : 400, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {d.name}
                        </Typography>
                        <Box onClick={e => { e.stopPropagation(); handleCloseDoc(d.id); }}
                          sx={{ flexShrink: 0, fontSize: 10, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                          <FontAwesomeIcon icon={faXmark} />
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>

                {/* Overflow pill — absolutely pinned to right so it always covers the clipped tabs */}
                {hiddenTabCount > 0 && (
                  <>
                    <Stack
                      data-overflow-pill="1"
                      direction="row" alignItems="center" spacing={0.5}
                      onClick={e => setOverflowAnchor(e.currentTarget)}
                      sx={{
                        position: 'absolute', right: 0, top: 0, bottom: 0, zIndex: 1,
                        px: 1.25, flexShrink: 0,
                        borderLeft: '1px solid', borderColor: 'divider',
                        bgcolor: 'background.defaultAlt',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                    >
                      <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        +{hiddenTabCount}
                      </Typography>
                      <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex' }}>
                        <FontAwesomeIcon icon={faChevronDown} />
                      </Box>
                    </Stack>

                    <Popover
                      open={Boolean(overflowAnchor)}
                      anchorEl={overflowAnchor}
                      onClose={() => setOverflowAnchor(null)}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                      slotProps={{ paper: { sx: { mt: 0.5, minWidth: 240, maxWidth: 320 } } }}
                    >
                      {openDocs.slice(openDocs.length - hiddenTabCount).map(d => (
                        <Stack key={d.id} direction="row" alignItems="center" spacing={1}
                          onClick={() => { setActiveDocId(d.id); setOverflowAnchor(null); }}
                          sx={{ px: 1.5, py: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                        >
                          <Box sx={{ color: FILE_COLOR_MAP[d.fileType], fontSize: 12, flexShrink: 0, display: 'flex' }}>
                            <FontAwesomeIcon icon={FILE_ICON_MAP[d.fileType]} />
                          </Box>
                          <Typography sx={{ fontSize: 12, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: d.id === activeDocId ? 600 : 400 }}>
                            {d.name}
                          </Typography>
                          <Box onClick={e => { e.stopPropagation(); handleCloseDoc(d.id); setOverflowAnchor(null); }}
                            sx={{ flexShrink: 0, fontSize: 11, color: 'text.disabled', display: 'flex', cursor: 'pointer', borderRadius: '50%', p: '2px', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}>
                            <FontAwesomeIcon icon={faXmark} />
                          </Box>
                        </Stack>
                      ))}
                    </Popover>
                  </>
                )}
              </Box>
              <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <DocumentViewer
                  key={activeDocId ?? ''}
                  doc={activeDoc}
                  onClose={() => handleCloseDoc(activeDoc.id)}
                  annotations={annotations}
                  setAnnotations={setAnnotations}
                  pendingHighlight={pendingHighlight}
                  onHighlightDone={() => setPendingHighlight(null)}
                  pendingPage={pendingPage}
                  onPageDone={() => setPendingPage(null)}
                  onPageChange={(p) => setDocPageMap(prev => ({ ...prev, [activeDoc.id]: p }))}
                  onQuickSummary={(docName, summaryText, fileType) => {
                    setPendingQuickSummary({ docName, summaryText, fileType });
                    setSidecarOpen(true);
                  }}
                  onNavigateToQuestion={(questionId) => {
                    setOpenDocs([]);
                    setActiveDocId(null);
                    setPage('qa');
                    setSelectedQAId(questionId);
                  }}
                />
              </Box>
            </>
          ) : page === 'documents' ? (
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <DocumentsView selectedDocId={activeDocId} onSelect={handleSelectDoc} />
            </Box>
          ) : (
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.defaultAlt', gap: 2 }}>
              <Box sx={{ color: 'text.disabled', fontSize: 32, display: 'flex' }}>
                <FontAwesomeIcon icon={faFile} />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                  Select a document to review
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Choose any file from the index on the left to open it here.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faComment} style={{ fontSize: 11 }} />}
                onClick={() => { setPage('qa'); setOpenDocs([]); }}
                sx={{ fontSize: 12, borderRadius: 5, px: 2, textTransform: 'none' }}
              >
                Review Q&amp;A
              </Button>
            </Box>
          )}
        </Box>

        <Sidecar
          open={sidecarOpen}
          onToggle={() => { setSidecarOpen(o => !o); if (sidecarOpen) setSidecarExpanded(false); }}
          expanded={sidecarExpanded}
          onToggleExpand={() => setSidecarExpanded(v => !v)}
          currentDoc={activeDoc}
          currentPage={page}
          scenario={scenario}
          docs={activeDocs}
          openDocs={openDocs}
          onOpenDocAtPage={handleOpenDocAtPage}
          pendingQuery={pendingSidecarQuery}
          onQueryConsumed={() => setPendingSidecarQuery(null)}
          pendingQuickSummary={pendingQuickSummary}
          onQuickSummaryConsumed={() => setPendingQuickSummary(null)}
        />
        </Box>{/* end inner wrapper */}
      </Box>

    </DatasitePrototypeShell>
  );
}
