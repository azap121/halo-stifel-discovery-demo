import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  faArrowRight,
  faCabinetFiling,
  faCode,
  faFileLines,
  faGrid2Plus,
  faHandshake,
  faHouse,
  faMagnifyingGlass,
  faRectangleHistory,
  faStar,
  faTableCellsLarge,
  faMagnifyingGlassChart as faMagnifyingGlassChartLight,
  faList as faListLight,
  faMap as faMapLight,
  faBuildingCircleArrowRight as faBuildingCircleArrowRightLight,
  faSignature as faSignatureLight,
  faFiles as faFilesLight,
  faFileExcel as faFileExcelLight,
  faDroplet as faDropletLight,
  faLanguage as faLanguageLight,
  faHighlighter as faHighlighterLight,
  faChartSimple as faChartSimpleLight,
} from '@fortawesome/pro-light-svg-icons';
import {
  faStar as faStarSolid,
  faMagnifyingGlassChart as faMagnifyingGlassChartSolid,
  faList as faListSolid,
  faMap as faMapSolid,
  faBuildingCircleArrowRight as faBuildingCircleArrowRightSolid,
  faSignature as faSignatureSolid,
  faFiles as faFilesSolid,
  faFileExcel as faFileExcelSolid,
  faDroplet as faDropletSolid,
  faLanguage as faLanguageSolid,
  faHighlighter as faHighlighterSolid,
  faChartSimple as faChartSimpleSolid,
} from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { DatasitePrototypeShell } from '~/shared';
import { faDatasiteLogo } from '~/shared/icons/faDatasiteLogo';
import { appLogos } from '~/assets/app-logos';
import marketplaceBannerLight from '~/assets/marketplace-banner-light.svg';
import marketplaceBannerDark from '~/assets/marketplace-banner-dark.svg';
import {
  amber,
  amethyst,
  jade,
  moondust,
  purpurite,
  ruby,
  tanzanite,
  topaz,
  turquoise,
} from '~/theme/halo/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type IconStyle = 'current' | 'opt1' | 'opt2' | 'opt3' | 'opt4' | 'opt5';
type AppCategory = 'Research & Sourcing' | 'Document Tools' | 'Analytics';
type AppType = 'standalone' | 'product' | 'plugin';
type DealSide = 'sell-side' | 'buy-side' | 'universal';

interface ExplorationApp {
  id: string;
  name: string;
  description: string;
  solidIcon: IconDefinition;
  lightIcon: IconDefinition;
  bgStrong: string;
  bgLight: string;
  iconStrong: string;
  chip?: string;
  rating: number;
  category: AppCategory;
}

interface ProductApp {
  id: string;
  name: string;
  description: string;
  initial: string;
  bgColor: string;
  type: AppType;
  side?: DealSide;
}

// ── Periwinkle approximation ──────────────────────────────────────────────────
// tanzanite[200]/[600] approximates the uniform periwinkle of the current design.
const PERIWINKLE_BG = tanzanite[200];
const PERIWINKLE_ICON = tanzanite[600];

// ── Exploration apps (FA icons, toggle-aware) ─────────────────────────────────

const ALL_EXPLORATION_APPS: ExplorationApp[] = [
  {
    id: 'blueflame-research',
    name: 'Blueflame Research',
    description: 'In-depth investment insights powered by AI',
    solidIcon: faMagnifyingGlassChartSolid,
    lightIcon: faMagnifyingGlassChartLight,
    bgStrong: topaz[600], bgLight: topaz[200], iconStrong: topaz[600],
    chip: 'New', rating: 4.6, category: 'Research & Sourcing',
  },
  {
    id: 'cim-summary',
    name: 'CIM Summary',
    description: 'Instantly extract key terms from any CIM using AI',
    solidIcon: faListSolid,
    lightIcon: faListLight,
    bgStrong: topaz[600], bgLight: topaz[200], iconStrong: topaz[600],
    rating: 4.4, category: 'Research & Sourcing',
  },
  {
    id: 'market-mapper',
    name: 'Market Mapper',
    description: 'Map private market landscapes with Grata intelligence',
    solidIcon: faMapSolid,
    lightIcon: faMapLight,
    bgStrong: turquoise[600], bgLight: turquoise[200], iconStrong: turquoise[600],
    rating: 4.7, category: 'Research & Sourcing',
  },
  {
    id: 'similar-companies',
    name: 'Similar Companies',
    description: 'Find look-alike companies fast — powered by Grata',
    solidIcon: faBuildingCircleArrowRightSolid,
    lightIcon: faBuildingCircleArrowRightLight,
    bgStrong: turquoise[600], bgLight: turquoise[200], iconStrong: turquoise[600],
    chip: 'Featured', rating: 4.8, category: 'Research & Sourcing',
  },
  {
    id: 'esignature',
    name: 'E-Signature',
    description: 'Secure document signing for deal professionals',
    solidIcon: faSignatureSolid,
    lightIcon: faSignatureLight,
    bgStrong: ruby[700], bgLight: ruby[200], iconStrong: ruby[700],
    rating: 4.6, category: 'Document Tools',
  },
  {
    id: 'doc-comparison',
    name: 'Document Comparison',
    description: 'Spot the difference instantly',
    solidIcon: faFilesSolid,
    lightIcon: faFilesLight,
    bgStrong: amber[700], bgLight: amber[200], iconStrong: amber[700],
    chip: 'Most Popular', rating: 5.0, category: 'Document Tools',
  },
  {
    id: 'convert-excel',
    name: 'Convert to Excel',
    description: 'Turn PDFs and deal documents into structured Excel instantly',
    solidIcon: faFileExcelSolid,
    lightIcon: faFileExcelLight,
    bgStrong: jade[600], bgLight: jade[200], iconStrong: jade[600],
    rating: 4.5, category: 'Document Tools',
  },
  {
    id: 'watermark',
    name: 'Watermark',
    description: 'Watermark any document for multiple recipients',
    solidIcon: faDropletSolid,
    lightIcon: faDropletLight,
    bgStrong: tanzanite[600], bgLight: tanzanite[200], iconStrong: tanzanite[600],
    chip: 'Analyst Favorite', rating: 4.1, category: 'Document Tools',
  },
  {
    id: 'translate',
    name: 'Translate',
    description: 'Translate documents from over 100 languages quickly',
    solidIcon: faLanguageSolid,
    lightIcon: faLanguageLight,
    bgStrong: amethyst[600], bgLight: amethyst[200], iconStrong: amethyst[600],
    chip: 'Analyst Favorite', rating: 4.8, category: 'Document Tools',
  },
  {
    id: 'rapid-redact',
    name: 'Rapid Redact',
    description: 'AI-powered redaction for sensitive deal documents',
    solidIcon: faHighlighterSolid,
    lightIcon: faHighlighterLight,
    bgStrong: moondust[700], bgLight: moondust[200], iconStrong: moondust[700],
    rating: 4.3, category: 'Document Tools',
  },
  {
    id: 'project-dashboard',
    name: 'Project Dashboard',
    description: 'Customisable deal analytics inside your data room',
    solidIcon: faChartSimpleSolid,
    lightIcon: faChartSimpleLight,
    bgStrong: purpurite[600], bgLight: purpurite[200], iconStrong: purpurite[600],
    rating: 4.2, category: 'Analytics',
  },
];

const FEATURED_IDS = ['similar-companies', 'blueflame-research'];
const RECOMMENDED_IDS = ['doc-comparison', 'convert-excel', 'watermark', 'translate'];

const featuredApps = ALL_EXPLORATION_APPS.filter(a => FEATURED_IDS.includes(a.id));
const recommendedApps = ALL_EXPLORATION_APPS.filter(a => RECOMMENDED_IDS.includes(a.id));

// ── Datasite Product apps (initials only, not toggle-aware) ───────────────────

const PRODUCT_APPS: ProductApp[] = [
  { id: 'diligence', name: 'Diligence',  description: 'Trust the premier sell-side data room',    initial: 'D',  bgColor: tanzanite[800], type: 'product', side: 'sell-side' },
  { id: 'acquire',   name: 'Acquire',    description: 'Trust the premier buy-side data room',      initial: 'Aq', bgColor: amber[500],     type: 'product', side: 'buy-side' },
  { id: 'prepare',   name: 'Prepare',    description: 'Be ready for any transaction',              initial: 'Pr', bgColor: amber[400],     type: 'product', side: 'sell-side' },
  { id: 'pipeline',  name: 'Pipeline',   description: 'Capture opportunities in one place',        initial: 'Pi', bgColor: amethyst[600],  type: 'product', side: 'buy-side' },
  { id: 'outreach',  name: 'Outreach',   description: 'Optimize your deal marketing',              initial: 'O',  bgColor: jade[500],      type: 'product', side: 'sell-side' },
  { id: 'archive',   name: 'Archive',    description: 'Preserve and protect your project data',    initial: 'Ar', bgColor: ruby[600],      type: 'product', side: 'universal' },
];

// ── Chip style map ────────────────────────────────────────────────────────────

const chipStyles: Record<string, { bgcolor: string; color: string }> = {
  'Most Popular':     { bgcolor: moondust[200], color: moondust[700] },
  'Featured':         { bgcolor: moondust[200], color: moondust[700] },
  'New':              { bgcolor: moondust[200], color: moondust[700] },
  'Analyst Favorite': { bgcolor: moondust[200], color: moondust[700] },
};

// ── Category color map (Option 5) ─────────────────────────────────────────────

const CATEGORY_BG_STRONG: Record<AppCategory, string> = {
  'Research & Sourcing': topaz[600],
  'Document Tools':      amber[700],
  'Analytics':           purpurite[600],
};

// ── Toggle config ─────────────────────────────────────────────────────────────

const TOGGLE_OPTIONS: { value: IconStyle; label: string; sublabel: string }[] = [
  { value: 'opt1', label: 'Option 1', sublabel: 'Solid icon · White on dark bg' },
  { value: 'opt2', label: 'Option 2', sublabel: 'Solid icon · Color on light bg' },
  { value: 'opt3', label: 'Option 3', sublabel: 'Light icon · White on dark bg' },
  { value: 'opt4', label: 'Option 4', sublabel: 'Light icon · Color on light bg' },
  { value: 'opt5', label: 'Option 5', sublabel: 'Light icon · 3 colors by category' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function resolveColors(app: ExplorationApp, style: IconStyle) {
  switch (style) {
    case 'current': return { bg: PERIWINKLE_BG, iconColor: PERIWINKLE_ICON, icon: app.solidIcon };
    case 'opt1':    return { bg: app.bgStrong,   iconColor: '#FFFFFF',       icon: app.solidIcon };
    case 'opt2':    return { bg: app.bgLight,    iconColor: app.iconStrong,  icon: app.solidIcon };
    case 'opt3':    return { bg: app.bgStrong,   iconColor: '#FFFFFF',       icon: app.lightIcon };
    case 'opt4':    return { bg: app.bgLight,    iconColor: app.iconStrong,  icon: app.lightIcon };
    case 'opt5':    return { bg: CATEGORY_BG_STRONG[app.category], iconColor: '#FFFFFF', icon: app.lightIcon };
  }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function FaIconTile({ app, style, size }: { app: ExplorationApp; style: IconStyle; size: number }) {
  const { bg, iconColor, icon } = resolveColors(app, style);
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '10px',
        bgcolor: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'background-color 200ms ease',
      }}
    >
      <FontAwesomeIcon
        icon={icon}
        style={{ fontSize: Math.round(size * 0.48), color: iconColor, transition: 'color 200ms ease' }}
      />
    </Box>
  );
}

function InitialTile({ initial, bgColor, size, logoSrc }: {
  initial: string; bgColor: string; size: number; logoSrc?: string | null;
}) {
  return (
    <Box
      sx={{
        width: size, height: size,
        borderRadius: logoSrc ? '4px' : '10px',
        bgcolor: logoSrc ? 'transparent' : bgColor,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, overflow: 'hidden',
        color: moondust[50], fontWeight: 700,
        fontSize: size * 0.38, fontFamily: 'inherit',
        letterSpacing: '-0.5px', userSelect: 'none',
      }}
    >
      {logoSrc
        ? <img src={logoSrc} alt={initial} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : initial}
    </Box>
  );
}

function FeaturedCard({ app, style }: { app: ExplorationApp; style: IconStyle }) {
  const theme = useTheme();
  const panelBg = theme.palette.mode === 'dark' ? moondust[900] : moondust[100];
  return (
    <Paper
      variant="outlined"
      sx={{
        flex: 1, display: 'flex', overflow: 'hidden', cursor: 'pointer',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <Box
        sx={{
          width: 156, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          bgcolor: panelBg, p: 3,
        }}
      >
        <FaIconTile app={app} style={style} size={56} />
      </Box>
      <Box
        sx={{
          flex: 1, bgcolor: 'background.paper', p: 2.5,
          display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0.5,
        }}
      >
        <Typography variant="h6">{app.name}</Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          {app.description}
        </Typography>
        <Stack direction="row" alignItems="center" gap={0.5} mt={0.5}>
          <FontAwesomeIcon icon={faStarSolid} style={{ color: amber[500], fontSize: 13 }} />
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {app.rating}
          </Typography>
        </Stack>
      </Box>
    </Paper>
  );
}

function AppCard({ app, style }: { app: ExplorationApp; style: IconStyle }) {
  const chipStyle = app.chip ? chipStyles[app.chip] : null;
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2, overflow: 'hidden', cursor: 'pointer',
        height: '100%', display: 'flex', flexDirection: 'column',
        transition: 'box-shadow 150ms ease-out',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <Box sx={{ p: 2, pb: 1.5, flex: 1 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
          <FaIconTile app={app} style={style} size={40} />
          {chipStyle && (
            <Chip
              label={app.chip}
              size="small"
              sx={{ bgcolor: chipStyle.bgcolor, color: chipStyle.color, fontSize: '11px', height: 22, fontWeight: 500 }}
            />
          )}
        </Stack>
        <Typography variant="body2" fontWeight={700} mb={0.5}>{app.name}</Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.5,
            minHeight: '2.25rem',
          }}
        >
          {app.description}
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ px: 2, py: 1 }}>
        <Stack direction="row" alignItems="center" gap={0.5}>
          <FontAwesomeIcon icon={faStarSolid} style={{ color: amber[500], fontSize: 13 }} />
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {app.rating}
          </Typography>
        </Stack>
      </Box>
    </Paper>
  );
}

function ProductCard({ app }: { app: ProductApp }) {
  const logoSrc = appLogos[app.id];
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: 2, cursor: 'pointer', transition: 'box-shadow 150ms ease-out', '&:hover': { boxShadow: 2 } }}
    >
      <Stack direction="row" alignItems="center" gap={2} sx={{ p: 2 }}>
        <InitialTile initial={app.initial} bgColor={app.bgColor} size={48} logoSrc={logoSrc} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={700} mb={0.25}>{app.name}</Typography>
          <Typography variant="caption" color="text.secondary"
            sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {app.description}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

function MarketplaceBanner({
  searchQuery,
  onSearchChange,
}: {
  searchQuery: string;
  onSearchChange: (v: string) => void;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Box sx={{ bgcolor: isDark ? 'background.default' : 'background.paper', borderBottom: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
      <Box sx={{ position: 'relative', maxWidth: 1440, mx: 'auto', px: { xs: 2, sm: 3, md: 5 } }}>
        <Box sx={{ pt: 4, pb: 3, pr: { xs: 0, md: '320px', lg: '440px' } }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={0.75}>
            <Box sx={{ lineHeight: 0 }}>
              <FontAwesomeIcon
                icon={faDatasiteLogo as unknown as IconProp}
                style={{ fontSize: 26, color: amber[500] }}
              />
            </Box>
            <Typography variant="h4" fontWeight={700} sx={{ lineHeight: 1 }}>
              Marketplace
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Trusted M&A tools that power every stage of the deal.
          </Typography>
          <TextField
            fullWidth
            placeholder="Search for apps and partnerships"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            size="small"
            sx={{ mb: 2, maxWidth: { md: 420 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ color: moondust[400], fontSize: 14 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Stack direction="row" gap={1.5}>
            <Button variant="outlined" size="small" color="inherit">Build Apps</Button>
            <Button variant="outlined" size="small" color="inherit">View Partners</Button>
          </Stack>
        </Box>
        <Box
          component="img"
          src={isDark ? marketplaceBannerDark : marketplaceBannerLight}
          aria-hidden="true"
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 0, right: 0, bottom: 0,
            width: { md: 300, lg: 420 },
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'left top',
            pointerEvents: 'none',
          }}
        />
      </Box>
    </Box>
  );
}

function BottomBanner() {
  return (
    <Box sx={{ bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
      <Box
        sx={{
          maxWidth: 1440, mx: 'auto',
          px: { xs: 2, sm: 3, md: 5 }, py: 4,
          display: 'flex', alignItems: 'stretch',
        }}
      >
        <Box sx={{ flex: 1, pr: 5 }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
            <Box sx={{ width: 28, height: 28, borderRadius: 1, bgcolor: tanzanite[50], display: 'flex', alignItems: 'center', justifyContent: 'center', color: tanzanite[700], flexShrink: 0 }}>
              <FontAwesomeIcon icon={faCode} style={{ fontSize: 13 }} />
            </Box>
            <Typography variant="h6">Build with Datasite</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={1.5}>
            Create custom integrations and apps using our developer APIs.
          </Typography>
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ cursor: 'pointer' }}>
            <Typography variant="body2" color="primary" fontWeight={500}>Developer Portal</Typography>
            <Box sx={{ color: 'primary.main', lineHeight: 0 }}>
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 12 }} />
            </Box>
          </Stack>
        </Box>
        <Divider orientation="vertical" flexItem />
        <Box sx={{ flex: 1, pl: 5 }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
            <Box sx={{ width: 28, height: 28, borderRadius: 1, bgcolor: tanzanite[50], display: 'flex', alignItems: 'center', justifyContent: 'center', color: tanzanite[700], flexShrink: 0 }}>
              <FontAwesomeIcon icon={faHandshake} style={{ fontSize: 13 }} />
            </Box>
            <Typography variant="h6">Become a Partner</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={1.5}>
            Join our partner ecosystem and reach thousands of deal professionals.
          </Typography>
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ cursor: 'pointer' }}>
            <Typography variant="body2" color="primary" fontWeight={500}>Partner Program</Typography>
            <Box sx={{ color: 'primary.main', lineHeight: 0 }}>
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 12 }} />
            </Box>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const navItems = [
  { label: 'Home',        icon: <FontAwesomeIcon icon={faHouse} /> },
  { label: 'Projects',    icon: <FontAwesomeIcon icon={faRectangleHistory} /> },
  { label: 'My Archives', icon: <FontAwesomeIcon icon={faCabinetFiling} /> },
  { label: 'Templates',   icon: <FontAwesomeIcon icon={faTableCellsLarge} /> },
  { label: 'Marketplace', icon: <FontAwesomeIcon icon={faGrid2Plus} />, active: true },
  { label: 'My Documents',icon: <FontAwesomeIcon icon={faFileLines} /> },
];

export default function MarketplaceIconColor() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();
  const VALID_STYLES: IconStyle[] = ['current', 'opt1', 'opt2', 'opt3', 'opt4', 'opt5'];
  const styleParam = searchParams.get('style') as IconStyle | null;
  const activeStyle: IconStyle = styleParam && VALID_STYLES.includes(styleParam) ? styleParam : 'opt1';
  const setActiveStyle = (style: IconStyle) => setSearchParams({ style }, { replace: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<AppCategory | 'All'>('All');

  const filteredApps = ALL_EXPLORATION_APPS.filter(app => {
    const matchesSearch =
      !searchQuery ||
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || app.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <DatasitePrototypeShell productMode="home" navItems={navItems} search={false}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>

        <MarketplaceBanner searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        <Box sx={{ maxWidth: 1440, mx: 'auto', px: { xs: 2, sm: 3, md: 5 }, py: 3, pb: 16 }}>

          {/* ── Featured ── */}
          <Box mb={4}>
            <Typography variant="subtitle1" fontWeight={700} mb={2}>Featured</Typography>
            <Grid container spacing={2}>
              {featuredApps.map(app => (
                <Grid item xs={12} sm={6} key={app.id}>
                  <FeaturedCard app={app} style={activeStyle} />
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* ── Recommended for You ── */}
          <Box mb={4}>
            <Typography variant="subtitle1" fontWeight={700} mb={2}>Recommended for You</Typography>
            <Grid container spacing={2}>
              {recommendedApps.map(app => (
                <Grid item xs={12} sm={6} lg={3} key={app.id}>
                  <AppCard app={app} style={activeStyle} />
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* ── Apps ── */}
          <Box mb={4}>
            <Box mb={2}>
              <Typography variant="subtitle1" fontWeight={700}>Apps</Typography>
              <Typography variant="caption" color="text.secondary">
                Free productivity tools, ready to use
              </Typography>
            </Box>
            <Stack direction="row" gap={1} mb={2} flexWrap="wrap">
              {(['All', 'Research & Sourcing', 'Document Tools', 'Analytics'] as const).map(cat => (
                <Chip
                  key={cat}
                  label={cat}
                  size="small"
                  onClick={() => setActiveCategory(cat)}
                  sx={{
                    cursor: 'pointer',
                    fontWeight: activeCategory === cat ? 600 : 400,
                    bgcolor: activeCategory === cat
                      ? (isDark ? moondust[100] : moondust[800])
                      : (isDark ? moondust[700] : moondust[100]),
                    color: activeCategory === cat
                      ? (isDark ? moondust[900] : moondust[50])
                      : (isDark ? moondust[200] : moondust[700]),
                    '&:hover': {
                      bgcolor: activeCategory === cat
                        ? (isDark ? moondust[100] : moondust[800])
                        : (isDark ? moondust[600] : moondust[200]),
                    },
                  }}
                />
              ))}
            </Stack>
            {filteredApps.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">No apps match "{searchQuery}"</Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {filteredApps.map(app => (
                  <Grid item xs={12} sm={6} lg={3} key={app.id}>
                    <AppCard app={app} style={activeStyle} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>

          {/* ── Datasite Products ── */}
          <Box mb={4}>
            <Box mb={2}>
              <Typography variant="subtitle1" fontWeight={700}>Datasite Products</Typography>
              <Typography variant="caption" color="text.secondary">
                Solutions for every stage of the deal
              </Typography>
            </Box>
            <Grid container spacing={1.5}>
              {PRODUCT_APPS.map(app => (
                <Grid item xs={12} sm={6} key={app.id}>
                  <ProductCard app={app} />
                </Grid>
              ))}
            </Grid>
          </Box>

        </Box>

        <BottomBanner />
      </Box>

      {/* ── Fixed bottom toggle bar ── */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1300,
        }}
      >
        <Paper
          elevation={12}
          sx={{ borderRadius: 100, px: 0.75, py: 0.75, display: 'flex', gap: 0.5, bgcolor: 'background.paper' }}
        >
          {TOGGLE_OPTIONS.map(opt => (
            <Box
              key={opt.value}
              onClick={() => setActiveStyle(opt.value)}
              sx={{
                px: 2.5, py: 0.875,
                borderRadius: 100,
                cursor: 'pointer',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                minWidth: 108,
                bgcolor: activeStyle === opt.value
                  ? (isDark ? moondust[100] : moondust[800])
                  : 'transparent',
                transition: 'background-color 150ms ease',
                userSelect: 'none',
                '&:hover': {
                  bgcolor: activeStyle === opt.value
                    ? (isDark ? moondust[100] : moondust[800])
                    : (isDark ? moondust[700] : moondust[100]),
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: activeStyle === opt.value ? 600 : 400,
                  color: activeStyle === opt.value
                    ? (isDark ? moondust[900] : '#FFFFFF')
                    : (isDark ? moondust[200] : moondust[800]),
                  transition: 'color 150ms ease',
                  lineHeight: 1.4,
                }}
              >
                {opt.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  color: activeStyle === opt.value
                    ? (isDark ? moondust[600] : moondust[300])
                    : (isDark ? moondust[400] : moondust[500]),
                  transition: 'color 150ms ease',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                }}
              >
                {opt.sublabel}
              </Typography>
            </Box>
          ))}
        </Paper>
      </Box>
    </DatasitePrototypeShell>
  );
}
