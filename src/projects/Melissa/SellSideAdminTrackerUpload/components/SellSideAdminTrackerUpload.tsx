/**
 * Sell-Side Admin Tracker Upload for Buyer A
 *
 * Option B ("Animate-in Dialog Sheet") pattern from MIVS-2779, extended with:
 * - Role-based permission selector (default: Admin full access)
 * - Full chat conversation view after submission
 * - Role-aware context message in the user bubble
 *
 * Colors match the MIVS-2779 HTML prototype exactly (light mode).
 */
import {
  faArrowRightToLine,
  faBars,
  faBoxArchive,
  faChevronDown,
  faCloudArrowDown,
  faCloudArrowUp,
  faFolder,
  faFolderOpen,
  faInbox,
  faPlus,
  faSparkle,
  faStar,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  IconButton,
  LinearProgress,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import { HaloSelect } from '~/theme/halo/components';

// ── Color tokens from MIVS-2779 prototype ────────────────────────────────────
const C = {
  blueflame:       '#3354F4',
  btnBg:           '#485EF0',
  btnHover:        '#3A4ED4',
  dzBg:            '#F5F7FF',
  dzHover:         '#EBF0FF',
  dialogIconBg:    '#EBF0FF',
  textPrimary:     '#323232',
  textSecondary:   '#6A6A69',
  textDisabled:    'rgba(31,34,39,0.38)',
  divider:         'rgba(25,25,25,0.12)',
  inputBorder:     'rgba(25,25,25,0.23)',
  hover:           'rgba(84,89,99,0.04)',
  selected:        'rgba(25,25,25,0.08)',
  procCardBg:      '#FAFAF7',
  planCardBg:      '#F8F9FB',
  stepDoneBg:      '#C7D2FE',
  stepDoneCheck:   '#485EF0',
  stepConnDone:    '#C7D2FE',
  progressDone:    '#22C55E',
  userBubbleBg:    '#F3F4F6',
  userAvatarBg:    '#485EF0',
  readyCardBg:     '#F6FEF9',
  readyCardBorder: '#BBF7D0',
  successText:     '#16A34A',
  orange:          '#EF601A',
  white:           '#FFFFFF',
  paperAlt:        '#FAFAF7',
};

const SIDECAR_WIDTH = 380;

type UploadState = 'idle' | 'uploading' | 'ready';
type SidecarView  = 'chips' | 'chat';

const ROLES = [
  { value: 'admin',   label: 'Admin (full access)' },
  { value: 'buyer-a', label: 'Buyer A' },
  { value: 'buyer-b', label: 'Buyer B' },
  { value: 'buyer-c', label: 'Buyer C' },
  { value: 'buyer-d', label: 'Buyer D' },
];

const PLAN_STEPS = [
  'Uploaded and parsed the tracker',
  'Categorized questions by topic',
  'Searched dataroom for relevant documents',
  'Drafted answers and generated citations',
  'Compiled results',
];

// ── Blueflame logo mark ───────────────────────────────────────────────────────
function BlueflameLogoMark({ size = 22 }: { size?: number }) {
  return (
    <Box sx={{ width: size, height: size, borderRadius: '50%', bgcolor: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <FontAwesomeIcon icon={faSparkle} style={{ color: C.white, fontSize: size * 0.46 }} />
    </Box>
  );
}

// ── Left document drawer ──────────────────────────────────────────────────────
function DocumentDrawer() {
  const [tab, setTab] = useState(1);
  return (
    <Box sx={{ width: 230, flexShrink: 0, borderRight: `1px solid ${C.divider}`, bgcolor: C.white, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{ minHeight: 44, px: 1, borderBottom: `1px solid ${C.divider}`, '& .MuiTab-root': { minHeight: 44, py: 0, fontSize: '0.8125rem', textTransform: 'none', color: C.textSecondary }, '& .Mui-selected': { color: `${C.blueflame} !important` }, '& .MuiTabs-indicator': { bgcolor: C.blueflame } }}
      >
        <Tab label="Insights" />
        <Tab label="Folders & Shortcuts" />
      </Tabs>

      <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.75 }}>
          <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, color: C.textSecondary }} />
          <Typography sx={{ fontWeight: 600, color: C.textSecondary, fontSize: '0.75rem', letterSpacing: '0.04em' }}>Shortcuts</Typography>
        </Box>
        {[{ icon: faInbox, label: 'Inbox' }, { icon: faStar, label: 'Favorites' }, { icon: faCloudArrowDown, label: 'Downloads' }].map(({ icon, label }) => (
          <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 0.625, borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: C.hover } }}>
            <Box sx={{ width: 16, color: C.textSecondary, display: 'flex', justifyContent: 'center', fontSize: 14 }}><FontAwesomeIcon icon={icon} /></Box>
            <Typography sx={{ fontSize: '0.8125rem', color: C.textPrimary }}>{label}</Typography>
          </Box>
        ))}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.75, mt: 0.5 }}>
          <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11, color: C.textSecondary }} />
          <Typography sx={{ fontWeight: 600, color: C.textSecondary, fontSize: '0.75rem', letterSpacing: '0.04em' }}>Index</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 0.625, borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: C.hover } }}>
          <Box sx={{ width: 16, color: C.textSecondary, display: 'flex', justifyContent: 'center', fontSize: 14 }}><FontAwesomeIcon icon={faBoxArchive} /></Box>
          <Typography sx={{ fontSize: '0.8125rem', color: C.textPrimary }}>Fileroom</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 0.625, pl: 3, borderRadius: 1, bgcolor: C.selected }}>
          <Box sx={{ width: 16, color: C.textSecondary, display: 'flex', justifyContent: 'center', fontSize: 14 }}><FontAwesomeIcon icon={faFolderOpen} /></Box>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: C.textPrimary }}>Financial Statements</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 0.625, pl: 3, borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: C.hover } }}>
          <Box sx={{ width: 16, color: C.textSecondary, display: 'flex', justifyContent: 'center', fontSize: 14 }}><FontAwesomeIcon icon={faFolder} /></Box>
          <Typography sx={{ fontSize: '0.8125rem', color: C.textPrimary }}>Legal Documents</Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ── Main content placeholders ─────────────────────────────────────────────────
function DocumentContent() {
  return (
    <Box sx={{ flex: 1, overflowY: 'auto', p: 3, bgcolor: C.white }}>
      <Box sx={{ maxWidth: 560 }}>
        {[38, 100, 72, 100, 46, 100, 65].map((w, i) => (
          <Box key={i} sx={{ height: i === 0 ? 18 : 13, width: `${w}%`, bgcolor: C.paperAlt, borderRadius: 0.5, mb: i === 0 ? 2 : 1, mt: i === 4 ? 2.5 : 0 }} />
        ))}
      </Box>
    </Box>
  );
}

// ── Plan step row ─────────────────────────────────────────────────────────────
function PlanStep({ label, state }: { label: string; state: 'pending' | 'spinning' | 'done' }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, py: '8px', position: 'relative', '&:not(:last-child)::before': { content: '""', position: 'absolute', left: '13px', top: 30, bottom: -8, width: '2px', bgcolor: state === 'done' ? C.stepConnDone : C.divider } }}>
      <Box sx={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0, zIndex: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        ...(state === 'done'   ? { bgcolor: C.stepDoneBg, border: `2px solid ${C.stepDoneBg}` } : {}),
        ...(state === 'spinning' ? { bgcolor: C.white, border: `2px solid ${C.btnBg}`, borderTopColor: 'transparent', animation: 'planSpin 700ms linear infinite', '@keyframes planSpin': { to: { transform: 'rotate(360deg)' } } } : {}),
        ...(state === 'pending' ? { bgcolor: C.white, border: `2px solid ${C.divider}` } : {}),
      }}>
        {state === 'done' && (
          <svg viewBox="0 0 10 8" width="12" height="12">
            <path d="M1 4l3 3 5-6" stroke={C.stepDoneCheck} strokeWidth="2.5" fill="none" />
          </svg>
        )}
      </Box>
      <Typography sx={{ fontSize: '0.8125rem', pt: '4px', flex: 1, color: state === 'spinning' ? C.textPrimary : C.textSecondary, fontWeight: state === 'spinning' ? 500 : 400, lineHeight: 1.4 }}>
        {label}
      </Typography>
    </Box>
  );
}

// ── Blueflame sidecar ─────────────────────────────────────────────────────────
function BlueflameSidecar() {
  const [sheetOpen,    setSheetOpen]    = useState(false);
  const [uploadState,  setUploadState]  = useState<UploadState>('idle');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [uploadPct,    setUploadPct]    = useState(0);
  const [isDragOver,   setIsDragOver]   = useState(false);
  const [view,         setView]         = useState<SidecarView>('chips');
  const [chatAnimStep, setChatAnimStep] = useState<number>(-1); // -1=thinking, 0-4=plan, 5=done

  const uploadTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const roleLabel = ROLES.find(r => r.value === selectedRole)?.label ?? selectedRole;

  const handleStartUpload = () => {
    setUploadState('uploading');
    setUploadPct(0);
    uploadTimer.current = setInterval(() => {
      setUploadPct(prev => {
        const next = prev + 7;
        if (next >= 100) { clearInterval(uploadTimer.current!); setUploadState('ready'); return 100; }
        return next;
      });
    }, 100);
  };

  const handleReset = () => {
    if (uploadTimer.current) clearInterval(uploadTimer.current);
    setUploadState('idle');
    setUploadPct(0);
  };

  const handleOpenSheet = () => { handleReset(); setSheetOpen(true); };
  const handleCloseSheet = () => { handleReset(); setSheetOpen(false); };

  const handleSubmit = () => {
    setSheetOpen(false);
    handleReset();
    setView('chat');
    setChatAnimStep(-1);

    // Animate through plan steps
    const delays = [800, 1600, 2300, 3000, 3700, 4400];
    delays.forEach((delay, i) => {
      setTimeout(() => setChatAnimStep(i), delay);
    });
  };

  useEffect(() => () => { if (uploadTimer.current) clearInterval(uploadTimer.current); }, []);

  return (
    <Box sx={{ width: SIDECAR_WIDTH, flexShrink: 0, borderLeft: `1px solid ${C.divider}`, bgcolor: C.white, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, height: 48, borderBottom: `1px solid ${C.divider}`, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <IconButton size="small" sx={{ color: C.textSecondary }}><FontAwesomeIcon icon={faBars} style={{ fontSize: 15 }} /></IconButton>
          <BlueflameLogoMark size={22} />
          <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: C.textPrimary }}>Blueflame</Typography>
        </Box>
        <Box sx={{ display: 'flex' }}>
          <IconButton size="small" sx={{ color: C.textSecondary }}><FontAwesomeIcon icon={faPlus} style={{ fontSize: 14 }} /></IconButton>
          <IconButton size="small" sx={{ color: C.textSecondary }}><FontAwesomeIcon icon={faArrowRightToLine} style={{ fontSize: 14 }} /></IconButton>
        </Box>
      </Box>

      {/* ── Chips view ── */}
      {view === 'chips' && (
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, pt: 4, pb: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1.375rem', color: C.textPrimary, mb: 0.5 }}>Hello, Daniel</Typography>
          <Typography sx={{ fontSize: '0.875rem', color: C.textSecondary, mb: 3 }}>What can I help with?</Typography>
          <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Upload chip */}
            <Box
              onClick={handleOpenSheet}
              sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: '9px', borderRadius: '10px', border: `1px solid ${C.divider}`, bgcolor: C.paperAlt, cursor: 'pointer', transition: 'background 120ms', '&:hover': { bgcolor: '#EBF0FF' } }}
            >
              <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: C.dzBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.blueflame, flexShrink: 0, border: `1px solid ${C.divider}` }}>
                <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 13 }} />
              </Box>
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: C.textPrimary }}>Upload a question tracker</Typography>
            </Box>
            {['Summarize key financial highlights', 'Highlight change of control clauses'].map(label => (
              <Box key={label} sx={{ px: 1.5, py: '9px', borderRadius: '10px', border: `1px solid ${C.divider}`, bgcolor: C.paperAlt, cursor: 'pointer', '&:hover': { bgcolor: C.hover } }}>
                <Typography sx={{ fontSize: '0.875rem', color: C.textPrimary }}>{label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* ── Chat view ── */}
      {view === 'chat' && (
        <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* User message */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <Box sx={{ bgcolor: C.userBubbleBg, borderRadius: '12px 2px 12px 12px', px: '14px', py: '12px', maxWidth: '85%' }}>
                <Typography sx={{ fontSize: '0.875rem', color: C.textPrimary, lineHeight: 1.5 }}>
                  Generate answers for a question tracker based on the content of the dataroom.
                </Typography>
                <Typography sx={{ fontSize: '0.8125rem', color: C.textSecondary, mt: '6px', lineHeight: 1.4 }}>
                  Answers are crafted from the {roleLabel} permission settings.
                </Typography>
                {/* File pill */}
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', mt: 1, px: '10px', py: '5px', border: `1px solid ${C.divider}`, borderRadius: '100px', bgcolor: C.white }}>
                  <svg viewBox="0 0 14 16" fill="none" width="14" height="14" style={{ flexShrink: 0 }}>
                    <rect width="14" height="16" rx="2" fill="#DCFCE7" />
                    <text x="7" y="12" textAnchor="middle" fontSize="8" fontWeight="700" fill="#15803D" fontFamily="sans-serif">x</text>
                  </svg>
                  <Typography sx={{ fontSize: '0.75rem', color: C.textPrimary }}>Buyer2-questions.xlsx</Typography>
                </Box>
              </Box>
              {/* DS avatar */}
              <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: C.userAvatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, fontSize: '0.75rem', fontWeight: 600, flexShrink: 0, letterSpacing: '0.5px' }}>
                DS
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.6875rem', color: 'rgba(31,34,39,0.38)', pr: '4px' }}>4:47pm</Typography>
          </Box>

          {/* Agent thinking */}
          {chatAnimStep === -1 && (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <BlueflameLogoMark size={28} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', py: '6px' }}>
                <Typography sx={{ fontSize: '0.875rem', color: C.textSecondary }}>Thinking</Typography>
                <Box sx={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <Box key={i} sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: C.textSecondary, animation: 'blink 1.2s ease-in-out infinite', animationDelay: `${i * 0.2}s`, '@keyframes blink': { '0%,80%,100%': { opacity: 0.3 }, '40%': { opacity: 1 } } }} />
                  ))}
                </Box>
              </Box>
            </Box>
          )}

          {/* Plan card */}
          {chatAnimStep >= 0 && (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <BlueflameLogoMark size={28} />
              <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {/* Plan card */}
                <Box sx={{ bgcolor: C.planCardBg, borderRadius: '10px', px: 2, py: 1.75, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {/* Header */}
                  <Box>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: C.textPrimary, mb: '2px' }}>
                      {chatAnimStep >= 5 ? 'Executed plan' : "Here's the plan"}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 300, color: C.textSecondary }}>
                      Goal: Answer the question tracker with cited sources
                    </Typography>
                  </Box>

                  {/* Progress bar */}
                  <Box>
                    <Typography sx={{ fontSize: '0.6875rem', color: C.textSecondary, mb: '4px' }}>
                      {chatAnimStep >= 5 ? '5 of 5 complete' : `${chatAnimStep} of 5 complete`}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={chatAnimStep >= 5 ? 100 : (chatAnimStep / 5) * 100}
                      sx={{ height: 3, borderRadius: '100px', bgcolor: '#E0E0E0', '& .MuiLinearProgress-bar': { bgcolor: chatAnimStep >= 5 ? C.progressDone : C.btnBg, borderRadius: '100px' } }}
                    />
                  </Box>

                  {/* Steps */}
                  <Box>
                    {PLAN_STEPS.map((label, i) => {
                      const state = chatAnimStep >= 5 ? 'done' : i < chatAnimStep ? 'done' : i === chatAnimStep ? 'spinning' : 'pending';
                      return <PlanStep key={i} label={label} state={state} />;
                    })}
                  </Box>
                </Box>

                {/* Final response */}
                {chatAnimStep >= 5 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: C.textPrimary }}>Your tracker is ready</Typography>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 300, color: C.textSecondary, mb: '4px' }}>247 answers with dataroom citations.</Typography>
                    <Box
                      component="button"
                      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: '18px', py: '10px', bgcolor: C.btnBg, color: C.white, borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, fontFamily: 'Figtree, Helvetica, Arial, sans-serif', transition: 'background 120ms', '&:hover': { bgcolor: C.btnHover } }}
                    >
                      Download Tracker
                      <FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 14, flexShrink: 0 }} />
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          )}
          {chatAnimStep >= 5 && (
            <Typography sx={{ fontSize: '0.6875rem', color: 'rgba(31,34,39,0.38)', pl: '36px' }}>4:48pm</Typography>
          )}
        </Box>
      )}

      {/* Footer — always visible */}
      <Box sx={{ px: 2, pb: 1.5, pt: 1, borderTop: `1px solid ${C.divider}`, flexShrink: 0, bgcolor: C.white }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Box sx={{ width: 24, height: 24, borderRadius: '6px', bgcolor: C.blueflame, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Typography sx={{ color: C.white, fontSize: '0.625rem', fontWeight: 700 }}>D</Typography>
          </Box>
          <Button
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />}
            sx={{ color: C.textPrimary, fontWeight: 500, fontSize: '0.8125rem', px: 0.5, minWidth: 0, textTransform: 'none', '&:hover': { bgcolor: C.hover } }}
          >
            Project Orange
          </Button>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', border: `1px solid ${C.inputBorder}`, borderRadius: '10px', px: 2, py: 1, gap: 1, bgcolor: C.white }}>
          <Typography sx={{ flex: 1, fontSize: '0.875rem', color: C.textDisabled }}>How can I help you today?</Typography>
          <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: C.btnBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer', '&:hover': { bgcolor: C.btnHover } }}>
            <FontAwesomeIcon icon={faSparkle} style={{ color: C.white, fontSize: 12 }} />
          </Box>
        </Box>
        <Typography sx={{ color: C.textDisabled, fontSize: '0.6875rem', display: 'block', textAlign: 'center', mt: 0.75 }}>
          Powered by Blueflame AI. Always review for accuracy.
        </Typography>
      </Box>

      {/* ── Upload dialog sheet ── */}
      {sheetOpen && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <Box sx={{ flex: 1, bgcolor: 'rgba(0,0,0,0.15)' }} onClick={handleCloseSheet} />
          <Box sx={{ bgcolor: C.white, borderTop: `1px solid ${C.divider}`, boxShadow: '0 -4px 20px rgba(0,0,0,0.10)', display: 'flex', flexDirection: 'column', maxHeight: '88%', overflow: 'hidden' }}>

            {/* Sheet header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 2.5, pb: 1.5, flexShrink: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 28, height: 28, bgcolor: C.dialogIconBg, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.blueflame, flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 14 }} />
                </Box>
                <Typography sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.textPrimary }}>Upload your question tracker</Typography>
              </Box>
              <Box component="button" onClick={handleCloseSheet} sx={{ width: 24, height: 24, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.textSecondary, cursor: 'pointer', border: 'none', bgcolor: 'transparent', '&:hover': { bgcolor: C.hover } }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              </Box>
            </Box>

            {/* Sheet body */}
            <Box sx={{ overflowY: 'auto', px: 2, pb: 2.5, display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Typography sx={{ fontSize: '0.8125rem', fontWeight: 300, color: C.textSecondary, lineHeight: 1.5 }}>
                Search the whole project, or narrow the context before uploading.
              </Typography>

              {/* Role selector */}
              <Box>
                <Typography sx={{ fontSize: '0.8125rem', color: C.textSecondary, lineHeight: 1.5, mb: '8px' }}>
                  Answer with permissioning from this role:
                </Typography>
                <HaloSelect
                  value={selectedRole}
                  onChange={v => setSelectedRole(String(v))}
                  options={ROLES}
                  fullWidth
                />
              </Box>

              {/* Project selector chip */}
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', px: '10px', py: '5px', border: `1px solid ${C.divider}`, borderRadius: '100px', cursor: 'pointer', bgcolor: C.white, width: 'fit-content', '&:hover': { bgcolor: C.hover } }}>
                <Box sx={{ width: 22, height: 22, borderRadius: '6px', bgcolor: C.blueflame, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Typography sx={{ color: C.white, fontSize: '0.625rem', fontWeight: 700 }}>D</Typography>
                </Box>
                <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: C.textPrimary }}>Project Orange</Typography>
                <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10, color: C.textSecondary }} />
              </Box>

              {/* Idle drop zone */}
              {uploadState === 'idle' && (
                <Box
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={e => { e.preventDefault(); setIsDragOver(false); handleStartUpload(); }}
                  onClick={handleStartUpload}
                  sx={{ border: `1.5px dashed ${C.blueflame}`, borderRadius: '10px', bgcolor: isDragOver ? C.dzHover : C.dzBg, p: '20px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer', transition: 'background 120ms', '&:hover': { bgcolor: C.dzHover } }}
                >
                  <Box sx={{ width: 40, height: 40, bgcolor: C.dialogIconBg, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.blueflame }}>
                    <FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 18 }} />
                  </Box>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: 'rgba(31,34,39,0.87)', textAlign: 'center', lineHeight: 1.4 }}>Upload your question tracker.</Typography>
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: 300, color: 'rgba(31,34,39,0.87)', textAlign: 'center', lineHeight: 1.5 }}>Blueflame drafts answers from your dataroom.</Typography>
                  <Box
                    component="button"
                    onClick={e => { e.stopPropagation(); handleStartUpload(); }}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', px: '16px', py: '6px', bgcolor: C.btnBg, color: C.white, borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'Figtree, Helvetica, Arial, sans-serif', mt: 0.5, '&:hover': { bgcolor: C.btnHover } }}
                  >
                    <FontAwesomeIcon icon={faCloudArrowUp} style={{ width: 16, height: 14, flexShrink: 0 }} />
                    Upload Tracker
                  </Box>
                  <Typography sx={{ fontSize: '0.6875rem', color: 'rgba(31,34,39,0.6)' }}>.xlsx or .csv · Up to 25MB</Typography>
                </Box>
              )}

              {/* Uploading */}
              {uploadState === 'uploading' && (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', p: '20px 16px', textAlign: 'center' }}>
                  <Box sx={{ width: 48, height: 48, bgcolor: '#DCFCE7', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Typography sx={{ fontSize: 18, fontWeight: 700, color: '#15803D' }}>X</Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.9375rem', fontWeight: 600, color: C.textPrimary }}>Buyer2-questions.xlsx</Typography>
                  <Box sx={{ width: '100%', height: 6, bgcolor: '#E0E0E0', borderRadius: '100px', overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', width: `${uploadPct}%`, bgcolor: C.btnBg, borderRadius: '100px', transition: 'width 300ms ease' }} />
                  </Box>
                  <Box component="button" onClick={handleReset} sx={{ fontSize: '0.875rem', fontWeight: 600, color: C.textSecondary, bgcolor: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', p: '4px 8px', '&:hover': { color: C.textPrimary } }}>Cancel</Box>
                </Box>
              )}

              {/* Ready */}
              {uploadState === 'ready' && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', px: '12px', py: '10px', bgcolor: C.readyCardBg, border: `1px solid ${C.readyCardBorder}`, borderRadius: '8px' }}>
                    <Box sx={{ width: 28, height: 34, bgcolor: '#E8F5E9', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#1D6F42' }}>X</Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: C.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Buyer2-questions.xlsx</Typography>
                      <Typography sx={{ fontSize: '0.6875rem', color: C.successText, mt: '1px' }}>Uploaded successfully</Typography>
                    </Box>
                    <Box component="button" onClick={handleReset} sx={{ fontSize: '0.75rem', color: C.textSecondary, textDecoration: 'underline', textUnderlineOffset: '2px', bgcolor: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0, '&:hover': { color: C.textPrimary } }}>Change</Box>
                  </Box>
                  <Typography sx={{ fontSize: '0.75rem', color: C.textSecondary }}>Answers may take a few minutes.</Typography>
                  <Box
                    component="button"
                    onClick={handleSubmit}
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', py: '8px', width: '100%', bgcolor: C.btnBg, color: C.white, borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500, border: 'none', cursor: 'pointer', fontFamily: 'inherit', '&:hover': { bgcolor: C.btnHover } }}
                  >
                    <FontAwesomeIcon icon={faSparkle} style={{ fontSize: 14, flexShrink: 0 }} />
                    Get answers
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function SellSideAdminTrackerUpload() {
  return (
    <DatasitePrototypeShell productMode="diligence" user={{ name: 'Daniel Samuels', initials: 'DS' }}>
      <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden', bgcolor: C.white }}>
        <DocumentDrawer />
        <DocumentContent />
        <BlueflameSidecar />
      </Box>
    </DatasitePrototypeShell>
  );
}
