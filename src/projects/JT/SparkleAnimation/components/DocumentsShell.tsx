import {
  Box,
  Chip,
  Dialog,
  Divider,
  GlobalStyles,
  IconButton,
  Paper,
  Slider,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleRight,
  faFolder,
  faFolderOpen,
  faXmark,
  faFileLines,
  faChartBar,
  faListCheck,
  faComments,
  faUsers,
  faCabinetFiling,
  faGear,
} from '@fortawesome/pro-light-svg-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DatasiteAppSwitcher,
  DatasitePrototypeShell,
} from '~/shared';
import { moondust, amber } from '~/theme/halo/theme';

// ─── Layout constants ────────────────────────────────────────────────────────
const FOLDER_PANEL_W = 240;
const SIDECAR_W = 360;
const NAV_COLLAPSED = 60;
const NAV_EXPANDED = 224;
const CTRL_PANEL_H = 120;
const TOP_BAR_H = 60;

// ─── Nav items: diligence with Documents active ───────────────────────────────
const DILIGENCE_DOCS_NAV = [
  { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartBar} /> },
  { label: 'Documents', icon: <FontAwesomeIcon icon={faFileLines} />, active: true },
  { label: 'Trackers',  icon: <FontAwesomeIcon icon={faListCheck} /> },
  { label: 'Q&A',       icon: <FontAwesomeIcon icon={faComments} /> },
  { label: 'Users',     icon: <FontAwesomeIcon icon={faUsers} /> },
  { label: 'Archives',  icon: <FontAwesomeIcon icon={faCabinetFiling} /> },
  { label: 'Settings',  icon: <FontAwesomeIcon icon={faGear} /> },
];

// ─── Design tokens ────────────────────────────────────────────────────────────
const ORANGE = amber[600]; // #EF601A — Halo Amber 600, the AI icon brand color

// Sparkle path — from the Datasite AI Avatar final spec (15 May 2026)
const SPARKLE_D =
  'M31.3088 17.6175C22.6688 17.5613 18.4275 13.3313 18.3713 4.68V4.48874H17.6175V4.68C17.5613 13.32 13.32 17.5613 4.68002 17.6175H4.48877V18.3712H4.68002C13.32 18.4275 17.5613 22.6687 17.6175 31.3087V31.5H18.3713V31.3087C18.4275 22.6687 22.6688 18.4275 31.3088 18.3712H31.5V17.6175H31.3088Z';

// ─── Keyframe CSS — all 6 avatar states (prefixed ai-) ────────────────────────
const KEYFRAME_CSS = `
  /* SVG transform helpers */
  .ai-sparkle    { transform-box: fill-box; transform-origin: center; }
  .ai-hover-group { transform-box: fill-box; transform-origin: center; }

  /* State 2 — Page load breathe */
  @keyframes ai-cw {
    0%   { transform: scale(1)    rotate(0deg); }
    12%  { transform: scale(.82)  rotate(0deg); }
    32%  { transform: scale(1.12) rotate(30deg); }
    52%  { transform: scale(.96)  rotate(-12deg); }
    68%  { transform: scale(1.04) rotate(5deg); }
    82%  { transform: scale(.99)  rotate(-2deg); }
    100% { transform: scale(1)    rotate(0deg); }
  }
  /* Wash overlay fade */
  @keyframes ai-wash-fade {
    0%   { opacity: 0; }
    12%  { opacity: 1; }
    80%  { opacity: 0.85; }
    100% { opacity: 0; }
  }
  /* State 3 — Sunrise gradient stops */
  @keyframes ai-sunrise-1 {
    0%   { stop-color: #EF601A; }
    30%  { stop-color: #F5A623; }
    65%  { stop-color: #F8C84E; }
    100% { stop-color: #EF601A; }
  }
  @keyframes ai-sunrise-2 {
    0%   { stop-color: #F38F5E; }
    30%  { stop-color: #F5B94A; }
    65%  { stop-color: #F6D06B; }
    100% { stop-color: #F38F5E; }
  }
  /* State 3 — Sparkle grow */
  @keyframes ai-sparkle-grow {
    0%   { transform: scale(1); }
    30%  { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  /* State 4 — Ember gradient stops */
  @keyframes ai-ember-1 {
    0%   { stop-color: #EF601A; }
    50%  { stop-color: #C44A12; }
    100% { stop-color: #EF601A; }
  }
  @keyframes ai-ember-2 {
    0%   { stop-color: #EF601A; }
    50%  { stop-color: #A03D10; }
    100% { stop-color: #EF601A; }
  }
  /* State 4 — Sparkle shrink */
  @keyframes ai-sparkle-shrink {
    0%   { transform: scale(1); }
    30%  { transform: scale(0.92); }
    100% { transform: scale(1); }
  }
  /* State 5 — Hover sparkle spin + breathe */
  @keyframes ai-hover-spin {
    0%   { transform: rotate(0deg)   scale(1); }
    25%  { transform: rotate(90deg)  scale(.8); }
    50%  { transform: rotate(180deg) scale(1); }
    75%  { transform: rotate(270deg) scale(.8); }
    100% { transform: rotate(360deg) scale(1); }
  }
  /* State 5 — Hover gradient group rotation */
  @keyframes ai-hover-rot {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  /* State 5 — Hover overlay fade in */
  @keyframes ai-hover-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  /* State 5 — Hover gradient stop color cycles */
  @keyframes ai-su1 {
    0%, 100% { stop-color: #EF601A; }
    33%       { stop-color: #E94160; }
    66%       { stop-color: #2F3F7F; }
  }
  @keyframes ai-su2 {
    0%, 100% { stop-color: #E94160; }
    33%       { stop-color: #2F3F7F; }
    66%       { stop-color: #EF601A; }
  }
  /* State 6 — Bouncing ball (applied to SVG element) */
  @keyframes ai-bounce {
    0%    { transform: translateY(0)      scaleX(1)    scaleY(1); }
    3%    { transform: translateY(-4.5px) scaleX(.90)  scaleY(1.14); }
    6.5%  { transform: translateY(1px)    scaleX(1.06) scaleY(.94); }
    9%    { transform: translateY(0)      scaleX(1)    scaleY(1); }
    11.5% { transform: translateY(-3.4px) scaleX(.92)  scaleY(1.10); }
    14.5% { transform: translateY(.7px)   scaleX(1.05) scaleY(.95); }
    17%   { transform: translateY(0)      scaleX(1)    scaleY(1); }
    19%   { transform: translateY(-2.5px) scaleX(.94)  scaleY(1.07); }
    21.5% { transform: translateY(.5px)   scaleX(1.03) scaleY(.97); }
    23.5% { transform: translateY(0)      scaleX(1)    scaleY(1); }
    25%   { transform: translateY(-1.7px) scaleX(.96)  scaleY(1.05); }
    27%   { transform: translateY(.3px)   scaleX(1.02) scaleY(.98); }
    28.5% { transform: translateY(0)      scaleX(1)    scaleY(1); }
    29.5% { transform: translateY(-1px)   scaleX(.97)  scaleY(1.03); }
    31%   { transform: translateY(0)      scaleX(1)    scaleY(1); }
    32%   { transform: translateY(-.5px)  scaleX(.99)  scaleY(1.01); }
    33%   { transform: translateY(0)      scaleX(1)    scaleY(1); }
    33.5% { transform: translateY(-.2px)  scaleX(.99)  scaleY(1.005); }
    34%, 100% { transform: translateY(0) scaleX(1) scaleY(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .ai-sparkle, .ai-hover-group { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
  }
`;

// ─── Types ────────────────────────────────────────────────────────────────────
type SidecarPreset = {
  openDuration: number; openEaseIn: number; openEaseOut: number;
  closeDuration: number; closeEaseIn: number; closeEaseOut: number;
};

// easeIn (0–100) → cubic-bezier x1; easeOut (0–100) → cubic-bezier x2
const buildEasing = (easeIn: number, easeOut: number) =>
  `cubic-bezier(${(easeIn / 100).toFixed(2)}, 0, ${(easeOut / 100).toFixed(2)}, 1)`;

// ─── Mock data ────────────────────────────────────────────────────────────────
const FOLDERS = [
  { id: '01', name: '01 — Corporate',             count: 12 },
  { id: '02', name: '02 — Financial Statements',  count: 28 },
  { id: '03', name: '03 — Legal & Contracts',     count: 41 },
  { id: '04', name: '04 — Intellectual Property', count: 17 },
  { id: '05', name: '05 — Human Resources',       count:  8 },
  { id: '06', name: '06 — Environmental',         count:  5 },
];

type DocRow = { id: string; name: string; type: string; date: string; size: string; category: string };
const DOCS: Record<string, DocRow[]> = {
  '01': [
    { id: 'd1', name: 'Certificate of Incorporation.pdf',  type: 'pdf',  date: '12 Jan 2026', size: '2.1 MB',  category: 'Corporate' },
    { id: 'd2', name: 'Articles of Association.pdf',       type: 'pdf',  date: '12 Jan 2026', size: '1.8 MB',  category: 'Corporate' },
    { id: 'd3', name: 'Board Resolutions 2024.pdf',        type: 'pdf',  date: '3 Feb 2026',  size: '0.9 MB',  category: 'Corporate' },
    { id: 'd4', name: 'Shareholder Register.xlsx',         type: 'xlsx', date: '14 Mar 2026', size: '0.4 MB',  category: 'Corporate' },
    { id: 'd5', name: 'Organizational Chart.pptx',         type: 'pptx', date: '20 Mar 2026', size: '3.2 MB',  category: 'Corporate' },
  ],
  '02': [
    { id: 'd6', name: '2024 Audited Financials.pdf',          type: 'pdf',  date: '28 Feb 2026', size: '8.4 MB', category: 'Financial' },
    { id: 'd7', name: 'Revenue Segmentation 2022–2024.xlsx',  type: 'xlsx', date: '1 Mar 2026',  size: '1.1 MB', category: 'Financial' },
    { id: 'd8', name: 'Q4 2025 Management Accounts.pdf',      type: 'pdf',  date: '15 Jan 2026', size: '4.2 MB', category: 'Financial' },
    { id: 'd9', name: 'Cash Flow Projections 2026–2028.xlsx', type: 'xlsx', date: '2 Mar 2026',  size: '0.8 MB', category: 'Financial' },
  ],
  '03': [
    { id: 'd10', name: 'Master Services Agreement.pdf',         type: 'pdf', date: '5 Jan 2026',  size: '1.4 MB',  category: 'Legal'    },
    { id: 'd11', name: 'TSMC Foundry Vendor Agreements.pdf',    type: 'pdf', date: '11 Dec 2025', size: '89.1 MB', category: 'Contract' },
    { id: 'd12', name: 'Samsung Foundry Vendor Agreements.pdf', type: 'pdf', date: '10 Dec 2025', size: '52.3 MB', category: 'Contract' },
    { id: 'd13', name: 'GlobalFoundries Supply Chain.pdf',      type: 'pdf', date: '9 Dec 2025',  size: '34.7 MB', category: 'Contract' },
  ],
};
const getDocs = (id: string): DocRow[] => DOCS[id] ?? DOCS['01'];

const TYPE_COLOR: Record<string, string> = {
  pdf: '#E94160', xlsx: '#3D7F3F', docx: '#2B5EAD', pptx: '#D14B1A',
};

// ─── FolderTreePanel ──────────────────────────────────────────────────────────
function FolderTreePanel({
  activeId, onSelect, navWidth,
}: {
  activeId: string; onSelect: (id: string) => void; navWidth: number;
}) {
  return (
    <Box
      sx={{
        position: 'fixed',
        top: TOP_BAR_H,
        left: navWidth,
        width: FOLDER_PANEL_W,
        height: `calc(100vh - ${TOP_BAR_H}px - ${CTRL_PANEL_H}px)`,
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 10,
        transition: 'left 150ms ease-out',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ px: 1.5, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 10, letterSpacing: 1 }}>
          Folders
        </Typography>
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto', py: 0.5 }}>
        {FOLDERS.map(folder => {
          const active = folder.id === activeId;
          return (
            <Stack
              key={folder.id}
              direction="row"
              alignItems="center"
              spacing={1}
              onClick={() => onSelect(folder.id)}
              sx={{
                px: 1.5, py: 0.875,
                cursor: 'pointer',
                bgcolor: active ? alpha(moondust[800], 0.04) : 'transparent',
                borderLeft: '2px solid',
                borderColor: active ? moondust[800] : 'transparent',
                '&:hover': { bgcolor: active ? alpha(moondust[800], 0.04) : alpha(moondust[700], 0.03) },
              }}
            >
              <FontAwesomeIcon
                icon={active ? faFolderOpen : faFolder}
                style={{ width: 14, height: 14, color: active ? moondust[700] : moondust[500], flexShrink: 0 }}
              />
              <Typography
                variant="body2"
                sx={{
                  flex: 1, fontSize: 12.5,
                  fontWeight: active ? 500 : 400,
                  color: active ? moondust[800] : moondust[700],
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}
              >
                {folder.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 11, flexShrink: 0 }}>
                {folder.count}
              </Typography>
            </Stack>
          );
        })}
      </Box>
    </Box>
  );
}

// ─── DocumentList ─────────────────────────────────────────────────────────────
function DocumentList({ folderId }: { folderId: string }) {
  const docs = getDocs(folderId);
  const folder = FOLDERS.find(f => f.id === folderId);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Breadcrumb + folder title */}
      <Box sx={{ px: 3, pt: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11.5 }}>Content</Typography>
          <FontAwesomeIcon icon={faAngleRight} style={{ fontSize: 9, color: moondust[400] }} />
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11.5 }}>
            {folder?.name ?? 'Documents'}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6" sx={{ fontSize: 15, fontWeight: 600 }}>
            {folder?.name ?? 'Documents'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {docs.length} documents
          </Typography>
        </Stack>
      </Box>

      {/* Column headers */}
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          px: 3, py: 0.875,
          borderBottom: '1px solid', borderColor: 'divider',
          bgcolor: moondust[50],
          flexShrink: 0,
        }}
      >
        {(['Name', 'Date added', 'Category', 'Size'] as const).map((col, i) => (
          <Typography
            key={col}
            variant="caption"
            sx={{
              fontWeight: 600, color: moondust[600],
              textTransform: 'uppercase', fontSize: 10, letterSpacing: 0.5,
              flex: i === 0 ? 1 : 'none',
              width: i === 0 ? undefined : [undefined, 130, 120, 80][i],
            }}
          >
            {col}
          </Typography>
        ))}
      </Stack>

      {/* Rows */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {docs.map(doc => (
          <Stack
            key={doc.id}
            direction="row"
            alignItems="center"
            sx={{
              px: 3, py: 1.375,
              borderBottom: '1px solid', borderColor: 'divider',
              cursor: 'pointer',
              '&:hover': { bgcolor: moondust[50] },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                  bgcolor: TYPE_COLOR[doc.type] ?? moondust[400],
                }}
              />
              <Typography
                variant="body2"
                sx={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {doc.name}
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ width: 130, fontSize: 12.5, color: moondust[600], flexShrink: 0 }}>
              {doc.date}
            </Typography>
            <Typography variant="body2" sx={{ width: 120, fontSize: 12.5, color: moondust[600], flexShrink: 0 }}>
              {doc.category}
            </Typography>
            <Typography variant="body2" sx={{ width: 80, fontSize: 12.5, color: moondust[600], flexShrink: 0 }}>
              {doc.size}
            </Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

// ─── Sidecar ──────────────────────────────────────────────────────────────────
function Sidecar({
  open, duration, easing, onClose,
}: {
  open: boolean; duration: number; easing: string; onClose: () => void;
}) {
  return (
    <Box
      sx={{
        position: 'fixed',
        top: TOP_BAR_H,
        right: 0,
        width: SIDECAR_W,
        height: `calc(100vh - ${TOP_BAR_H}px - ${CTRL_PANEL_H}px)`,
        borderLeft: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        transform: open ? 'translateX(0)' : `translateX(${SIDECAR_W}px)`,
        transition: `transform ${duration}ms ${easing}`,
        zIndex: 100,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* Mini AI icon — matches DatasiteAiButton palette */}
          <Box sx={{ width: 26, height: 26, flexShrink: 0 }}>
            <svg viewBox="0 0 36 36" width={26} height={26} xmlns="http://www.w3.org/2000/svg">
              <circle cx="18" cy="18" r="18" fill={ORANGE} />
              <path d={SPARKLE_D} fill="white" />
            </svg>
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: 13 }}>
            Datasite AI
          </Typography>
        </Stack>
        <Tooltip title="Close" arrow>
          <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* Suggestion prompts */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12.5, mb: 2 }}>
          Ask a question about the documents in this folder.
        </Typography>
        {[
          'Summarise the key terms in the vendor agreements',
          'What are the lease termination clauses?',
          'List the top 10 customers by revenue for FY2024',
          'Flag any material risk clauses across contracts',
        ].map((prompt, i) => (
          <Box
            key={i}
            sx={{
              p: 1.5, mb: 1, borderRadius: 1.5,
              border: '1px solid', borderColor: 'divider',
              cursor: 'pointer',
              '&:hover': { bgcolor: moondust[50] },
            }}
          >
            <Typography variant="body2" sx={{ fontSize: 12.5, color: moondust[700] }}>
              {prompt}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Input placeholder */}
      <Box
        sx={{
          px: 2, py: 1.5, flexShrink: 0,
          borderTop: '1px solid', borderColor: 'divider',
          bgcolor: moondust[50],
        }}
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            border: '1px solid', borderColor: 'divider',
            borderRadius: 1.5, px: 2, py: 1,
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: 13 }}>
            Ask Datasite AI anything…
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ─── AiAvatarButton — all 6 states, seamless crossfade transitions ────────────
const XFADE = 240; // ms for state-to-state crossfade

function AiAvatarButton({
  sidecarOpen,
  attentionTrigger,
  pageLoadTrigger,
  onToggle,
}: {
  sidecarOpen: boolean;
  attentionTrigger: number;
  pageLoadTrigger: number;
  onToggle: () => void;
}) {
  const svgRef            = useRef<SVGSVGElement>(null);
  const prevOpen          = useRef(sidecarOpen);
  const prevPageLoadTrig  = useRef(pageLoadTrigger);
  const pendingTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimer        = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHovering        = useRef(false);

  const ids = useRef({
    sunrise: `ai-sr-${Math.random().toString(36).slice(2)}`,
    ember:   `ai-em-${Math.random().toString(36).slice(2)}`,
    hover:   `ai-hv-${Math.random().toString(36).slice(2)}`,
  });

  // DOM element accessor — always fresh
  const getEls = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return null;
    return {
      svg,
      sp:  svg.querySelector('.ai-sparkle')     as SVGElement,
      sov: svg.querySelector('.ai-sunrise-ov')  as SVGElement,
      eov: svg.querySelector('.ai-ember-ov')    as SVGElement,
      hov: svg.querySelector('.ai-hover-ov')    as SVGElement,
      gg:  svg.querySelector('.ai-hover-group') as SVGElement,
      ws1: svg.querySelector('.ai-ws1')         as SVGElement,
      ws2: svg.querySelector('.ai-ws2')         as SVGElement,
      es1: svg.querySelector('.ai-es1')         as SVGElement,
      es2: svg.querySelector('.ai-es2')         as SVGElement,
      s1:  svg.querySelector('.ai-s1')          as SVGElement,
      s2:  svg.querySelector('.ai-s2')          as SVGElement,
    };
  }, []);

  // Crossfade out of whatever is playing, then call startNew after XFADE ms.
  // Overlays fade to 0, sparkle eases back to neutral, bounce stops.
  const crossFade = useCallback((startNew: () => void) => {
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    const e = getEls();
    if (!e) { startNew(); return; }

    // Stop stop-color animations (these can't transition)
    [e.ws1, e.ws2, e.es1, e.es2, e.s1, e.s2].forEach(el => { el.style.animation = 'none'; });

    // Stop bounce on SVG root
    e.svg.style.animation = '';

    // Freeze sparkle at current computed position, then ease to neutral
    const spT = getComputedStyle(e.sp).transform;
    e.sp.style.animation  = 'none';
    e.sp.style.transform  = (spT && spT !== 'none') ? spT : '';
    void e.sp.getBoundingClientRect();
    e.sp.style.transition = `transform ${XFADE}ms cubic-bezier(0.4,0,0.2,1)`;
    e.sp.style.transform  = 'scale(1)';

    // Freeze hover group at current rotation, ease to 0
    const ggT = getComputedStyle(e.gg).transform;
    e.gg.style.animation  = 'none';
    e.gg.style.transform  = (ggT && ggT !== 'none') ? ggT : '';
    void e.gg.getBoundingClientRect();
    e.gg.style.transition = `transform ${XFADE}ms ease-out`;
    e.gg.style.transform  = 'rotate(0deg)';

    // Fade out all visible overlays
    [
      { el: e.sov, anim: 'none' },
      { el: e.eov, anim: 'none' },
      { el: e.hov, anim: 'none' },
    ].forEach(({ el }) => {
      const co = parseFloat(getComputedStyle(el).opacity ?? '0');
      el.style.animation = 'none';
      if (co > 0.01) {
        el.style.opacity    = String(co);
        void el.getBoundingClientRect();
        el.style.transition = `opacity ${XFADE}ms ease-out`;
        el.style.opacity    = '0';
      } else {
        el.style.opacity = '0';
      }
    });

    // After crossfade completes, clean up and start new state
    pendingTimer.current = setTimeout(() => {
      pendingTimer.current = null;
      const e2 = getEls();
      if (!e2) return;
      [e2.sp, e2.sov, e2.eov, e2.hov, e2.gg].forEach(el => {
        el.style.transition = '';
        el.style.animation  = '';
        el.style.transform  = '';
        el.style.opacity    = '';
      });
      startNew();
    }, XFADE + 16);
  }, [getEls]);

  // ── State play functions (called after crossFade clears the canvas) ──

  const playPageLoad = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.sp.style.animation = 'ai-cw 2.8s cubic-bezier(0.45,0.05,0.55,0.95) 1 forwards';
  }, [getEls]);

  const playSunrise = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.sov.style.animation = 'ai-wash-fade 3s ease-in-out 1 forwards';
    e.ws1.style.animation = 'ai-sunrise-1 3s ease-in-out 1 forwards';
    e.ws2.style.animation = 'ai-sunrise-2 3s ease-in-out 1 forwards';
    e.sp.style.animation  = 'ai-sparkle-grow 3s ease-in-out 1 forwards';
  }, [getEls]);

  const playEmber = useCallback(() => {
    const e = getEls();
    if (!e) return;
    e.eov.style.animation = 'ai-wash-fade 3s ease-in-out 1 forwards';
    e.es1.style.animation = 'ai-ember-1 3s ease-in-out 1 forwards';
    e.es2.style.animation = 'ai-ember-2 3s ease-in-out 1 forwards';
    e.sp.style.animation  = 'ai-sparkle-shrink 3s ease-in-out 1 forwards';
  }, [getEls]);

  const startHover = useCallback(() => {
    if (!isHovering.current) return; // user already left during crossfade
    const e = getEls();
    if (!e) return;
    e.sp.style.animation  = 'ai-hover-spin 3.6s linear infinite';
    e.hov.style.animation = 'ai-hover-in 0.8s ease-out forwards';
    e.gg.style.animation  = 'ai-hover-rot 8s linear infinite';
    e.s1.style.animation  = 'ai-su1 10s ease-in-out infinite';
    e.s2.style.animation  = 'ai-su2 10s ease-in-out infinite';
  }, [getEls]);

  // ── Effects ──

  // State 2: page load — plays once on mount; replay when trigger increments
  useEffect(() => {
    const t = setTimeout(() => crossFade(playPageLoad), 1600);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoadTrigger]);

  // States 3 & 4: sidecar open/close
  useEffect(() => {
    if (prevOpen.current === sidecarOpen) return;
    const replayFired = pageLoadTrigger !== prevPageLoadTrig.current;
    // Skip ember when close was triggered by page-load replay
    if (sidecarOpen) {
      crossFade(playSunrise);
    } else if (!replayFired) {
      crossFade(playEmber);
    }
    prevOpen.current         = sidecarOpen;
    prevPageLoadTrig.current = pageLoadTrigger;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidecarOpen, pageLoadTrigger]);

  // State 6: attention required — one-shot, plays once then auto-clears
  useEffect(() => {
    if (attentionTrigger === 0) return;
    const autoStop = pendingTimer.current; // will be replaced by crossFade
    void autoStop;
    crossFade(() => {
      const e = getEls();
      if (!e) return;
      e.svg.style.animation = 'ai-bounce 3.5s cubic-bezier(0.34,1.56,0.64,1) 1 forwards';
      setTimeout(() => { if (e.svg) e.svg.style.animation = ''; }, 3500 + 16);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attentionTrigger]);

  // Cleanup on unmount
  useEffect(() => () => {
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    if (hoverTimer.current)   clearTimeout(hoverTimer.current);
  }, []);

  // ── State 5: hover — crossfade in, smooth exit ──

  const handleMouseEnter = useCallback(() => {
    if (hoverTimer.current) { clearTimeout(hoverTimer.current); hoverTimer.current = null; }
    isHovering.current = true;
    crossFade(startHover);
  }, [crossFade, startHover]);

  const handleMouseLeave = useCallback(() => {
    isHovering.current = false;
    // Cancel pending crossfade so hover doesn't start after leaving
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    if (hoverTimer.current)   { clearTimeout(hoverTimer.current);   hoverTimer.current   = null; }

    const e = getEls();
    if (!e) return;

    // Capture current live state from animations
    const spT = getComputedStyle(e.sp).transform;
    const ovO = getComputedStyle(e.hov).opacity;
    const ggT = getComputedStyle(e.gg).transform;

    [e.sp, e.hov, e.gg, e.s1, e.s2].forEach(el => { el.style.animation = 'none'; });

    e.sp.style.transform  = (spT && spT !== 'none') ? spT : '';
    e.hov.style.opacity   = ovO;
    e.gg.style.transform  = (ggT && ggT !== 'none') ? ggT : '';
    void e.sp.getBoundingClientRect();

    e.sp.style.transition  = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
    e.sp.style.transform   = 'scale(1)';
    e.hov.style.transition = 'opacity 0.5s ease-out';
    e.hov.style.opacity    = '0';
    e.gg.style.transition  = 'transform 0.5s ease-out';
    e.gg.style.transform   = 'rotate(0deg)';

    hoverTimer.current = setTimeout(() => {
      [e.sp, e.hov, e.gg, e.s1, e.s2].forEach(el => { el.style.cssText = ''; });
      hoverTimer.current = null;
    }, 550);
  }, [getEls]);

  const { sunrise, ember, hover } = ids.current;

  return (
    <Box
      component="button"
      onClick={onToggle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      sx={{
        width: 36, height: 36, border: 'none', background: 'transparent',
        cursor: 'pointer', padding: 0, borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        '&:hover': { background: 'rgba(255,255,255,0.06)' },
        flexShrink: 0,
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 36 36"
        width={36}
        height={36}
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <radialGradient id={sunrise} cx="35%" cy="35%" r="70%">
            <stop className="ai-ws1" offset="0%"   stopColor="#F38F5E" />
            <stop className="ai-ws2" offset="100%" stopColor="#F5B94A" />
          </radialGradient>
          <radialGradient id={ember} cx="35%" cy="35%" r="70%">
            <stop className="ai-es1" offset="0%"   stopColor="#EF601A" />
            <stop className="ai-es2" offset="100%" stopColor="#EF601A" />
          </radialGradient>
          <radialGradient id={hover} cx="30%" cy="30%" r="75%">
            <stop className="ai-s1" offset="0%"   stopColor="#EF601A" />
            <stop className="ai-s2" offset="100%" stopColor="#E94160" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="18" r="18" fill="#EF601A" />
        <circle className="ai-sunrise-ov" cx="18" cy="18" r="18" fill={`url(#${sunrise})`} opacity="0" />
        <circle className="ai-ember-ov"   cx="18" cy="18" r="18" fill={`url(#${ember})`}   opacity="0" />
        <g className="ai-hover-group">
          <circle className="ai-hover-ov" cx="18" cy="18" r="18" fill={`url(#${hover})`} opacity="0" />
        </g>
        <path className="ai-sparkle" d={SPARKLE_D} fill="white" />
      </svg>
    </Box>
  );
}

// ─── SliderWithValue ─────────────────────────────────────────────────────────
function SliderWithValue({
  value, onChange, min, max, step, width, suffix = '',
}: {
  value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; width: number; suffix?: string;
}) {
  const inputSx = {
    width: width,
    bgcolor: alpha(moondust[800], 0.7),
    border: `1px solid ${alpha(moondust[600], 0.35)}`,
    borderRadius: '4px',
    color: moondust[300],
    fontSize: 11,
    textAlign: 'center',
    px: 0.5,
    py: '2px',
    outline: 'none',
    fontFamily: 'Figtree, system-ui, sans-serif',
    '&:focus': { borderColor: ORANGE, color: '#fff' },
    '&::-webkit-inner-spin-button': { display: 'none' },
  } as const;

  return (
    <Stack spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
      <Slider
        value={value}
        min={min} max={max} step={step}
        onChange={(_, v) => onChange(v as number)}
        sx={{
          width,
          color: ORANGE,
          py: '10px',
          '& .MuiSlider-thumb': { width: 14, height: 14 },
          '& .MuiSlider-rail': { bgcolor: alpha(moondust[600], 0.4) },
        }}
      />
      <Box
        component="input"
        type="number"
        value={value}
        onChange={e => {
          const n = Number(e.target.value);
          if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
        sx={inputSx}
      />
      {suffix && (
        <Typography sx={{ fontSize: 9, color: moondust[500], lineHeight: 1, mt: '-2px' }}>{suffix}</Typography>
      )}
    </Stack>
  );
}

// ─── AnimationControlPanel ────────────────────────────────────────────────────
function AnimationControlPanel({
  openDuration,  onOpenDurationChange,
  openEaseIn,    onOpenEaseInChange,
  openEaseOut,   onOpenEaseOutChange,
  closeDuration, onCloseDurationChange,
  closeEaseIn,   onCloseEaseInChange,
  closeEaseOut,  onCloseEaseOutChange,
  onAttentionFire, onPageLoadReplay, onSpecOpen,
  presets, onPresetSave, onPresetLoad, onPresetClear,
}: {
  openDuration: number;   onOpenDurationChange: (v: number) => void;
  openEaseIn: number;     onOpenEaseInChange: (v: number) => void;
  openEaseOut: number;    onOpenEaseOutChange: (v: number) => void;
  closeDuration: number;  onCloseDurationChange: (v: number) => void;
  closeEaseIn: number;    onCloseEaseInChange: (v: number) => void;
  closeEaseOut: number;   onCloseEaseOutChange: (v: number) => void;
  onAttentionFire: () => void;
  onPageLoadReplay: () => void;
  onSpecOpen: () => void;
  presets: (SidecarPreset | null)[];
  onPresetSave: (i: number) => void;
  onPresetLoad: (i: number) => void;
  onPresetClear: (i: number) => void;
}) {
  const labelSx = { color: moondust[400], fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' as const };
  const chipSx = { bgcolor: moondust[700], color: '#fff', fontWeight: 400, fontSize: 12, height: 28, cursor: 'pointer', '&:hover': { opacity: 0.85 } };

  const SliderCol = ({ label, dur, onDur, eIn, onEIn, eOut, onEOut }: {
    label: string;
    dur: number;   onDur: (v: number) => void;
    eIn: number;   onEIn: (v: number) => void;
    eOut: number;  onEOut: (v: number) => void;
  }) => (
    <Stack spacing={1} sx={{ flexShrink: 0 }}>
      <Typography sx={labelSx}>{label}</Typography>
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Typography sx={{ ...labelSx, width: 110, textAlign: 'center' }}>Duration</Typography>
        <Typography sx={{ ...labelSx, width: 80, textAlign: 'center' }}>Ease in</Typography>
        <Typography sx={{ ...labelSx, width: 80, textAlign: 'center' }}>Ease out</Typography>
      </Stack>
      <Stack direction="row" alignItems="flex-start" spacing={1.5}>
        <SliderWithValue value={dur}  onChange={onDur}  min={10}  max={800} step={10} width={110} suffix="ms" />
        <SliderWithValue value={eIn}  onChange={onEIn}  min={0}   max={100} step={5}  width={80} />
        <SliderWithValue value={eOut} onChange={onEOut} min={0}   max={100} step={5}  width={80} />
      </Stack>
    </Stack>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'max-content',
        maxWidth: 'calc(100vw - 48px)',
        zIndex: 9999,
        bgcolor: alpha(moondust[900], 0.82),
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRadius: 3,
        boxShadow: `0 8px 32px ${alpha(moondust[900], 0.45)}, 0 2px 8px ${alpha(moondust[900], 0.3)}`,
        px: 3,
        py: 2,
      }}
    >
      {/* ── Row 1: Open | divider | Close ── */}
      <Stack direction="row" alignItems="flex-start" spacing={0}>
        <SliderCol
          label="Open"
          dur={openDuration}   onDur={onOpenDurationChange}
          eIn={openEaseIn}     onEIn={onOpenEaseInChange}
          eOut={openEaseOut}   onEOut={onOpenEaseOutChange}
        />
        <Divider orientation="vertical" flexItem sx={{ borderColor: alpha(moondust[600], 0.35), mx: 2.5 }} />
        <SliderCol
          label="Close"
          dur={closeDuration}  onDur={onCloseDurationChange}
          eIn={closeEaseIn}    onEIn={onCloseEaseInChange}
          eOut={closeEaseOut}  onEOut={onCloseEaseOutChange}
        />
      </Stack>

      <Divider sx={{ borderColor: alpha(moondust[600], 0.25), my: 1.75 }} />

      {/* ── Row 2: action buttons + presets + spec ── */}
      <Stack direction="row" alignItems="center" spacing={1.25}>
        <Chip label="Replay page load"   size="small" onClick={onPageLoadReplay} sx={chipSx} />
        <Chip label="Attention required" size="small" onClick={onAttentionFire}  sx={chipSx} />

        <Divider orientation="vertical" flexItem sx={{ borderColor: alpha(moondust[600], 0.35), mx: 0.25 }} />

        {/* Preset dots */}
        {presets.map((preset, i) => (
          <Tooltip
            key={i}
            title={preset ? 'Load preset (right-click to clear)' : 'Save current settings'}
            arrow placement="top"
          >
            <Box
              onClick={() => preset ? onPresetLoad(i) : onPresetSave(i)}
              onContextMenu={e => { e.preventDefault(); onPresetClear(i); }}
              sx={{
                width: 22, height: 22, borderRadius: '50%',
                border: '2px solid',
                borderColor: preset ? ORANGE : alpha(moondust[500], 0.5),
                bgcolor: preset ? ORANGE : 'transparent',
                cursor: 'pointer',
                transition: 'all 150ms ease-out',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                '&:hover': { borderColor: ORANGE, bgcolor: preset ? alpha(ORANGE, 0.8) : alpha(ORANGE, 0.15), transform: 'scale(1.15)' },
              }}
            >
              {!preset && (
                <Typography sx={{ fontSize: 9, color: alpha(moondust[500], 0.7), lineHeight: 1, userSelect: 'none' }}>
                  {i + 1}
                </Typography>
              )}
            </Box>
          </Tooltip>
        ))}

        <Divider orientation="vertical" flexItem sx={{ borderColor: alpha(moondust[600], 0.35), mx: 0.25 }} />

        <Chip label="Animation spec" size="small" onClick={onSpecOpen} sx={chipSx} />
      </Stack>
    </Paper>
  );
}

// ─── Main ──────────────────────────────────────────────────────────────────────
export default function DocumentsShell() {
  const [sidecarOpen, setSidecarOpen] = useState(false);
  const [openDuration,  setOpenDuration]  = useState(800);
  const [openEaseIn,    setOpenEaseIn]    = useState(60);
  const [openEaseOut,   setOpenEaseOut]   = useState(0);
  const [closeDuration, setCloseDuration] = useState(200);
  const [closeEaseIn,   setCloseEaseIn]   = useState(0);
  const [closeEaseOut,  setCloseEaseOut]  = useState(45);
  const [attentionTrigger, setAttentionTrigger] = useState(0);
  const [pageLoadTrigger,  setPageLoadTrigger]  = useState(0);
  const [specOpen, setSpecOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState('01');
  const [navExpanded, setNavExpanded] = useState(false);
  const [presets, setPresets] = useState<(SidecarPreset | null)[]>([null, null, null, null, null]);

  const currentSettings = (): SidecarPreset => ({
    openDuration, openEaseIn, openEaseOut,
    closeDuration, closeEaseIn, closeEaseOut,
  });

  const handlePresetSave = (i: number) => {
    setPresets(p => { const n = [...p]; n[i] = currentSettings(); return n; });
  };
  const handlePresetLoad = (i: number) => {
    const p = presets[i];
    if (!p) return;
    setOpenDuration(p.openDuration); setOpenEaseIn(p.openEaseIn); setOpenEaseOut(p.openEaseOut);
    setCloseDuration(p.closeDuration); setCloseEaseIn(p.closeEaseIn); setCloseEaseOut(p.closeEaseOut);
  };
  const handlePresetClear = (i: number) => {
    setPresets(p => { const n = [...p]; n[i] = null; return n; });
  };

  const navWidth = navExpanded ? NAV_EXPANDED : NAV_COLLAPSED;

  // Use direction-appropriate settings for the current transition
  const currentDuration = sidecarOpen ? openDuration : closeDuration;
  const currentEasing   = sidecarOpen
    ? buildEasing(openEaseIn, openEaseOut)
    : buildEasing(closeEaseIn, closeEaseOut);


  return (
    <>
      <GlobalStyles styles={KEYFRAME_CSS} />

      <DatasitePrototypeShell
        productMode="diligence"
        productName="Voxelmatter"
        projectName="Voxelmatter"
        navItems={DILIGENCE_DOCS_NAV}
        onExpandedChange={setNavExpanded}
        topBarActions={
          <Stack direction="row" alignItems="center" spacing={1}>
            <AiAvatarButton
              sidecarOpen={sidecarOpen}
              attentionTrigger={attentionTrigger}
              pageLoadTrigger={pageLoadTrigger}
              onToggle={() => setSidecarOpen(p => !p)}
            />
            <DatasiteAppSwitcher />
          </Stack>
        }
      >
        {/* Fixed folder tree */}
        <FolderTreePanel
          activeId={activeFolder}
          onSelect={setActiveFolder}
          navWidth={navWidth}
        />

        {/* Main document list — margin-left clears folder panel, margin-right clears open sidecar */}
        <Box
          sx={{
            height: '100%',
            ml: `${FOLDER_PANEL_W}px`,
            mr: sidecarOpen ? `${SIDECAR_W}px` : 0,
            overflow: 'hidden',
            transition: `margin-right ${currentDuration}ms ${currentEasing}`,
            mb: `${CTRL_PANEL_H + 40}px`,
          }}
        >
          <DocumentList folderId={activeFolder} />
        </Box>

        {/* Sidecar — slides in from right */}
        <Sidecar
          open={sidecarOpen}
          duration={currentDuration}
          easing={currentEasing}
          onClose={() => setSidecarOpen(false)}
        />
      </DatasitePrototypeShell>

      {/* Control panel — hidden while spec dialog is open */}
      {!specOpen && <AnimationControlPanel
        openDuration={openDuration}   onOpenDurationChange={setOpenDuration}
        openEaseIn={openEaseIn}       onOpenEaseInChange={setOpenEaseIn}
        openEaseOut={openEaseOut}     onOpenEaseOutChange={setOpenEaseOut}
        closeDuration={closeDuration} onCloseDurationChange={setCloseDuration}
        closeEaseIn={closeEaseIn}     onCloseEaseInChange={setCloseEaseIn}
        closeEaseOut={closeEaseOut}   onCloseEaseOutChange={setCloseEaseOut}
        onAttentionFire={() => setAttentionTrigger(p => p + 1)}
        onPageLoadReplay={() => { setSidecarOpen(false); setPageLoadTrigger(p => p + 1); }}
        onSpecOpen={() => setSpecOpen(true)}
        presets={presets}
        onPresetSave={handlePresetSave}
        onPresetLoad={handlePresetLoad}
        onPresetClear={handlePresetClear}
      />}

      {/* ── Animation spec dialog ── */}
      <Dialog
        open={specOpen}
        onClose={() => setSpecOpen(false)}
        maxWidth={false}
        PaperProps={{
          sx: {
            width: '90vw', height: '90vh', maxWidth: '1100px',
            bgcolor: '#0E0E0D', border: `1px solid ${alpha(moondust[600], 0.2)}`,
            borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column',
          },
        }}
      >
        {/* Dialog header */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${alpha(moondust[600], 0.2)}`, flexShrink: 0 }}
        >
          <Typography sx={{ color: moondust[300], fontSize: 13, fontWeight: 600 }}>
            Datasite AI Avatar — Animation Spec
          </Typography>
          <Tooltip title="Close" arrow>
            <IconButton size="small" onClick={() => setSpecOpen(false)} sx={{ color: moondust[500] }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </Stack>
        {/* Spec iframe */}
        <Box
          component="iframe"
          src="/datasite-ai-avatar.html"
          sx={{ flex: 1, border: 'none', width: '100%', display: 'block' }}
          title="Animation spec"
        />
      </Dialog>
    </>
  );
}
