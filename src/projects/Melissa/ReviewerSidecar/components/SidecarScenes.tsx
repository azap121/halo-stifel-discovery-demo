/**
 * SidecarScenes.tsx
 *
 * Scene-specific body content for the Reviewer + Sidecar prototype.
 * These components replace the normal Sidecar chat body when a non-default
 * scene is active. They live in a separate file to keep ReviewerSidecar.tsx
 * navigable.
 *
 * Scenes handled here:
 *   - SidecarUpsellInline  (sceneKey === 'upsell-inline' | 'upsell-modal')
 *   - SidecarProjectBrief  (sceneKey === 'project-brief')
 *   - SidecarBulkQa        (sceneKey === 'bulk-qa')
 *   - UpsellModal          (overlay rendered from main component)
 */

import {
  faArrowDownToLine,
  faArrowRight,
  faCheck,
  faChevronDown,
  faCloudArrowUp,
  faCreditCard,
  faFolder,
  faLock,
  faPlus,
  faSparkles,
  faTriangleExclamation,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Checkbox, Dialog, DialogContent, FormControlLabel, InputAdornment, LinearProgress, Link, TextField } from '@mui/material';
import { Box, Stack, Typography } from '@mui/material';
import { ReactNode, useEffect, useState } from 'react';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import SubmitButtonSvg from '~/assets/submit-button.svg';
import {
  HaloButton,
  HaloDivider,
  HaloLink,
  HaloProgress,
} from '~/theme/halo/components';
import { amber, emerald, tanzanite } from '~/theme/halo/theme';

// ── Shared prompt input ───────────────────────────────────────────────────────

function SidecarPromptInput({ projectName = 'Project Lighthouse' }: { projectName?: string }) {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!text.trim()) return;
    setText('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <Box sx={{ px: 1.5, pb: 1.25, pt: 0.5, flexShrink: 0 }}>
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        {/* Project selector */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{ px: 1.5, pt: 1, pb: 0.25 }}
        >
          <Box
            sx={{
              width: 20,
              height: 20,
              borderRadius: 0.75,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 9,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            D
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.75rem' }}>
            {projectName}
          </Typography>
          <Box sx={{ fontSize: 9, color: 'text.disabled', display: 'flex' }}>
            <FontAwesomeIcon icon={faChevronDown} />
          </Box>
        </Stack>

        {/* Text input */}
        <TextField
          multiline
          maxRows={3}
          size="small"
          fullWidth
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder={submitted ? 'Question sent' : 'How can I help you today?'}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <Box
                    onClick={handleSubmit}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: text.trim() ? 'pointer' : 'default',
                      opacity: text.trim() ? 1 : 0.4,
                      transition: 'opacity 150ms',
                      '&:hover': text.trim() ? { opacity: 0.75 } : {},
                    }}
                  >
                    <Box component="img" src={SubmitButtonSvg} sx={{ width: 28, height: 28, display: 'block' }} />
                  </Box>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiInputBase-input': { fontSize: 13, px: 1.5, pb: 1.25, pt: 0.5 },
            '& .MuiInputBase-inputMultiline': { resize: 'none' },
          }}
        />
      </Box>
      <Typography
        variant="caption"
        component="p"
        sx={{ color: 'text.disabled', textAlign: 'center', mt: 0.625, fontSize: '0.68rem' }}
      >
        Powered by Blueflame AI. Always review for accuracy.
      </Typography>
    </Box>
  );
}

// ── Upsell Inline ─────────────────────────────────────────────────────────────

const REVIEWER_FEATURES = [
  'Get answers for a question tracker',
  'Identify information gaps',
  'Surface key deal risks',
  'Analyze with your chosen LLM',
];

// Brand constants (same as main component)
const BLUEFLAME_PURPLE = '#3B1F8C';

export function SidecarUpsellInline({ onGetAI }: { onGetAI?: () => void }) {
  return (
    <Box
      sx={{
        flex: 1,
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 3,
        py: 4,
        gap: 2.5,
      }}
    >
      {/* Blueflame logo mark */}
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            component="img"
            src={BlueflameSvg}
            sx={{ width: 34, height: 34 }}
          />
        </Box>
        {/* Badge dot */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 20,
            height: 20,
            borderRadius: '50%',
            bgcolor: '#f97316',
            border: '2.5px solid',
            borderColor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box sx={{ fontSize: 9, color: 'white', display: 'flex' }}>
            <FontAwesomeIcon icon={faPlus} />
          </Box>
        </Box>
      </Box>

      {/* Headline */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.75, lineHeight: 1.4 }}>
          Get Blueflame AI and go live with confidence
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          It only takes a second to unlock these features in your project
        </Typography>
      </Box>

      {/* Locked features */}
      <Stack spacing={1} sx={{ width: '100%' }}>
        {REVIEWER_FEATURES.map(feature => (
          <Stack
            key={feature}
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{
              px: 2,
              py: 0.875,
              borderRadius: 5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default',
            }}
          >
            <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faLock} />
            </Box>
            <Typography variant="caption" component="span" sx={{ color: 'text.secondary' }}>
              {feature}
            </Typography>
          </Stack>
        ))}
      </Stack>

      {/* CTA */}
      <Stack spacing={1} sx={{ width: '100%' }}>
        <HaloButton
          variant="contained"
          fullWidth
          size="large"
          onClick={onGetAI}
          sx={{ py: 1.25 }}
        >
          Get Blueflame AI
        </HaloButton>
        <HaloLink
          href="#"
          sx={{ textAlign: 'center', display: 'block', fontSize: '0.8125rem' }}
        >
          Deep dive into Datasite AI
        </HaloLink>
      </Stack>

    </Box>
  );
}

// ── Project Brief ─────────────────────────────────────────────────────────────

export function SidecarProjectBrief() {
  type ChatThread = { userMessage: string; aiResponse: ReactNode };
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [chatThread, setChatThread] = useState<ChatThread | null>(null);

  const openChat = (userMessage: string, aiResponse: ReactNode) =>
    setChatThread({ userMessage, aiResponse });

  // ── Pre-canned AI responses ────────────────────────────────────────────────

  const VISIT_ITEMS: Array<{
    dot: string;
    text: ReactNode;
    userMessage: string;
    aiResponse: ReactNode;
  }> = [
    {
      dot: 'success.main',
      text: <>3 documents added in the <strong>Legal</strong> workstream</>,
      userMessage: 'Show me the 3 new documents in the Legal workstream',
      aiResponse: (
        <>
          <Typography variant="caption" component="p" sx={{ mb: 1.25, lineHeight: 1.6 }}>
            Here are the 3 documents recently added to the Legal workstream:
          </Typography>
          <Stack spacing={0.875}>
            {[
              { name: 'Shareholder Agreement.pdf',             date: '2 days ago' },
              { name: 'Amended Articles of Incorporation.pdf', date: '3 days ago' },
              { name: 'IP Assignment Agreement.pdf',           date: '4 days ago' },
            ].map(doc => (
              <Stack key={doc.name} direction="row" alignItems="center" spacing={0.875}>
                <Box sx={{ fontSize: 11, color: 'primary.main', display: 'flex', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faFolder} />
                </Box>
                <Link href="#" underline="hover" variant="caption" sx={{ color: 'primary.main', lineHeight: 1.5, flex: 1 }}>
                  {doc.name}
                </Link>
                <Typography variant="caption" component="span" sx={{ color: 'text.disabled', flexShrink: 0, fontSize: '0.68rem' }}>
                  {doc.date}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </>
      ),
    },
    {
      dot: 'success.main',
      text: <>5 Q&amp;A questions answered by the deal team</>,
      userMessage: 'Show me the 5 Q&A questions that were recently answered',
      aiResponse: (
        <>
          <Typography variant="caption" component="p" sx={{ mb: 1.25, lineHeight: 1.6 }}>
            The deal team responded to 5 questions over the past 3 days:
          </Typography>
          <Stack spacing={1}>
            {[
              { q: 'What is the current ARR breakdown by customer segment?',  ws: 'Financial'  },
              { q: 'Are there any pending litigation matters?',                ws: 'Legal'      },
              { q: 'How is revenue recognized for multi-year contracts?',      ws: 'Financial'  },
              { q: 'What are the key SaaS metrics for the last 12 months?',   ws: 'Financial'  },
              { q: 'Any customer concentration risks above 10%?',             ws: 'Commercial' },
            ].map((item, i) => (
              <Stack key={i} direction="row" alignItems="flex-start" spacing={0.875}>
                <Typography variant="caption" component="span" sx={{ color: 'text.disabled', flexShrink: 0, lineHeight: 1.5 }}>
                  {i + 1}.
                </Typography>
                <Box>
                  <Typography variant="caption" component="p" sx={{ lineHeight: 1.5 }}>{item.q}</Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>{item.ws}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </>
      ),
    },
    {
      dot: amber[500],
      text: <>2 of your questions are awaiting a response</>,
      userMessage: 'Show me my 2 questions that are awaiting a response',
      aiResponse: (
        <>
          <Typography variant="caption" component="p" sx={{ mb: 1.25, lineHeight: 1.6 }}>
            You have 2 questions pending a response from the deal team:
          </Typography>
          <Stack spacing={1}>
            {[
              { q: 'Can you provide the cap table with all outstanding options and warrants?', submitted: '3 days ago', ws: 'Legal'     },
              { q: 'What are the terms of the existing debt facilities?',                      submitted: '5 days ago', ws: 'Financial' },
            ].map((item, i) => (
              <Box
                key={i}
                sx={{
                  border: '1px solid',
                  borderColor: amber[200],
                  borderRadius: 1.5,
                  p: 1.25,
                }}
              >
                <Typography variant="caption" component="p" sx={{ lineHeight: 1.5, mb: 0.5 }}>{item.q}</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.disabled', fontSize: '0.68rem' }}>
                  {item.ws} · Submitted {item.submitted}
                </Typography>
              </Box>
            ))}
          </Stack>
        </>
      ),
    },
  ];

  const ATTENTION_RESPONSE: ReactNode = (
    <>
      <Typography variant="caption" component="p" sx={{ mb: 1.25, lineHeight: 1.6 }}>
        The <strong>Shareholder Agreement</strong> (added 2 days ago) includes a <strong>right of first refusal (ROFR)</strong> clause that gives existing shareholders the right to purchase shares before they can be transferred to a third party.
      </Typography>
      <Typography variant="caption" component="p" sx={{ mb: 1.25, lineHeight: 1.6 }}>
        In an M&amp;A context, this may require consent waivers from existing shareholders before a clean acquisition can close — worth raising in Q&amp;A.
      </Typography>
      <Stack direction="row" alignItems="center" spacing={0.875}>
        <Box sx={{ fontSize: 11, color: 'primary.main', display: 'flex', flexShrink: 0 }}>
          <FontAwesomeIcon icon={faFolder} />
        </Box>
        <Link href="#" underline="hover" variant="caption" sx={{ color: 'primary.main' }}>
          Shareholder Agreement.pdf
        </Link>
      </Stack>
    </>
  );

  // ── Chat thread view ───────────────────────────────────────────────────────

  if (chatThread) {
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* Back link */}
          <Box
            onClick={() => setChatThread(null)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.625,
              cursor: 'pointer',
              color: 'text.disabled',
              '&:hover': { color: 'text.secondary' },
              mb: 0.5,
              alignSelf: 'flex-start',
            }}
          >
            <Box sx={{ fontSize: 10, display: 'flex', transform: 'rotate(180deg)' }}>
              <FontAwesomeIcon icon={faArrowRight} />
            </Box>
            <Typography variant="caption" component="span" sx={{ fontSize: '0.72rem' }}>
              Back to briefing
            </Typography>
          </Box>

          {/* User message — right aligned */}
          <Stack direction="row" alignItems="flex-start" justifyContent="flex-end" spacing={1}>
            <Box
              sx={{
                maxWidth: '82%',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderRadius: '12px 12px 2px 12px',
                px: 1.5,
                py: 1,
              }}
            >
              <Typography variant="caption" component="p" sx={{ lineHeight: 1.6, color: 'inherit' }}>
                {chatThread.userMessage}
              </Typography>
            </Box>
            {/* User avatar */}
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: tanzanite[500],
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 9,
                fontWeight: 700,
                flexShrink: 0,
                mt: '2px',
              }}
            >
              DS
            </Box>
          </Stack>

          {/* AI response — left aligned */}
          <Stack direction="row" alignItems="flex-start" spacing={1}>
            {/* Blueflame orange avatar */}
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: '#f97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: '2px',
              }}
            >
              <Box component="img" src={BlueflameSvg} sx={{ width: 16, height: 16, display: 'block' }} />
            </Box>

            {/* Response card */}
            <Box
              sx={{
                flex: 1,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '2px 12px 12px 12px',
                px: 1.75,
                py: 1.5,
              }}
            >
              {chatThread.aiResponse}
            </Box>
          </Stack>

        </Box>
        <SidecarPromptInput />
      </Box>
    );
  }

  // ── Brief view ─────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2.5 }}>

        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2.5 }}>
          <Box sx={{ fontSize: 14, color: 'primary.main', display: 'flex', flexShrink: 0 }}>
            <FontAwesomeIcon icon={faSparkles} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>
            Project Lighthouse — Briefing
          </Typography>
          <Typography
            variant="caption"
            component="span"
            sx={{ color: 'text.disabled', flexShrink: 0, fontSize: '0.7rem' }}
          >
            Generated just now
          </Typography>
        </Stack>

        {/* Since last visit — clickable items */}
        <Box sx={{ mb: 2.5 }}>
          <Typography
            variant="caption"
            component="p"
            sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.25 }}
          >
            Since your last visit
          </Typography>
          <Stack spacing={0.25}>
            {VISIT_ITEMS.map(({ dot, text, userMessage, aiResponse }, i) => (
              <Stack
                key={i}
                direction="row"
                alignItems="flex-start"
                spacing={1.25}
                onClick={() => openChat(userMessage, aiResponse)}
                sx={{
                  cursor: 'pointer',
                  borderRadius: 1.5,
                  px: 1,
                  py: 0.75,
                  mx: -1,
                  transition: 'background-color 120ms',
                  '&:hover': { bgcolor: 'action.hover' },
                  '&:hover .brief-arrow': { opacity: 1 },
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: dot,
                    mt: '6px',
                    flexShrink: 0,
                  }}
                />
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.5, flex: 1 }}>
                  {text}
                </Typography>
                <Box
                  className="brief-arrow"
                  sx={{ fontSize: 9, color: 'text.disabled', display: 'flex', flexShrink: 0, mt: '5px', opacity: 0, transition: 'opacity 120ms' }}
                >
                  <FontAwesomeIcon icon={faArrowRight} />
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>

        <HaloDivider sx={{ mb: 2.5 }} />

        {/* Worth your attention — clickable */}
        <Box sx={{ mb: 2.5 }}>
          <Typography
            variant="caption"
            component="p"
            sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.25 }}
          >
            Worth your attention
          </Typography>
          <Box
            onClick={() => openChat(
              'Tell me more about the Shareholder Agreement and the right of first refusal clause',
              ATTENTION_RESPONSE,
            )}
            sx={{
              p: 1.5,
              borderRadius: 1.5,
              bgcolor: amber[50],
              border: '1px solid',
              borderColor: amber[200],
              cursor: 'pointer',
              transition: 'opacity 120ms',
              '&:hover': { opacity: 0.8 },
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ flex: 1 }}>
                <Box sx={{ fontSize: 11, color: amber[600], display: 'flex', pt: '3px', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faTriangleExclamation} />
                </Box>
                <Typography variant="caption" component="p" sx={{ color: amber[800], lineHeight: 1.6 }}>
                  <strong>Shareholder Agreement</strong> was added 2 days ago. It contains a right of first refusal clause that may complicate a clean acquisition. Worth raising in Q&amp;A.
                </Typography>
              </Stack>
              <Box sx={{ fontSize: 9, color: amber[600], display: 'flex', flexShrink: 0, mt: '4px' }}>
                <FontAwesomeIcon icon={faArrowRight} />
              </Box>
            </Stack>
          </Box>
        </Box>

        <HaloDivider sx={{ mb: 2.5 }} />

        {/* Where to start — updated prompts */}
        <Box sx={{ mb: 1 }}>
          <Typography
            variant="caption"
            component="p"
            sx={{ fontWeight: 700, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.25 }}
          >
            Where to start
          </Typography>
          <Stack spacing={0.875}>
            {[
              'Get answers for a question tracker',
              'Surface key deal risks',
              'Identify information gaps',
            ].map(prompt => (
              <Box
                key={prompt}
                onClick={() => setActivePrompt(prompt)}
                sx={{
                  border: '1px solid',
                  borderColor: activePrompt === prompt ? 'primary.main' : 'divider',
                  bgcolor: activePrompt === prompt ? 'primary.50' : 'transparent',
                  borderRadius: 5,
                  px: 1.5,
                  py: 0.875,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 120ms',
                  '&:hover': { bgcolor: 'action.hover', borderColor: 'primary.light' },
                }}
              >
                <Typography
                  variant="caption"
                  component="p"
                  sx={{ color: activePrompt === prompt ? 'primary.main' : 'text.secondary' }}
                >
                  {prompt}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

      </Box>

      {/* Fixed prompt input */}
      <SidecarPromptInput />

    </Box>
  );
}

// ── Bulk Q Tracker — Option B ─────────────────────────────────────────────────

type BulkUploadState = 'idle' | 'uploading' | 'ready' | 'processing' | 'done';

const BULK_QA_CHIPS = ['Summarize key financial highlights', 'Highlight change of control clauses'];

const PLAN_STEPS = [
  { pending: 'Uploading and parsing tracker',          done: 'Uploaded and parsed the tracker'         },
  { pending: 'Categorize questions by topic',          done: 'Categorized questions by topic'           },
  { pending: 'Search dataroom for relevant documents', done: 'Searched dataroom for relevant documents' },
  { pending: 'Draft answers and generate citations',   done: 'Drafted answers and generated citations'  },
  { pending: 'Compile results into output file',       done: 'Compiled results'                         },
];


export function SidecarBulkQa() {
  const [dialogOpen,     setDialogOpen]     = useState(false);
  const [uploadState,    setUploadState]    = useState<BulkUploadState>('idle');
  const [progress,       setProgress]       = useState(0);
  const [completedSteps, setCompletedSteps] = useState(0);

  const startUpload = () => {
    setUploadState('uploading');
    setProgress(0);
    const id = setInterval(() => {
      setProgress(prev => {
        const next = prev + 10;
        if (next >= 100) {
          clearInterval(id);
          setUploadState('ready');
          return 100;
        }
        return next;
      });
    }, 100);
  };

  const submit = () => {
    setDialogOpen(false);
    setUploadState('processing');
    setCompletedSteps(0);
  };

  useEffect(() => {
    if (uploadState !== 'processing') return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    [900, 1800, 2700, 3600].forEach((delay, i) => {
      timers.push(setTimeout(() => setCompletedSteps(i + 1), delay));
    });
    timers.push(setTimeout(() => {
      setCompletedSteps(5);
      setUploadState('done');
    }, 4500));
    return () => timers.forEach(clearTimeout);
  }, [uploadState]);

  const reset = () => {
    setUploadState('idle');
    setProgress(0);
    setCompletedSteps(0);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    if (uploadState !== 'processing' && uploadState !== 'done') reset();
  };

  const isChat = uploadState === 'processing' || uploadState === 'done';

  return (
    <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>

      {/* ── Main body ── */}
      {!isChat ? (
        /* Home state — shown when idle / uploading / ready */
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            px: 3,
            pb: 3,
            gap: 1.75,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 500 }}>Hello, Daniel</Typography>
            <Typography variant="body2" sx={{ color: 'text.disabled', mt: 0.5 }}>What can I help with?</Typography>
          </Box>
          <Stack spacing={1} sx={{ width: '100%', mt: 0.5 }}>

            {/* Featured action card */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.25}
              onClick={() => setDialogOpen(true)}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                px: 1.5,
                py: 1.125,
                cursor: 'pointer',
                transition: 'background-color 120ms',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1,
                  bgcolor: 'action.hover',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                  flexShrink: 0,
                }}
              >
                <Box sx={{ fontSize: 14, display: 'flex' }}>
                  <FontAwesomeIcon icon={faCloudArrowUp} />
                </Box>
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4 }}>
                  Answer your question tracker
                </Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.4, fontWeight: 300 }}>
                  Blueflame will draft answers from the dataroom
                </Typography>
              </Box>
            </Stack>

            {/* Pill chips */}
            {BULK_QA_CHIPS.map(label => (
              <Box
                key={label}
                sx={{
                  borderRadius: 5,
                  px: 1.5,
                  py: 0.875,
                  textAlign: 'center',
                  bgcolor: 'action.hover',
                }}
              >
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                  {label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      ) : (
        /* ── Chat thread — shown after submission ── */
        <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* User message — right aligned */}
          <Stack direction="row" alignItems="flex-start" justifyContent="flex-end" spacing={1}>
            <Box sx={{ maxWidth: '82%' }}>
              {/* Bubble */}
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  borderRadius: '12px 12px 2px 12px',
                  px: 1.5,
                  py: 1,
                  mb: 0.75,
                }}
              >
                <Typography variant="caption" component="p" sx={{ lineHeight: 1.6, color: 'inherit' }}>
                  Generate answers for a question tracker based on the content of the dataroom.
                </Typography>
              </Box>
              {/* File chip */}
              <Stack direction="row" justifyContent="flex-end">
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.625}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    px: 0.875,
                    py: 0.375,
                    bgcolor: 'action.hover',
                    display: 'inline-flex',
                  }}
                >
                  <Box
                    sx={{
                      width: 14,
                      height: 18,
                      bgcolor: emerald[50],
                      borderRadius: 0.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Typography variant="caption" sx={{ fontSize: '0.48rem', fontWeight: 800, color: emerald[700], lineHeight: 1 }}>
                      XLS
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                    Buyer2-questions.xlsx
                  </Typography>
                </Stack>
              </Stack>
            </Box>
            {/* DS avatar */}
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: tanzanite[500],
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 9,
                fontWeight: 700,
                flexShrink: 0,
                mt: '2px',
              }}
            >
              DS
            </Box>
          </Stack>

          {/* AI plan card — left aligned */}
          <Stack direction="row" alignItems="flex-start" spacing={1}>
            {/* Blueflame orange avatar */}
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: '#f97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: '2px',
              }}
            >
              <Box component="img" src={BlueflameSvg} sx={{ width: 16, height: 16, display: 'block' }} />
            </Box>

            {/* Plan card */}
            <Box
              sx={{
                flex: 1,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '2px 12px 12px 12px',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ px: 1.75, pt: 1.5, pb: 1.5 }}>
                {/* Card heading */}
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.25 }}>
                  {uploadState === 'done' ? 'Executed plan' : "Here's the plan"}
                </Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5 }}>
                  Goal: Answer the question tracker with cited sources
                </Typography>

                {/* Progress */}
                <Typography variant="caption" component="p" sx={{ color: 'text.disabled', fontSize: '0.68rem', mb: 0.625 }}>
                  {completedSteps} of {PLAN_STEPS.length} complete
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(completedSteps / PLAN_STEPS.length) * 100}
                  color={uploadState === 'done' ? 'success' : 'primary'}
                  sx={{ borderRadius: 1, height: 4, mb: 1.75 }}
                />

                {/* Steps */}
                <Stack spacing={1.125}>
                  {PLAN_STEPS.map((step, i) => {
                    const isDone   = i < completedSteps;
                    const isActive = i === completedSteps && uploadState === 'processing';
                    return (
                      <Stack key={i} direction="row" alignItems="center" spacing={1.25}>
                        {isDone ? (
                          <Box
                            sx={{
                              width: 18, height: 18, borderRadius: '50%',
                              bgcolor: 'primary.main',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Box sx={{ fontSize: 8, color: 'white', display: 'flex' }}>
                              <FontAwesomeIcon icon={faCheck} />
                            </Box>
                          </Box>
                        ) : isActive ? (
                          <Box sx={{ width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <HaloProgress size={16} />
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              width: 18, height: 18, borderRadius: '50%',
                              border: '1.5px solid', borderColor: 'divider',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <Typography
                          variant="caption"
                          component="p"
                          sx={{
                            color: isDone ? 'text.primary' : isActive ? 'text.secondary' : 'text.disabled',
                            lineHeight: 1.4,
                          }}
                        >
                          {isDone ? step.done : step.pending}
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>

              {/* Completion section */}
              {uploadState === 'done' && (
                <Box
                  sx={{
                    px: 1.75,
                    py: 1.5,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={0.875} sx={{ mb: 0.5 }}>
                    <Box sx={{ fontSize: 12, color: 'success.main', display: 'flex', flexShrink: 0 }}>
                      <FontAwesomeIcon icon={faCheck} />
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Your tracker is ready
                    </Typography>
                  </Stack>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5, pl: 2.625 }}>
                    247 answers with dataroom citations.
                  </Typography>
                  <HaloButton
                    variant="contained"
                    size="small"
                    startIcon={<FontAwesomeIcon icon={faArrowDownToLine} style={{ fontSize: 11 }} />}
                  >
                    Download Tracker
                  </HaloButton>
                </Box>
              )}
            </Box>
          </Stack>

        </Box>
      )}

      {/* Prompt input — always pinned at bottom */}
      <SidecarPromptInput projectName="Project Orange" />

      {/* ── Animate-in dialog sheet ── */}
      <Box
        sx={{
          position: 'absolute',
          left: 0, right: 0, bottom: 0,
          height: '72%',
          bgcolor: 'background.paper',
          borderTop: '1px solid',
          borderColor: 'divider',
          borderRadius: '12px 12px 0 0',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -6px 32px rgba(0,0,0,0.14)',
          transform: dialogOpen ? 'translateY(0)' : 'translateY(105%)',
          transition: 'transform 260ms cubic-bezier(0.4,0,0.2,1)',
          zIndex: 5,
          overflow: 'hidden',
        }}
      >
        {/* Dialog header */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.25}
          sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}
        >
          <Box sx={{ fontSize: 14, color: 'text.secondary', display: 'flex', flexShrink: 0 }}>
            <FontAwesomeIcon icon={faCloudArrowUp} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, flex: 1 }}>
            Upload your question tracker
          </Typography>
          <Box
            onClick={closeDialog}
            sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 24, height: 24, borderRadius: '4px', cursor: 'pointer',
              color: 'text.secondary',
              '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
            }}
          >
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
          </Box>
        </Stack>

        {/* Dialog body */}
        <Box sx={{ flex: 1, overflow: 'auto', px: 2.5, py: 2 }}>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5 }}>
            Search the whole project, or narrow the context before uploading.
          </Typography>

          {/* ── Project context selector ── */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.625}
            sx={{
              display: 'inline-flex',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 5,
              px: 1.25,
              py: 0.5,
              mb: 1.5,
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Box
              sx={{
                width: 18, height: 18, borderRadius: 0.625,
                bgcolor: 'primary.main', color: 'primary.contrastText',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 8, fontWeight: 700, flexShrink: 0,
              }}
            >
              D
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.75rem' }}>
              Project Orange
            </Typography>
            <Box sx={{ fontSize: 8, color: 'text.disabled', display: 'flex' }}>
              <FontAwesomeIcon icon={faChevronDown} />
            </Box>
          </Stack>

          {/* Idle — dropzone */}
          {uploadState === 'idle' && (
            <Box
              onClick={startUpload}
              sx={{
                border: '2px dashed',
                borderColor: 'divider',
                borderRadius: 2,
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.25,
                cursor: 'pointer',
                transition: 'all 150ms',
                '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.50' },
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Upload your question tracker.</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.25 }}>
                  Blueflame drafts answers from your dataroom.
                </Typography>
              </Box>
              <HaloButton
                variant="contained"
                size="small"
                startIcon={<FontAwesomeIcon icon={faCloudArrowUp} style={{ fontSize: 11 }} />}
                onClick={e => { e.stopPropagation(); startUpload(); }}
              >
                Upload Tracker
              </HaloButton>
              <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>
                .xlsx or .csv · Up to 25MB
              </Typography>
            </Box>
          )}

          {/* Uploading — progress bar */}
          {uploadState === 'uploading' && (
            <Stack alignItems="center" spacing={2} sx={{ py: 2 }}>
              <Box
                sx={{
                  width: 48,
                  height: 56,
                  bgcolor: emerald[50],
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: emerald[700] }}>
                  XLS
                </Typography>
              </Box>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                Buyer2-questions.xlsx
              </Typography>
              <Box sx={{ width: '100%', height: 4, borderRadius: 2, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box
                  sx={{
                    width: `${progress}%`,
                    height: '100%',
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    transition: 'width 100ms linear',
                  }}
                />
              </Box>
              <HaloButton variant="text" size="small" onClick={reset}>Cancel</HaloButton>
            </Stack>
          )}

          {/* Ready — confirm */}
          {uploadState === 'ready' && (
            <Stack spacing={2}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 44,
                    bgcolor: emerald[50],
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Typography variant="caption" component="span" sx={{ fontWeight: 700, color: emerald[700], fontSize: '0.62rem' }}>
                    XLS
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" component="p" sx={{ fontWeight: 600 }}>
                    Buyer2-questions.xlsx
                  </Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'success.main' }}>
                    Uploaded successfully
                  </Typography>
                </Box>
                <Box
                  onClick={reset}
                  sx={{ fontSize: '0.75rem', color: 'text.disabled', cursor: 'pointer', '&:hover': { color: 'text.primary' } }}
                >
                  Change
                </Box>
              </Stack>
              <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>
                Answers may take a few minutes.
              </Typography>
              <HaloButton
                variant="contained"
                fullWidth
                startIcon={<FontAwesomeIcon icon={faSparkles} style={{ fontSize: 12 }} />}
                onClick={submit}
              >
                Get answers
              </HaloButton>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}

// ── Upsell Modal ──────────────────────────────────────────────────────────────

export function UpsellModal({ onClose, onConfirm }: { onClose: () => void; onConfirm?: () => void }) {
  const [agreed,    setAgreed]    = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    setConfirmed(true);
    onConfirm?.();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 2 } } }}
    >
      <DialogContent sx={{ px: 4, py: 4 }}>
        {!confirmed ? (
          <>
            {/* Header */}
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Add Blueflame AI to your project
              </Typography>
              <Box
                onClick={onClose}
                sx={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 28, height: 28, borderRadius: '6px', cursor: 'pointer',
                  color: 'text.secondary', flexShrink: 0, mt: '-2px', ml: 1,
                  '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
                }}
              >
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </Box>
            </Stack>

            {/* Body */}
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Yes, sign me up for Blueflame AI
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7 }}>
              Run the data room without leaving your AI workflow. Use Datasite's MCP to connect your assistant and save hours on deals while keeping your data secure. Speed up setup, search, Q&A, and more. No tool switching, no workflow disruption.{' '}
              <Link href="#" underline="always" sx={{ color: 'text.secondary' }}>
                Deep dive into Datasite AI
              </Link>.
            </Typography>

            {/* ── Stripe payment form ── */}
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1.5,
                p: 2,
                mb: 2.5,
              }}
            >
              {/* Payment header */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Payment details
                  </Typography>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 0.875,
                      py: 0.25,
                      bgcolor: 'action.selected',
                      borderRadius: 5,
                    }}
                  >
                    <Box sx={{ fontSize: 9, color: 'text.secondary', display: 'flex' }}>
                      <FontAwesomeIcon icon={faLock} />
                    </Box>
                    <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>
                      Secured by stripe
                    </Typography>
                  </Box>
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  $2,500
                </Typography>
              </Stack>

              {/* Card number */}
              <Typography variant="caption" component="p" sx={{ fontWeight: 600, mb: 0.5 }}>
                Card number
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="1234 1234 1234 1234"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Stack direction="row" alignItems="center" spacing={0.75}>
                          <Box
                            sx={{
                              px: 0.625,
                              py: 0.25,
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 0.5,
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{ fontSize: '0.6rem', fontWeight: 800, color: '#1434CB', lineHeight: 1 }}
                            >
                              VISA
                            </Typography>
                          </Box>
                          <Box sx={{ position: 'relative', width: 26, height: 16, flexShrink: 0 }}>
                            <Box
                              sx={{
                                position: 'absolute',
                                left: 0,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                bgcolor: '#EB001B',
                              }}
                            />
                            <Box
                              sx={{
                                position: 'absolute',
                                right: 0,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                bgcolor: '#F79E1B',
                                opacity: 0.85,
                              }}
                            />
                          </Box>
                        </Stack>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{ mb: 1.5 }}
              />

              {/* Expiry + CVC */}
              <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" component="p" sx={{ fontWeight: 600, mb: 0.5 }}>
                    Expiry
                  </Typography>
                  <TextField fullWidth size="small" placeholder="MM / YY" />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" component="p" sx={{ fontWeight: 600, mb: 0.5 }}>
                    CVC
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="CVC"
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <Box sx={{ fontSize: 13, color: 'text.disabled', display: 'flex' }}>
                              <FontAwesomeIcon icon={faCreditCard} />
                            </Box>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Box>
              </Stack>

              {/* Name on card */}
              <Typography variant="caption" component="p" sx={{ fontWeight: 600, mb: 0.5 }}>
                Name on card
              </Typography>
              <TextField fullWidth size="small" placeholder="Full name" sx={{ mb: 1.5 }} />

              {/* Security note */}
              <Stack direction="row" alignItems="flex-start" spacing={0.875}>
                <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex', pt: '1px', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faLock} />
                </Box>
                <Typography variant="caption" component="p" sx={{ color: 'text.disabled', lineHeight: 1.5 }}>
                  Your payment info is encrypted and never stored on Datasite servers.
                </Typography>
              </Stack>
            </Box>

            {/* T&C */}
            <FormControlLabel
              control={
                <Checkbox
                  checked={agreed}
                  onChange={e => setAgreed(e.target.checked)}
                  size="small"
                  sx={{ p: 0, mr: 1.25, mt: '-1px' }}
                />
              }
              label={
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  I agree to the{' '}
                  <Link href="#" underline="always" sx={{ color: 'text.secondary' }}>
                    Terms and Conditions.
                  </Link>
                </Typography>
              }
              sx={{ alignItems: 'flex-start', mb: 3 }}
            />

            {/* Submit */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <HaloButton
                variant="contained"
                disabled={!agreed}
                onClick={handleConfirm}
                startIcon={<FontAwesomeIcon icon={faLock} style={{ fontSize: 11 }} />}
                sx={{ minWidth: 160 }}
              >
                Enable Blueflame
              </HaloButton>
            </Box>
          </>
        ) : (
          /* ── Success state ── */
          <Stack alignItems="center" spacing={2.5} sx={{ py: 3 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: 'success.50',
                border: '2px solid',
                borderColor: 'success.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                color: 'success.main',
              }}
            >
              <FontAwesomeIcon icon={faCheck} />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.75 }}>
                You're all set!
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Blueflame AI is now active for Project Lighthouse. Everyone in the Apex Capital buyer group has access.
              </Typography>
            </Box>
            <HaloButton variant="contained" onClick={onClose}>
              Start using Blueflame AI
            </HaloButton>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
