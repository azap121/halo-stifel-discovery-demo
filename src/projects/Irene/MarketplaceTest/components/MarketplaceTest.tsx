import { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Stack,
} from '@mui/material';
import {
  faLightbulb,
  faFlask,
  faArrowRight,
} from '@fortawesome/pro-light-svg-icons';
import { faStar as faStarSolid } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { HaloChip, HaloButton, HaloPaper, HaloDivider } from '~/theme/halo/components';
import { moondust, tanzanite, amber, jade, turquoise, topaz } from '~/theme/halo/theme';
import { DatasitePrototypeShell, homeNavItems } from '~/shared';

// ── Types ─────────────────────────────────────────────────────────────────────

type AppStatus = 'ga' | 'alpha' | 'early-access' | 'partner';

interface AppCard {
  id: string;
  name: string;
  description: string;
  status: AppStatus;
  cta: 'Learn More' | 'Try Now' | 'Open';
  rating?: number;
  logoColor: string;
  logoInitial: string;
  isPartner?: boolean;
}

interface AppCategory {
  label: string;
  tagline: string;
  apps: AppCard[];
}

// ── Data ──────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  'All Apps',
  'Partner Solutions',
  'Free',
  'Data and Analysis',
  'Efficiency and Productivity',
  'Deal Collaboration',
  'App Candidates',
  'Vote and Suggest',
];

const STATUS_LABELS: Record<AppStatus, string> = {
  ga: 'Generally Available',
  alpha: 'Alpha',
  'early-access': 'Early Access',
  partner: 'Datasite Partner',
};

const categories: AppCategory[] = [
  {
    label: 'Data and Analysis',
    tagline: 'Get ahead with exclusive deal insights.',
    apps: [
      {
        id: 'grata',
        name: 'Grata',
        description: 'The leading private market intelligence platform',
        status: 'partner',
        cta: 'Learn More',
        rating: 4.4,
        logoColor: turquoise[500],
        logoInitial: 'G',
        isPartner: true,
      },
      {
        id: 'blueflame',
        name: 'Blueflame AI',
        description: 'Agentic AI for dealmakers',
        status: 'alpha',
        cta: 'Learn More',
        logoColor: moondust[800],
        logoInitial: 'B',
        isPartner: true,
      },
      {
        id: 'blueflame-research',
        name: 'Blueflame Research',
        description: 'In-depth investment insights powered by AI',
        status: 'early-access',
        cta: 'Try Now',
        logoColor: topaz[600],
        logoInitial: 'R',
        isPartner: true,
      },
      {
        id: 'market-mapper',
        name: 'Market Mapper',
        description: 'Map any competitive landscape in seconds',
        status: 'alpha',
        cta: 'Try Now',
        logoColor: amber[600],
        logoInitial: 'M',
      },
    ],
  },
  {
    label: 'Efficiency and Productivity',
    tagline: 'Streamline your deal workflows.',
    apps: [
      {
        id: 'earnings-call',
        name: 'Earnings Call AI',
        description: 'Revolutionize how you analyze earnings calls with our AI assistant',
        status: 'alpha',
        cta: 'Try Now',
        logoColor: tanzanite[600],
        logoInitial: 'E',
      },
      {
        id: 'merger-links',
        name: 'MergerLinks',
        description: 'Discover expert dealmakers',
        status: 'ga',
        cta: 'Learn More',
        rating: 4.0,
        logoColor: topaz[500],
        logoInitial: 'ML',
        isPartner: true,
      },
      {
        id: 'candles',
        name: 'Candles',
        description: "It's just candles.",
        status: 'alpha',
        cta: 'Open',
        logoColor: amber[400],
        logoInitial: 'C',
      },
    ],
  },
  {
    label: 'Deal Collaboration',
    tagline: 'Work better with your deal team.',
    apps: [
      {
        id: 'trackerlink',
        name: 'TrackerLink',
        description: 'Connect your diligence tracker to live document requests',
        status: 'early-access',
        cta: 'Try Now',
        logoColor: jade[600],
        logoInitial: 'TL',
      },
      {
        id: 'dealflow',
        name: 'DealFlow Sync',
        description: 'Two-way sync between your CRM and Datasite deal rooms',
        status: 'ga',
        cta: 'Learn More',
        rating: 4.7,
        logoColor: tanzanite[500],
        logoInitial: 'DS',
      },
    ],
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function AppLogo({ color, initial }: { color: string; initial: string }) {
  return (
    <Box
      sx={{
        width: 56,
        height: 56,
        borderRadius: 1.5,
        bgcolor: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 600, fontSize: 18 }}>
        {initial}
      </Typography>
    </Box>
  );
}

function StatusBadge({ status }: { status: AppStatus }) {
  if (status === 'partner') return null;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <FontAwesomeIcon icon={faFlask} style={{ fontSize: 12, color: moondust[500] }} />
      <Typography variant="caption" color="text.secondary">
        {STATUS_LABELS[status]}
      </Typography>
    </Box>
  );
}

function StarRating({ value }: { value: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <FontAwesomeIcon icon={faStarSolid} style={{ fontSize: 12, color: amber[500] }} />
      <Typography variant="caption" sx={{ fontWeight: 600, color: moondust[700] }}>
        {value.toFixed(1)}
      </Typography>
    </Box>
  );
}

function AppCardComponent({ app }: { app: AppCard }) {
  return (
    <HaloPaper
      elevation={0}
      sx={{
        border: `1px solid ${moondust[200]}`,
        borderRadius: 2,
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        height: '100%',
        transition: 'box-shadow 150ms ease-out, border-color 150ms ease-out',
        '&:hover': {
          borderColor: moondust[300],
          boxShadow: `0 2px 8px ${moondust[200]}`,
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <AppLogo color={app.logoColor} initial={app.logoInitial} />
        {app.isPartner && (
          <HaloChip
            label="Datasite Partner"
            size="small"
            variant="outlined"
            sx={{ fontSize: 11, height: 22 }}
          />
        )}
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
          {app.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
          {app.description}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {app.rating ? (
          <StarRating value={app.rating} />
        ) : (
          <StatusBadge status={app.status} />
        )}
        <HaloButton
          variant="text"
          size="small"
          endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />}
          sx={{ minWidth: 0, px: 0.5 }}
        >
          {app.cta}
        </HaloButton>
      </Box>
    </HaloPaper>
  );
}

// Canonical home nav with Marketplace as the active item
const marketplaceNavItems = homeNavItems.map(item => ({
  ...item,
  active: item.label === 'Marketplace',
}));

// ── Main component ────────────────────────────────────────────────────────────

export default function MarketplaceTest() {
  const [activeNav, setActiveNav] = useState('All Apps');

  return (
    <DatasitePrototypeShell
      productName="Marketplace"
      navItems={marketplaceNavItems}
      defaultExpanded
      projectName="Marketplace"
      notificationsCount={3}
      user={{ name: 'Irene Ramirez', initials: 'IR' }}
    >
      <Box sx={{ display: 'flex', height: '100%' }}>

        {/* Marketplace category sidebar */}
        <Box
          sx={{
            width: 220,
            flexShrink: 0,
            borderRight: `1px solid ${moondust[200]}`,
            py: 3,
            px: 2,
          }}
        >
          <Typography
            variant="overline"
            sx={{ color: moondust[500], fontWeight: 600, letterSpacing: 1, px: 1, mb: 1, display: 'block' }}
          >
            Marketplace
          </Typography>
          <Stack spacing={0.5}>
            {NAV_ITEMS.map((item) => (
              <Box
                key={item}
                onClick={() => setActiveNav(item)}
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: 1,
                  cursor: 'pointer',
                  bgcolor: activeNav === item ? moondust[100] : 'transparent',
                  '&:hover': { bgcolor: moondust[100] },
                  transition: 'background-color 150ms ease-out',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: activeNav === item ? 600 : 400,
                    color: activeNav === item ? moondust[900] : moondust[700],
                  }}
                >
                  {item}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        {/* Main content */}
        <Box sx={{ flex: 1, p: 4, overflowY: 'auto' }}>

        {/* Featured app */}
        <HaloPaper
          elevation={0}
          sx={{
            border: `1px solid ${moondust[200]}`,
            borderRadius: 2,
            mb: 3,
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {/* Featured info */}
          <Box sx={{ flex: 1, p: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2 }}>
            <Typography variant="overline" sx={{ color: moondust[500], fontWeight: 600, letterSpacing: 1 }}>
              Featured App
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 1.5,
                  bgcolor: amber[500],
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: 22 }}>P</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Prepare
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary">
              Your free, self-service, secure setup space.
            </Typography>
            <Box>
              <HaloButton variant="outlined" size="small">
                Learn More
              </HaloButton>
            </Box>
          </Box>

          {/* Featured image placeholder */}
          <Box
            sx={{
              width: 380,
              flexShrink: 0,
              bgcolor: moondust[900],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: amber[500],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0.9,
              }}
            >
              <Typography sx={{ color: '#fff', fontSize: 28 }}>▶</Typography>
            </Box>
          </Box>
        </HaloPaper>

        {/* Vote banner */}
        <HaloPaper
          elevation={0}
          sx={{
            border: `1px solid ${moondust[200]}`,
            borderRadius: 2,
            p: 2,
            mb: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <FontAwesomeIcon icon={faLightbulb} style={{ color: moondust[500], fontSize: 18 }} />
          <Typography variant="body2" sx={{ flex: 1 }}>
            <strong>Help us decide what to build next!</strong> Tell us what would make your work easier.
          </Typography>
          <HaloButton variant="outlined" size="small">
            Vote
          </HaloButton>
        </HaloPaper>

        {/* Category sections */}
        {categories.map((cat, i) => (
          <Box key={cat.label} sx={{ mb: 5 }}>
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {cat.label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {cat.tagline}
              </Typography>
            </Box>

            <Grid container spacing={2}>
              {cat.apps.map((app) => (
                <Grid item xs={12} sm={6} md={3} key={app.id}>
                  <AppCardComponent app={app} />
                </Grid>
              ))}
            </Grid>

            {i < categories.length - 1 && <HaloDivider sx={{ mt: 4 }} />}
          </Box>
        ))}
        </Box>
      </Box>
    </DatasitePrototypeShell>
  );
}
