import { useState, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse, faGrid2, faFolder, faTableColumns, faBagShopping, faFileLines,
  faBell, faCircleQuestion, faMessage,
  faMagnifyingGlass, faChevronDown, faArrowUpLong, faArrowDownLong,
  faPlus, faEllipsisVertical, faBolt,
  faUsers, faPenToSquare, faClone, faBoxArchive, faChartSimple,
  faClipboardList, faShield, faHeart, faSignal,
} from '@fortawesome/pro-light-svg-icons';
import { moondust, amber, citrine, emerald, topaz, amethyst } from '~/theme/halo/theme';

// ─────────────────────────────────────────────────────────────────────────────
// Datasite logomark
// ─────────────────────────────────────────────────────────────────────────────
function DatasiteLogoMark({ size = 28, color = '#0D0D0D' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M28.75 11H28.721H28.6556H28.5249H28.2635H27.7406H26.6948H24.6034C24.4434 11 24.2902 10.9364 24.177 10.8236C24.0637 10.7104 24.0005 10.5572 24.0005 10.3972L24.0003 6.21424C24.0003 6.09607 23.9042 6 23.786 6H10.2143C10.0961 6 10 6.09607 10 6.21424V10.7858C10 10.9039 10.0961 11 10.2143 11H23.396C23.5563 11 23.7099 11.0626 23.8231 11.1762C23.9363 11.2894 24.0003 11.4433 24.0003 11.6033V24.4169C24.0003 24.5715 23.9388 24.72 23.8296 24.8293C23.7203 24.9386 23.5717 25 23.417 25H10.2146C10.0964 25 10.0003 25.0961 10.0003 25.2142L10 29.7857C10 29.9039 10.0961 30 10.2143 30H23.786C23.9042 30 24.0003 29.9039 24.0003 29.7857V25.6234C24.0003 25.4581 24.066 25.2996 24.1828 25.1824C24.2996 25.0653 24.4581 25 24.6235 25H28.7857C28.9039 25 29 24.9039 29 24.7857V11.2133C29 11.0952 28.9042 11 28.786 11H28.75Z" fill={color} />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const TOP_H     = 52;
const LEFT_W    = 56;
const TOOLBAR_H = 52;

// Halo monochromatic primaries (from haloTheme palette.primary)
const P_MAIN = moondust[700]; // #4E4E4D
const P_DARK = moondust[900]; // #191919

const C = {
  surface:   moondust[50],
  border:    moondust[200],
  borderStr: moondust[300],
  white:     '#ffffff',
  textPri:   moondust[900],
  textSec:   moondust[500],
  textTer:   moondust[400],
  hover:     'rgba(25,25,25,0.04)',
  active:    'rgba(25,25,25,0.08)',
} as const;

const APP_STYLE = {
  Prepare:   { bg: citrine[50],  iconColor: citrine[700],  dot: citrine[400]   },
  Diligence: { bg: topaz[50],    iconColor: topaz[700],    dot: topaz[400]     },
  Acquire:   { bg: emerald[50],  iconColor: emerald[700],  dot: emerald[400]   },
  Outreach:  { bg: amethyst[50], iconColor: amethyst[700], dot: amethyst[400]  },
} as const;

// Status chip colours use Halo gemstone tokens
const CHIP_COLOR = {
  new:      { bg: emerald[50],  text: emerald[700],  border: emerald[200]  },
  closed:   { bg: amber[50],    text: amber[700],    border: amber[200]    },
  archived: { bg: amethyst[50], text: amethyst[700], border: amethyst[200] },
  free:     { bg: topaz[50],    text: topaz[700],    border: topaz[200]    },
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
type AppType  = 'Prepare' | 'Diligence' | 'Acquire' | 'Outreach';
type ChipType = 'new' | 'closed' | 'archived' | 'free';

interface Project {
  id: number;
  app: AppType;
  name: string;
  meta: string;
  chips: ChipType[];
  section: 'recent' | 'older';
}

const PROJECTS: Project[] = [
  { id: 1, app: 'Prepare',   name: 'Apex Renewables — Series B',              meta: 'Never logged in · Pre-launch',                              chips: ['new', 'free'],      section: 'recent' },
  { id: 2, app: 'Diligence', name: 'NovaTech Acquisition — Project Falcon',   meta: 'Last accessed: Today · Active diligence · 142 users',       chips: ['new'],              section: 'recent' },
  { id: 3, app: 'Prepare',   name: 'Greenvalley Infrastructure Fund III',     meta: 'Last accessed: Yesterday · Pre-launch',                     chips: ['new', 'free'],      section: 'recent' },
  { id: 4, app: 'Outreach',  name: 'Orion Capital — Strategic Buyer Process', meta: 'Last accessed: 3 days ago · Marketing phase · 68 contacts', chips: ['new'],              section: 'recent' },
  { id: 5, app: 'Diligence', name: 'Harborview Biotech — Project Tide',       meta: 'Last accessed: 1 week ago · Suspended',                     chips: ['closed'],           section: 'recent' },
  { id: 6, app: 'Acquire',   name: 'Clearstone Medtech — Buy-side Advisory',  meta: 'Last accessed: 6 weeks ago · Suspended',                    chips: ['archived'],         section: 'older'  },
  { id: 7, app: 'Prepare',   name: 'Meridian Brands — Carve-out Preparation', meta: 'Never logged in',                                           chips: ['archived', 'free'], section: 'older'  },
  { id: 8, app: 'Diligence', name: 'Westport Partners — Secondary Sale',      meta: 'Last accessed: 3 months ago · Pre-launch',                  chips: ['archived'],         section: 'older'  },
];

const APP_ICONS: Record<AppType, typeof faClipboardList> = {
  Prepare:   faClipboardList,
  Diligence: faShield,
  Acquire:   faHeart,
  Outreach:  faSignal,
};

const APP_LABELS: Record<AppType, string> = {
  Prepare:   'Datasite Prepare',
  Diligence: 'Datasite Diligence',
  Acquire:   'Datasite Acquire',
  Outreach:  'Datasite Outreach',
};

const APP_DESC: Record<AppType, string> = {
  Prepare:   'Organise & prepare your deal',
  Diligence: 'Run secure due diligence',
  Acquire:   'Manage acquisitions',
  Outreach:  'Engage buyers & investors',
};

const FILTERS: Array<{ label: string; app?: AppType }> = [
  { label: 'All' },
  { label: 'Prepare',   app: 'Prepare'   },
  { label: 'Diligence', app: 'Diligence' },
  { label: 'Acquire',   app: 'Acquire'   },
  { label: 'Outreach',  app: 'Outreach'  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
function NavIconBtn({ icon, active, badge }: { icon: any; active?: boolean; badge?: boolean }) {
  return (
    <Box sx={{
      width: 40, height: 40, borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: active ? P_MAIN : C.textTer, bgcolor: active ? C.active : 'transparent',
      cursor: 'default', position: 'relative', mx: 'auto',
      '&:hover': { bgcolor: C.hover, color: active ? P_MAIN : C.textPri },
    }}>
      <FontAwesomeIcon icon={icon} style={{ width: 17, height: 17 }} />
      {badge && (
        <Box sx={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, borderRadius: '50%', bgcolor: P_MAIN, border: '2px solid white' }} />
      )}
    </Box>
  );
}

function AppAvatar({ app }: { app: AppType }) {
  const s = APP_STYLE[app];
  return (
    <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <FontAwesomeIcon icon={APP_ICONS[app]} style={{ width: 24, height: 24, color: s.iconColor }} />
    </Box>
  );
}

function StatusChip({ type }: { type: ChipType }) {
  const s = CHIP_COLOR[type];
  const label = { new: 'New', closed: 'Closed', archived: 'Archived', free: 'Free' }[type];
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        height: 20, fontSize: 10, fontWeight: 600, letterSpacing: '0.04em',
        bgcolor: s.bg, color: s.text, border: `1px solid ${s.border}`,
        borderRadius: '100px', px: 0,
        '& .MuiChip-label': { px: '8px' },
      }}
    />
  );
}

function ProjectCard({ project, onMenuClick }: { project: Project; onMenuClick: (e: React.MouseEvent<HTMLElement>) => void }) {
  return (
    <Box sx={{
      bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: 2,
      p: '16px 16px 14px', display: 'grid', gridTemplateColumns: '58px 1fr auto', gap: '0 14px',
      alignItems: 'start', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', cursor: 'default',
      transition: 'all 0.18s',
      '&:hover': { borderColor: C.borderStr, boxShadow: '0 6px 16px rgba(0,0,0,0.08)', transform: 'translateY(-1px)' },
    }}>
      <AppAvatar app={project.app} />
      <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px', pt: '1px' }}>
        <Typography sx={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.09em', color: C.textTer }}>
          {APP_LABELS[project.app]}
        </Typography>
        <Typography sx={{ fontSize: 16, fontWeight: 600, color: C.textPri, letterSpacing: '-0.3px', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {project.name}
        </Typography>
        <Typography sx={{ fontSize: 11.5, color: C.textSec }}>
          {project.meta}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', pt: '1px', flexShrink: 0 }}>
        {project.chips.map(c => <StatusChip key={c} type={c} />)}
        <Tooltip title="More options">
          <Box
            component="button"
            onClick={onMenuClick}
            sx={{
              width: 30, height: 30, borderRadius: 1, border: `1px solid ${C.border}`,
              bgcolor: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: C.textTer, cursor: 'pointer', flexShrink: 0,
              '&:hover': { bgcolor: C.surface, borderColor: C.borderStr, color: C.textPri },
            }}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} style={{ width: 13, height: 13 }} />
          </Box>
        </Tooltip>
      </Box>
    </Box>
  );
}

function SectionDivider({ label }: { label: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: '4px' }}>
      <Typography sx={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.textTer, whiteSpace: 'nowrap' }}>
        {label}
      </Typography>
      <Box sx={{ flex: 1, height: '1px', bgcolor: C.border }} />
    </Box>
  );
}

function UpgradeBanner() {
  return (
    <Box sx={{
      background: 'linear-gradient(130deg, #0f1115 0%, #1a2040 55%, #261508 100%)',
      borderRadius: 3, p: '20px 18px', display: 'flex', flexDirection: 'column', gap: '14px',
      position: 'relative', overflow: 'hidden', flexShrink: 0,
      '&::before': {
        content: '""', position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(ellipse at 90% 20%, rgba(244,104,42,0.28) 0%, transparent 55%),
                     radial-gradient(ellipse at 10% 85%, rgba(26,60,255,0.15) 0%, transparent 50%)`,
      },
    }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '12px', position: 'relative', zIndex: 1 }}>
        <Box sx={{
          width: 38, height: 38, borderRadius: 1, bgcolor: 'rgba(255,255,255,0.12)',
          border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <FontAwesomeIcon icon={faBolt} style={{ width: 17, height: 17, color: '#ffffff' }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: '#fff', lineHeight: 1.3, mb: '5px', letterSpacing: '-0.15px' }}>
            Your Apex Renewables project is ready for Diligence
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: 'rgba(255,255,255,0.5)', lineHeight: 1.55 }}>
            Unlock secure document sharing, buyer Q&A, and real-time analytics. Most deals upgrade within 2 weeks of launch.
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', position: 'relative', zIndex: 1 }}>
        <Button
          variant="contained"
          fullWidth
          sx={{
            bgcolor: 'rgba(255,255,255,0.95)', color: P_MAIN, fontSize: 13, fontWeight: 600,
            '&:hover': { bgcolor: '#ffffff' },
            boxShadow: 'none',
          }}
        >
          Upgrade to Diligence
        </Button>
        <Button
          variant="outlined"
          fullWidth
          sx={{
            color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.25)', fontSize: 13, fontWeight: 400,
            '&:hover': { borderColor: 'rgba(255,255,255,0.5)', color: '#fff', bgcolor: 'rgba(255,255,255,0.06)' },
          }}
        >
          See what's included
        </Button>
      </Box>
    </Box>
  );
}

interface IntCardProps {
  logoBg: string;
  logoColor: string;
  logoIcon: any;
  name: string;
  tag: string;
  body: string;
  cta: string;
}

function IntegrationCard({ logoBg, logoColor, logoIcon, name, tag, body, cta }: IntCardProps) {
  return (
    <Box sx={{
      bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: 2, overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)', transition: 'all 0.18s',
      '&:hover': { borderColor: C.borderStr, boxShadow: '0 6px 16px rgba(0,0,0,0.08)', transform: 'translateY(-1px)' },
    }}>
      <Box sx={{ p: '14px 15px 8px', display: 'flex', alignItems: 'flex-start', gap: '11px' }}>
        <Box sx={{ width: 34, height: 34, borderRadius: 1.5, bgcolor: logoBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <FontAwesomeIcon icon={logoIcon} style={{ width: 15, height: 15, color: logoColor }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: C.textPri, mb: '2px' }}>{name}</Typography>
          <Typography sx={{ fontSize: 11, color: C.textTer }}>{tag}</Typography>
        </Box>
      </Box>
      <Typography sx={{ fontSize: 12, color: C.textSec, px: '15px', pb: '12px', lineHeight: 1.55 }}>
        {body}
      </Typography>
      <Box sx={{ px: '15px', pb: '12px', pt: '10px', borderTop: `1px solid ${C.border}`, bgcolor: C.surface, display: 'flex', gap: '7px' }}>
        <Button variant="contained" size="small" sx={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK }, boxShadow: 'none' }}>
          {cta}
        </Button>
        <Button variant="outlined" size="small" sx={{ fontSize: 12, color: C.textSec, borderColor: C.border, '&:hover': { borderColor: C.borderStr, color: C.textPri } }}>
          Learn more
        </Button>
      </Box>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export default function SimpleProjectsList() {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [sortAsc, setSortAsc] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const createRef = useRef<HTMLDivElement>(null);

  const filteredProjects = PROJECTS.filter(p => activeFilter === 'All' || p.app === activeFilter);
  const recentProjects   = filteredProjects.filter(p => p.section === 'recent');
  const olderProjects    = filteredProjects.filter(p => p.section === 'older');

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: C.white }}
      onClick={() => setCreateOpen(false)}
    >
      {/* ── Top nav ── */}
      <Box sx={{
        height: TOP_H, flexShrink: 0, bgcolor: C.white, borderBottom: `1px solid ${C.border}`,
        display: 'flex', alignItems: 'center', px: '20px', gap: '12px', zIndex: 100,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'default' }}>
          <DatasiteLogoMark size={26} />
          <Typography sx={{ fontSize: 15, fontWeight: 600, color: C.textPri }}>Datasite</Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {[{ icon: faMessage, tip: 'Messages' }, { icon: faCircleQuestion, tip: 'Help' }].map(({ icon, tip }) => (
            <Tooltip key={tip} title={tip}>
              <Box sx={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.textSec, cursor: 'default', '&:hover': { bgcolor: C.surface } }}>
                <FontAwesomeIcon icon={icon} style={{ width: 15, height: 15 }} />
              </Box>
            </Tooltip>
          ))}
          <Tooltip title="Notifications">
            <Box sx={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.textSec, cursor: 'default', position: 'relative', '&:hover': { bgcolor: C.surface } }}>
              <FontAwesomeIcon icon={faBell} style={{ width: 15, height: 15 }} />
              <Box sx={{ position: 'absolute', top: 5, right: 5, width: 7, height: 7, borderRadius: '50%', bgcolor: P_MAIN, border: '2px solid white' }} />
            </Box>
          </Tooltip>
          <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: P_MAIN, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, cursor: 'default', flexShrink: 0 }}>
            JT
          </Box>
        </Box>
      </Box>

      {/* ── Outer layout ── */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Left icon nav ── */}
        <Box sx={{
          width: LEFT_W, flexShrink: 0, bgcolor: C.white, borderRight: `1px solid ${C.border}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', pt: '12px', gap: '2px',
        }}>
          <NavIconBtn icon={faHouse} />
          <NavIconBtn icon={faGrid2} active />
          <NavIconBtn icon={faFolder} />
          <NavIconBtn icon={faTableColumns} />
          <NavIconBtn icon={faBagShopping} badge />
          <NavIconBtn icon={faFileLines} />
        </Box>

        {/* ── Content area ── */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* ── Toolbar ── */}
          <Box sx={{
            height: TOOLBAR_H, flexShrink: 0, bgcolor: C.white, borderBottom: `1px solid ${C.border}`,
            display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', px: '16px', gap: '12px', zIndex: 50,
          }}>
            {/* Search */}
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: '6px', bgcolor: C.surface,
              border: `1px solid ${C.border}`, borderRadius: 1, px: '10px', height: 32, width: 360,
              '&:hover': { borderColor: C.borderStr }, '&:focus-within': { borderColor: C.borderStr },
            }}>
              <FontAwesomeIcon icon={faMagnifyingGlass} style={{ width: 13, height: 13, color: C.textTer, flexShrink: 0 }} />
              <InputBase placeholder="Filter by title…" sx={{ fontSize: 13, color: C.textPri, flex: 1, '& input::placeholder': { color: C.textTer } }} />
            </Box>

            {/* App filter toggle group */}
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: '3px', bgcolor: C.surface,
              border: `1px solid ${C.border}`, borderRadius: '10px', p: '3px',
            }}>
              {FILTERS.map(f => (
                <Box
                  key={f.label}
                  component="button"
                  onClick={() => setActiveFilter(f.label)}
                  sx={{
                    height: 26, px: '10px', borderRadius: '7px', border: 'none',
                    bgcolor: activeFilter === f.label ? C.white : 'transparent',
                    color: activeFilter === f.label ? C.textPri : C.textSec,
                    fontSize: 12, fontWeight: activeFilter === f.label ? 500 : 400, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap',
                    boxShadow: activeFilter === f.label ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    '&:hover': { color: C.textPri },
                  }}
                >
                  {f.app && (
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: APP_STYLE[f.app].dot, flexShrink: 0 }} />
                  )}
                  {f.label}
                </Box>
              ))}
            </Box>

            {/* Sort + Create */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
              {/* Sort */}
              <Button
                variant="outlined"
                size="small"
                onClick={() => setSortAsc(s => !s)}
                endIcon={
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                    <FontAwesomeIcon icon={faArrowUpLong}   style={{ width: 7, height: 7, opacity: sortAsc ? 1 : 0.3 }} />
                    <FontAwesomeIcon icon={faArrowDownLong} style={{ width: 7, height: 7, opacity: !sortAsc ? 1 : 0.3 }} />
                  </Box>
                }
                sx={{ fontSize: 12, color: C.textSec, borderColor: C.border, whiteSpace: 'nowrap', '&:hover': { borderColor: C.borderStr, color: C.textPri } }}
              >
                Last accessed
              </Button>

              {/* Split create button */}
              <Box ref={createRef} sx={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
                <Box sx={{ display: 'flex', borderRadius: 1, overflow: 'hidden' }}>
                  <Button
                    variant="contained"
                    startIcon={<FontAwesomeIcon icon={faPlus} style={{ width: 11, height: 11 }} />}
                    sx={{ borderRadius: 0, fontSize: 13, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK }, boxShadow: 'none', pr: '12px' }}
                  >
                    Create Project
                  </Button>
                  <Box sx={{ width: '1px', bgcolor: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />
                  <Button
                    variant="contained"
                    onClick={() => setCreateOpen(o => !o)}
                    sx={{ borderRadius: 0, minWidth: 32, px: 0, bgcolor: P_MAIN, '&:hover': { bgcolor: P_DARK }, boxShadow: 'none' }}
                  >
                    <FontAwesomeIcon icon={faChevronDown} style={{ width: 10, height: 10 }} />
                  </Button>
                </Box>

                {/* Product dropdown */}
                {createOpen && (
                  <Box sx={{
                    position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                    bgcolor: C.white, border: `1px solid ${C.border}`, borderRadius: 2,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: '8px', width: 272, zIndex: 200,
                  }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: C.textTer, px: '8px', pb: '8px', pt: '4px' }}>
                      Create project in
                    </Typography>
                    {(['Prepare', 'Diligence', 'Acquire', 'Outreach'] as AppType[]).map(app => (
                      <Box key={app} sx={{
                        display: 'flex', alignItems: 'center', gap: '12px', px: '12px', py: '9px',
                        borderRadius: 1.5, cursor: 'pointer', '&:hover': { bgcolor: C.surface },
                      }}>
                        <Box sx={{ width: 38, height: 38, borderRadius: 1, bgcolor: APP_STYLE[app].bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FontAwesomeIcon icon={APP_ICONS[app]} style={{ width: 18, height: 18, color: APP_STYLE[app].iconColor }} />
                        </Box>
                        <Box>
                          <Typography sx={{ fontSize: 14, fontWeight: 600, color: C.textPri }}>{app}</Typography>
                          <Typography sx={{ fontSize: 11, color: C.textTer }}>{APP_DESC[app]}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          </Box>

          {/* ── Two columns ── */}
          <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', bgcolor: C.surface }}>

            {/* Projects column */}
            <Box sx={{ flex: '0 0 65%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Box sx={{ flex: 1, overflowY: 'auto', p: '14px 20px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recentProjects.map(p => (
                  <ProjectCard key={p.id} project={p} onMenuClick={e => setMenuAnchor(e.currentTarget)} />
                ))}

                {olderProjects.length > 0 && (
                  <>
                    {activeFilter === 'All' && <SectionDivider label="Older than 4 weeks" />}
                    {olderProjects.map(p => (
                      <ProjectCard key={p.id} project={p} onMenuClick={e => setMenuAnchor(e.currentTarget)} />
                    ))}
                  </>
                )}

                {filteredProjects.length === 0 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 1, pt: 8 }}>
                    <FontAwesomeIcon icon={faGrid2} style={{ width: 28, height: 28, color: C.textTer }} />
                    <Typography sx={{ fontSize: 14, color: C.textSec }}>No projects match this filter</Typography>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Right column */}
            <Box sx={{ flex: '0 0 35%', overflowY: 'auto', p: '14px 20px 24px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <UpgradeBanner />
              <IntegrationCard
                logoBg={topaz[50]} logoColor={topaz[600]} logoIcon={faBolt}
                name="Blueflame AI" tag="AI for alternative investments"
                body="Extract insights from diligence documents in seconds. Blueflame connects directly to your Datasite room so your team can ask questions and surface risks instantly."
                cta="Try free for 14 days"
              />
              <IntegrationCard
                logoBg={emerald[50]} logoColor={emerald[600]} logoIcon={faMagnifyingGlass}
                name="Grata" tag="Private company intelligence"
                body="Source and track private companies before they go to market. Build your buyer list and feed contacts directly into your Datasite Outreach campaign."
                cta="Start sourcing free"
              />
              <IntegrationCard
                logoBg={amber[50]} logoColor={amber[700]} logoIcon={faFileLines}
                name="Sherpany" tag="Board & governance management"
                body="Keep decision-makers in sync from pre-deal through close. Manage board approvals and governance docs alongside your Datasite workflow."
                cta="Book a demo"
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ── Context menu ── */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { borderRadius: 2, border: `1px solid ${C.border}`, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: 192, mt: 0.5 } } }}
      >
        <Typography sx={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: C.textTer, px: '16px', pt: '8px', pb: '4px' }}>
          Shortcuts
        </Typography>
        {[
          { icon: faUsers,       label: 'Manage Users'   },
          { icon: faPenToSquare, label: 'Manage Content' },
          { icon: faChartSimple, label: 'Analytics'      },
        ].map(({ icon, label }) => (
          <MenuItem key={label} onClick={() => setMenuAnchor(null)} sx={{ fontSize: 13, fontWeight: 300, gap: 1.25, py: '8px' }}>
            <FontAwesomeIcon icon={icon} style={{ width: 13, height: 13, color: C.textSec }} /> {label}
          </MenuItem>
        ))}
        <Divider sx={{ my: '4px' }} />
        <Typography sx={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: C.textTer, px: '16px', pt: '6px', pb: '4px' }}>
          Actions
        </Typography>
        {[
          { icon: faPenToSquare, label: 'Rename project'        },
          { icon: faArrowUpLong, label: 'Upgrade to Diligence'  },
          { icon: faClone,       label: 'Duplicate'             },
        ].map(({ icon, label }) => (
          <MenuItem key={label} onClick={() => setMenuAnchor(null)} sx={{ fontSize: 13, fontWeight: 300, gap: 1.25, py: '8px' }}>
            <FontAwesomeIcon icon={icon} style={{ width: 13, height: 13, color: C.textSec }} /> {label}
          </MenuItem>
        ))}
        <Divider sx={{ my: '4px' }} />
        <MenuItem onClick={() => setMenuAnchor(null)} sx={{ fontSize: 13, fontWeight: 300, gap: 1.25, py: '8px', color: '#D43034' }}>
          <FontAwesomeIcon icon={faBoxArchive} style={{ width: 13, height: 13 }} /> Archive project
        </MenuItem>
      </Menu>
    </Box>
  );
}
