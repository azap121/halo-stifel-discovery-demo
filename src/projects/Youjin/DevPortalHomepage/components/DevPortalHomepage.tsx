import { Box, Typography, Stack, Divider } from '@mui/material';
import { HaloButton } from '~/theme/halo/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBook,
  faRectangleList,
  faCheck,
  faCirclePlay,
  faArrowUpFromBracket,
  faArrowsRotate,
  faShieldHalved,
  faChartLine,
  faArrowRight,
} from '@fortawesome/pro-light-svg-icons';
import { moondust, amber } from '~/theme/halo/theme';
import DatasiteLogoCircleSvg from '~/assets/datasite-logo-circle.svg';
import { DatasitePrototypeShell } from '~/shared/DatasitePrototypeShell';
import type { NavItem } from '~/shared/types';

const devPortalNavItems: NavItem[] = [
  { label: 'Guides',      icon: <FontAwesomeIcon icon={faBook} style={{ fontSize: 16 }} />, active: true },
  { label: 'API Catalog', icon: <FontAwesomeIcon icon={faRectangleList} style={{ fontSize: 16 }} /> },
];

// ── Hero section ──────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <Box
      sx={{
        bgcolor: moondust[900],
        px: 8,
        py: 10,
        position: 'relative',
        overflow: 'hidden',
        minHeight: 320,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* radial glow */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle at 72% 50%, ${moondust[800]} 0%, transparent 55%)`,
          opacity: 0.7,
          pointerEvents: 'none',
        }}
      />
      {/* dot grid texture */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${moondust[700]} 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
          opacity: 0.3,
          pointerEvents: 'none',
        }}
      />
      <Box sx={{ position: 'relative', maxWidth: 600 }}>
        <Typography
          variant="h3"
          sx={{ color: 'common.white', fontWeight: 700, mb: 2, lineHeight: 1.2 }}
        >
          Datasite's APIs support your M&A journey
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: moondust[400], mb: 4, maxWidth: 520, lineHeight: 1.6 }}
        >
          Whether you are a developer, a startup, or a leading M&A shop, Datasite's well
          documented and industry leading APIs will allow you to develop efficiency enhancing
          integrations quickly and securely.
        </Typography>
        <Stack direction="row" spacing={1.5}>
          <HaloButton variant="contained" size="medium">
            Try For Free
          </HaloButton>
          <HaloButton
            variant="outlined"
            size="medium"
            sx={{
              color: moondust[300],
              borderColor: moondust[600],
              '&:hover': { borderColor: moondust[400], bgcolor: moondust[800] },
            }}
          >
            View API Catalog
          </HaloButton>
        </Stack>
      </Box>
    </Box>
  );
}

// ── Customer logos section (MIVS-2910) ────────────────────────────────────────
const customerLogos = [
  'Goldman Sachs',
  'JP Morgan',
  'Lazard',
  'Kirkland & Ellis',
  'PwC',
  'Deloitte',
  'EY',
];

function CustomerLogosSection() {
  return (
    <Box
      sx={{
        bgcolor: 'background.defaultAlt',
        py: 5,
        px: 8,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography
        variant="overline"
        sx={{ display: 'block', textAlign: 'center', color: 'text.disabled', letterSpacing: '0.1em', mb: 3 }}
      >
        Organizations using our APIs
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 5,
        }}
      >
        {customerLogos.map((name) => (
          <Typography
            key={name}
            variant="body2"
            sx={{ fontWeight: 600, color: 'text.disabled', letterSpacing: '0.02em', userSelect: 'none' }}
          >
            {name}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

// ── "Why choose" section ──────────────────────────────────────────────────────
const benefits = [
  { title: 'Faster decisions', desc: 'Make key performance indicators (KPIs) more visible.' },
  { title: 'Better efficiency', desc: 'Reduce time and effort spent on manual processes.' },
  {
    title: 'Consistent experience',
    desc: 'Provide Datasite-secured data rooms in the familiar environment of your own platform.',
  },
  { title: 'Rigorous security', desc: 'Depend on OAuth 2.0 and the latest security protocols.' },
  { title: 'Rapid setup', desc: 'Connect with confidence using detailed documentation and support.' },
];

function WhyChooseSection() {
  return (
    <Box sx={{ bgcolor: 'background.paper', py: 8, px: 8 }}>
      <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center', mb: 6, color: 'text.primary' }}>
        Why choose Datasite's APIs?
      </Typography>
      <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
        {/* video placeholder */}
        <Box
          sx={{
            flex: '0 0 280px',
            width: 280,
            aspectRatio: '16/9',
            bgcolor: moondust[900],
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            '&:hover .play-icon': { opacity: 0.8 },
          }}
        >
          <Box
            className="play-icon"
            sx={{
              width: 56,
              height: 56,
              bgcolor: 'primary.main',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'opacity 0.15s',
            }}
          >
            <FontAwesomeIcon icon={faCirclePlay} size="2x" style={{ color: moondust[50], marginLeft: 2 }} />
          </Box>
        </Box>

        {/* benefits list */}
        <Box sx={{ flex: 1 }}>
          <Stack divider={<Divider />}>
            {benefits.map((b) => (
              <Box key={b.title} sx={{ display: 'flex', gap: 1.5, py: 1.75 }}>
                <Box sx={{ pt: 0.25, color: 'primary.main', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faCheck} />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {b.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {b.desc}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

// ── API Use Cases section ─────────────────────────────────────────────────────
const useCases = [
  {
    icon: faArrowUpFromBracket,
    title: 'Speed and Precision',
    desc: 'Document Upload API for time-efficient project management.',
    cta: 'Read the Use Case',
  },
  {
    icon: faArrowsRotate,
    title: 'Increased Efficiency',
    desc: 'Datasite Project APIs for integrated projects to enhance customization.',
    cta: 'Read the Use Case',
  },
  {
    icon: faShieldHalved,
    title: 'Project Integrity',
    desc: 'Datasite Membership APIs for permitting the right people, every time.',
    cta: 'Read the Use Case',
  },
  {
    icon: faChartLine,
    title: 'Powering Insights',
    desc: 'Datasite API for seamlessly managing details about your pipeline opportunities.',
    cta: 'Coming Soon',
    comingSoon: true,
  },
];

function UseCasesSection() {
  return (
    <Box
      sx={{
        bgcolor: 'background.defaultAlt',
        py: 8,
        px: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center', mb: 5, color: 'text.primary' }}>
        API Use Cases
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 2,
          maxWidth: 720,
          mx: 'auto',
        }}
      >
        {useCases.map((uc) => (
          <Box
            key={uc.title}
            sx={{
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              '&:hover': { borderColor: 'action.focus', boxShadow: 1 },
              transition: 'border-color 0.15s, box-shadow 0.15s',
            }}
          >
            <Box sx={{ color: 'primary.main', fontSize: '1.375rem' }}>
              <FontAwesomeIcon icon={uc.icon} />
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {uc.title}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', flex: 1 }}>
              {uc.desc}
            </Typography>
            {uc.comingSoon ? (
              <Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic', mt: 0.5 }}>
                Coming Soon
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  mt: 0.5,
                  color: 'primary.dark',
                  cursor: 'pointer',
                  '&:hover': { color: 'primary.main' },
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'inherit' }}>
                  {uc.cta}
                </Typography>
                <FontAwesomeIcon icon={faArrowRight} size="xs" />
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ── Featured Product Collections ──────────────────────────────────────────────
const collections = [
  { title: 'Projects', desc: 'Create and retrieve projects or invite a user to a project.' },
  { title: 'Metadata', desc: 'Retrieve filerooms and their metadata children in your project.' },
  { title: 'Uploads', desc: 'Upload documents to a project.' },
];

function FeaturedCollectionsSection() {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        py: 8,
        px: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center', mb: 5, color: 'text.primary' }}>
        Featured Product Collections
      </Typography>
      <Box sx={{ display: 'flex', gap: 4, alignItems: 'stretch', maxWidth: 800, mx: 'auto' }}>
        {/* image placeholder */}
        <Box
          sx={{
            flex: '0 0 260px',
            width: 260,
            minHeight: 200,
            borderRadius: 2,
            overflow: 'hidden',
            backgroundImage: `linear-gradient(135deg, ${moondust[800]} 0%, ${moondust[900]} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img src={DatasiteLogoCircleSvg} width={48} height={48} alt="" style={{ opacity: 0.25 }} />
        </Box>

        {/* collection list */}
        <Box sx={{ flex: 1 }}>
          <Stack divider={<Divider />}>
            {collections.map((col) => (
              <Box key={col.title} sx={{ py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {col.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {col.desc}
                  </Typography>
                </Box>
                <HaloButton
                  variant="text"
                  size="small"
                  endIcon={<FontAwesomeIcon icon={faArrowRight} size="xs" />}
                  sx={{ flexShrink: 0, color: 'primary.dark' }}
                >
                  View APIs
                </HaloButton>
              </Box>
            ))}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  const links = ['Terms of Use', 'Privacy Notice', 'Cookie Preferences', 'Service Agreement', 'Suppliers'];
  return (
    <Box
      sx={{
        bgcolor: 'background.defaultAlt',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: 3,
        px: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <img src={DatasiteLogoCircleSvg} width={18} height={18} alt="Datasite" />
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Datasite
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {links.map((link) => (
          <Typography
            key={link}
            variant="caption"
            sx={{ color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'text.primary' } }}
          >
            {link}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function DevPortalHomepage() {
  return (
    <DatasitePrototypeShell
      productName="Developers"
      navItems={devPortalNavItems}
      search={false}
      hideSidecar={false}
    >
      <HeroSection />
      <CustomerLogosSection />
      <WhyChooseSection />
      <UseCasesSection />
      <FeaturedCollectionsSection />
      <Footer />
    </DatasitePrototypeShell>
  );
}
