import {
  faAngleDown,
  faArrowRight,
  faArrowTrendUp,
  faArrowUpRightFromSquare,
  faBriefcase,
  faBuilding,
  faBuildingMagnifyingGlass,
  faCalendar,
  faChartLine,
  faChevronDown,
  faCircleInfo,
  faCopy,
  faEnvelope,
  faFlag,
  faGlobe,
  faLayerGroup,
  faMagnifyingGlass,
  faMicroscope,
  faMoneyBill,
  faNewspaper,
  faPlus,
  faMinus,
  faGrid2Plus,
  faShareNodes,
  faSparkles,
  faTag,
  faThumbtack,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Skeleton,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  styled,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { appLogos, partnerLogos } from '~/assets/app-logos';
import {
  LEADERSHIP,
  NEWS,
  OFFICES,
  PRODUCTS,
  RECENT_BRIEFS,
  SECTIONS,
  SIMILAR_COMPANIES,
  SUGGESTED,
  TARGET,
  fmtCurrency,
  type SectionDef,
} from '../data';

// ── Leaflet for the Locations map (CDN-loaded so no npm dep) ────────────────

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

function LocationsMap() {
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
      OFFICES.forEach((o) => {
        const cls = o.hq ? 'office-pin-hq' : 'office-pin-std';
        const icon = L.divIcon({
          html: `<div class="${cls}"></div>`,
          className: '',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        L.marker([o.lat, o.lng], { icon })
          .bindTooltip(o.label, { permanent: true, direction: 'right', offset: [10, 0], className: 'office-pin-label' })
          .addTo(map);
      });
      const bounds = L.latLngBounds(OFFICES.map((o) => [o.lat, o.lng]));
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
    <Box sx={{ position: 'relative', width: '100%', height: 360, borderRadius: 1, overflow: 'hidden', bgcolor: 'background.paper', isolation: 'isolate' }}>
      <Stack
        sx={{
          position: 'absolute', top: 12, right: 12, zIndex: 500,
          bgcolor: 'background.paper',
          borderRadius: '6px',
          boxShadow: '0 1px 3px rgba(25,25,25,0.12), 0 1px 2px rgba(25,25,25,0.08)',
          overflow: 'hidden',
        }}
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
        sx={(theme) => ({
          position: 'absolute', inset: 0, zIndex: 1,
          '& .office-pin-hq':  { width: 14, height: 14, borderRadius: '50%', border: '2px solid #FFFFFF', background: theme.palette.warning.main, boxShadow: '0 1px 3px rgba(0,0,0,0.25)' },
          '& .office-pin-std': { width: 14, height: 14, borderRadius: '50%', border: '2px solid #FFFFFF', background: theme.palette.text.primary, boxShadow: '0 1px 3px rgba(0,0,0,0.25)' },
          '& .leaflet-tooltip.office-pin-label': {
            background: theme.palette.background.paper, border: 'none', borderRadius: '4px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.12)', fontFamily: '"Figtree", sans-serif',
            fontSize: 11, fontWeight: 400, color: theme.palette.text.primary, padding: '3px 8px',
          },
          '& .leaflet-tooltip.office-pin-label::before': { display: 'none' },
        })}
      />
    </Box>
  );
}

// ── Card wrappers ──────────────────────────────────────────────────────────

const SectionCard = styled(Box)(({ theme }) => ({
  background: theme.palette.mode === 'dark' ? theme.palette.background.paper : '#FAFAF7',
  borderRadius: 8,
  padding: '24px 28px',
  marginBottom: 16,
  scrollMarginTop: 80,
}));

const SourceChip = ({ source }: { source: 'grata' | 'blueflame' }) => {
  const isBlueflame = source === 'blueflame';
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.75}
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: '999px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        height: 22,
      }}
    >
      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: isBlueflame ? 'info.main' : 'success.main' }} />
      <Typography sx={{ fontSize: 11, color: 'text.secondary', letterSpacing: '0.3px' }}>
        {isBlueflame ? 'Blueflame AI' : 'Grata'}
      </Typography>
    </Stack>
  );
};

const SectionHeader = ({ title, actions }: { title: string; actions?: React.ReactNode; anchor?: string }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2.5 }}>
    <Typography variant="h5" sx={{ fontSize: 22, fontWeight: 400, lineHeight: 1.2, color: 'text.primary' }}>
      {title}
    </Typography>
    {actions}
  </Stack>
);

// ── Main component ────────────────────────────────────────────────────────

type Phase = 'empty' | 'researching' | 'brief';

export default function CompanyResearch() {
  const [phase, setPhase] = useState<Phase>('empty');
  const [query, setQuery] = useState('');
  const [loaded, setLoaded] = useState<Set<SectionDef['id']>>(new Set());
  const [activeAnchor, setActiveAnchor] = useState<SectionDef['id']>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const showToast = (msg: string) => setToast(msg);

  // Progressive section loading
  useEffect(() => {
    if (phase !== 'researching' && phase !== 'brief') return;
    setLoaded(new Set());
    const timers: number[] = [];
    SECTIONS.forEach((s) => {
      timers.push(window.setTimeout(() => {
        setLoaded((cur) => new Set(cur).add(s.id));
      }, s.loadAt));
    });
    timers.push(window.setTimeout(() => setPhase('brief'), 600));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase === 'researching']);

  // Scroll spy for the pill nav
  useEffect(() => {
    if (phase === 'empty') return;
    const onScroll = () => {
      const scroller = findScroller();
      const lineY = 240;
      let nextActive: SectionDef['id'] = 'overview';
      for (const s of SECTIONS) {
        const el = document.getElementById(`anchor-${s.id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= lineY) nextActive = s.id;
      }
      setActiveAnchor(nextActive);
      // last-section snap when near bottom
      if (scroller === window) {
        if (window.scrollY + window.innerHeight >= document.body.scrollHeight - 4) {
          setActiveAnchor(SECTIONS[SECTIONS.length - 1].id);
        }
      } else {
        const sc = scroller as HTMLElement;
        if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) {
          setActiveAnchor(SECTIONS[SECTIONS.length - 1].id);
        }
      }
    };
    const scroller = findScroller();
    scroller.addEventListener('scroll', onScroll as EventListener, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll as EventListener);
  }, [phase]);

  const findScroller = (): HTMLElement | Window => {
    let el: HTMLElement | null = briefRef.current;
    while (el) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') return el;
      el = el.parentElement;
    }
    return window;
  };

  const jumpTo = (id: SectionDef['id']) => {
    setActiveAnchor(id);
    const el = document.getElementById(`anchor-${id}`);
    if (!el) return;
    const scroller = findScroller();
    if (scroller === window) {
      const y = el.getBoundingClientRect().top + window.scrollY - 220;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      const sc = scroller as HTMLElement;
      const y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 220;
      sc.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const submitResearch = (input?: string) => {
    const q = (input ?? query).trim();
    if (!q) return;
    setPhase('researching');
  };

  if (phase === 'empty') {
    return (
      <>
        <EmptyState
          query={query}
          onQuery={setQuery}
          onSubmit={() => submitResearch()}
          onTargetClick={(name) => { setQuery(name); submitResearch(name); }}
        />
        <Snackbar
          open={!!toast}
          autoHideDuration={2400}
          onClose={() => setToast(null)}
          message={toast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        />
      </>
    );
  }

  return (
    <Box ref={briefRef} sx={{ fontFamily: '"Figtree", sans-serif', minHeight: '100%', bgcolor: 'background.default', px: 3, pb: 3 }}>
      {/* Sticky: 24px top spacer + Datasite app header + breadcrumb + company name + Track in Pipeline + tabs */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          bgcolor: 'background.default',
          borderBottom: '1px solid',
          borderColor: 'divider',
          pt: 3,
        }}
      >
        <BriefContentHeader />
        <BriefCompanyHeader onShowToast={showToast} onNewSearch={() => { setPhase('empty'); setQuery(''); }} />
        <BriefTabs activeAnchor={activeAnchor} loaded={loaded} onChange={jumpTo} />
      </Box>

      {/* Brief body — edge-to-edge inside the 24px content container */}
      <Box sx={{ pt: 3 }}>
        {SECTIONS.map((s) => (
          <Box key={s.id} id={`anchor-${s.id}`} sx={{ scrollMarginTop: 220 }}>
            {loaded.has(s.id) ? (
              <SectionContent section={s} onShowToast={showToast} />
            ) : (
              <SectionSkeleton section={s} />
            )}
          </Box>
        ))}

        {/* Footer attribution + secure-processing notice */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Stack direction="row" alignItems="center" gap={1}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Powered by</Typography>
            <PoweredByLogos />
          </Stack>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            All data processed securely. No customer data leaves the Datasite tenant.
          </Typography>
        </Stack>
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

// ── Empty state ────────────────────────────────────────────────────────────

function EmptyState({ query, onQuery, onSubmit, onTargetClick }: {
  query: string;
  onQuery: (v: string) => void;
  onSubmit: () => void;
  onTargetClick: (name: string) => void;
}) {
  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default', px: 3, py: 3 }}>
      <BriefContentHeader />

      {/* Top-left credits + tools toolbar */}
      <Box sx={{ pt: 2 }}>
        <CreditsStrip />
      </Box>

      {/* Centered search — Figma node 803:13683 */}
      <Box
        sx={{
          mt: 2,
          mb: 3,
          bgcolor: 'background.paper',
          borderRadius: '8px',
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Stack gap={3} alignItems="stretch" sx={{ width: '100%', maxWidth: 600 }}>
          <Typography
            sx={{
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.235,
              letterSpacing: '0.25px',
              color: 'text.primary',
              textAlign: 'center',
            }}
          >
            Research any company in 60 seconds
          </Typography>

          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 400,
              lineHeight: 1.5,
              letterSpacing: '0.15px',
              color: 'text.secondary',
              textAlign: 'center',
            }}
          >
            Enter a company URL or domain to generate an analyst-quality brief — business model, financials, leadership, funding, competitors, and recent news.
          </Typography>

          <Stack direction="row" gap={1} alignItems="center">
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'rgba(31, 34, 39, 0.23)',
                borderRadius: '8px',
                px: '12px',
                py: '8px',
                '&:focus-within': { borderColor: 'primary.main' },
              }}
            >
              <Box sx={{ pr: '8px', display: 'flex', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 16, opacity: 0.6 }} />
              </Box>
              <Box
                component="input"
                value={query}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onQuery(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') onSubmit(); }}
                placeholder="Enter a company URL"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontFamily: 'inherit',
                  fontSize: 16,
                  lineHeight: '24px',
                  letterSpacing: '0.15px',
                  color: 'text.primary',
                  '&::placeholder': { color: 'text.secondary', opacity: 1 },
                }}
              />
            </Box>
            <Button
              variant="contained"
              onClick={onSubmit}
              sx={{
                px: 2,
                py: '6px',
                borderRadius: '8px',
                fontSize: 14,
                fontWeight: 500,
                lineHeight: '24px',
                letterSpacing: '0.4px',
                textTransform: 'capitalize',
                whiteSpace: 'nowrap',
              }}
            >
              Search
            </Button>
          </Stack>

          <Stack direction="row" alignItems="center" gap={1} justifyContent="center">
            <Typography sx={{ fontSize: 12, fontWeight: 400, lineHeight: 1.66, letterSpacing: '0.4px', color: 'text.primary' }}>
              Powered by
            </Typography>
            <Chip
              sx={{
                height: 24,
                bgcolor: 'background.defaultAlt',
                borderRadius: '100px',
                px: '4px',
                '& .MuiChip-icon': { ml: '6px', mr: 0, width: 14, height: 14 },
                '& .MuiChip-label': { px: '6px' },
              }}
              icon={
                partnerLogos.grata ? (
                  <Box component="img" src={partnerLogos.grata} alt="Grata" sx={{ width: 14, height: 14 }} />
                ) : (
                  <Box sx={{ width: 14, height: 14, bgcolor: 'action.hover', borderRadius: '2px' }} />
                )
              }
              label={
                <Typography sx={{ fontSize: 13, fontWeight: 400, lineHeight: '18px', letterSpacing: '0.16px', color: 'text.primary' }}>
                  Grata
                </Typography>
              }
            />
          </Stack>
        </Stack>
      </Box>

      {/* Recent briefs (left) + Suggested for you (right) */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' },
          gap: 3,
          maxWidth: 1200,
          mx: 'auto',
          pt: 3,
        }}
      >
        <RecentBriefsBlock items={RECENT_BRIEFS} onClick={(b) => onTargetClick(b.name)} />
        <SuggestedBlock items={SUGGESTED} onClick={(s) => onTargetClick(s.name)} />
      </Box>
    </Box>
  );
}

// ── Credits + More M&A Tools (top-left toolbar) ───────────────────────────
// Matches Figma node 121:8633 in Market Mapper file: pill-style Chip with
// CircularProgress ring + medium-weight button with grid-2-plus / angle-down.

function CreditsStrip() {
  return (
    <Stack direction="row" alignItems="center" gap="17px">
      <Tooltip title="10 credits reset on 1 Apr" placement="bottom-start" arrow>
        <Chip
          sx={{
            height: 24,
            bgcolor: 'action.hover',
            borderRadius: '100px',
            px: '4px',
            '& .MuiChip-icon': {
              display: 'inline-grid',
              placeItems: 'center',
              width: 14,
              height: 14,
              ml: '4px',
              mr: 0,
            },
            '& .MuiChip-label': { px: '6px' },
          }}
          icon={
            <Box component="span" sx={{ position: 'relative', width: 14, height: 14, display: 'inline-block' }}>
              <CircularProgress
                variant="determinate"
                value={100}
                size={14}
                thickness={5}
                sx={{ color: 'action.disabledBackground', position: 'absolute', top: 0, left: 0 }}
              />
              <CircularProgress
                variant="determinate"
                value={40}
                size={14}
                thickness={5}
                sx={{ color: 'primary.main', position: 'absolute', top: 0, left: 0 }}
              />
            </Box>
          }
          label={
            <Typography sx={{ fontSize: 13, fontWeight: 400, lineHeight: '18px', letterSpacing: '0.16px', color: 'text.primary' }}>
              4 searches remaining
            </Typography>
          }
        />
      </Tooltip>
      <Button
        startIcon={<FontAwesomeIcon icon={faGrid2Plus} style={{ fontSize: 16 }} />}
        endIcon={<FontAwesomeIcon icon={faAngleDown} style={{ fontSize: 16 }} />}
        sx={{
          px: 1,
          py: 0.75,
          borderRadius: '8px',
          textTransform: 'capitalize',
          color: 'secondary.main',
          fontWeight: 500,
          fontSize: 14,
          lineHeight: '24px',
          letterSpacing: '0.4px',
          whiteSpace: 'nowrap',
          gap: 1,
        }}
      >
        More M&A Tools
      </Button>
    </Stack>
  );
}

// ── Recent briefs ─────────────────────────────────────────────────────────

function RecentBriefsBlock({ items, onClick }: { items: typeof RECENT_BRIEFS; onClick: (b: typeof RECENT_BRIEFS[number]) => void }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary', mb: 1.5 }}>Recent briefs</Typography>
      <Stack gap={1}>
        {items.map((b) => (
          <Box
            key={b.name}
            component="button"
            onClick={() => onClick(b)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              width: '100%',
              px: 1.5, py: 1.25,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.paper',
              cursor: 'pointer',
              fontFamily: 'inherit',
              textAlign: 'left',
              WebkitAppearance: 'none',
              transition: 'border-color 150ms',
              '&:hover': { borderColor: 'text.secondary' },
            }}
          >
            <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'action.hover', color: 'text.primary', fontSize: 13, fontWeight: 500 }}>
              {b.initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {b.name}
              </Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                {b.category} · {b.stage}
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" gap={1} sx={{ flexShrink: 0 }}>
              <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{b.generated}</Typography>
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11, opacity: 0.4 }} />
            </Stack>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

// ── Suggested for you ─────────────────────────────────────────────────────

function SuggestedBlock({ items, onClick }: { items: typeof SUGGESTED; onClick: (s: typeof SUGGESTED[number]) => void }) {
  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1.5 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.primary' }}>Suggested for you</Typography>
        <Chip
          size="small"
          label="From Pipeline"
          sx={{
            height: 22,
            fontSize: 11,
            fontWeight: 500,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.secondary',
          }}
        />
      </Stack>
      <Stack gap={1}>
        {items.map((s) => (
          <Box
            key={s.name}
            component="button"
            onClick={() => onClick(s)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              width: '100%',
              px: 1.5, py: 1.25,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.paper',
              cursor: 'pointer',
              fontFamily: 'inherit',
              textAlign: 'left',
              WebkitAppearance: 'none',
              transition: 'border-color 150ms',
              '&:hover': { borderColor: 'text.secondary' },
            }}
          >
            <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'action.hover', color: 'text.primary', fontSize: 13, fontWeight: 500 }}>
              {s.initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.name}
              </Typography>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.reason}
              </Typography>
            </Box>
            <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11, opacity: 0.4 }} />
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

// ── App-style page header (matches Market Mapper Figma) ────────────────────
// Parent provides 24px horizontal padding so the bottom divider stays inset
// from the canvas edges.

function BriefContentHeader() {
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ px: 0, pt: 0, pb: '16px', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}
    >
      <Stack direction="row" alignItems="center" gap={1}>
        <Box sx={{ width: 30, height: 30, borderRadius: '4px', bgcolor: 'rgba(195, 195, 244, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FontAwesomeIcon icon={faBuildingMagnifyingGlass} style={{ fontSize: 14, color: '#3F3F8E' }} />
        </Box>
        <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
          Company Research
        </Typography>
      </Stack>
      <Stack direction="row" gap={1} alignItems="center">
        <Button size="small" startIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13 }} />} sx={{ textTransform: 'capitalize', color: 'text.secondary' }}>
          Learn More
        </Button>
        <Button size="small" startIcon={<FontAwesomeIcon icon={faThumbtack} style={{ fontSize: 13 }} />} sx={{ textTransform: 'capitalize', color: 'text.secondary' }}>
          Pin to navigation
        </Button>
        <Button size="small" startIcon={<FontAwesomeIcon icon={faShareNodes} style={{ fontSize: 13 }} />} sx={{ textTransform: 'capitalize', color: 'text.secondary' }}>
          Share
        </Button>
      </Stack>
    </Stack>
  );
}

// ── Brief header (post-search) ─────────────────────────────────────────────

function BriefCompanyHeader({ onShowToast, onNewSearch }: { onShowToast: (m: string) => void; onNewSearch: () => void }) {
  return (
    <Box sx={{ pt: 3, pb: 2 }}>
      {/* Breadcrumb */}
      <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1 }}>
        <Box
          component="button"
          onClick={onNewSearch}
          sx={{
            display: 'flex', alignItems: 'center', gap: 0.75,
            fontSize: 12, color: 'text.secondary',
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontFamily: 'inherit', p: 0,
            '&:hover': { color: 'text.primary' },
          }}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 11 }} />
          New search
        </Box>
        <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>/</Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{TARGET.name}</Typography>
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={3}>
        <Typography sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.334, color: 'text.primary' }}>
          {TARGET.name}
        </Typography>
        <Button
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faLayerGroup} style={{ fontSize: 13 }} />}
          onClick={() => onShowToast('Tracked in Pipeline')}
          sx={{ textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          Track in Pipeline
        </Button>
      </Stack>
    </Box>
  );
}

// ── Brief tabs (replaces the pill nav) ────────────────────────────────────

function BriefTabs({ activeAnchor, loaded, onChange }: {
  activeAnchor: SectionDef['id'];
  loaded: Set<SectionDef['id']>;
  onChange: (id: SectionDef['id']) => void;
}) {
  return (
    <Tabs
      value={activeAnchor}
      onChange={(_, v) => onChange(v)}
      variant="scrollable"
      scrollButtons="auto"
      sx={{
        minHeight: 44,
        '& .MuiTab-root': {
          minHeight: 44,
          fontSize: 14,
          textTransform: 'none',
          letterSpacing: '0.4px',
          px: 1.5,
        },
      }}
    >
      {SECTIONS.map((s) => {
        const isLoaded = loaded.has(s.id);
        return (
          <Tab
            key={s.id}
            value={s.id}
            disabled={!isLoaded}
            label={
              <Stack direction="row" alignItems="center" gap={0.75}>
                {!isLoaded && <CircularProgress size={10} thickness={5} sx={{ color: 'text.disabled' }} />}
                <Box component="span">{s.label}</Box>
              </Stack>
            }
          />
        );
      })}
    </Tabs>
  );
}

// ── Section skeleton ──────────────────────────────────────────────────────

function SectionSkeleton({ section }: { section: SectionDef }) {
  return (
    <SectionCard>
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ mb: 2.5 }}>
        <Skeleton variant="text" sx={{ fontSize: 22, width: 160 }} />
        <Skeleton variant="rounded" sx={{ width: 70, height: 22, borderRadius: 999 }} />
      </Stack>
      {section.id === 'overview' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 3 }}>
          <Stack gap={1}>
            {[100, 96, 92, 100, 88, 70].map((w, i) => <Skeleton key={i} variant="text" sx={{ width: `${w}%`, fontSize: 14 }} />)}
          </Stack>
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 1 }} />
        </Box>
      )}
      {section.id === 'market-analysis' && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.25, mb: 2 }}>
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="rectangular" height={60} sx={{ borderRadius: 1 }} />)}
          </Box>
          <Stack gap={0.75}>{[100, 92, 96, 78, 88].map((w, i) => <Skeleton key={i} variant="text" sx={{ width: `${w}%`, fontSize: 14 }} />)}</Stack>
        </>
      )}
      {section.id === 'financials' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.25 }}>
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} variant="rectangular" height={84} sx={{ borderRadius: 1 }} />)}
        </Box>
      )}
      {section.id === 'leadership' && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1.25 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Stack key={i} gap={1.5} alignItems="center" sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Skeleton variant="circular" width={56} height={56} />
              <Skeleton variant="text" sx={{ width: '80%', fontSize: 14 }} />
              <Skeleton variant="text" sx={{ width: '60%', fontSize: 12 }} />
            </Stack>
          ))}
        </Box>
      )}
      {section.id === 'competitors' && (
        <>
          <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 1, mb: 2 }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1.5 }}>
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="rectangular" height={200} sx={{ borderRadius: 1 }} />)}
          </Box>
        </>
      )}
      {section.id === 'news' && (
        <Stack gap={1.25}>{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} variant="rectangular" height={64} sx={{ borderRadius: 1 }} />)}</Stack>
      )}
    </SectionCard>
  );
}

// ── Section dispatcher ─────────────────────────────────────────────────────

function SectionContent({ section, onShowToast }: { section: SectionDef; onShowToast: (m: string) => void }) {
  switch (section.id) {
    case 'overview':        return <OverviewSection onShowToast={onShowToast} />;
    case 'market-analysis': return <MarketAnalysisSection onShowToast={onShowToast} />;
    case 'financials':      return <FinancialsSection onShowToast={onShowToast} />;
    case 'leadership':      return <LeadershipSection onShowToast={onShowToast} />;
    case 'competitors':     return <CompetitorsSection onShowToast={onShowToast} />;
    case 'news':            return <NewsSection onShowToast={onShowToast} />;
    default:                return null;
  }
}

// ── Overview ───────────────────────────────────────────────────────────────

function OverviewSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <SectionCard>
      <SectionHeader
        title="Overview"
        anchor="overview"
        actions={
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 12 }} />} onClick={() => onShowToast('Overview copied to clipboard')} sx={{ textTransform: 'none' }}>
            Copy
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Left: About + Products & Services */}
        <Stack gap={2.5}>
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
              About
            </Typography>
            <Typography
              sx={{
                fontSize: 14, fontWeight: 300, lineHeight: 1.65, color: 'text.primary',
                ...(expanded ? {} : { display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }),
              }}
            >
              {TARGET.description}
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => setExpanded((v) => !v)}
              sx={{ mt: 0.5, ml: -1, textTransform: 'none', fontSize: 13, color: 'text.primary' }}
              endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />}
            >
              {expanded ? 'See less' : 'See more'}
            </Button>
          </Box>

          {/* Products & Services */}
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
              Products & Services
            </Typography>
            <Stack gap={1}>
              {PRODUCTS.map((p) => (
                <Box key={p.name} sx={{ p: 1.5, bgcolor: 'background.paper', borderRadius: 1 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', mb: 0.5 }}>{p.name}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.45 }}>{p.description}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Stack>

        {/* Right: Locations map + offices */}
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
            Locations
          </Typography>
          <LocationsMap />
          <Stack
            divider={<Box sx={{ height: '1px', bgcolor: 'divider' }} />}
            sx={{ mt: 1, bgcolor: 'background.paper', borderRadius: 1, px: 1.5 }}
          >
            {OFFICES.map((o) => (
              <Stack key={o.label} direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 1.25 }}>
                <Stack direction="row" alignItems="center" gap={1.25}>
                  <Box sx={(theme) => ({
                    width: 8, height: 8, borderRadius: '50%',
                    bgcolor: o.hq ? theme.palette.warning.main : theme.palette.text.primary,
                  })} />
                  <Typography sx={{ fontSize: 13, fontWeight: o.hq ? 500 : 400, color: 'text.primary' }}>
                    {o.label}
                  </Typography>
                  {o.hq && (
                    <Chip
                      size="small"
                      label="HQ"
                      sx={{ height: 18, fontSize: 10, fontWeight: 500, bgcolor: 'warning.main', color: 'common.white' }}
                    />
                  )}
                </Stack>
                <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{o.type}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>
    </SectionCard>
  );
}

// ── Market Analysis ───────────────────────────────────────────────────────

function MarketAnalysisSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard>
      <SectionHeader
        title="Market analysis"
        anchor="market-analysis"
        actions={
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 12 }} />} onClick={() => onShowToast('Market analysis copied')} sx={{ textTransform: 'none' }}>
            Copy
          </Button>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 1.25, mb: 2.5 }}>
        <MarketStat label="TAM" value={TARGET.marketAnalysis.tam} />
        <MarketStat label="Market growth" value={TARGET.marketAnalysis.cagr} sub="CAGR" />
        <MarketStat label="Est. share" value={TARGET.marketAnalysis.share} />
        <MarketStat label="Category" value={TARGET.marketAnalysis.maturity} />
      </Box>

      <Typography sx={{ fontSize: 14, color: 'text.primary', fontWeight: 300, lineHeight: 1.65 }}>
        {TARGET.marketAnalysis.narrative}
      </Typography>

      <UpgradeCTA
        icon={faChartLine}
        title="Go deeper with Blueflame Research"
        description="Run a full analyst-quality research report on Acme Technologies — buyer universe, valuation framework, comparable transactions."
        ctaLabel="Open Blueflame Research"
        onClick={() => {}}
      />
    </SectionCard>
  );
}

function MarketStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Box>
      <Typography sx={{ fontSize: 11, color: 'text.secondary', letterSpacing: '0.4px', textTransform: 'uppercase', mb: 0.5 }}>{label}</Typography>
      <Typography sx={{ fontSize: 18, fontWeight: 500, color: 'text.primary', lineHeight: 1.2 }}>{value}</Typography>
      {sub && <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: 0.25 }}>{sub}</Typography>}
    </Box>
  );
}

// ── Financials ────────────────────────────────────────────────────────────

function FinancialsSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  const items = [
    { label: 'Est. Revenue',   value: TARGET.estRevenue,                   icon: faMoneyBill, source: 'grata' as const },
    { label: 'Employees',      value: TARGET.employees.toLocaleString(),   icon: faUsers,     source: 'grata' as const },
    { label: 'Employee growth', value: `+${TARGET.empGrowth}% (1y)`,       icon: faArrowTrendUp, source: 'grata' as const, positive: true },
    { label: 'Funding stage',  value: TARGET.fundingStage,                 icon: faLayerGroup, source: 'grata' as const },
    { label: 'Total funding',  value: fmtCurrency(TARGET.totalFunding),    icon: faMoneyBill, source: 'grata' as const },
    { label: 'Ownership',      value: TARGET.ownership,                    icon: faBriefcase, source: 'grata' as const },
    { label: 'Business model', value: TARGET.businessModel,                icon: faTag,       source: 'grata' as const },
    { label: 'End customer',   value: TARGET.endCustomer,                  icon: faBuilding,  source: 'grata' as const },
    { label: 'Industry code',  value: TARGET.industryCode,                 icon: faTag,       source: 'grata' as const },
  ];
  return (
    <SectionCard>
      <SectionHeader
        title="Financials"
        anchor="financials"
        actions={
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 12 }} />} onClick={() => onShowToast('Financials copied')} sx={{ textTransform: 'none' }}>
            Copy
          </Button>
        }
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 1.25 }}>
        {items.map((it) => (
          <Box key={it.label} sx={{ p: 1.75, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Box sx={{ width: 28, height: 28, borderRadius: 1, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', mb: 1.5 }}>
              <FontAwesomeIcon icon={it.icon} style={{ fontSize: 13 }} />
            </Box>
            <Typography sx={{ fontSize: 11, color: 'text.secondary', letterSpacing: '0.4px', textTransform: 'uppercase', mb: 0.5 }}>{it.label}</Typography>
            <Typography
              sx={(theme) => ({
                fontSize: 15,
                fontWeight: 500,
                color: it.positive ? theme.palette.success.main : theme.palette.text.primary,
              })}
            >
              {it.value}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Top similar companies — moved here from Competitors so Competitors stays focused on market position */}
      <Box sx={{ mt: 3 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.secondary', mb: 1.5 }}>
          Top 3 similar companies
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.5 }}>
          {SIMILAR_COMPANIES.map((c) => (
            <Box key={c.name} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, display: 'flex', flexDirection: 'column' }}>
              <Stack direction="row" alignItems="center" gap={1.5} sx={{ mb: 1.25 }}>
                <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: 'action.hover', color: 'text.primary', fontSize: 13 }}>
                  {c.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                </Avatar>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary' }}>{c.name}</Typography>
              </Stack>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5, mb: 1.5 }}>
                {c.description}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, mt: 'auto' }}>
                {[
                  ['Revenue', c.revenue],
                  ['Employees', c.employees.toLocaleString()],
                  ['HQ', c.hq],
                  ['Stage', c.fundingStage],
                  ['Ownership', c.ownership],
                  ['Founded', String(c.founded)],
                ].map(([label, value]) => (
                  <Box key={label}>
                    <Typography sx={{ fontSize: 10, color: 'text.secondary', letterSpacing: '0.4px', textTransform: 'uppercase' }}>{label}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.primary' }}>{value}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <UpgradeCTA
        icon={faUsers}
        title={`See all similar companies like ${TARGET.name}`}
        description="Find lookalike companies ranked by similarity in the Similar Companies app."
        ctaLabel="Open Similar Companies"
        appLogo="similar-companies"
        onClick={() => {}}
      />
    </SectionCard>
  );
}

// ── Leadership ────────────────────────────────────────────────────────────

function LeadershipSection({ onShowToast: _onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard>
      <SectionHeader title="Leadership" anchor="leadership" />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' }, gap: 1.25 }}>
        {LEADERSHIP.map((m) => (
          <Box key={m.name} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Stack alignItems="center" gap={1.5}>
              <Avatar sx={{ width: 56, height: 56, bgcolor: 'action.hover', color: 'text.primary', fontSize: 16, fontWeight: 500 }}>
                {m.name.split(' ').map((w) => w[0]).join('')}
              </Avatar>
              <Box sx={{ textAlign: 'center', width: '100%', minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {m.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.4 }}>{m.title}</Typography>
              </Box>
              <Stack direction="row" gap={0.5}>
                <Tooltip title="LinkedIn" arrow>
                  <IconButton size="small" component="a" href={m.linkedinUrl} target="_blank" rel="noopener" sx={{ width: 28, height: 28, color: 'text.secondary' }}>
                    <Box component="svg" viewBox="0 0 24 24" sx={{ width: 13, height: 13 }} aria-hidden>
                      <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.76s.78-1.76 1.75-1.76 1.75.79 1.75 1.76-.78 1.76-1.75 1.76zM20 19h-3v-5.6c0-1.12-.83-2-1.78-2-1.13 0-1.92.85-1.92 2V19h-3V8h3v1.5c.5-.92 1.45-1.5 2.45-1.5 2.39 0 4.25 1.97 4.25 4.6V19z" fill="currentColor" />
                    </Box>
                  </IconButton>
                </Tooltip>
                <Tooltip title={m.email ?? 'Email not available'} arrow>
                  <span>
                    <IconButton
                      size="small"
                      disabled={!m.email}
                      component={m.email ? 'a' : 'button'}
                      href={m.email ? `mailto:${m.email}` : undefined}
                      sx={{ width: 28, height: 28, color: 'text.secondary' }}
                    >
                      <FontAwesomeIcon icon={faEnvelope} style={{ fontSize: 13 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}

// ── Competitors ───────────────────────────────────────────────────────────

function CompetitorsSection({ onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard>
      <SectionHeader title="Competitors" anchor="competitors" />

      <Typography sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.secondary', mb: 1 }}>
        Market position
      </Typography>
      <MarketMapPreview />

      <UpgradeCTA
        icon={faChartLine}
        title="Open the full market map in Market Mapper"
        description="Plot 1,200+ comparable companies by revenue, employees, stage, and ownership."
        ctaLabel="Open Market Mapper"
        appLogo="market-mapper"
        onClick={() => {}}
      />
    </SectionCard>
  );
}

// ── Market map preview (simplified scatter for Competitors) ────────────────

function MarketMapPreview() {
  // Pre-positioned dot layout (deterministic — same render every load).
  // x = revenue dimension (left → right), y = employees (bottom → top).
  const bg = [
    { x: 8, y: 78 }, { x: 14, y: 62 }, { x: 22, y: 50 }, { x: 18, y: 30 },
    { x: 28, y: 70 }, { x: 32, y: 42 }, { x: 36, y: 22 }, { x: 44, y: 55 },
    { x: 52, y: 38 }, { x: 58, y: 60 }, { x: 62, y: 25 }, { x: 70, y: 48 },
    { x: 74, y: 72 }, { x: 80, y: 35 }, { x: 86, y: 58 }, { x: 92, y: 28 },
    { x: 12, y: 18 }, { x: 26, y: 12 }, { x: 50, y: 80 }, { x: 66, y: 14 },
    { x: 82, y: 78 }, { x: 90, y: 50 }, { x: 6, y: 45 }, { x: 40, y: 8 },
  ];
  // 3 named similar companies.
  const labelled = [
    { name: 'Locus Robotics', x: 62, y: 75 },
    { name: 'Geek+',          x: 84, y: 88 },
    { name: '6 River',        x: 44, y: 42 },
  ];
  // Acme — highlighted.
  const target = { name: 'Acme Technologies', x: 36, y: 50 };

  return (
    <Box sx={(theme) => ({
      position: 'relative',
      width: '100%',
      height: 240,
      borderRadius: 1,
      bgcolor: 'background.paper',
      overflow: 'hidden',
      border: `1px solid ${theme.palette.divider}`,
    })}>
      {/* Grid axes */}
      <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 28, height: '1px', bgcolor: 'divider' }} />
      <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: 60, width: '1px', bgcolor: 'divider' }} />
      <Typography sx={{ position: 'absolute', bottom: 8, right: 12, fontSize: 10, color: 'text.secondary', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
        Revenue →
      </Typography>
      <Typography sx={{
        position: 'absolute', top: 12, left: 8, fontSize: 10, color: 'text.secondary',
        letterSpacing: '0.4px', textTransform: 'uppercase',
        transform: 'rotate(-90deg)', transformOrigin: 'left top',
      }}>
        Employees
      </Typography>

      {/* Background competitors */}
      {bg.map((d, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          left: `${d.x}%`, top: `${d.y}%`,
          width: 6, height: 6, borderRadius: '50%',
          bgcolor: 'text.disabled',
          opacity: 0.5,
          transform: 'translate(-50%, -50%)',
        }} />
      ))}

      {/* Labelled similars */}
      {labelled.map((d) => (
        <Box key={d.name} sx={{ position: 'absolute', left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)' }}>
          <Box sx={(theme) => ({
            width: 10, height: 10, borderRadius: '50%',
            bgcolor: theme.palette.text.primary,
            border: `2px solid ${theme.palette.background.paper}`,
          })} />
          <Typography sx={{
            position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
            fontSize: 10, color: 'text.primary', whiteSpace: 'nowrap',
            bgcolor: 'background.paper', px: 0.5, borderRadius: '2px',
          }}>
            {d.name}
          </Typography>
        </Box>
      ))}

      {/* Target — highlighted */}
      <Box sx={{ position: 'absolute', left: `${target.x}%`, top: `${target.y}%`, transform: 'translate(-50%, -50%)' }}>
        <Box sx={(theme) => ({
          width: 14, height: 14, borderRadius: '50%',
          bgcolor: theme.palette.warning.main,
          border: `2px solid ${theme.palette.background.paper}`,
          boxShadow: '0 0 0 4px rgba(255, 136, 24, 0.18)',
        })} />
        <Typography sx={{
          position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
          fontSize: 11, fontWeight: 600, color: 'warning.main', whiteSpace: 'nowrap',
          bgcolor: 'background.paper', px: 0.75, borderRadius: '2px',
        }}>
          {target.name}
        </Typography>
      </Box>
    </Box>
  );
}

// ── News ──────────────────────────────────────────────────────────────────

function NewsSection({ onShowToast: _onShowToast }: { onShowToast: (m: string) => void }) {
  return (
    <SectionCard>
      <SectionHeader title="News" anchor="news" />
      <Stack gap={1.25}>
        {NEWS.map((n) => (
          <Box key={n.headline} sx={{ p: 1.75, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 0.5 }}>
              <Chip
                size="small"
                label={n.source}
                sx={{ height: 20, fontSize: 11, bgcolor: 'action.hover', color: 'text.primary' }}
              />
              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{n.date}</Typography>
              {n.byline && (
                <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>· {n.byline}</Typography>
              )}
            </Stack>
            <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.primary', mb: 0.5 }}>
              {n.headline}
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', fontWeight: 300, lineHeight: 1.5 }}>
              {n.summary}
            </Typography>
          </Box>
        ))}
      </Stack>
    </SectionCard>
  );
}

// ── Upgrade CTA (per PRD 8.6.1) ───────────────────────────────────────────

function UpgradeCTA({ icon, title, description, ctaLabel, onClick, partner, appLogo }: {
  icon: typeof faChartLine;
  title: string;
  description: string;
  ctaLabel: string;
  onClick: () => void;
  partner?: 'grata';
  appLogo?: keyof typeof appLogos;
}) {
  const logoSrc = appLogo ? appLogos[appLogo] : null;
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      gap={2}
      sx={{
        mt: 3,
        py: 2,
        px: 2,
        borderRadius: 1,
        bgcolor: 'background.paper',
        border: '1px dashed',
        borderColor: 'divider',
      }}
    >
      <Stack direction="row" alignItems="center" gap={1.5} sx={{ minWidth: 0 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: 1, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary', flexShrink: 0 }}>
          {logoSrc ? (
            <Box component="img" src={logoSrc} alt={appLogo} sx={{ width: 22, height: 22 }} />
          ) : partner === 'grata' && partnerLogos.grata ? (
            <Box component="img" src={partnerLogos.grata} alt="Grata" sx={{ width: 22, height: 22 }} />
          ) : (
            <FontAwesomeIcon icon={icon} style={{ fontSize: 14 }} />
          )}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary' }}>{title}</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}>{description}</Typography>
        </Box>
      </Stack>
      <Button variant="outlined" size="small" onClick={onClick} sx={{ textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0 }} endIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} style={{ fontSize: 11 }} />}>
        {ctaLabel}
      </Button>
    </Stack>
  );
}

// ── Powered-by logos ──────────────────────────────────────────────────────

function PoweredByLogos() {
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      {partnerLogos.grata && (
        <Stack direction="row" alignItems="center" gap={0.5}>
          <Box component="img" src={partnerLogos.grata} alt="Grata" sx={{ width: 14, height: 14 }} />
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.primary' }}>Grata</Typography>
        </Stack>
      )}
      <Typography sx={{ fontSize: 12, color: 'text.disabled' }}>+</Typography>
      {partnerLogos.blueflame && (
        <Stack direction="row" alignItems="center" gap={0.5}>
          <Box component="img" src={partnerLogos.blueflame} alt="Blueflame AI" sx={{ width: 14, height: 14 }} />
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.primary' }}>Blueflame AI</Typography>
        </Stack>
      )}
    </Stack>
  );
}

