import {
  faArrowUpRightFromSquare,
  faBell,
  faBriefcase,
  faBuilding,
  faCheck,
  faChevronDown,
  faCircleDollar,
  faCircleInfo,
  faClock,
  faCopy,
  faExpand,
  faFileExcel,
  faFileLines,
  faFilePdf,
  faFilePowerpoint,
  faFlag,
  faHouse,
  faLayerGroup,
  faMicroscope,
  faMinus,
  faMoneyBill,
  faBox,
  faPlus,
  faQuoteLeft,
  faTag,
  faUsers,
  faX,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  LinearProgress,
  Skeleton,
  Snackbar,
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
import { HaloPaper, HaloSwitch } from '~/theme/halo/components';
import { type ComponentProps, useEffect, useMemo, useRef, useState } from 'react';
import {
  COMPS,
  DEEP_LOAD_DELAY,
  FUNDING,
  MGMT,
  NEWS,
  SECTIONS,
  TAB_CHECK_MS,
  TARGET,
  type SectionDef,
  fmtCompactDate,
  fmtCurrency,
  fmtNum,
  generateCompetitors,
} from '../data';

// ── Social mark icons ──────────────────────────────────────────────────────

const SocialMark = ({ kind }: { kind: 'linkedin' | 'x' | 'crunchbase' }) => {
  if (kind === 'linkedin') {
    return (
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: 16, height: 16, flexShrink: 0 }} aria-hidden>
        <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.76s.78-1.76 1.75-1.76 1.75.79 1.75 1.76-.78 1.76-1.75 1.76zM20 19h-3v-5.6c0-1.12-.83-2-1.78-2-1.13 0-1.92.85-1.92 2V19h-3V8h3v1.5c.5-.92 1.45-1.5 2.45-1.5 2.39 0 4.25 1.97 4.25 4.6V19z" fill="currentColor" />
      </Box>
    );
  }
  if (kind === 'x') {
    return (
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: 16, height: 16, flexShrink: 0 }} aria-hidden>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="currentColor" />
      </Box>
    );
  }
  return (
    <Box component="svg" viewBox="0 0 24 24" sx={{ width: 16, height: 16, flexShrink: 0 }} aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <text x="12" y="16" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="10" fill="currentColor">cb</text>
    </Box>
  );
};

// ── Leaflet map (loaded from CDN — no extra npm dep) ───────────────────────

declare global {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  interface Window { L?: any }
}

function loadLeafletOnce(): Promise<void> {
  if (window.L) return Promise.resolve();
  if (!document.querySelector('link[data-leaflet]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
    link.setAttribute('data-leaflet', '');
    document.head.appendChild(link);
  }
  if (document.querySelector('script[data-leaflet]')) {
    return new Promise((res) => {
      const i = window.setInterval(() => { if (window.L) { window.clearInterval(i); res(); } }, 50);
    });
  }
  return new Promise((res) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
    script.setAttribute('data-leaflet', '');
    script.onload = () => res();
    document.head.appendChild(script);
  });
}

function OfficeMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstance = useRef<any>(null);
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let map: any = null;
    loadLeafletOnce().then(() => {
      if (cancelled || !mapRef.current) return;
      const L = window.L;
      map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        worldCopyJump: true,
      }).setView([20, 0], 1);
      mapInstance.current = map;
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 10,
      }).addTo(map);
      TARGET.offices.forEach((o) => {
        const cls = o.hq ? 'office-pin-hq' : 'office-pin-std';
        const icon = L.divIcon({
          html: `<div class="${cls}"></div>`,
          className: '',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        L.marker([o.lat, o.lng], { icon })
          .bindTooltip(o.name, { permanent: true, direction: 'right', offset: [10, 0], className: 'office-pin-label' })
          .addTo(map);
      });
      const bounds = L.latLngBounds(TARGET.offices.map((o) => [o.lat, o.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 4 });
      setTimeout(() => map.invalidateSize(), 100);
    });
    return () => { cancelled = true; mapInstance.current = null; if (map) map.remove(); };
  }, []);
  const zoom = (delta: 1 | -1) => {
    const m = mapInstance.current;
    if (!m) return;
    if (delta > 0) m.zoomIn(); else m.zoomOut();
  };
  return (
    <Box sx={{ position: 'relative', width: '100%', height: 320, borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper', isolation: 'isolate' }}>
      <Box sx={(t) => ({
        position: 'absolute', top: 12, left: 12, zIndex: 500,
        fontSize: 12, fontWeight: 400, color: t.palette.text.secondary, letterSpacing: '0.15px',
        bgcolor: t.palette.background.paper, px: 1.5, py: 0.75, borderRadius: 0.5,
        boxShadow: `0 1px 3px ${alpha(t.palette.text.primary, 0.10)}`,
      })}>
        Office Locations
      </Box>
      <Stack
        sx={(t) => ({
          position: 'absolute', top: 12, right: 12, zIndex: 500,
          bgcolor: t.palette.background.paper,
          borderRadius: '6px',
          boxShadow: `0 1px 3px ${t.palette.divider}, 0 1px 2px ${alpha(t.palette.text.primary, 0.08)}`,
          overflow: 'hidden',
        })}
      >
        <IconButton size="small" aria-label="Zoom in" onClick={() => zoom(1)} sx={{ width: 28, height: 28, borderRadius: 0, color: 'text.primary' }}>
          <FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />
        </IconButton>
        <Box sx={{ height: '1px', bgcolor: 'divider' }} />
        <IconButton size="small" aria-label="Zoom out" onClick={() => zoom(-1)} sx={{ width: 28, height: 28, borderRadius: 0, color: 'text.primary' }}>
          <FontAwesomeIcon icon={faMinus} style={{ fontSize: 12 }} />
        </IconButton>
      </Stack>
      <Box
        ref={mapRef}
        sx={(t) => ({
          position: 'absolute', inset: 0, zIndex: 1,
          '& .office-pin-hq':  { width: 14, height: 14, borderRadius: '50%', border: `2px solid ${t.palette.background.paper}`, background: amber[500],     boxShadow: `0 1px 3px ${alpha(t.palette.text.primary, 0.25)}` },
          '& .office-pin-std': { width: 14, height: 14, borderRadius: '50%', border: `2px solid ${t.palette.background.paper}`, background: moondust[800], boxShadow: `0 1px 3px ${alpha(t.palette.text.primary, 0.25)}` },
          '& .leaflet-tooltip.office-pin-label': {
            background: t.palette.background.paper, border: 'none', borderRadius: '4px',
            boxShadow: `0 1px 3px ${alpha(t.palette.text.primary, 0.12)}`, fontFamily: '"Figtree", sans-serif',
            fontSize: 11, fontWeight: 400, color: t.palette.text.primary, padding: '3px 8px',
          },
          '& .leaflet-tooltip.office-pin-label::before': { display: 'none' },
        })}
      />
    </Box>
  );
}

// ── Section card wrapper ──────────────────────────────────────────────────
// Thin local wrapper around the design system's standard card primitive.
// Halo's `<HaloPaper>` brings the canonical surface + border treatment;
// we only layer the bake-off-specific padding, bottom margin and the
// scroll-margin used by the tab anchor scroll.

type SectionCardProps = ComponentProps<typeof HaloPaper> & {
  id?: string;
};

function SectionCard({ children, sx, ...rest }: SectionCardProps) {
  return (
    <HaloPaper
      sx={{
        bgcolor: 'background.paperAlt',
        p: 4,
        mb: 2,
        scrollMarginTop: 24,
        ...(sx as object),
      }}
      {...rest}
    >
      {children}
    </HaloPaper>
  );
}

// ── Reusable section header (title + meta + actions) ───────────────────────

const SectionHdr = ({ title, meta, chips, actions }: { title: string; meta?: string; chips?: React.ReactNode; actions?: React.ReactNode }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2 }}>
    <Stack direction="row" alignItems="baseline" gap={1.5} flexWrap="wrap" sx={{ minWidth: 0 }}>
      <Typography variant="h5" sx={{ fontSize: 24, fontWeight: 300, lineHeight: 1, color: 'text.primary', m: 0 }}>{title}</Typography>
      {chips && <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">{chips}</Stack>}
      {meta && <Typography component="span" sx={{ fontSize: 14, fontWeight: 400, lineHeight: 1, color: 'text.secondary' }}>{meta}</Typography>}
    </Stack>
    {actions}
  </Stack>
);

type TabState = 'queued' | 'loading' | 'just-loaded' | 'loaded';

// ── Main prototype component ───────────────────────────────────────────────

export default function OutreachBakeoffPrep() {
  const [loaded, setLoaded] = useState<Set<SectionDef['id']>>(new Set());
  const [tabState, setTabState] = useState<Record<string, TabState>>(() => {
    const init: Record<string, TabState> = {};
    SECTIONS.forEach((s, i) => { init[s.id] = i === 0 ? 'loading' : 'queued'; });
    return init;
  });
  const [activeTab, setActiveTab] = useState<SectionDef['id']>('company');
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => setToast(msg);
  const HEADER_H = 88;

  useEffect(() => {
    const timers: number[] = [];
    SECTIONS.forEach((s) => {
      timers.push(window.setTimeout(() => {
        setLoaded((cur) => new Set(cur).add(s.id));
        setTabState((cur) => {
          const next = { ...cur, [s.id]: 'just-loaded' as TabState };
          const idx = SECTIONS.findIndex((x) => x.id === s.id);
          const nx = SECTIONS[idx + 1];
          if (nx && next[nx.id] === 'queued') next[nx.id] = 'loading';
          return next;
        });
        timers.push(window.setTimeout(() => {
          setTabState((cur) => (cur[s.id] === 'just-loaded' ? { ...cur, [s.id]: 'loaded' as TabState } : cur));
        }, TAB_CHECK_MS));
      }, s.loadAt));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const allLoaded = loaded.size === SECTIONS.length;
  const bodyRef = useRef<HTMLDivElement>(null);

  const findScroller = (): HTMLElement | Window => {
    let el: HTMLElement | null = bodyRef.current;
    while (el) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') return el;
      el = el.parentElement;
    }
    return window;
  };

  useEffect(() => {
    const scroller = findScroller();
    const onScroll = () => {
      const line = HEADER_H + 60;
      let active: SectionDef['id'] = 'company';
      for (const s of SECTIONS) {
        const el = document.getElementById(`sec-${s.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) active = s.id;
      }
      if (scroller === window) {
        if (window.scrollY + window.innerHeight >= document.body.scrollHeight - 4) {
          active = SECTIONS[SECTIONS.length - 1].id;
        }
      } else {
        const sc = scroller as HTMLElement;
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) {
          active = SECTIONS[SECTIONS.length - 1].id;
        }
      }
      setActiveTab(active);
    };
    scroller.addEventListener('scroll', onScroll as EventListener, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll as EventListener);
  }, []);

  const jumpTo = (id: SectionDef['id']) => {
    const el = document.getElementById(`sec-${id}`);
    if (!el) return;
    const scroller = findScroller();
    if (scroller === window) {
      const y = el.getBoundingClientRect().top + window.scrollY - HEADER_H - 24;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      const sc = scroller as HTMLElement;
      const y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - HEADER_H - 24;
      sc.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.paper', fontFamily: '"Figtree", sans-serif', minHeight: '100%' }}>
      <Box
        ref={bodyRef}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Header allLoaded={allLoaded} onShowToast={showToast} />
        {loaded.size > 0 && (
          <Box>
            <Tabs
              value={activeTab}
              onChange={(_, v) => { setActiveTab(v); jumpTo(v); }}
              variant="scrollable"
              scrollButtons="auto"
              TabIndicatorProps={{ sx: { display: 'none' } }}
              sx={{
                px: 4,
                minHeight: 44,
                '& .MuiTab-root': { minHeight: 44, fontSize: 14, textTransform: 'none', letterSpacing: '0.4px' },
                '& .MuiTab-root.Mui-selected .tab-label-text': {
                  position: 'relative',
                  '&::after': {
                    content: '""', position: 'absolute', left: 0, right: 0, bottom: -13,
                    height: 2, bgcolor: 'primary.main', borderRadius: '2px 2px 0 0',
                  },
                },
              }}
            >
              {SECTIONS.map((s) => (
                <Tab
                  key={s.id}
                  value={s.id}
                  label={
                    <Stack direction="row" alignItems="center" gap={1}>
                      <Box component="span" className="tab-label-text">{s.label}</Box>
                      <Box sx={{ width: 14, height: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <TabStatusIcon state={tabState[s.id]} />
                      </Box>
                    </Stack>
                  }
                />
              ))}
            </Tabs>
          </Box>
        )}
      </Box>

      <Box sx={{ p: '32px 32px 80px' }}>
        {loaded.size === 0 ? (
          <NullState />
        ) : (
          <Box>
            {SECTIONS.map((s) => (loaded.has(s.id) ? (
              <SectionContent key={s.id} section={s} onShowToast={showToast} />
            ) : (
              <SectionSkeleton key={s.id} section={s} />
            )))}
          </Box>
        )}
      </Box>

      <Snackbar
        open={!!toast}
        autoHideDuration={2400}
        onClose={() => setToast(null)}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

// ── Header ─────────────────────────────────────────────────────────────────

function Header({ allLoaded, onShowToast }: { allLoaded: boolean; onShowToast: (m: string) => void }) {
  return (
    <Box sx={{ flexShrink: 0, bgcolor: 'background.paper' }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={3} sx={{ p: '20px 32px 12px' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 0.5 }}>
            Bake-off prep
          </Typography>
          <Typography variant="h4" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary', m: 0 }}>
            {TARGET.name}
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Tooltip
            title="112 strategic and 72 financial potential buyers match the investment fit for Helios Climate Systems."
            placement="bottom-end"
            arrow
          >
            <Button
              variant="outlined"
              sx={{ textTransform: 'none', fontWeight: 600, px: 1.5 }}
              endIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13 }} />}
            >
              184 potential buyers
            </Button>
          </Tooltip>
          <Button
            variant="contained"
            color="primary"
            disabled={!allLoaded}
            onClick={() => onShowToast('Export to PowerPoint coming soon')}
            startIcon={<FontAwesomeIcon icon={faFilePowerpoint} style={{ fontSize: 14 }} />}
          >
            Export to PowerPoint
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Tab status icon ────────────────────────────────────────────────────────

function TabStatusIcon({ state }: { state: TabState | undefined }) {
  const theme = useTheme();
  if (!state || state === 'loaded') return null;
  if (state === 'queued') return <FontAwesomeIcon icon={faClock} style={{ fontSize: 12, color: theme.palette.text.secondary }} />;
  if (state === 'loading') return <CircularProgress size={14} sx={{ color: amber[500] }} thickness={5} />;
  return (
    <Box
      sx={{
        animation: 'tabCheckPop 1.6s ease-in-out forwards',
        '@keyframes tabCheckPop': {
          '0%': { opacity: 0, transform: 'scale(0.5)' },
          '15%': { opacity: 1, transform: 'scale(1.2)' },
          '30%': { transform: 'scale(1)' },
          '70%': { opacity: 1, transform: 'scale(1)' },
          '100%': { opacity: 0, transform: 'scale(0.85)' },
        },
      }}
    >
      <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12, color: theme.palette.primary.main }} />
    </Box>
  );
}

// ── Null state (pulse) ─────────────────────────────────────────────────────

function NullState() {
  return (
    <Box
      sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', p: 6,
        minHeight: 'calc(100vh - 200px)',
      }}
    >
      <Box sx={{ textAlign: 'center', maxWidth: 480 }}>
        <Box sx={{ position: 'relative', width: 96, height: 96, mx: 'auto', mb: 3 }}>
          {[0, 0.5, 1].map((delay) => (
            <Box
              key={delay}
              sx={{
                position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${amber[500]}`, opacity: 0,
                animation: `pulseRing 2s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}s infinite`,
                '@keyframes pulseRing': {
                  '0%': { transform: 'scale(0.4)', opacity: 0.8 },
                  '80%, 100%': { transform: 'scale(1)', opacity: 0 },
                },
              }}
            />
          ))}
          <Box sx={{ position: 'absolute', inset: '32px', borderRadius: '50%', bgcolor: amber[500], display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'common.white' }}>
            <CircularProgress size={16} sx={{ color: 'white' }} thickness={5} />
          </Box>
        </Box>
        <Typography variant="h6" sx={{ fontSize: 20, fontWeight: 400, color: 'text.primary', mb: 1 }}>Preparing your bake-off pack</Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 300, color: 'text.secondary', lineHeight: 1.5 }}>
          Querying company intelligence and market data in parallel. Information will populate as each source returns — typically 20–60 seconds for the fast modules.
        </Typography>
      </Box>
    </Box>
  );
}

// ── Section skeletons (representative per section) ─────────────────────────

function SectionSkeleton({ section }: { section: SectionDef }) {
  const inner = (() => {
    switch (section.id) {
      case 'company':
        return (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <Stack gap={2.5}>
              <Stack gap={0.75}>
                {[100, 92, 96, 78].map((w, i) => (
                  <Skeleton key={i} variant="text" sx={{ width: `${w}%`, fontSize: 14 }} />
                ))}
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.25 }}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} variant="rectangular" height={72} sx={{ borderRadius: 1 }} />
                ))}
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} variant="rectangular" height={60} sx={{ borderRadius: 1 }} />
                ))}
              </Box>
            </Stack>
            <Skeleton variant="rectangular" height={320} sx={{ borderRadius: 1 }} />
          </Box>
        );
      case 'market-light':
        return (
          <Stack gap={0.75}>
            {[100, 95, 88, 100, 92, 85, 100, 78, 90, 82].map((w, i) => (
              <Skeleton key={i} variant="text" sx={{ width: `${w}%`, fontSize: 14 }} />
            ))}
          </Stack>
        );
      case 'competitors':
        return (
          <>
            <Stack direction="row" gap={2} sx={{ mb: 2 }}>
              <Skeleton variant="rounded" width={160} height={28} />
              <Skeleton variant="rounded" width={160} height={28} />
              <Skeleton variant="rounded" width={180} height={28} />
            </Stack>
            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
          </>
        );
      case 'mgmt':
        return (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Stack key={i} gap={1.5} sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 2 }}>
                <Stack direction="row" gap={1.5} alignItems="center">
                  <Skeleton variant="circular" width={48} height={48} />
                  <Stack gap={0.5} sx={{ flex: 1 }}>
                    <Skeleton variant="text" sx={{ width: '70%', fontSize: 16 }} />
                    <Skeleton variant="text" sx={{ width: '55%', fontSize: 13 }} />
                  </Stack>
                </Stack>
                <Stack gap={0.5}>
                  {[100, 94, 88].map((w, j) => (
                    <Skeleton key={j} variant="text" sx={{ width: `${w}%`, fontSize: 13 }} />
                  ))}
                </Stack>
              </Stack>
            ))}
          </Box>
        );
      case 'news':
        return (
          <Stack gap={1}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Box key={i} sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 2, display: 'grid', gridTemplateColumns: '100px 1fr', gap: 2.5 }}>
                <Stack gap={0.5}>
                  <Skeleton variant="text" sx={{ width: '80%', fontSize: 12 }} />
                  <Skeleton variant="text" sx={{ width: '60%', fontSize: 12 }} />
                </Stack>
                <Stack gap={0.75}>
                  <Skeleton variant="text" sx={{ width: '85%', fontSize: 15 }} />
                  <Skeleton variant="text" sx={{ width: '100%', fontSize: 13 }} />
                  <Skeleton variant="text" sx={{ width: '92%', fontSize: 13 }} />
                  <Skeleton variant="text" sx={{ width: '75%', fontSize: 13 }} />
                </Stack>
              </Box>
            ))}
          </Stack>
        );
      case 'funding':
        return (
          <Stack gap={0}>
            <Skeleton variant="rectangular" height={40} sx={{ borderRadius: '4px 4px 0 0', mb: '1px' }} />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={36} sx={{ mb: '1px' }} />
            ))}
          </Stack>
        );
      case 'comps':
        return (
          <Stack gap={0}>
            <Skeleton variant="rectangular" height={40} sx={{ borderRadius: '4px 4px 0 0', mb: '1px' }} />
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={36} sx={{ mb: '1px' }} />
            ))}
          </Stack>
        );
      default:
        return <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />;
    }
  })();

  return (
    <SectionCard id={`sec-${section.id}`} data-section={section.id}>
      <SectionHdr title={section.label} />
      {inner}
    </SectionCard>
  );
}

// ── Section dispatcher ─────────────────────────────────────────────────────

function SectionContent({ section, onShowToast }: { section: SectionDef; onShowToast: (m: string) => void }) {
  switch (section.id) {
    case 'company': return <CompanyInfoSection onShowToast={onShowToast} />;
    case 'market-light': return <MarketAnalysisSection onShowToast={onShowToast} />;
    case 'competitors': return <CompetitorMapSection onShowToast={onShowToast} />;
    case 'mgmt': return <MgmtBiosSection onShowToast={onShowToast} />;
    case 'news': return <NewsSection onShowToast={onShowToast} />;
    case 'funding': return <FundingSection onShowToast={onShowToast} />;
    case 'comps': return <CompsSection onShowToast={onShowToast} />;
    default: return null;
  }
}

// ── Section: Company info ──────────────────────────────────────────────────

const ICON_FOR_FIELD: Record<string, typeof faTag> = {
  Industry: faTag,
  Ownership: faBriefcase,
  Headquarters: faHouse,
  'Year Founded': faFlag,
  'Funding Stage': faLayerGroup,
  'Total Funding': faMoneyBill,
  'Business Model': faBox,
  'End Customer': faBuilding,
  'Estimated Revenue': faCircleDollar,
  'Employee Estimate': faUsers,
};

function CompanyInfoSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  const [descExpanded, setDescExpanded] = useState(false);
  const t = TARGET;

  const items = [
    { label: 'Estimated Revenue', value: fmtCurrency(t.revenue) },
    { label: 'Employee Estimate', value: t.employees.toLocaleString() },
    { label: 'Industry', value: t.industry },
    { label: 'Ownership', value: t.ownership },
    { label: 'Headquarters', value: t.hq },
    { label: 'Year Founded', value: String(t.yearFounded) },
    { label: 'Funding Stage', value: t.fundingStage },
    { label: 'Total Funding', value: fmtCurrency(t.totalFunding) },
    { label: 'Business Model', value: t.businessModel },
    { label: 'End Customer', value: t.endCustomer },
  ];

  return (
    <SectionCard id="sec-company" data-section="company">
      <SectionHdr title="Company info" />

      {/* Social pills row */}
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" sx={{ mb: 2.5, justifyContent: 'flex-start' }}>
        <Chip
          component="a"
          href={t.website}
          target="_blank"
          rel="noopener"
          clickable
          icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 12 }} />}
          label="Website"
          variant="outlined"
          sx={{ height: 32 }}
        />
        <IconButton size="small" component="a" href={t.socials.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" sx={{ width: 32, height: 32, color: 'text.primary' }}>
          <SocialMark kind="linkedin" />
        </IconButton>
        <IconButton size="small" component="a" href={t.socials.twitter} target="_blank" rel="noopener" aria-label="X" sx={{ width: 32, height: 32, color: 'text.primary' }}>
          <SocialMark kind="x" />
        </IconButton>
        <IconButton size="small" component="a" href={t.socials.crunchbase} target="_blank" rel="noopener" aria-label="Crunchbase" sx={{ width: 32, height: 32, color: 'text.primary' }}>
          <SocialMark kind="crunchbase" />
        </IconButton>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <Stack gap={2.5}>
          {/* About */}
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 0.75 }}>About</Typography>
            <Typography
              sx={{
                fontSize: 14, fontWeight: 300, lineHeight: 1.6, color: 'text.primary',
                ...(descExpanded ? {} : {
                  display: '-webkit-box', WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }),
              }}
            >
              {t.description}
            </Typography>
            <Button size="small" variant="text" onClick={() => setDescExpanded((v) => !v)} sx={{ mt: 0.5, ml: -1, textTransform: 'none', fontSize: 13, color: 'text.primary' }} endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, transform: descExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />}>
              {descExpanded ? 'See less' : 'See more'}
            </Button>
          </Box>

          {/* Tile grid of datapoints */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.25 }}>
            {items.map((it) => (
              <Box key={it.label} sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                <Box sx={(t) => ({ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', bgcolor: alpha(t.palette.text.primary, 0.04), color: 'text.secondary' })}>
                  <FontAwesomeIcon icon={ICON_FOR_FIELD[it.label] ?? faTag} style={{ fontSize: 14 }} />
                </Box>
                <Typography sx={{ fontSize: 11, fontWeight: 400, color: 'text.secondary', letterSpacing: '0.4px' }}>{it.label}</Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 400, color: 'text.primary' }}>{it.value}</Typography>
              </Box>
            ))}
          </Box>

          {/* Employee growth tiles */}
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 0.75 }}>Employee Growth</Typography>
            <Stack direction="row" spacing={1}>
              {([
                ['1mo', '1 Month'],
                ['3mo', '3 Months'],
                ['6mo', '6 Months'],
                ['1y', '1 Year'],
              ] as const).map(([k, label]) => {
                const v = t.empGrowth[k];
                return (
                  <Box key={k} sx={{ flex: 1, py: 1.25, px: 1.5, bgcolor: 'background.paper', borderRadius: 1, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', letterSpacing: 0.2, fontSize: 11 }}>{label}</Typography>
                    <Typography
                      variant="body1"
                      sx={(theme) => ({
                        color: v > 0 ? theme.palette.success.main : v < 0 ? theme.palette.error.main : theme.palette.text.primary,
                        fontWeight: 400,
                        fontVariantNumeric: 'tabular-nums',
                      })}
                    >
                      {(v > 0 ? '+' : '') + v.toFixed(1) + '%'}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Stack>

        {/* Office map + list */}
        <Box>
          <OfficeMap />
          <Stack divider={<Box sx={{ height: '1px', bgcolor: 'divider' }} />} sx={{ mt: 1 }}>
            {t.offices.map((o) => (
              <Stack key={o.label} direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 1.5, px: 0.5 }}>
                <Stack direction="row" alignItems="center" gap={1.5}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: o.hq ? amber[500] : moondust[800] }} />
                  <Typography sx={{ fontSize: 14, color: 'text.primary' }}>{o.label}</Typography>
                </Stack>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{o.type}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>
    </SectionCard>
  );
}

// ── Section: Market analysis ───────────────────────────────────────────────

function MarketAnalysisSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  type DeepState = 'cta' | 'progress' | 'complete';
  const [deepState, setDeepState] = useState<DeepState>('cta');

  const start = () => {
    setDeepState('progress');
    onShowToast('Generating deep research report…');
    window.setTimeout(() => {
      setDeepState('complete');
      onShowToast('Deep research is ready');
    }, DEEP_LOAD_DELAY);
  };

  return (
    <SectionCard id="sec-market-light" data-section="market-light">
      <SectionHdr
        title="Market analysis"
        actions={<Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Copied to clipboard')}>Copy</Button>}
      />

      <Stack gap={1.75} sx={{ '& p': { fontSize: 14, fontWeight: 300, lineHeight: 1.65, color: 'text.primary', m: 0 } }}>
        <p>The commercial building decarbonisation software market sits at a structurally attractive juncture. Driven by net-zero commitments, ESG disclosure mandates, and rising energy costs, mid-market and enterprise commercial real estate operators have meaningfully increased software investment in HVAC optimisation, energy intelligence, and emissions reporting. TAM in the segment is estimated at $5.6B in 2026 and projected to reach $11.4B by 2030 (≈19% CAGR).</p>
        <p>Competitive intensity is high but bifurcated. The upper end is dominated by incumbents-turned-platforms — Schneider Electric (EcoStruxure), Honeywell (Forge), Johnson Controls (OpenBlue). The independent SaaS mid-market is more fragmented, with Aquicore, BrainBox AI, and Helios operating as the primary scaled players.</p>
        {deepState !== 'complete' && (
          <p>Recent deal activity supports a constructive valuation backdrop. Median EV/Revenue multiples for vertical SaaS climate-tech assets have held in the 9–13x range over the trailing 12 months, with strategic premiums clustering at the higher end. Helios's NRR above 130%, sub-12% gross churn, and proven enterprise portfolio expansion makes it a credible candidate for a strategic premium.</p>
        )}
      </Stack>

      {/* Deep research section */}
      <Box sx={{ mt: 2.5 }}>
        {deepState === 'cta' && (
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            sx={{ py: 2, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
              <FontAwesomeIcon icon={faMicroscope} style={{ fontSize: 18, color: moondust[600] }} />
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>Generate deep research report</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>In-depth analysis covering market sizing, comparable transactions, the full strategic and financial buyer universe, and a valuation framework. Typically takes ~12 minutes.</Typography>
              </Box>
            </Stack>
            <Button variant="outlined" color="secondary" size="small" onClick={start} startIcon={<FontAwesomeIcon icon={faMicroscope} style={{ fontSize: 13 }} />} sx={{ whiteSpace: 'nowrap' }}>
              Generate report
            </Button>
          </Stack>
        )}

        {deepState === 'progress' && (
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            sx={{ py: 2, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0, flex: 1 }}>
              {/* Monochrome spinner ringing the microscope icon */}
              <Box sx={{ position: 'relative', width: 24, height: 24, flexShrink: 0 }}>
                <CircularProgress size={24} thickness={3} sx={{ color: 'text.secondary' }} />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FontAwesomeIcon icon={faMicroscope} style={{ fontSize: 11, color: moondust[800] }} />
                </Box>
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>Generating deep research report</Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', mb: 0.75 }}>Analysing market sizing, comparable transactions, buyer universe, and valuation framework. Typically takes ~12 minutes.</Typography>
                <LinearProgress
                  sx={{
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: alpha(amber[500], 0.15),
                    '& .MuiLinearProgress-bar': { backgroundColor: amber[500] },
                  }}
                />
              </Box>
            </Stack>
            <Button variant="outlined" color="secondary" size="small" startIcon={<FontAwesomeIcon icon={faBell} style={{ fontSize: 13 }} />} onClick={() => onShowToast('You will be notified when the deep research is ready')} sx={{ whiteSpace: 'nowrap' }}>
              Notify me
            </Button>
          </Stack>
        )}

        {deepState === 'complete' && <DeepResearchReport onShowToast={onShowToast} />}
      </Box>
    </SectionCard>
  );
}

function DeepResearchReport({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <>
      <Box sx={{ height: '1px', bgcolor: 'divider', my: 3 }} />

      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontSize: 18, fontWeight: 600, color: 'text.primary', m: 0 }}>Deep research report</Typography>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Chip variant="outlined" icon={<FontAwesomeIcon icon={faFileLines} style={{ fontSize: 11 }} />} label="24 pages" />
            <Chip variant="outlined" icon={<FontAwesomeIcon icon={faQuoteLeft} style={{ fontSize: 11 }} />} label="38 citations" />
            <Chip variant="outlined" icon={<FontAwesomeIcon icon={faClock} style={{ fontSize: 11 }} />} label="~8 min read" />
          </Stack>
        </Stack>
        <Stack direction="row" gap={1}>
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faExpand} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Expanding deep research report')}>Expand</Button>
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Downloading PDF…')}>Download PDF</Button>
        </Stack>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 360px' }, gap: 4, mb: 2 }}>
        <Stack gap={2} sx={{ '& p': { fontSize: 14, fontWeight: 300, lineHeight: 1.7, color: 'text.primary', m: 0 }, '& strong': { fontWeight: 600 } }}>
          <p><strong>Executive summary.</strong> The industrial heat-pump category has crossed the threshold from emerging to investable scale, with category leaders trading at 6.5–7.0x forward revenue and process tension achievable across both strategic and financial buyer types. Helios Climate Systems is positioned at the upper end of the comparable set on every meaningful dimension: differentiated high-temperature CO2 platform, leading service-revenue mix and growth, defensible IP posture, and an unusually deep buyer universe spanning 37 strategic candidates and 28 credible financial sponsors.</p>
          <p><strong>Macro &amp; policy context.</strong> The EU heat-pump mandate (operative from January 2025) and IRA Section 48 extensions have created structural demand visibility through 2030. Industrial process heat — historically the hardest sub-segment to decarbonise — is now the most attractive on a $/ton-CO2 basis for the first time, and Helios's CO2 refrigerant platform is one of only three commercially-deployed solutions capable of serving the 80–110°C output band at economic COPs.</p>
        </Stack>

        <Box component="aside" sx={{ bgcolor: 'background.paper', borderRadius: 1, p: '20px 22px', alignSelf: 'start' }}>
          <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 1.5 }}>Contents</Typography>
          <Stack component="ol" gap={1.25} sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {[
              '1. Executive summary',
              '2. Macro & policy context',
              '3. Industrial heat-pump category dynamics',
              '4. Sub-segment positioning analysis',
              '5. Comparable transaction analysis (24 deals)',
              '6. Strategic buyer landscape (37 names)',
              '7. Financial sponsor landscape (28 funds)',
              '8. Valuation framework & sensitivities',
              '9. Process design recommendations',
              '10. Risks, mitigants & open questions',
            ].map((line) => (
              <Box component="li" key={line} sx={{ fontSize: 13, fontWeight: 400, color: 'text.primary', whiteSpace: 'nowrap' }}>{line}</Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </>
  );
}

// ── Section: Competitor map ────────────────────────────────────────────────

type ChartState = {
  W: number;
  H: number;
  M: { top: number; right: number; bottom: number; left: number };
  iW: number;
  iH: number;
  positions: Map<number, { cx: number; cy: number; isTarget: boolean }>;
  xScale: (v: number) => number;
  yScale: (v: number) => number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

function CompetitorMapSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  const competitors = useMemo(() => generateCompetitors(), []);
  const [showLabels, setShowLabels] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoverId, setHoverId] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [wrapSize, setWrapSize] = useState<{ W: number; H: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Track wrapper dimensions via ResizeObserver — drives the responsive
  // chart geometry below.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const update = () => setWrapSize({ W: wrap.clientWidth, H: wrap.clientHeight });
    update();
    const ro = new ResizeObserver(() => requestAnimationFrame(update));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Derive scales, ticks, positions and label placements from competitor
  // data + wrapper size. Pure derivation — no DOM side-effects.
  const chartState = useMemo<ChartState | null>(() => {
    if (!wrapSize) return null;
    const { W, H } = wrapSize;
    const M = { top: 16, right: 28, bottom: 56, left: 80 };
    const iW = W - M.left - M.right;
    const iH = H - M.top - M.bottom;
    const revs = competitors.map((c) => c.revenue);
    const ftes = competitors.map((c) => c.employees);
    const xMin = Math.log10(Math.min(...revs) * 0.7);
    const xMax = Math.log10(Math.max(...revs) * 1.4);
    const yMin = Math.log10(Math.min(...ftes) * 0.7);
    const yMax = Math.log10(Math.max(...ftes) * 1.4);
    const xScale = (v: number) => M.left + ((Math.log10(v) - xMin) / (xMax - xMin)) * iW;
    const yScale = (v: number) => M.top + iH - ((Math.log10(v) - yMin) / (yMax - yMin)) * iH;
    const positions = new Map<number, { cx: number; cy: number; isTarget: boolean }>();
    competitors.forEach((c) => {
      positions.set(c.id, { cx: xScale(c.revenue), cy: yScale(c.employees), isTarget: c.isTarget });
    });
    return { W, H, M, positions, iW, iH, xScale, yScale, xMin, xMax, yMin, yMax };
  }, [competitors, wrapSize]);

  const xTicks = useMemo(() => {
    if (!chartState) return [];
    return [1e6, 1e7, 1e8, 1e9].filter((t) => Math.log10(t) >= chartState.xMin && Math.log10(t) <= chartState.xMax);
  }, [chartState]);

  const yTicks = useMemo(() => {
    if (!chartState) return [];
    return [50, 100, 250, 500, 1000, 2500, 5000].filter((t) => Math.log10(t) >= chartState.yMin && Math.log10(t) <= chartState.yMax);
  }, [chartState]);

  // Render circles target-last so the target sits on top.
  const sortedForRender = useMemo(
    () => competitors.slice().sort((a, b) => (a.isTarget ? 1 : 0) - (b.isTarget ? 1 : 0)),
    [competitors],
  );

  // Collision-aware label placement (only computed when labels are shown).
  const labelPlacements = useMemo(() => {
    if (!showLabels || !chartState) return [];
    const order = competitors.slice().sort((a, b) => {
      if (a.isTarget && !b.isTarget) return -1;
      if (b.isTarget && !a.isTarget) return 1;
      return b.revenue - a.revenue;
    });
    const placed: { l: number; t: number; r: number; b: number }[] = [];
    const out: { id: number; x: number; y: number; text: string; isTarget: boolean }[] = [];
    const charWidth = 5.3;
    const lineHeight = 12;
    order.forEach((c) => {
      const { cx, cy } = chartState.positions.get(c.id)!;
      const labelText = c.name.length > 18 ? c.name.substring(0, 16) + '…' : c.name;
      const w = labelText.length * charWidth;
      const lx = cx + 9;
      const ly = cy - 4;
      const box = { l: lx - 2, t: ly - lineHeight / 2 - 2, r: lx + w + 2, b: ly + lineHeight / 2 + 2 };
      const overlaps = placed.some((p) => box.l < p.r && box.r > p.l && box.t < p.b && box.b > p.t);
      if (!overlaps) {
        placed.push(box);
        out.push({ id: c.id, x: lx, y: ly, text: labelText, isTarget: c.isTarget });
      }
    });
    return out;
  }, [showLabels, competitors, chartState]);

  // React event handlers for nodes — replace the imperative
  // querySelectorAll wiring from the old SVG-string approach.
  const handleNodeEnter = (id: number) => (e: React.MouseEvent) => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    setHoverId(id);
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };
  const handleNodeMove = (e: React.MouseEvent) => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };
  const handleNodeLeave = () => {
    setHoverId(null);
    setTooltipPos(null);
  };

  const hoverComp = hoverId !== null ? competitors.find(c => c.id === hoverId) : null;
  const hoverPos = hoverId !== null && chartState ? chartState.positions.get(hoverId) : null;
  const selectedPos = selectedId !== null && chartState ? chartState.positions.get(selectedId) : null;

  return (
    <SectionCard id="sec-competitors" data-section="competitors">
      <SectionHdr
        title="Competitor map"
        actions={
          <Stack direction="row" gap={1}>
            <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faExpand} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Expanding competitor map')}>Expand</Button>
            <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Competitor map copied to clipboard')}>Copy</Button>
          </Stack>
        }
      />

      {/* Chart card (paper/default) */}
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 2 }}>
        {/* Legend + switch */}
        <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 2, flexWrap: 'wrap' }}>
          <Stack direction="row" alignItems="center" gap={0.75}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: 'common.white', border: `3px solid ${amber[500]}`, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{TARGET.name} (target)</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.75}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'text.secondary', opacity: 0.55, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>99 comparable companies</Typography>
          </Stack>
          <HaloSwitch
            checked={showLabels}
            onChange={(c) => setShowLabels(c)}
            label="Show company names"
          />
        </Stack>

        {/* Chart + side panel */}
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              transition: 'padding-right 360ms cubic-bezier(0.32, 0.72, 0.24, 1)',
              paddingRight: selectedId !== null ? '376px' : 0,
            }}
          >
            <Box
              ref={wrapRef}
              sx={{ position: 'relative', height: 400 }}
              onClick={(e) => {
                if (selectedId === null) return;
                // Don't close if the click landed on a circle node (the
                // circle's own onClick already handled selection).
                const target = e.target as Element;
                if (target && target.tagName?.toLowerCase() === 'circle') return;
                setSelectedId(null);
              }}
            >
              {/* Chart SVG — rendered as React JSX (replaces the previous
                  imperative `svg.innerHTML = …` string-builder). */}
              {chartState && (
                <Box
                  component="svg"
                  viewBox={`0 0 ${chartState.W} ${chartState.H}`}
                  sx={{ width: '100%', height: '100%', display: 'block' }}
                >
                  {/* Grid lines */}
                  {yTicks.map((t) => (
                    <line key={`gy-${t}`} stroke={alpha(moondust[900], 0.12)} strokeDasharray="2 3" x1={chartState.M.left} y1={chartState.yScale(t)} x2={chartState.W - chartState.M.right} y2={chartState.yScale(t)} />
                  ))}
                  {xTicks.map((t) => (
                    <line key={`gx-${t}`} stroke={alpha(moondust[900], 0.12)} strokeDasharray="2 3" x1={chartState.xScale(t)} y1={chartState.M.top} x2={chartState.xScale(t)} y2={chartState.H - chartState.M.bottom} />
                  ))}
                  {/* Axes */}
                  <line stroke={moondust[600]} x1={chartState.M.left} y1={chartState.H - chartState.M.bottom} x2={chartState.W - chartState.M.right} y2={chartState.H - chartState.M.bottom} />
                  <line stroke={moondust[600]} x1={chartState.M.left} y1={chartState.M.top} x2={chartState.M.left} y2={chartState.H - chartState.M.bottom} />
                  {/* Tick labels */}
                  {xTicks.map((t) => (
                    <text key={`tx-${t}`} fill={moondust[600]} fontFamily="Figtree" fontSize="11" x={chartState.xScale(t)} y={chartState.H - chartState.M.bottom + 18} textAnchor="middle">{fmtCurrency(t)}</text>
                  ))}
                  {yTicks.map((t) => (
                    <text key={`ty-${t}`} fill={moondust[600]} fontFamily="Figtree" fontSize="11" x={chartState.M.left - 12} y={chartState.yScale(t) + 4} textAnchor="end">{fmtNum(t)}</text>
                  ))}
                  {/* Axis titles */}
                  <text fill={moondust[600]} fontFamily="Figtree" fontSize="12" x={chartState.M.left + chartState.iW / 2} y={chartState.H - 12} textAnchor="middle">Estimated Revenue (USD)</text>
                  <text fill={moondust[600]} fontFamily="Figtree" fontSize="12" x={20} y={chartState.M.top + chartState.iH / 2} textAnchor="middle" transform={`rotate(-90 20 ${chartState.M.top + chartState.iH / 2})`}>Employee Estimate</text>

                  {/* Competitor circles — target rendered last so it sits on top */}
                  {sortedForRender.map((c) => {
                    const { cx, cy } = chartState.positions.get(c.id)!;
                    if (c.isTarget) {
                      return (
                        <g key={c.id}>
                          <circle cx={cx} cy={cy} r={9} fill={amber[500]} opacity={0.5} pointerEvents="none">
                            <animate attributeName="r" values="9;26" dur="1.8s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.55;0" dur="1.8s" repeatCount="indefinite" />
                          </circle>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={9}
                            fill="white"
                            stroke={amber[500]}
                            strokeWidth={3}
                            style={{ cursor: 'crosshair' }}
                            onClick={() => setSelectedId(c.id)}
                            onMouseEnter={handleNodeEnter(c.id)}
                            onMouseMove={handleNodeMove}
                            onMouseLeave={handleNodeLeave}
                          />
                        </g>
                      );
                    }
                    return (
                      <circle
                        key={c.id}
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill={moondust[600]}
                        fillOpacity={0.55}
                        style={{ cursor: 'crosshair' }}
                        onClick={() => setSelectedId(c.id)}
                        onMouseEnter={handleNodeEnter(c.id)}
                        onMouseMove={handleNodeMove}
                        onMouseLeave={handleNodeLeave}
                      />
                    );
                  })}

                  {/* Labels (collision-aware) */}
                  {labelPlacements.map((l) => (
                    <text
                      key={`lb-${l.id}`}
                      x={l.x}
                      y={l.y}
                      fontFamily="Figtree"
                      fontSize="10"
                      fontWeight={l.isTarget ? 600 : 400}
                      fill={l.isTarget ? amber[500] : moondust[900]}
                      pointerEvents="none"
                      dominantBaseline="middle"
                    >
                      {l.text}
                    </text>
                  ))}

                  {/* Selected node ring — drawn last so it overlays nodes */}
                  {selectedPos && (
                    <circle
                      cx={selectedPos.cx}
                      cy={selectedPos.cy}
                      r={selectedPos.isTarget ? 13 : 10}
                      fill="none"
                      stroke={moondust[900]}
                      strokeWidth={2.5}
                      pointerEvents="none"
                    />
                  )}
                  {/* Hover crosshair + ring */}
                  {hoverPos && (
                    <>
                      <line x1={hoverPos.cx} y1={chartState.M.top} x2={hoverPos.cx} y2={hoverPos.cy - (hoverPos.isTarget ? 13 : 11)} stroke={moondust[600]} strokeDasharray="3 3" strokeWidth={1} pointerEvents="none" />
                      <line x1={hoverPos.cx} y1={hoverPos.cy + (hoverPos.isTarget ? 13 : 11)} x2={hoverPos.cx} y2={chartState.H - chartState.M.bottom} stroke={moondust[600]} strokeDasharray="3 3" strokeWidth={1} pointerEvents="none" />
                      <line x1={chartState.M.left} y1={hoverPos.cy} x2={hoverPos.cx - (hoverPos.isTarget ? 13 : 11)} y2={hoverPos.cy} stroke={moondust[600]} strokeDasharray="3 3" strokeWidth={1} pointerEvents="none" />
                      <line x1={hoverPos.cx + (hoverPos.isTarget ? 13 : 11)} y1={hoverPos.cy} x2={chartState.W - chartState.M.right} y2={hoverPos.cy} stroke={moondust[600]} strokeDasharray="3 3" strokeWidth={1} pointerEvents="none" />
                      <circle
                        cx={hoverPos.cx}
                        cy={hoverPos.cy}
                        r={hoverPos.isTarget ? 12 : 9}
                        fill="none"
                        stroke={moondust[900]}
                        strokeWidth={2}
                        pointerEvents="none"
                      />
                    </>
                  )}
                </Box>
              )}

              {/* Tooltip */}
              {tooltipPos && hoverComp && (
                <Box
                  sx={{
                    position: 'absolute',
                    left: Math.min(tooltipPos.x + 14, (wrapRef.current?.clientWidth ?? 400) - 180),
                    top: Math.max(4, tooltipPos.y - 78),
                    bgcolor: 'background.paper',
                    boxShadow: (t) => `0 2px 8px ${alpha(t.palette.text.primary, 0.16)}`,
                    borderRadius: 1,
                    px: 1.5,
                    py: 1,
                    pointerEvents: 'none',
                    zIndex: 20,
                    minWidth: 160,
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', lineHeight: 1.4 }}>{hoverComp.name}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}>{hoverComp.city}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}>
                    {fmtCurrency(hoverComp.revenue)} · {fmtNum(hoverComp.employees)} FTE
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* Side panel */}
          <Box
            sx={(t) => ({
              position: 'absolute', top: 0, right: 0, bottom: 0,
              width: selectedId !== null ? 360 : 0,
              overflow: 'hidden',
              opacity: selectedId !== null ? 1 : 0,
              pointerEvents: selectedId !== null ? 'auto' : 'none',
              bgcolor: t.palette.background.paper,
              borderRadius: 1,
              boxShadow: `0 4px 12px ${alpha(moondust[900], 0.06)}, 0 16px 36px ${t.palette.divider}`,
              transition: 'width 360ms cubic-bezier(0.32, 0.72, 0.24, 1), opacity 220ms ease-out 60ms',
              display: 'flex', flexDirection: 'column',
              zIndex: 8,
            })}
          >
            {selectedId !== null && (
              <CompetitorDetail
                competitor={competitors.find((c) => c.id === selectedId)!}
                onClose={() => setSelectedId(null)}
              />
            )}
          </Box>
        </Box>
      </Box>
    </SectionCard>
  );
}

// Side-panel detail for competitor click
function CompetitorDetail({ competitor: c, onClose }: { competitor: ReturnType<typeof generateCompetitors>[number]; onClose: () => void }) {
  const [descExpanded, setDescExpanded] = useState(false);

  const seed = c.id;
  const rand = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280;
  const founded = 2002 + Math.floor(rand(1) * 22);
  const empGrowth: Record<'1mo' | '3mo' | '6mo' | '1y', number> = {
    '1mo': rand(2) * 6 - 1.5,
    '3mo': rand(3) * 12 - 3,
    '6mo': rand(4) * 22 - 6,
    '1y': rand(5) * 50 - 12,
  };
  const ownership = c.isTarget
    ? 'Private (PE-backed)'
    : ['Private (PE-backed)', 'Private (VC-backed)', 'Public', 'Private (Founder-led)'][Math.floor(rand(6) * 4)];
  const stage = ['Series B','Series C','Series D','Series E','Public','Bootstrapped','PE-Owned'][Math.floor(rand(7) * 7)];
  const totalFund = c.revenue < 5e7 ? c.revenue * 1.2 : c.revenue * 0.6;
  const description = c.isTarget
    ? TARGET.description
    : `${c.name} provides building-intelligence technology for ${['commercial real estate operators','REITs','hospitality groups','enterprise CRE portfolios'][Math.floor(rand(8) * 4)]} globally. Headquartered in ${c.city}, with operations spanning ${1 + Math.floor(rand(9) * 4)} regions. The platform integrates with leading BMS protocols and provides predictive maintenance, energy optimisation, and ESG reporting capabilities for portfolio-scale commercial real estate operators.`;

  const rows = [
    { label: 'Estimated Revenue', value: fmtCurrency(c.revenue), icon: faCircleDollar },
    { label: 'Employee Estimate', value: c.employees.toLocaleString(), icon: faUsers },
    { label: 'Industry', value: 'Building Intelligence / Climate Tech', icon: faTag },
    { label: 'Ownership', value: ownership, icon: faBriefcase },
    { label: 'Headquarters', value: c.city, icon: faHouse },
    { label: 'Year Founded', value: String(founded), icon: faFlag },
    { label: 'Funding Stage', value: stage, icon: faLayerGroup },
    { label: 'Total Funding', value: fmtCurrency(totalFund), icon: faMoneyBill },
    { label: 'Business Model', value: 'Subscription SaaS', icon: faBox },
    { label: 'End Customer', value: 'B2B', icon: faBuilding },
  ];

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Typography sx={{ fontSize: 18, fontWeight: 400, color: 'text.primary', letterSpacing: '0.15px' }}>{c.name}</Typography>
        <IconButton size="small" onClick={onClose} aria-label="Close">
          <FontAwesomeIcon icon={faX} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 0.75 }}>About</Typography>
          <Typography
            sx={{
              fontSize: 13, fontWeight: 300, lineHeight: 1.55, color: 'text.primary',
              transition: 'max-height 240ms ease-out',
              ...(descExpanded ? {} : {
                display: '-webkit-box', WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }),
            }}
          >
            {description}
          </Typography>
          <Button
            size="small"
            variant="text"
            onClick={() => setDescExpanded((v) => !v)}
            sx={{ mt: 0.5, ml: -1, textTransform: 'none', fontSize: 12, color: 'text.primary' }}
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10, transform: descExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease-out' }} />}
            aria-expanded={descExpanded}
          >
            {descExpanded ? 'See less' : 'See more'}
          </Button>
        </Box>

        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 2.5 }}>
          <Chip component="a" href="#" target="_blank" rel="noopener" clickable icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />} label="Website" variant="outlined" size="small" />
          <IconButton size="small" component="a" href="#" target="_blank" rel="noopener" aria-label="LinkedIn" sx={{ width: 28, height: 28, color: 'text.primary' }}>
            <SocialMark kind="linkedin" />
          </IconButton>
          <IconButton size="small" component="a" href="#" target="_blank" rel="noopener" aria-label="X" sx={{ width: 28, height: 28, color: 'text.primary' }}>
            <SocialMark kind="x" />
          </IconButton>
          <IconButton size="small" component="a" href="#" target="_blank" rel="noopener" aria-label="Crunchbase" sx={{ width: 28, height: 28, color: 'text.primary' }}>
            <SocialMark kind="crunchbase" />
          </IconButton>
        </Stack>

        <Stack gap={1}>
          {rows.map((r) => (
            <Stack key={r.label} direction="row" alignItems="center" gap={2} sx={{ py: 0.5 }}>
              <Box sx={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', flexShrink: 0 }}>
                <FontAwesomeIcon icon={r.icon} style={{ fontSize: 14 }} />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.43 }}>{r.label}</Typography>
                <Typography sx={{ fontSize: 14, color: 'text.primary', lineHeight: 1.43 }}>{r.value}</Typography>
              </Box>
            </Stack>
          ))}
        </Stack>

        <Box sx={{ mt: 2.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 400, letterSpacing: '0.4px', color: 'text.secondary', mb: 0.75 }}>Employee Growth</Typography>
          <Stack direction="row" spacing={1}>
            {([
              ['1mo', '1 Month'],
              ['3mo', '3 Months'],
              ['6mo', '6 Months'],
              ['1y', '1 Year'],
            ] as const).map(([k, label]) => {
              const v = empGrowth[k];
              return (
                <Box key={k} sx={{ flex: 1, py: 1.25, px: 1.5, bgcolor: 'background.paperAlt', border: '1px solid', borderColor: alpha(moondust[900], 0.06), borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', letterSpacing: 0.2, fontSize: 11 }}>{label}</Typography>
                  <Typography
                    variant="body1"
                    sx={(theme) => ({
                      color: v > 0 ? theme.palette.success.main : v < 0 ? theme.palette.error.main : theme.palette.text.primary,
                      fontWeight: 400,
                      fontVariantNumeric: 'tabular-nums',
                    })}
                  >
                    {(v > 0 ? '+' : '') + v.toFixed(1) + '%'}
                  </Typography>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Box>
    </>
  );
}

// ── Section: Management bios ──────────────────────────────────────────────

function MgmtBiosSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard id="sec-mgmt" data-section="mgmt">
      <SectionHdr
        title="Management bios"
        actions={
          <Badge badgeContent={6} color="primary">
            <Button size="small" variant="outlined" onClick={() => onShowToast('Showing all leadership team members')}>
              View all leadership
            </Button>
          </Badge>
        }
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
        {MGMT.slice(0, 4).map((m) => (
          <Stack key={m.name} sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 2, height: '100%' }}>
            {/* Content — grows to fill available height */}
            <Stack gap={1.5} sx={{ flex: 1 }}>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <Avatar src={m.photo} sx={{ width: 48, height: 48 }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontSize: 16, fontWeight: 600, lineHeight: 1.4, color: 'text.primary' }}>{m.name}</Typography>
                  <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{m.title}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.5 }}>{m.loc}</Typography>
                </Box>
              </Stack>
              <Typography sx={{ fontSize: 13, fontWeight: 300, lineHeight: 1.6, color: 'text.primary' }}>{m.summary}</Typography>
              <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 400, color: 'text.secondary', letterSpacing: '0.15px', mb: 0.5 }}>Career History</Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 300, color: 'text.primary', lineHeight: 1.5 }}>{m.history}</Typography>
              </Box>
            </Stack>
            {/* Buttons — anchored to bottom-left */}
            <Stack direction="row" gap={1} sx={{ mt: 1.5 }}>
              <Button size="small" variant="text" component="a" href="#" target="_blank" startIcon={<SocialMark kind="linkedin" />} sx={{ fontSize: 12, color: 'text.secondary' }}>LinkedIn</Button>
              <Button size="small" variant="text" component="a" href="#" target="_blank" startIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />} sx={{ fontSize: 12, color: 'text.secondary' }}>Bio</Button>
            </Stack>
          </Stack>
        ))}
      </Box>
    </SectionCard>
  );
}

// ── Section: News ──────────────────────────────────────────────────────────

function NewsSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard id="sec-news" data-section="news">
      <SectionHdr
        title="Company news"
        meta="Last 6 months"
        actions={
          <Badge badgeContent={10} color="primary">
            <Button size="small" variant="outlined" onClick={() => onShowToast('Showing all news')}>View all news</Button>
          </Badge>
        }
      />
      <Stack gap={1}>
        {NEWS.slice(0, 3).map((n, i) => (
          <Box key={i} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '100px 1fr' }, gap: 2.5, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: 'text.primary' }}>{n.date}</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 400, color: 'text.secondary', letterSpacing: '0.15px' }}>{n.source}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: 15, fontWeight: 400, color: 'text.primary', display: 'block', mb: 0.5 }}>{n.headline}</Typography>
              {n.byline && <Typography sx={{ fontSize: 12, fontWeight: 300, color: 'text.secondary', mb: 1 }}>{n.byline}</Typography>}
              <Stack component="ul" gap={0.5} sx={{ p: 0, m: 0, listStyle: 'none' }}>
                {n.bullets.map((b, j) => (
                  <Typography component="li" key={j} sx={{ fontSize: 13, fontWeight: 300, lineHeight: 1.55, color: 'text.primary', pl: 1.75, position: 'relative', '&::before': { content: '""', position: 'absolute', left: 0, top: 8, width: 4, height: 4, borderRadius: '50%', bgcolor: 'text.secondary' } }}>{b}</Typography>
                ))}
              </Stack>
              <Box component="a" href="#" sx={{ mt: 1, display: 'inline-flex', alignItems: 'center', gap: 0.75, fontSize: 12, fontWeight: 400, color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'text.primary', textDecoration: 'underline', textUnderlineOffset: '3px' } }}>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />
                Read full article
              </Box>
            </Box>
          </Box>
        ))}
      </Stack>
    </SectionCard>
  );
}

// ── Section: Funding ───────────────────────────────────────────────────────

function FundingSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard id="sec-funding" data-section="funding">
      <SectionHdr
        title="Funding history"
        actions={<Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Funding history exported to Excel')}>Export to Excel</Button>}
      />
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden' }}>
        <Table size="small" sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}>
          <TableHead>
            <TableRow>
              {['Date', 'Deal Type', 'Amount', 'Investors'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700, color: 'text.primary' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {FUNDING.map((f) => (
              <TableRow key={f.date} hover>
                <TableCell>{fmtCompactDate(f.date)}</TableCell>
                <TableCell>{f.type}</TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{fmtCurrency(f.amount)}</TableCell>
                <TableCell>{f.investors}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </SectionCard>
  );
}

// ── Section: Comps ─────────────────────────────────────────────────────────

function CompsSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard id="sec-comps" data-section="comps">
      <SectionHdr
        title="Related comps"
        meta="Last 3 years"
        actions={<Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faFileExcel} style={{ fontSize: 13 }} />} onClick={() => onShowToast('Comps exported to Excel')}>Export to Excel</Button>}
      />
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ '& th, & td': { fontSize: 14 }, '& tbody td': { color: 'text.secondary' } }}>
            <TableHead>
              <TableRow>
                {['Date', 'Buyer', 'Target', 'Deal Type', 'Banker', 'Deal Value', 'Size at Acq.', 'EV / FTE'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, color: 'text.primary', whiteSpace: 'nowrap' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {COMPS.map((c, i) => (
                <TableRow key={i} hover>
                  <TableCell>{c.date}</TableCell>
                  <TableCell>{c.buyer}</TableCell>
                  <TableCell>{c.target}</TableCell>
                  <TableCell>{c.dealType}</TableCell>
                  <TableCell>{c.banker}</TableCell>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>${c.value}M</TableCell>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{c.size}</TableCell>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{c.multiple}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </SectionCard>
  );
}
