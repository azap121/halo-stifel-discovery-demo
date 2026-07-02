import {
  faArchive,
  faArrowRightToLine,
  faBars,
  faBell,
  faChartBar,
  faChevronDown,
  faChevronLeft,
  faCirclePlus,
  faCloudArrowDown,
  faExpand,
  faFileLines,
  faGear,
  faGrid2,
  faInbox,
  faListCheck,
  faMagnifyingGlass,
  faMessageLines,
  faPlus,
  faRotate,
  faStar,
  faTrash,
  faTriangleExclamation,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, GlobalStyles, ThemeProvider, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useCallback, useEffect, useRef, useState } from 'react';
import { amber, haloTheme, moondust } from '~/theme/halo/theme';

// ── Design constants ──────────────────────────────────────────────────────────

const PROTO_NAV_W    = 248;
const NAV_COLLAPSED_W = 60;
const NAV_EXPANDED_W  = 200;
const AI_ORANGE = amber[600]; // #EF601A — Halo Amber 600

// Sparkle path — final spec (15 May 2026)
const SPARKLE_D =
  'M31.3088 17.6175C22.6688 17.5613 18.4275 13.3313 18.3713 4.68V4.48874H17.6175V4.68C17.5613 13.32 13.32 17.5613 4.68002 17.6175H4.48877V18.3712H4.68002C13.32 18.4275 17.5613 22.6687 17.6175 31.3087V31.5H18.3713V31.3087C18.4275 22.6687 22.6688 18.4275 31.3088 18.3712H31.5V17.6175H31.3088Z';

// ── Keyframe CSS — all 6 avatar states (final spec, 15 May 2026) ──────────────
const KEYFRAME_CSS = `
  /* SVG transform helpers */
  .ai-sparkle     { transform-box: fill-box; transform-origin: center; }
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
  /* State 5 — Hover sparkle spin */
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
  /* State 6 — Bouncing ball */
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
    .ai-sparkle, .ai-hover-group {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`;

// ── Folder/archive icons ──────────────────────────────────────────────────────

function DrawerTreeItem({ label, indent, icon, selected }: {
  label: string; indent: number; icon: 'folder' | 'folder-open' | 'archive'; selected?: boolean;
}) {
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', pl: `${8 + indent}px`, py: '4px',
      borderRadius: '8px', minHeight: 29, cursor: 'pointer',
      bgcolor: selected ? alpha(moondust[700], 0.08) : 'transparent',
      '&:hover': { bgcolor: selected ? alpha(moondust[700], 0.08) : alpha(moondust[700], 0.04) },
    }}>
      <Box sx={{ width: 20, height: 16, flexShrink: 0, mr: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon === 'archive' && (
          <svg viewBox="0 0 16 14" fill="none" width={15} height={13}>
            <rect x="0.5" y="0.5" width="15" height="3.5" rx="0.8" fill={moondust[400]} fillOpacity={0.5} />
            <path d="M1.5 4h13v8.5a1 1 0 01-1 1h-11a1 1 0 01-1-1V4z" fill={moondust[600]} fillOpacity={0.65} />
            <rect x="5.5" y="7" width="5" height="1.2" rx="0.4" fill="white" fillOpacity={0.85} />
          </svg>
        )}
        {icon === 'folder' && (
          <svg viewBox="0 0 16 13" fill="none" width={15} height={13}>
            <path d="M1 3C1 2.4 1.4 2 2 2h3.7L7 3.5h7a1 1 0 011 1V4.5H1V3z" fill={moondust[400]} fillOpacity={0.45} />
            <path d="M1 4.5h14V11a1 1 0 01-1 1H2a1 1 0 01-1-1V4.5z" fill={moondust[600]} fillOpacity={0.65} />
          </svg>
        )}
        {icon === 'folder-open' && (
          <svg viewBox="0 0 16 13" fill="none" width={15} height={13}>
            <path d="M1 3.5C1 3 1.4 2.5 2 2.5h3.7L7 4h7a1 1 0 011 1V5.5H1V3.5z" fill={moondust[400]} fillOpacity={0.45} />
            <path d="M1 5.5h14L13.5 12H2.5L1 5.5z" fill={moondust[600]} fillOpacity={0.6} />
          </svg>
        )}
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 300, letterSpacing: '0.17px', color: 'text.primary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
        {label}
      </Typography>
    </Box>
  );
}

// ── Datasite "D" logo mark ────────────────────────────────────────────────────

function DatasiteLogoMark() {
  return (
    <Box sx={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M28.75 11H28.721H28.6556H28.5249H28.2635H27.7406H26.6948H24.6034C24.4434 11 24.2902 10.9364 24.177 10.8236C24.0637 10.7104 24.0005 10.5572 24.0005 10.3972L24.0003 6.21424C24.0003 6.09607 23.9042 6 23.786 6H10.2143C10.0961 6 10 6.09607 10 6.21424V10.7858C10 10.9039 10.0961 11 10.2143 11H23.396C23.5563 11 23.7099 11.0626 23.8231 11.1762C23.9363 11.2894 24.0003 11.4433 24.0003 11.6033V24.4169C24.0003 24.5715 23.9388 24.72 23.8296 24.8293C23.7203 24.9386 23.5717 25 23.417 25H10.2146C10.0964 25 10.0003 25.0961 10.0003 25.2142L10 29.7857C10 29.9039 10.0961 30 10.2143 30H23.786C23.9042 30 24.0003 29.9039 24.0003 29.7857V25.6234C24.0003 25.4581 24.066 25.2996 24.1828 25.1824C24.2996 25.0653 24.4581 25 24.6235 25H28.7857C28.9039 25 29 24.9039 29 24.7857V11.2133C29 11.0952 28.9042 11 28.786 11H28.75Z"
          fill="#0D0D0D"
        />
      </svg>
    </Box>
  );
}

// ── AiAvatarButton — all 6 states with seamless crossfade transitions ─────────
// Ported directly from JT's final spec (DocumentsShell, 15 May 2026).

const XFADE = 240; // ms crossfade between states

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
  const svgRef           = useRef<SVGSVGElement>(null);
  const prevOpen         = useRef(sidecarOpen);
  const prevPageLoadTrig = useRef(pageLoadTrigger);
  const pendingTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimer       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHovering       = useRef(false);

  const ids = useRef({
    sunrise: `ai-sr-${Math.random().toString(36).slice(2)}`,
    ember:   `ai-em-${Math.random().toString(36).slice(2)}`,
    hover:   `ai-hv-${Math.random().toString(36).slice(2)}`,
  });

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

  const crossFade = useCallback((startNew: () => void) => {
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    const e = getEls();
    if (!e) { startNew(); return; }

    [e.ws1, e.ws2, e.es1, e.es2, e.s1, e.s2].forEach(el => { el.style.animation = 'none'; });
    e.svg.style.animation = '';

    const spT = getComputedStyle(e.sp).transform;
    e.sp.style.animation  = 'none';
    e.sp.style.transform  = (spT && spT !== 'none') ? spT : '';
    void e.sp.getBoundingClientRect();
    e.sp.style.transition = `transform ${XFADE}ms cubic-bezier(0.4,0,0.2,1)`;
    e.sp.style.transform  = 'scale(1)';

    const ggT = getComputedStyle(e.gg).transform;
    e.gg.style.animation  = 'none';
    e.gg.style.transform  = (ggT && ggT !== 'none') ? ggT : '';
    void e.gg.getBoundingClientRect();
    e.gg.style.transition = `transform ${XFADE}ms ease-out`;
    e.gg.style.transform  = 'rotate(0deg)';

    [e.sov, e.eov, e.hov].forEach(el => {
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
    if (!isHovering.current) return;
    const e = getEls();
    if (!e) return;
    e.sp.style.animation  = 'ai-hover-spin 3.6s linear infinite';
    e.hov.style.animation = 'ai-hover-in 0.8s ease-out forwards';
    e.gg.style.animation  = 'ai-hover-rot 8s linear infinite';
    e.s1.style.animation  = 'ai-su1 10s ease-in-out infinite';
    e.s2.style.animation  = 'ai-su2 10s ease-in-out infinite';
  }, [getEls]);

  // State 2 — page load, plays on mount; replay when trigger increments
  useEffect(() => {
    const t = setTimeout(() => crossFade(playPageLoad), 1600);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageLoadTrigger]);

  // States 3 & 4 — sidecar open / close
  useEffect(() => {
    if (prevOpen.current === sidecarOpen) return;
    const replayFired = pageLoadTrigger !== prevPageLoadTrig.current;
    if (sidecarOpen) {
      crossFade(playSunrise);
    } else if (!replayFired) {
      crossFade(playEmber);
    }
    prevOpen.current         = sidecarOpen;
    prevPageLoadTrig.current = pageLoadTrigger;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidecarOpen, pageLoadTrigger]);

  // State 6 — attention, one-shot bounce
  useEffect(() => {
    if (attentionTrigger === 0) return;
    crossFade(() => {
      const e = getEls();
      if (!e) return;
      e.svg.style.animation = 'ai-bounce 3.5s cubic-bezier(0.34,1.56,0.64,1) 1 forwards';
      setTimeout(() => { if (e.svg) e.svg.style.animation = ''; }, 3500 + 16);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attentionTrigger]);

  useEffect(() => () => {
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    if (hoverTimer.current)   clearTimeout(hoverTimer.current);
  }, []);

  // State 5 — hover
  const handleMouseEnter = useCallback(() => {
    if (hoverTimer.current) { clearTimeout(hoverTimer.current); hoverTimer.current = null; }
    isHovering.current = true;
    crossFade(startHover);
  }, [crossFade, startHover]);

  const handleMouseLeave = useCallback(() => {
    isHovering.current = false;
    if (pendingTimer.current) { clearTimeout(pendingTimer.current); pendingTimer.current = null; }
    if (hoverTimer.current)   { clearTimeout(hoverTimer.current);   hoverTimer.current   = null; }

    const e = getEls();
    if (!e) return;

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
        '&:hover': { bgcolor: alpha(moondust[700], 0.08) },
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

// ── CtrlColors type ───────────────────────────────────────────────────────────

type CtrlColors = {
  bg: string; border: string; orange: string; dim: string; bright: string; dimBright: string;
};

// ── StateRow — one trigger row in the control panel ──────────────────────────

function StateRow({
  name, desc, hint, btnLabel, onTrigger, disabled, D,
}: {
  name: string;
  desc: string;
  hint?: string;
  btnLabel?: string;
  onTrigger?: () => void;
  disabled?: boolean;
  D: CtrlColors;
}) {
  return (
    <Box sx={{ px: '14px', py: '7px' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: D.bright, lineHeight: 1.4 }}>
            {name}
          </Typography>
          <Typography sx={{ fontSize: 10, color: D.dim, lineHeight: 1.4, mt: '1px' }}>
            {desc}
          </Typography>
          {hint && (
            <Typography sx={{ fontSize: 10, color: D.orange, lineHeight: 1.4, mt: '2px', fontStyle: 'italic' }}>
              {hint}
            </Typography>
          )}
        </Box>
        {btnLabel && onTrigger && (
          <Box
            component="button"
            onClick={!disabled ? onTrigger : undefined}
            sx={{
              flexShrink: 0,
              px: '8px', py: '3px',
              fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              bgcolor: disabled ? 'transparent' : alpha(D.orange, 0.1),
              border: `1px solid ${disabled ? D.border : D.orange}`,
              borderRadius: '4px',
              color: disabled ? D.dim : D.orange,
              cursor: disabled ? 'default' : 'pointer',
              transition: 'all 0.15s',
              '&:hover': !disabled ? { bgcolor: alpha(D.orange, 0.2) } : {},
            }}
          >
            {btnLabel}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// ── ProtoNav — prototype control panel ───────────────────────────────────────

interface ProtoNavProps {
  sidecarOpen: boolean;
  onPageLoadReplay: () => void;
  onOpenSidecar: () => void;
  onCloseSidecar: () => void;
  onAttentionFire: () => void;
  onOpenPanel: () => void;
}

function ProtoNav({
  sidecarOpen,
  onPageLoadReplay,
  onOpenSidecar,
  onCloseSidecar,
  onAttentionFire,
  onOpenPanel,
}: ProtoNavProps) {
  const D: CtrlColors = {
    bg: '#1A1A18', border: '#2A2A28', orange: AI_ORANGE,
    dim: '#5C5A55', bright: '#C8C5C0', dimBright: '#7A7874',
  };

  return (
    <Box sx={{
      position: 'fixed', top: 0, left: 0, bottom: 0,
      width: PROTO_NAV_W,
      bgcolor: D.bg,
      borderRight: `1px solid ${D.border}`,
      display: 'flex', flexDirection: 'column',
      zIndex: 1300, overflow: 'hidden',
    }}>
      {/* Header */}
      <Box sx={{ p: '16px 16px 10px', borderBottom: `1px solid ${D.border}`, flexShrink: 0 }}>
        <Typography sx={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: D.dim, mb: '4px' }}>
          AI Icon
        </Typography>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#E8E5E0', lineHeight: 1.3 }}>
          Animation Source of Truth
        </Typography>
      </Box>

      {/* Scrollable body */}
      <Box sx={{
        flex: 1, overflowY: 'auto',
        '&::-webkit-scrollbar': { width: 3 },
        '&::-webkit-scrollbar-thumb': { bgcolor: D.border, borderRadius: '2px' },
      }}>

        {/* ── Section: Header Sparkle ── */}
        <Box sx={{ pt: '16px', pb: '4px', px: '14px' }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: D.orange }}>
            Header Sparkle
          </Typography>
          <Typography sx={{ fontSize: 10, color: D.dim, mt: '2px', lineHeight: 1.4 }}>
            AI avatar in the top bar
          </Typography>
        </Box>

        {/* 1 — Static */}
        <StateRow
          name="Static"
          desc="Resting state — no animation."
          D={D}
        />

        {/* 2 — Page load */}
        <StateRow
          name="Page load"
          desc="Breathe + rotate, plays once on mount."
          btnLabel="Replay"
          onTrigger={onPageLoadReplay}
          D={D}
        />

        {/* 5 — Hover */}
        <StateRow
          name="Hover"
          desc="Spin + rainbow gradient shift."
          hint="Hover the icon in the top bar →"
          D={D}
        />

        {/* 3 — Open → Sunrise */}
        <StateRow
          name="Open → Sunrise"
          desc="Gradient brightens when AI panel opens."
          btnLabel={sidecarOpen ? 'Re-open' : 'Open panel'}
          onTrigger={onOpenSidecar}
          D={D}
        />

        {/* 4 — Close → Ember */}
        <StateRow
          name="Close → Ember"
          desc="Gradient darkens when AI panel closes."
          btnLabel={sidecarOpen ? 'Close panel' : 'Panel closed'}
          onTrigger={onCloseSidecar}
          disabled={!sidecarOpen}
          D={D}
        />

        {/* 6 — Attention */}
        <StateRow
          name="Attention"
          desc="Bouncing ball, one-shot."
          btnLabel="Fire"
          onTrigger={onAttentionFire}
          D={D}
        />

        {/* ── Section: In Panel ── */}
        <Box sx={{ pt: '20px', pb: '6px', px: '14px', mt: '4px', borderTop: `1px solid ${D.border}` }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: D.orange }}>
            In Panel
          </Typography>
          <Typography sx={{ fontSize: 10, color: D.dim, mt: '2px', lineHeight: 1.4 }}>
            Animations inside the AI sidecar
          </Typography>
        </Box>

        {/* Thinking — placeholder */}
        <Box sx={{ mx: '10px', my: '6px', border: `1px dashed ${D.border}`, borderRadius: '8px', p: '10px 12px' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '5px' }}>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: D.dimBright, lineHeight: 1.4 }}>
              Thinking
            </Typography>
            <Box sx={{ px: '5px', py: '1px', border: `1px solid ${D.border}`, borderRadius: '3px', bgcolor: 'rgba(255,255,255,0.02)' }}>
              <Typography sx={{ fontSize: 8, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: D.dim }}>
                Placeholder
              </Typography>
            </Box>
          </Box>
          <Typography sx={{ fontSize: 10, color: '#3A3A38', lineHeight: 1.5 }}>
            Experience to be designed — open the panel, then prompt me through it.
          </Typography>
          <Box
            component="button"
            onClick={onOpenPanel}
            sx={{
              mt: '8px', width: '100%', py: '5px',
              fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              bgcolor: 'transparent',
              border: `1px solid ${D.border}`,
              borderRadius: '5px',
              color: D.dimBright,
              cursor: 'pointer',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.04)', borderColor: D.dimBright },
            }}
          >
            Open panel →
          </Box>
        </Box>

      </Box>
    </Box>
  );
}

// ── Nav items ─────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { icon: faChartBar,     label: 'Dashboard' },
  { icon: faFileLines,    label: 'Documents', active: true },
  { icon: faListCheck,    label: 'Trackers' },
  { icon: faMessageLines, label: 'Q&A' },
  { icon: faUsers,        label: 'Users' },
  { icon: faArchive,      label: 'Archives' },
  { icon: faGear,         label: 'Settings' },
];

// ── Main component ────────────────────────────────────────────────────────────

export default function AiIconAnimation() {
  const [navOpen, setNavOpen]                   = useState(false);
  const [aiOpen, setAiOpen]                     = useState(false);
  const [attentionTrigger, setAttentionTrigger] = useState(0);
  const [pageLoadTrigger, setPageLoadTrigger]   = useState(0);

  const NAV_W = navOpen ? NAV_EXPANDED_W : NAV_COLLAPSED_W;
  const IC    = { width: 16, height: 16 } as const;
  const iconBtnSx = {
    width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '4px', border: 'none', background: 'transparent', cursor: 'pointer',
    color: moondust[600],
    '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
  } as const;

  return (
    // ThemeProvider is intentional: this prototype simulates a light-mode Datasite shell.
    // Semantic tokens (text.primary, background.default) must stay in light mode regardless
    // of the gallery's color scheme.
    <ThemeProvider theme={haloTheme}>
      <GlobalStyles styles={KEYFRAME_CSS} />

      <ProtoNav
        sidecarOpen={aiOpen}
        onPageLoadReplay={() => { setAiOpen(false); setPageLoadTrigger(p => p + 1); }}
        onOpenSidecar={() => setAiOpen(true)}
        onCloseSidecar={() => setAiOpen(false)}
        onAttentionFire={() => setAttentionTrigger(p => p + 1)}
        onOpenPanel={() => setAiOpen(true)}
      />

      {/* Shell — offset right of the prototype panel */}
      <Box sx={{ ml: `${PROTO_NAV_W}px`, display: 'flex', height: '100%', overflow: 'hidden' }}>

        {/* ── Left nav (collapsible) ── */}
        <Box sx={{
          width: NAV_W, transition: 'width 150ms ease-out',
          bgcolor: moondust[50], display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', flexShrink: 0, overflow: 'hidden', pb: 1,
        }}>
          <Box>
            {/* Logo row */}
            <Box sx={{ display: 'flex', alignItems: 'center', height: 60, px: '12px' }}>
              <Box component="button" onClick={() => setNavOpen(v => !v)} sx={{ border: 'none', background: 'none', cursor: 'pointer', p: 0, flexShrink: 0 }}>
                <DatasiteLogoMark />
              </Box>
              <Typography
                onClick={() => setNavOpen(v => !v)}
                variant="h6" sx={{ fontWeight: 500, letterSpacing: '0.15px', color: 'text.primary', opacity: navOpen ? 1 : 0, transition: 'opacity 150ms ease-out', cursor: 'pointer', whiteSpace: 'nowrap', px: '6px', flex: 1 }}
              >
                Datasite
              </Typography>
              <Box
                component="button"
                onClick={() => setNavOpen(false)}
                sx={{ ...iconBtnSx, opacity: navOpen ? 1 : 0, pointerEvents: navOpen ? 'all' : 'none', transition: 'opacity 150ms ease-out', flexShrink: 0 }}
              >
                <FontAwesomeIcon icon={faChevronLeft} style={IC} />
              </Box>
            </Box>

            {/* Nav items */}
            {NAV_ITEMS.map(item => (
              <Box key={item.label} sx={{ px: '12px', py: '4px' }}>
                <Box sx={{
                  display: 'flex', alignItems: 'center', gap: '12px', minHeight: 36, px: '6px', py: '4px',
                  borderRadius: '8px', overflow: 'hidden', cursor: 'pointer', transition: 'background 150ms ease-out',
                  bgcolor: item.active ? alpha(moondust[700], 0.08) : 'transparent',
                  '&:hover': { bgcolor: item.active ? alpha(moondust[700], 0.08) : alpha(moondust[700], 0.04) },
                }}>
                  <Box sx={{ width: 25, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'text.primary' }}>
                    <FontAwesomeIcon icon={item.icon} style={IC} />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 300, letterSpacing: '0.17px', color: 'text.primary', opacity: navOpen ? 1 : 0, transition: 'opacity 150ms ease-out', whiteSpace: 'nowrap' }}>
                    {item.label}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          {/* Footer: notifications + user */}
          <Box>
            <Box sx={{ px: '12px', py: '4px' }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: '12px', minHeight: 36, px: '6px', py: '4px',
                borderRadius: '8px', cursor: 'pointer', overflow: 'hidden',
                '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
              }}>
                <Box sx={{ width: 25, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'text.primary' }}>
                  <FontAwesomeIcon icon={faBell} style={IC} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 300, letterSpacing: '0.17px', color: 'text.primary', opacity: navOpen ? 1 : 0, transition: 'opacity 150ms ease-out', whiteSpace: 'nowrap' }}>
                  Notifications
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '7px', minHeight: 60, px: '12px', overflow: 'hidden', cursor: 'pointer' }}>
              <Box sx={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0, bgcolor: '#5C3820', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'common.white', fontSize: 13, fontWeight: 500, letterSpacing: '0.5px', userSelect: 'none' }}>
                MT
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 300, letterSpacing: '0.17px', color: 'text.primary', opacity: navOpen ? 1 : 0, transition: 'opacity 150ms ease-out', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Melissa Thompson
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* ── Content column ── */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

          {/* Top nav */}
          <Box sx={{ bgcolor: moondust[50], height: 60, display: 'flex', alignItems: 'center', gap: 2, px: '8px', flexShrink: 0 }}>
            <Box sx={{ flex: 1, px: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{
                width: '100%', maxWidth: 800,
                border: `1px solid ${alpha(moondust[900], 0.23)}`,
                borderRadius: '4px', bgcolor: 'background.default',
                display: 'flex', alignItems: 'center', px: 1, minHeight: 36, gap: 1,
              }}>
                <Typography variant="body2" sx={{ flex: 1, fontWeight: 300, lineHeight: '24px', letterSpacing: '0.15px', color: 'text.secondary' }}>
                  Ask or search for anything
                </Typography>
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ ...IC, color: moondust[600], flexShrink: 0 }} />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
              <AiAvatarButton
                sidecarOpen={aiOpen}
                attentionTrigger={attentionTrigger}
                pageLoadTrigger={pageLoadTrigger}
                onToggle={() => setAiOpen(v => !v)}
              />
              <Box component="button" sx={{ ...iconBtnSx, color: 'text.primary' }}>
                <FontAwesomeIcon icon={faGrid2} style={IC} />
              </Box>
            </Box>
          </Box>

          {/* Page body */}
          <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

            {/* Left drawer */}
            <Box sx={{ width: 276, flexShrink: 0, bgcolor: 'background.default', p: 1, display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
              {/* Tabs */}
              <Box sx={{ display: 'flex' }}>
                {(['Insights', 'Folders & Shortcuts'] as const).map((tab, i) => (
                  <Box key={tab} component="button" sx={{ px: 2, py: 1, fontSize: 14, fontWeight: 500, letterSpacing: '0.4px', color: i === 1 ? 'text.primary' : 'text.secondary', background: 'transparent', border: 'none', cursor: 'pointer', position: 'relative', whiteSpace: 'nowrap', ...(i === 1 && { '&::after': { content: '""', position: 'absolute', bottom: -1, left: 0, right: 0, height: 2, bgcolor: 'text.primary' } }) }}>
                    {tab}
                  </Box>
                ))}
              </Box>

              {/* Shortcuts */}
              <Box sx={{ borderRadius: '8px', p: '4px 8px', bgcolor: moondust[50] }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', p: 1 }}>
                  <FontAwesomeIcon icon={faChevronDown} style={{ width: 12, height: 12, color: moondust[600] }} />
                  <Typography variant="body2" sx={{ fontWeight: 500, letterSpacing: '0.1px', color: 'text.secondary' }}>Shortcuts</Typography>
                </Box>
                {([
                  { icon: faCirclePlus, label: 'New' },
                  { icon: faInbox, label: 'Inbox' },
                  { icon: faStar, label: 'Favorites' },
                  { icon: faRotate, label: 'Processing' },
                  { icon: faTriangleExclamation, label: 'Action Required' },
                  { icon: faCloudArrowDown, label: 'Downloads' },
                  { icon: faTrash, label: 'Recycle Bin' },
                ] as const).map(({ icon, label }) => (
                  <Box key={label} sx={{ display: 'flex', alignItems: 'center', px: 1, py: '4px', borderRadius: '8px', minHeight: 28, cursor: 'pointer', '&:hover': { bgcolor: alpha(moondust[700], 0.04) } }}>
                    <Box sx={{ width: 20, height: 16, flexShrink: 0, mr: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: moondust[600] }}>
                      <FontAwesomeIcon icon={icon} style={{ width: 14, height: 14 }} />
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 300, letterSpacing: '0.17px', color: 'text.primary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</Typography>
                  </Box>
                ))}
              </Box>

              {/* Sandbox */}
              <Box sx={{ borderRadius: '8px', p: '4px 8px', bgcolor: alpha(amber[500], 0.1) }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', p: 1 }}>
                  <FontAwesomeIcon icon={faChevronDown} style={{ width: 12, height: 12, color: moondust[600] }} />
                  <Typography variant="body2" sx={{ fontWeight: 500, letterSpacing: '0.1px', color: 'text.secondary' }}>Sandbox</Typography>
                </Box>
              </Box>

              {/* Index / folder tree */}
              <Box sx={{ borderRadius: '8px', p: '4px 8px', bgcolor: moondust[50] }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FontAwesomeIcon icon={faChevronDown} style={{ width: 12, height: 12, color: moondust[600] }} />
                    <Typography variant="body2" sx={{ fontWeight: 500, letterSpacing: '0.1px', color: 'text.secondary' }}>Index</Typography>
                  </Box>
                </Box>
                <DrawerTreeItem label="Fileroom"                    indent={0}  icon="archive" />
                <DrawerTreeItem label="Financial Statements"        indent={8}  icon="folder" />
                <DrawerTreeItem label="Tax Returns"                 indent={8}  icon="folder" />
                <DrawerTreeItem label="Contracts and Agreements"    indent={8}  icon="folder" />
                <DrawerTreeItem label="Legal Documents and Agre…"   indent={22} icon="folder" />
                <DrawerTreeItem label="Employment Contracts"        indent={36} icon="folder" />
                <DrawerTreeItem label="Full-Time Employment…"       indent={50} icon="folder" />
                <DrawerTreeItem label="Senior Staff Contracts"      indent={64} icon="folder" />
                <DrawerTreeItem label="Consultant…"                 indent={78} icon="folder-open" selected />
                <DrawerTreeItem label="Independent Co…"             indent={92} icon="folder" />
              </Box>
            </Box>

            {/* Main content placeholder */}
            <Box sx={{ flex: 1, p: 3, overflowY: 'auto', bgcolor: 'background.default' }}>
              <Box sx={{ maxWidth: 560 }}>
                <Box sx={{ width: '38%', height: 18, bgcolor: moondust[50], borderRadius: '3px', mb: 2 }} />
                {[100, 72, 100, 46].map((w, i) => (
                  <Box key={i} sx={{ width: `${w}%`, height: 13, bgcolor: moondust[50], borderRadius: '3px', mb: '7px' }} />
                ))}
                <Box sx={{ height: 20 }} />
                {[100, 65, 100, 54, 88].map((w, i) => (
                  <Box key={i} sx={{ width: `${w}%`, height: 13, bgcolor: moondust[50], borderRadius: '3px', mb: '7px' }} />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ── AI assistant panel ── */}
      {aiOpen && <Box onClick={() => setAiOpen(false)} sx={{ position: 'fixed', inset: 0, zIndex: 300 }} />}
      <Box sx={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 440,
        display: 'flex', flexDirection: 'column',
        zIndex: 400,
        transform: aiOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 200ms ease-out',
        pointerEvents: aiOpen ? 'all' : 'none',
        bgcolor: 'background.default',
        borderLeft: `1px solid ${alpha(moondust[900], 0.12)}`,
      }}>
        {/* Panel header */}
        <Box sx={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, flexShrink: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box component="button" sx={{ ...iconBtnSx, color: moondust[600] }}>
              <FontAwesomeIcon icon={faBars} style={IC} />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <svg width="16" height="16" viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="18" fill={AI_ORANGE} />
                <path d={SPARKLE_D} fill="white" />
              </svg>
              <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary', letterSpacing: '0.15px' }}>
                Datasite AI
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {([faPlus, faExpand] as const).map((icon, i) => (
              <Box key={i} component="button" sx={{ ...iconBtnSx, color: moondust[600] }}>
                <FontAwesomeIcon icon={icon} style={IC} />
              </Box>
            ))}
            <Box component="button" onClick={() => setAiOpen(false)} sx={{ ...iconBtnSx, color: moondust[600] }}>
              <FontAwesomeIcon icon={faArrowRightToLine} style={IC} />
            </Box>
          </Box>
        </Box>

        {/* ── In Panel: Thinking placeholder ── */}
        <Box sx={{
          mx: 2, mb: 1.5,
          border: `1px dashed ${alpha(moondust[900], 0.15)}`,
          borderRadius: '10px',
          p: '12px 14px',
          bgcolor: moondust[50],
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: '6px' }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em', fontSize: 11 }}>
              Thinking
            </Typography>
            <Box sx={{ px: '6px', py: '1px', border: `1px solid ${alpha(moondust[900], 0.12)}`, borderRadius: '3px' }}>
              <Typography sx={{ fontSize: 8, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'text.disabled' }}>
                Placeholder
              </Typography>
            </Box>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.disabled', lineHeight: 1.5, display: 'block', fontSize: 11 }}>
            Thinking experience — coming next. Prompt me through this state when you're ready.
          </Typography>
        </Box>

        {/* Panel body */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 300, lineHeight: 1.235, letterSpacing: '0.25px', color: 'text.primary', textAlign: 'center', mb: '4px' }}>
            Hello Melissa
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 300, lineHeight: 1.6, letterSpacing: '0.15px', color: 'text.secondary', textAlign: 'center', mb: 4 }}>
            Ask me anything!
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '100%', maxWidth: 400 }}>
            {['Summarize key financial highlights', 'Highlight change of control clause', 'Find PII data and suggest redactions'].map(chip => (
              <Box
                key={chip}
                component="button"
                sx={{
                  px: '12px', py: '4px',
                  border: `1px solid ${alpha(moondust[900], 0.12)}`,
                  borderRadius: '100px',
                  fontSize: 13, fontWeight: 300, color: 'text.primary', letterSpacing: '0.16px',
                  cursor: 'pointer', background: 'transparent', lineHeight: '18px',
                  '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
                }}
              >
                {chip}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Panel footer */}
        <Box sx={{ p: 2, flexShrink: 0 }}>
          <Box sx={{ border: `1px solid ${alpha(moondust[900], 0.12)}`, borderRadius: '8px', bgcolor: 'background.default', overflow: 'hidden' }}>
            <Box
              component="textarea"
              rows={2}
              placeholder="Ask anything..."
              sx={{
                width: '100%', p: '12px 16px',
                fontSize: 14, fontWeight: 300, color: 'text.primary',
                border: 'none', outline: 'none', resize: 'none', background: 'transparent', lineHeight: 1.5,
                '&::placeholder': { color: 'text.secondary' },
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: '12px', py: 1 }}>
              <Box component="button" sx={{ ...iconBtnSx, width: 32, height: 32, color: moondust[600] }}>
                <FontAwesomeIcon icon={faPlus} style={IC} />
              </Box>
              <Box component="button" sx={{ width: 32, height: 32, borderRadius: '4px', border: 'none', bgcolor: alpha(moondust[800], 0.87), cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'common.white', '&:hover': { bgcolor: moondust[800] } }}>
                <FontAwesomeIcon icon={faPlus} style={IC} />
              </Box>
            </Box>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 300, color: 'text.secondary', letterSpacing: '0.4px', p: '8px 16px 4px' }}>
            Powered by Blueflame AI. Always review for accuracy.
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
