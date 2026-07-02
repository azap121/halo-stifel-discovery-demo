import {
  faArrowTrendUp,
  faCheckCircle,
  faChartBar,
  faCompass,
  faEraser,
  faFileLines,
  faListCheck,
  faMagnifyingGlass,
  faSparkles,
  faUserLock,
  faUsers,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { DatasiteAppSwitcher, DatasiteAiButton, DatasitePrototypeShell } from '~/shared';
import { HaloButton, HaloChip } from '~/theme/halo/components';
import { amber, emerald, jade, moondust, ruby, tanzanite } from '~/theme/halo/theme';
import type { NavItem } from '~/shared/types';
import { BlueflameSidecarScene } from './BlueflameSidecarScene';
import { PrepareDashboardScene } from './PrepareDashboardScene';
import { PrepareDocumentsScene } from './PrepareDocumentsScene';

// ── Shared types ─────────────────────────────────────────────────────────────

export const TOTAL_CREDITS = 100;

export type CreditState = 'ok' | 'warn' | 'empty';

export interface Doc {
  id: number;
  name: string;
  type: 'docx' | 'pdf';
  pages: number;
  status: 'Published' | 'Processing';
  date: string;
  translationLang: string | null;
}

export type UpgradeContext = 'translation' | 'blueflame';

// ── Document data ─────────────────────────────────────────────────────────────

export const INITIAL_DOCS: Doc[] = [
  {
    id: 1,
    name: 'Prepare Plan (1)',
    type: 'docx',
    pages: 8,
    status: 'Published',
    date: '28/04/2026',
    translationLang: null,
  },
  {
    id: 2,
    name: 'Project Atlas — Information Memorandum',
    type: 'docx',
    pages: 45,
    status: 'Published',
    date: '28/04/2026',
    translationLang: null,
  },
  {
    id: 3,
    name: 'Financial Statements FY2024',
    type: 'pdf',
    pages: 22,
    status: 'Processing',
    date: '27/04/2026',
    translationLang: null,
  },
  {
    id: 4,
    name: 'Legal Structure Overview',
    type: 'docx',
    pages: 5,
    status: 'Published',
    date: '26/04/2026',
    translationLang: null,
  },
];

// ── Credits Chip ──────────────────────────────────────────────────────────────

export function CreditsChip({
  credits,
  total,
  onClick,
}: {
  credits: number;
  total: number;
  onClick?: () => void;
}) {
  const pct = (credits / total) * 100;
  const state: CreditState = credits === 0 ? 'empty' : credits / total < 0.2 ? 'warn' : 'ok';
  const barColor =
    state === 'empty' ? ruby[500] : state === 'warn' ? amber[500] : tanzanite[400];
  const borderColor =
    state === 'empty' ? ruby[700] : state === 'warn' ? amber[700] : 'divider';

  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        px: 1.5,
        py: 0.75,
        borderRadius: 1,
        border: '1px solid',
        borderColor,
        bgcolor: 'background.paper',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        minWidth: 130,
        '&:hover': onClick ? { bgcolor: 'action.hover' } : {},
        transition: 'background-color 150ms',
      }}
    >
      <Stack direction="row" alignItems="center" gap={0.75}>
        <Box sx={{ fontSize: 11, color: barColor, display: 'flex' }}>
          <FontAwesomeIcon icon={faSparkles} />
        </Box>
        <Typography variant="body2" sx={{ fontWeight: 600, color: barColor, lineHeight: 1 }}>
          {credits}
          <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}> / {total}</Box>
        </Typography>
      </Stack>
      <Box sx={{ height: 6, borderRadius: 3, bgcolor: 'divider', overflow: 'hidden' }}>
        <Box
          sx={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 3,
            bgcolor: barColor,
            transition: 'width 400ms ease',
          }}
        />
      </Box>
      <Typography variant="caption" sx={{ color: barColor, fontSize: 10, fontWeight: 700, lineHeight: 1 }}>
        {Math.round(pct)}% remaining
      </Typography>
    </Box>
  );
}

// ── Credits Nav Widget (left nav slot above notifications) ────────────────────

export function CreditsNavWidget({
  credits,
  total,
  expanded,
  onUpgrade,
}: {
  credits: number;
  total: number;
  expanded: boolean;
  onUpgrade?: () => void;
}) {
  const pct = credits / total;
  const state: CreditState = credits === 0 ? 'empty' : pct < 0.2 ? 'warn' : 'ok';
  // Halo semantic: emerald=green, amber=amber, ruby=red. Track always neutral.
  const fillColor =
    state === 'empty' ? ruby[500] : state === 'warn' ? amber[500] : emerald[500];
  const usedCredits = total - credits;
  const pctDisplay = Math.round(pct * 100);

  return (
    <Tooltip
      title={`${pctDisplay}% · ${credits} / ${total} credits remaining`}
      placement="right"
      arrow
      disableHoverListener={expanded}
      disableFocusListener={expanded}
      disableTouchListener={expanded}
    >
      <Box
        sx={{
          mx: expanded ? 1 : 0,
          mb: expanded ? 1 : 0,
          py: expanded ? 0 : '4px',
          transition: 'margin 200ms ease, padding 200ms ease',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: expanded ? 'row' : 'column',
            alignItems: expanded ? 'flex-start' : 'center',
            px: expanded ? 1.5 : '8px',
            py: expanded ? 1.5 : '6px',
            gap: expanded ? 1.5 : 0.5,
            borderRadius: expanded ? 1.5 : 0,
            border: '1px solid',
            borderColor: expanded ? 'divider' : 'transparent',
            bgcolor: expanded ? 'background.default' : 'transparent',
            transition: 'background-color 200ms ease',
          }}
        >
          {/* Vertical bar — same DOM element, transitions size */}
          <Box
            sx={{
              width: expanded ? 8 : 6,
              height: expanded ? 64 : 22,
              borderRadius: 2,
              bgcolor: moondust[200],
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              flexShrink: 0,
              transition: 'width 250ms ease, height 350ms ease',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: `${pct * 100}%`,
                bgcolor: fillColor,
                borderRadius: 2,
                transition: 'height 400ms ease, background-color 400ms ease',
              }}
            />
          </Box>

          {/* Text content group */}
          <Box sx={{ minWidth: 0 }}>
            {/* Percentage — visible in both states */}
            <Typography
              sx={{
                fontWeight: 700,
                color: fillColor,
                lineHeight: 1,
                fontSize: expanded ? '1.25rem' : '0.6rem',
                whiteSpace: 'nowrap',
                transition: 'font-size 200ms ease, color 400ms ease',
              }}
            >
              {pctDisplay}%
            </Typography>

            {/* Details + CTA — fade in when expanded */}
            <Box
              sx={{
                overflow: 'hidden',
                maxHeight: expanded ? 120 : 0,
                opacity: expanded ? 1 : 0,
                transition: 'max-height 300ms ease, opacity 200ms ease 50ms',
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontSize: 10, display: 'block', mt: 0.5, mb: 0.75, lineHeight: 1.3 }}
              >
                {usedCredits} of {total} credits used
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontSize: 10, display: 'block', mb: 1, lineHeight: 1.4 }}
              >
                Upgrade to Diligence for unlimited credits
              </Typography>
              {onUpgrade && (
                <HaloChip
                  label="Upgrade now"
                  size="small"
                  onClick={onUpgrade}
                  color="primary"
                />
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Tooltip>
  );
}

// ── Upgrade Modal ─────────────────────────────────────────────────────────────

function UpgradeModal({
  open,
  onClose,
  credits,
  context,
}: {
  open: boolean;
  onClose: () => void;
  credits: number;
  context: UpgradeContext;
}) {
  const [requested, setRequested] = useState(false);

  const handleClose = () => {
    setRequested(false);
    onClose();
  };

  const contextLabel = context === 'translation' ? 'Translation' : 'Blaze AI';

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 2 } }}
    >
      {!requested ? (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1}>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 1.5,
                    bgcolor: `${tanzanite[600]}22`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Box sx={{ fontSize: 16, color: tanzanite[400], display: 'flex' }}>
                    <FontAwesomeIcon icon={faArrowTrendUp} />
                  </Box>
                </Box>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                    Upgrade to Datasite Diligence
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {credits === 0
                      ? 'All credits have been used for this project'
                      : 'Unlimited access requires Diligence'}
                  </Typography>
                </Box>
              </Stack>
              <IconButton size="small" onClick={handleClose} sx={{ mt: -0.5 }}>
                <Box sx={{ fontSize: 14, display: 'flex' }}>
                  <FontAwesomeIcon icon={faXmark} />
                </Box>
              </IconButton>
            </Stack>
          </DialogTitle>

          <DialogContent sx={{ pt: 0 }}>
            <Stack gap={2}>
              {/* Exhausted detail */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: `${ruby[500]}44`,
                  bgcolor: `${ruby[900]}22`,
                  display: 'flex',
                  gap: 1.5,
                  alignItems: 'flex-start',
                }}
              >
                <Box sx={{ fontSize: 14, color: ruby[500], display: 'flex', mt: 0.25 }}>
                  <FontAwesomeIcon icon={faSparkles} />
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                  This project has used all{' '}
                  <Box component="span" sx={{ color: ruby[500], fontWeight: 600 }}>
                    {TOTAL_CREDITS} Prepare credits
                  </Box>
                  . Credits are shared across premium features — Translation, Blaze AI, and
                  more. Upgrade to Diligence for unlimited access.
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                Diligence includes unlimited {contextLabel.toLowerCase()} alongside full deal
                management. Your current Prepare work carries over. You won't be charged until
                your{' '}
                <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>
                  live period
                </Box>{' '}
                begins.
              </Typography>

              {/* Options */}
              <Stack gap={1}>
                {[
                  {
                    icon: faArrowTrendUp,
                    title: 'Request upgrade',
                    desc: 'Our team will be in touch to guide you through the SoW, pricing, and project conversion.',
                    action: () => setRequested(true),
                  },
                  {
                    icon: faSparkles,
                    title: 'Chat with Lana now',
                    desc: 'Speak with a Client Services specialist who can help convert your project immediately.',
                    action: handleClose,
                  },
                ].map(opt => (
                  <Box
                    key={opt.title}
                    component="button"
                    onClick={opt.action}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      p: 1.5,
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'background.default',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                      transition: 'border-color 150ms, background-color 150ms',
                      '&:hover': {
                        borderColor: tanzanite[400],
                        bgcolor: `${tanzanite[900]}22`,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1,
                        bgcolor: `${tanzanite[600]}22`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Box sx={{ fontSize: 14, color: tanzanite[400], display: 'flex' }}>
                        <FontAwesomeIcon icon={opt.icon} />
                      </Box>
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.25 }}>
                        {opt.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {opt.desc}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>

              <Stack direction="row" justifyContent="flex-end">
                <HaloButton variant="text" size="small" onClick={handleClose}>
                  Maybe later
                </HaloButton>
              </Stack>
            </Stack>
          </DialogContent>
        </>
      ) : (
        /* Confirmation state */
        <DialogContent>
          <Stack alignItems="center" textAlign="center" gap={2} py={2}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: `${jade[600]}22`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box sx={{ fontSize: 24, color: jade[500], display: 'flex' }}>
                <FontAwesomeIcon icon={faCheckCircle} />
              </Box>
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Request received
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, maxWidth: 320 }}>
              We've received your upgrade request. A member of our team will be in touch shortly to
              walk you through the SoW, build term, and live term agreement.{' '}
              <Box component="span" sx={{ fontWeight: 600, color: 'text.primary' }}>
                You won't be charged until your live period begins.
              </Box>
            </Typography>
            <HaloButton variant="contained" onClick={handleClose}>
              Done
            </HaloButton>
          </Stack>
        </DialogContent>
      )}
    </Dialog>
  );
}

// ── Root component ────────────────────────────────────────────────────────────

export default function PrepareUsageLimits() {
  const [activeView, setActiveView] = useState<'dashboard' | 'documents'>('dashboard');
  const [blazeOpen, setBlazeOpen] = useState(false);
  const [credits, setCredits] = useState(72);
  const [docs, setDocs] = useState<Doc[]>(INITIAL_DOCS);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeContext, setUpgradeContext] = useState<UpgradeContext>('translation');
  const [navExpanded, setNavExpanded] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const prevCreditsRef = useRef(credits);

  useEffect(() => {
    if (credits === 0 && prevCreditsRef.current !== 0) {
      setSnackbarOpen(true);
    }
    prevCreditsRef.current = credits;
  }, [credits]);

  const spendCredits = (amount: number): boolean => {
    if (credits === 0) return false;
    setCredits(prev => Math.max(0, prev - amount));
    return true;
  };

  const markTranslated = (docId: number, lang: string) => {
    setDocs(prev =>
      prev.map(d => (d.id === docId ? { ...d, translationLang: lang } : d))
    );
  };

  const navItems: NavItem[] = [
    { label: 'Dashboard', icon: <FontAwesomeIcon icon={faChartBar} />, active: activeView === 'dashboard', onClick: () => setActiveView('dashboard') },
    { label: 'Documents', icon: <FontAwesomeIcon icon={faFileLines} />, active: activeView === 'documents', onClick: () => setActiveView('documents') },
    { label: 'Search', icon: <FontAwesomeIcon icon={faMagnifyingGlass} />, disabled: true },
    { label: 'Trackers', icon: <FontAwesomeIcon icon={faListCheck} />, disabled: true },
    { label: 'Users', icon: <FontAwesomeIcon icon={faUsers} />, disabled: true },
    { label: 'Permissions', icon: <FontAwesomeIcon icon={faUserLock} />, disabled: true },
    { label: 'Redaction', icon: <FontAwesomeIcon icon={faEraser} />, disabled: true },
    { label: 'Discover', icon: <FontAwesomeIcon icon={faCompass} />, disabled: true },
    { label: 'Upgrade to Diligence', icon: <FontAwesomeIcon icon={faArrowTrendUp} />, onClick: () => { setUpgradeContext('translation'); setUpgradeOpen(true); } },
  ];

  return (
    <>
      <DatasitePrototypeShell
        productMode="prepare"
        navItems={navItems}
        user={{ name: 'Matthew Miller', initials: 'MM' }}
        projectName="Project Atlas (Pre-launch)"
        hideSidecar
        expanded={navExpanded}
        onExpandedChange={setNavExpanded}
        bottomNavSlot={
          <CreditsNavWidget credits={credits} total={TOTAL_CREDITS} expanded={navExpanded} onUpgrade={() => { setUpgradeContext('translation'); setUpgradeOpen(true); }} />
        }
        topBarActions={
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <DatasiteAiButton onClick={() => setBlazeOpen(o => !o)} active={blazeOpen} />
            <DatasiteAppSwitcher />
          </Stack>
        }
      >
        <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
          <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {activeView === 'dashboard' ? (
              <Box sx={{ flex: 1, overflow: 'auto' }}>
                <PrepareDashboardScene
                  credits={credits}
                  totalCredits={TOTAL_CREDITS}
                  docs={docs}
                  onNavigateToDocuments={() => setActiveView('documents')}
                  onOpenUpgrade={() => { setUpgradeContext('translation'); setUpgradeOpen(true); }}
                />
              </Box>
            ) : (
              <PrepareDocumentsScene
                credits={credits}
                totalCredits={TOTAL_CREDITS}
                docs={docs}
                spendCredits={spendCredits}
                markTranslated={markTranslated}
                onOpenUpgrade={(ctx) => { setUpgradeContext(ctx); setUpgradeOpen(true); }}
              />
            )}
          </Box>
          {blazeOpen && (
            <Box sx={{ width: 440, flexShrink: 0, borderLeft: '1px solid', borderColor: 'divider', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <BlueflameSidecarScene
                docs={docs}
                credits={credits}
                totalCredits={TOTAL_CREDITS}
                onSpendCredits={spendCredits}
                onOpenUpgrade={() => { setUpgradeContext('blueflame'); setUpgradeOpen(true); }}
              />
            </Box>
          )}
        </Box>
      </DatasitePrototypeShell>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        credits={credits}
        context={upgradeContext}
      />

      <Snackbar
        open={snackbarOpen}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={10000}
        sx={{ top: '80px !important' }}
      >
        <Box
          sx={{
            bgcolor: ruby[900],
            border: '1px solid',
            borderColor: ruby[700],
            borderRadius: 1.5,
            px: 2,
            py: 1.25,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          }}
        >
          <Box sx={{ fontSize: 14, color: ruby[400], display: 'flex', flexShrink: 0 }}>
            <FontAwesomeIcon icon={faSparkles} />
          </Box>
          <Typography variant="body2" sx={{ color: ruby[200], lineHeight: 1.5, whiteSpace: 'nowrap' }}>
            <Box component="span" sx={{ fontWeight: 700 }}>0 credits remaining</Box> — features are now limited.
          </Typography>
          <HaloButton
            variant="contained"
            size="small"
            onClick={() => {
              setSnackbarOpen(false);
              setUpgradeContext('translation');
              setUpgradeOpen(true);
            }}
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            Upgrade to Diligence
          </HaloButton>
          <IconButton size="small" onClick={() => setSnackbarOpen(false)} sx={{ color: ruby[400], flexShrink: 0 }}>
            <Box sx={{ fontSize: 12, display: 'flex' }}>
              <FontAwesomeIcon icon={faXmark} />
            </Box>
          </IconButton>
        </Box>
      </Snackbar>

      {/* Floating prototype controls — jade green so it reads as "not UI" */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          bgcolor: jade[700],
          borderRadius: 3,
          px: 2,
          py: 1,
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          zIndex: 1200,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
          Prototype
        </Typography>
        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.25)' }} />
        {/* Credits presets */}
        <Stack direction="row" alignItems="center" gap={0.75}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Credits</Typography>
          {[100, 50, 15, 0].map(v => (
            <Box
              key={v}
              component="button"
              onClick={() => setCredits(v)}
              sx={{
                minWidth: 34, px: 0.75, height: 26, fontSize: 11,
                borderRadius: 1, border: '1px solid',
                cursor: 'pointer', fontFamily: 'inherit',
                bgcolor: credits === v ? 'rgba(255,255,255,0.25)' : 'transparent',
                color: credits === v ? 'white' : 'rgba(255,255,255,0.65)',
                borderColor: credits === v ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)',
                transition: 'all 150ms',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)', color: 'white' },
              }}
            >
              {v}
            </Box>
          ))}
        </Stack>
      </Box>
    </>
  );
}
