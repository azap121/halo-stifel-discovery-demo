import { useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  faArrowRight,
  faMagnifyingGlass,
  faSparkles,
  faStar,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { DatasitePrototypeShell } from '~/shared';
import { appLogos, partnerLogos } from '~/assets/app-logos';
import { amber, jade, moondust, tanzanite } from '~/theme/halo/theme';

type Category =
  | 'All'
  | 'Research & Sourcing'
  | 'Document Tools'
  | 'Analytics'
  | 'Partner Apps';

interface AppEntry {
  id: string;
  name: string;
  tagline: string;
  logoSrc: string | null;
  fallbackInitial: string;
  category: Exclude<Category, 'All'>;
  badge?: 'New' | 'Featured' | 'Popular';
  ctaLabel: string;
}

const newAppId = 'deep-research';

const apps: AppEntry[] = [
  {
    id: 'deep-research',
    name: 'Deep Research',
    tagline:
      'Ask any question about a target company and get a sourced, citation-backed answer in seconds.',
    logoSrc: appLogos['deep-research'],
    fallbackInitial: 'D',
    category: 'Research & Sourcing',
    badge: 'New',
    ctaLabel: 'Try it free',
  },
  {
    id: 'similar-companies',
    name: 'Similar Companies',
    tagline: 'Find lookalike targets across 30M+ private and public companies.',
    logoSrc: appLogos['similar-companies'],
    fallbackInitial: 'S',
    category: 'Research & Sourcing',
    badge: 'Popular',
    ctaLabel: 'Open app',
  },
  {
    id: 'market-mapper',
    name: 'Market Mapper',
    tagline: 'Visualise a sector in minutes — competitors, segments, and white space.',
    logoSrc: appLogos['market-mapper'],
    fallbackInitial: 'M',
    category: 'Research & Sourcing',
    ctaLabel: 'Open app',
  },
  {
    id: 'cim-summary',
    name: 'CIM Summary',
    tagline: 'Drop in a CIM, get a structured executive summary you can share.',
    logoSrc: appLogos['cim-summary'],
    fallbackInitial: 'C',
    category: 'Document Tools',
    badge: 'Featured',
    ctaLabel: 'Try it free',
  },
  {
    id: 'doc-comparison',
    name: 'Doc Comparison',
    tagline: 'Side-by-side redline of two document versions with change tracking.',
    logoSrc: appLogos['doc-comparison'],
    fallbackInitial: 'D',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'convert-excel',
    name: 'Convert to Excel',
    tagline: 'Turn PDFs and scanned tables into structured Excel in one click.',
    logoSrc: appLogos['convert-excel'],
    fallbackInitial: 'C',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'rapid-redact',
    name: 'Rapid Redact',
    tagline: 'AI-suggested redaction for PII, financials, and confidential terms.',
    logoSrc: appLogos['rapid-redact'],
    fallbackInitial: 'R',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'translate',
    name: 'Translate',
    tagline: 'Translate deal documents across 30+ languages without losing formatting.',
    logoSrc: appLogos['translate'],
    fallbackInitial: 'T',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'watermark',
    name: 'Watermark',
    tagline: 'Apply dynamic watermarks tied to user identity for outbound documents.',
    logoSrc: appLogos['watermark'],
    fallbackInitial: 'W',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'blueflame-research',
    name: 'Blueflame Research',
    tagline: 'AI research workspace tuned for capital markets and PE workflows.',
    logoSrc: appLogos['blueflame-research'],
    fallbackInitial: 'B',
    category: 'Analytics',
    ctaLabel: 'Request demo',
  },
  {
    id: 'esignature',
    name: 'E-Signature',
    tagline: 'Send NDAs, LOIs, and term sheets for signature without leaving the deal room.',
    logoSrc: appLogos['esignature'],
    fallbackInitial: 'E',
    category: 'Document Tools',
    ctaLabel: 'Try it free',
  },
  {
    id: 'grata',
    name: 'Grata',
    tagline: 'Private company search and sourcing across 12M+ middle-market companies.',
    logoSrc: partnerLogos['grata'],
    fallbackInitial: 'G',
    category: 'Partner Apps',
    ctaLabel: 'Visit partner',
  },
  {
    id: 'mergerlinks',
    name: 'Mergerlinks',
    tagline: 'Curated M&A activity feed with deal-team coverage across 100+ industries.',
    logoSrc: partnerLogos['mergerlinks'],
    fallbackInitial: 'M',
    category: 'Partner Apps',
    ctaLabel: 'Visit partner',
  },
  {
    id: 'sherpany',
    name: 'Sherpany',
    tagline: 'Meeting management for boards, committees, and steering groups.',
    logoSrc: partnerLogos['sherpany'],
    fallbackInitial: 'S',
    category: 'Partner Apps',
    ctaLabel: 'Visit partner',
  },
  {
    id: 'ontra',
    name: 'Ontra',
    tagline: 'AI-powered contract automation for PE and alternative asset managers.',
    logoSrc: partnerLogos['ontra'],
    fallbackInitial: 'O',
    category: 'Partner Apps',
    ctaLabel: 'Visit partner',
  },
];

const categories: Category[] = [
  'All',
  'Research & Sourcing',
  'Document Tools',
  'Analytics',
  'Partner Apps',
];

function AppLogo({
  src,
  alt,
  fallback,
  size = 48,
}: {
  src: string | null;
  alt: string;
  fallback: string;
  size?: number;
}) {
  if (src) {
    return (
      <Box
        component="img"
        src={src}
        alt={alt}
        sx={{
          width: size,
          height: size,
          borderRadius: 1,
          objectFit: 'contain',
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: 'primary.main',
        fontSize: size * 0.4,
        borderRadius: 1,
        flexShrink: 0,
      }}
    >
      {fallback}
    </Avatar>
  );
}

function BadgeChip({ kind }: { kind: NonNullable<AppEntry['badge']> }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const styleMap: Record<
    NonNullable<AppEntry['badge']>,
    { bg: string; color: string }
  > = {
    New:      { bg: alpha(jade[500],     isDark ? 0.18 : 0.14), color: isDark ? jade[300]     : jade[700] },
    Featured: { bg: alpha(tanzanite[500],isDark ? 0.22 : 0.14), color: isDark ? tanzanite[300]: tanzanite[700] },
    Popular:  { bg: alpha(amber[500],    isDark ? 0.20 : 0.16), color: isDark ? amber[300]    : amber[800] },
  };
  const { bg, color } = styleMap[kind];
  return (
    <Chip
      size="small"
      label={kind}
      sx={{
        bgcolor: bg,
        color,
        fontWeight: 600,
        letterSpacing: 0.2,
        height: 22,
        borderRadius: 1,
      }}
    />
  );
}

function NewAppHero({ app }: { app: AppEntry }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        background: isDark
          ? `linear-gradient(135deg, ${alpha(tanzanite[800], 0.55)} 0%, ${alpha(moondust[900], 0.9)} 100%)`
          : `linear-gradient(135deg, ${alpha(tanzanite[100], 0.6)} 0%, ${alpha(moondust[100], 0.6)} 100%)`,
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={{ xs: 2, md: 4 }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
      >
        <AppLogo
          src={app.logoSrc}
          alt={app.name}
          fallback={app.fallbackInitial}
          size={96}
        />
        <Box sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Chip
              icon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 12 }} />}
              label="Just launched"
              size="small"
              sx={{
                bgcolor: alpha(jade[500], isDark ? 0.2 : 0.14),
                color: isDark ? jade[200] : jade[800],
                fontWeight: 600,
                height: 24,
                borderRadius: 1,
                '& .MuiChip-icon': { color: 'inherit', ml: 1 },
              }}
            />
            <Typography variant="caption" color="text.secondary">
              Marketplace · Datasite App
            </Typography>
          </Stack>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {app.name}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 2, maxWidth: 640 }}
          >
            {app.tagline} Free during launch — no credits required to try every
            workflow it ships with.
          </Typography>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button
              variant="contained"
              endIcon={<FontAwesomeIcon icon={faArrowRight} />}
            >
              {app.ctaLabel}
            </Button>
            <Button variant="text">Learn more</Button>
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}

function AppCard({ app }: { app: AppEntry }) {
  const theme = useTheme();
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        transition: 'box-shadow 120ms ease, transform 120ms ease, border-color 120ms ease',
        '&:hover': {
          borderColor: theme.palette.text.primary,
          boxShadow: theme.shadows[2],
        },
      }}
    >
      <CardContent sx={{ flex: 1, p: 2.5 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ mb: 2 }}>
          <AppLogo
            src={app.logoSrc}
            alt={app.name}
            fallback={app.fallbackInitial}
            size={48}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {app.name}
              </Typography>
              {app.badge ? <BadgeChip kind={app.badge} /> : null}
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {app.category}
            </Typography>
          </Box>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {app.tagline}
        </Typography>
      </CardContent>
      <CardActions sx={{ px: 2.5, pb: 2.5, pt: 0, justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <FontAwesomeIcon icon={faStar} style={{ fontSize: 12, opacity: 0.6 }} />
          <Typography variant="caption" color="text.secondary">
            4.{(app.name.length % 6) + 3} · 1.{(app.name.length % 8) + 1}k users
          </Typography>
        </Stack>
        <Button size="small" variant="text" endIcon={<FontAwesomeIcon icon={faArrowRight} />}>
          {app.ctaLabel}
        </Button>
      </CardActions>
    </Card>
  );
}

export default function MarketplaceTest() {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [query, setQuery] = useState('');

  const newApp = apps.find((a) => a.id === newAppId)!;
  const otherApps = apps.filter((a) => a.id !== newAppId);

  const visibleApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return otherApps.filter((app) => {
      const matchesCategory =
        activeCategory === 'All' || app.category === activeCategory;
      const matchesQuery =
        q.length === 0 ||
        app.name.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query, otherApps]);

  return (
    <DatasitePrototypeShell productMode="home">
      <Box sx={{ bgcolor: 'background.default', minHeight: '100%' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
          {/* Page intro */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1 }}>
              Marketplace
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              Apps to move your deal forward
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 640 }}>
              Browse Datasite apps and partner solutions built for every stage of
              the M&A lifecycle.
            </Typography>
          </Box>

          {/* New app spotlight */}
          <Box sx={{ mb: 5 }}>
            <NewAppHero app={newApp} />
          </Box>

          {/* Search + category filter */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
            sx={{ mb: 3 }}
          >
            <TextField
              select
              size="small"
              label="Category"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value as Category)}
              sx={{ minWidth: { xs: '100%', md: 240 } }}
            >
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              placeholder="Search apps"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ minWidth: { xs: '100%', md: 280 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14 }} />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          {/* App grid */}
          <Box
            sx={{
              display: 'grid',
              gap: 2.5,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
            }}
          >
            {visibleApps.map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </Box>

          {visibleApps.length === 0 ? (
            <Box
              sx={{
                py: 6,
                textAlign: 'center',
                color: 'text.secondary',
                border: (t) => `1px dashed ${t.palette.divider}`,
                borderRadius: 2,
                mt: 2,
              }}
            >
              <Typography variant="body1">No apps match that search.</Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Try a different category or clear the search field.
              </Typography>
            </Box>
          ) : null}
        </Container>
      </Box>
    </DatasitePrototypeShell>
  );
}
