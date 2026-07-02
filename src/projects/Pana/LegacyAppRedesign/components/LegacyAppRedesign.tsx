import { useState } from 'react';
import {
  faChevronLeft,
  faChevronRight,
  faFileLines,
  faGrid2Plus,
  faHouse,
  faPlus,
  faRectangleHistory,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import { appLogos } from '~/assets/app-logos';
import { cimSummaryApp } from './apps/CimSummary';
import { docComparisonApp } from './apps/DocComparison';
import { eSignatureApp } from './apps/ESignature';
import { rapidRedactApp } from './apps/RapidRedact';
import AppHeader from './AppHeader';
import ComingSoon from './ComingSoon';
import type { AppDef } from './types';

const marketplaceHomeNav: NavItem[] = [
  { label: 'Home',         icon: <FontAwesomeIcon icon={faHouse} /> },
  { label: 'Projects',     icon: <FontAwesomeIcon icon={faRectangleHistory} /> },
  { label: 'Marketplace',  icon: <FontAwesomeIcon icon={faGrid2Plus} />, active: true },
  { label: 'My Documents', icon: <FontAwesomeIcon icon={faFileLines} /> },
];

// Add new apps here as they are scaffolded.
const apps: AppDef[] = [docComparisonApp, eSignatureApp, rapidRedactApp, cimSummaryApp];

// Placeholder slots for apps not yet designed — shows in the controller switcher.
const pendingApps = ['Convert to Excel', 'Watermark', 'Translate'];

// ── Logo avatar (shared) ──────────────────────────────────────────────────────

function AppLogoAvatar({ logoKey, name, size = 24 }: { logoKey: string | null; name: string; size?: number }) {
  const src = logoKey ? appLogos[logoKey] : null;
  if (src) {
    return (
      <Box
        component="img"
        src={src}
        alt={name}
        sx={{ width: size, height: size, borderRadius: 0.5, objectFit: 'contain', flexShrink: 0 }}
      />
    );
  }
  return (
    <Avatar sx={{ width: size, height: size, fontSize: size * 0.45, bgcolor: 'primary.main', borderRadius: 0.5, flexShrink: 0 }}>
      {name.charAt(0)}
    </Avatar>
  );
}

// ── Flow controller (fixed bottom pill) ──────────────────────────────────────

interface FlowControllerProps {
  apps: AppDef[];
  pendingApps: string[];
  activeAppId: string;
  activeStateIndex: number;
  onSelectApp: (appId: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpTo: (index: number) => void;
}

function FlowController({
  apps,
  pendingApps,
  activeAppId,
  activeStateIndex,
  onSelectApp,
  onPrev,
  onNext,
  onJumpTo,
}: FlowControllerProps) {
  const activeApp = apps.find((a) => a.id === activeAppId) ?? apps[0];
  const totalSteps = activeApp.states.length;
  const isFirst = activeStateIndex === 0;
  const isLast = activeStateIndex === totalSteps - 1;
  const currentState = activeApp.states[activeStateIndex];

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1400,
        bgcolor: 'rgba(18, 18, 18, 0.78)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderRadius: '16px',
        px: 2,
        py: 1.25,
        color: 'white',
        boxShadow: '0 4px 32px rgba(0,0,0,0.35)',
        minWidth: 480,
        maxWidth: 680,
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
      }}
    >
      {/* ── App switcher row ── */}
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <Typography sx={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', mr: 0.5, flexShrink: 0, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          App
        </Typography>

        {apps.map((app) => {
          const isActive = app.id === activeAppId;
          return (
            <Box
              key={app.id}
              onClick={() => onSelectApp(app.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                py: 0.4,
                borderRadius: '8px',
                cursor: 'pointer',
                bgcolor: isActive ? 'rgba(255,255,255,0.18)' : 'transparent',
                border: isActive ? '1px solid rgba(255,255,255,0.25)' : '1px solid transparent',
                transition: 'background-color 0.15s ease',
                '&:hover': { bgcolor: isActive ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.1)' },
              }}
            >
              <AppLogoAvatar logoKey={app.logoKey} name={app.name} size={16} />
              <Typography sx={{ fontSize: 11, fontWeight: isActive ? 600 : 400, color: isActive ? 'white' : 'rgba(255,255,255,0.6)', lineHeight: 1 }}>
                {app.name}
              </Typography>
            </Box>
          );
        })}

        {/* Pending app slots */}
        {pendingApps.map((name) => (
          <Tooltip key={name} title={`${name} — not yet designed`} placement="top">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                py: 0.4,
                borderRadius: '8px',
                opacity: 0.35,
                border: '1px dashed rgba(255,255,255,0.25)',
                cursor: 'default',
              }}
            >
              <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', lineHeight: 1 }}>
                {name}
              </Typography>
            </Box>
          </Tooltip>
        ))}

        <Tooltip title="Ask Claude to scaffold the next app" placement="top">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 22,
              height: 22,
              borderRadius: '50%',
              border: '1px dashed rgba(255,255,255,0.25)',
              color: 'rgba(255,255,255,0.4)',
              ml: 0.5,
              flexShrink: 0,
            }}
          >
            <FontAwesomeIcon icon={faPlus} style={{ fontSize: 9 }} />
          </Box>
        </Tooltip>
      </Stack>

      {/* Divider */}
      <Box sx={{ height: '1px', bgcolor: 'rgba(255,255,255,0.1)', mx: -2 }} />

      {/* ── Step nav row ── */}
      <Stack direction="row" alignItems="center" gap={1}>
        <IconButton
          size="small"
          onClick={onPrev}
          disabled={isFirst}
          sx={{ color: 'white', '&.Mui-disabled': { color: 'rgba(255,255,255,0.2)' }, p: 0.5 }}
        >
          <FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: 11 }} />
        </IconButton>

        {/* Label + hint */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.95)', lineHeight: 1.3 }}>
            {currentState.label}
          </Typography>
          <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.3, mt: 0.15 }}>
            {currentState.hint ?? activeApp.tagline}
          </Typography>
        </Box>

        {/* Progress dots */}
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
          {activeApp.states.map((_, i) => (
            <Box
              key={i}
              sx={{
                width: i === activeStateIndex ? 16 : 6,
                height: 6,
                borderRadius: 3,
                bgcolor: i === activeStateIndex ? 'white' : 'rgba(255,255,255,0.25)',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
              }}
              onClick={() => onJumpTo(i)}
            />
          ))}
        </Stack>

        <IconButton
          size="small"
          onClick={onNext}
          disabled={isLast}
          sx={{ color: 'white', '&.Mui-disabled': { color: 'rgba(255,255,255,0.2)' }, p: 0.5 }}
        >
          <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: 11 }} />
        </IconButton>
      </Stack>
    </Box>
  );
}

// ── Root component ────────────────────────────────────────────────────────────

export default function LegacyAppRedesign() {
  const [activeAppId, setActiveAppId] = useState<string>(apps[0].id);
  const [activeStateIndex, setActiveStateIndex] = useState<number>(0);

  const activeApp = apps.find((a) => a.id === activeAppId) ?? apps[0];
  const activeState = activeApp.states[activeStateIndex];

  const handleSelectApp = (appId: string) => {
    if (appId === activeAppId) return;
    setActiveAppId(appId);
  };

  const handlePrev = () => setActiveStateIndex((i) => Math.max(0, i - 1));
  const handleNext = () => setActiveStateIndex((i) => Math.min(activeApp.states.length - 1, i + 1));

  return (
    <DatasitePrototypeShell productMode="home" navItems={marketplaceHomeNav}>
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* App header — full width, fixed height */}
        <Box sx={{ px: 3, pt: 3, flexShrink: 0, bgcolor: 'background.paperAlt' }}>
          <AppHeader logoKey={activeApp.logoKey} name={activeApp.name} />
        </Box>

        {/* Content area — fills remaining height, paperAlt background, no outer scroll */}
        <Box sx={{ flex: 1, minHeight: 0, px: 3, pb: 3, overflow: 'hidden', bgcolor: 'background.paperAlt' }}>
          {activeState.render ? (
            activeState.render()
          ) : (
            <ComingSoon />
          )}
        </Box>
      </Box>

      <FlowController
        apps={apps}
        pendingApps={pendingApps}
        activeAppId={activeAppId}
        activeStateIndex={activeStateIndex}
        onSelectApp={handleSelectApp}
        onPrev={handlePrev}
        onNext={handleNext}
        onJumpTo={(i) => setActiveStateIndex(i)}
      />
    </DatasitePrototypeShell>
  );
}
