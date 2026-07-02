import {
  faArrowTrendUp,
  faPaperPlaneTop,
  faSparkles,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import { HaloButton } from '~/theme/halo/components';
import { amber, moondust, ruby, tanzanite } from '~/theme/halo/theme';
import type { Doc } from './PrepareUsageLimits';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  content: string;
  creditsUsed?: number;
}

interface BlueflameSidecarSceneProps {
  docs: Doc[];
  credits: number;
  totalCredits: number;
  onSpendCredits: (amount: number) => boolean;
  onOpenUpgrade: () => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const CREDITS_PER_QUERY = 5;
const BLUEFLAME_PURPLE = '#7C3AED';

const STARTER_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: 'user',
    content: 'Summarise the key financial risks in this data room.',
    creditsUsed: 5,
  },
  {
    id: 2,
    role: 'ai',
    content:
      'Based on the documents uploaded, the key financial risks include: (1) Revenue concentration — top 3 customers account for 67% of FY2024 revenue. (2) FX exposure — 38% of revenue is USD-denominated with limited hedging in place. (3) Pension deficit — the defined benefit scheme shows an actuarial shortfall of £4.2M. I recommend requesting the detailed treasury policy and pension actuarial report for deeper diligence.',
  },
];

const AI_RESPONSES = [
  "The Information Memorandum highlights a 5-year CAGR of 18% in EBITDA, though growth has moderated in H2 2024. The primary driver has been organic expansion in European markets.",
  'I found 3 references to pending litigation in the Legal Structure Overview. The most material is a trademark dispute in Germany — estimated exposure of €800K. Recommend requesting the legal opinion from outside counsel.',
  'Cross-referencing the financial statements with the IM, there is a discrepancy in the FY2023 revenue figure. The IM states £42.1M while the audited accounts show £41.7M. This should be clarified with management.',
  'The management presentation projects 22% revenue growth for FY2025. This appears optimistic given market conditions — the comparable peer set averaged 9% growth in the same period.',
];

// ── Blaze Sidecar (chat-only panel) ──────────────────────────────────────────

export function BlueflameSidecarScene({
  docs: _docs,
  credits,
  totalCredits,
  onSpendCredits,
  onOpenUpgrade,
}: BlueflameSidecarSceneProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    credits >= CREDITS_PER_QUERY * 2 ? STARTER_MESSAGES : []
  );
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const responseIndex = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const exhausted = credits < CREDITS_PER_QUERY;
  const creditState = exhausted ? 'empty' : credits / totalCredits < 0.2 ? 'warn' : 'ok';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;

    if (exhausted) {
      onOpenUpgrade();
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      creditsUsed: CREDITS_PER_QUERY,
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    onSpendCredits(CREDITS_PER_QUERY);

    setTimeout(() => {
      const aiResponse = AI_RESPONSES[responseIndex.current % AI_RESPONSES.length];
      responseIndex.current += 1;
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: 'ai', content: aiResponse },
      ]);
      setIsTyping(false);
      scrollToBottom();
    }, 1400);

    scrollToBottom();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ display: 'flex', flex: 1, flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.default' }}>

      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        px={2}
        sx={{
          height: 52,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Box component="img" src={BlueflameSvg} sx={{ width: 16, height: 16 }} />
        </Box>
        <Box flex={1}>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            Blaze
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            AI-powered document analysis
          </Typography>
        </Box>

        {creditState === 'empty' ? (
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.75,
              px: 1.25, py: 0.5, borderRadius: 1, border: '1px solid',
              borderColor: `${ruby[500]}55`, bgcolor: `${ruby[900]}22`,
            }}
          >
            <Box sx={{ fontSize: 10, color: ruby[500], display: 'flex' }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="caption" sx={{ color: ruby[400], fontSize: 11 }}>No credits</Typography>
          </Box>
        ) : creditState === 'warn' ? (
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.75,
              px: 1.25, py: 0.5, borderRadius: 1, border: '1px solid',
              borderColor: `${amber[600]}55`, bgcolor: `${amber[900]}22`,
            }}
          >
            <Box sx={{ fontSize: 10, color: amber[500], display: 'flex' }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="caption" sx={{ color: amber[400], fontSize: 11 }}>
              {credits} credits left
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex', alignItems: 'center', gap: 0.75,
              px: 1.25, py: 0.5, borderRadius: 1, border: '1px solid',
              borderColor: 'divider', bgcolor: 'background.paper',
            }}
          >
            <Box sx={{ fontSize: 10, color: moondust[500], display: 'flex' }}>
              <FontAwesomeIcon icon={faSparkles} />
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
              {CREDITS_PER_QUERY} credits / query
            </Typography>
          </Box>
        )}
      </Stack>

      {/* Body — exhausted / empty / messages */}
      {exhausted ? (
        <Box
          sx={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            px: 4, py: 4, gap: 2.5,
          }}
        >
          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <Box
              sx={{
                width: 64, height: 64, borderRadius: '50%',
                background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5,
              }}
            >
              <Box component="img" src={BlueflameSvg} sx={{ width: 34, height: 34 }} />
            </Box>
            <Box
              sx={{
                position: 'absolute', top: 0, right: 0,
                width: 22, height: 22, borderRadius: '50%',
                bgcolor: ruby[600], border: '2.5px solid',
                borderColor: 'background.default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Box sx={{ fontSize: 9, color: 'white', display: 'flex' }}>
                <FontAwesomeIcon icon={faSparkles} />
              </Box>
            </Box>
          </Box>

          <Box textAlign="center">
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.75 }}>
              Prepare credits exhausted
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              You've used all {totalCredits} Prepare credits across translation and Blaze.
              Upgrade to Diligence for unlimited access to all AI features.
            </Typography>
          </Box>

          <Stack spacing={0.75} sx={{ width: '100%', maxWidth: 320 }}>
            {[
              'Document Q&A and interrogation',
              'Cross-document analysis',
              'Risk flagging and red lines',
              'Auto-translation for reviewers',
            ].map(feature => (
              <Stack
                key={feature}
                direction="row"
                alignItems="center"
                gap={1.25}
                sx={{
                  px: 2, py: 0.875, borderRadius: 5,
                  border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
                }}
              >
                <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faSparkles} />
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{feature}</Typography>
              </Stack>
            ))}
          </Stack>

          <Stack gap={1} sx={{ width: '100%', maxWidth: 320 }}>
            <HaloButton
              variant="contained"
              fullWidth
              size="large"
              startIcon={<Box sx={{ fontSize: 13, display: 'flex' }}><FontAwesomeIcon icon={faArrowTrendUp} /></Box>}
              onClick={onOpenUpgrade}
            >
              Upgrade to Diligence
            </HaloButton>
            <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center', lineHeight: 1.5 }}>
              Unlimited AI · unlimited translation · full deal management
            </Typography>
          </Stack>
        </Box>

      ) : messages.length === 0 ? (
        <Box
          sx={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', px: 4, gap: 2,
          }}
        >
          <Box
            sx={{
              width: 56, height: 56, borderRadius: '50%',
              background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Box component="img" src={BlueflameSvg} sx={{ width: 30, height: 30 }} />
          </Box>
          <Box textAlign="center">
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>Ask Blaze</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, maxWidth: 280 }}>
              Analyse, summarise, and interrogate your deal room documents. Each query costs{' '}
              <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{CREDITS_PER_QUERY} credits</Box>
              . You have{' '}
              <Box component="span" sx={{ color: tanzanite[400], fontWeight: 600 }}>{credits} credits</Box>{' '}
              remaining.
            </Typography>
          </Box>
          <Stack gap={0.75} sx={{ width: '100%', maxWidth: 340 }}>
            {[
              'Summarise the key financial risks',
              'What are the main deal risks?',
              'Find any missing documents',
            ].map(q => (
              <Box
                key={q}
                component="button"
                onClick={() => setInput(q)}
                sx={{
                  px: 1.5, py: 0.875, borderRadius: 1.5, border: '1px solid',
                  borderColor: 'divider', bgcolor: 'background.paper',
                  cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                  fontSize: 12, color: 'text.secondary', transition: 'all 150ms',
                  '&:hover': { borderColor: tanzanite[400], color: 'text.primary' },
                }}
              >
                {q}
              </Box>
            ))}
          </Stack>
        </Box>

      ) : (
        <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 1.5 }}>
          <Stack gap={2}>
            {messages.map(msg => (
              <Box key={msg.id}>
                {msg.role === 'user' ? (
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Box>
                      <Box
                        sx={{
                          px: 1.5, py: 1,
                          borderRadius: '12px 12px 2px 12px',
                          bgcolor: tanzanite[700], color: 'white', maxWidth: 300,
                        }}
                      >
                        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>{msg.content}</Typography>
                      </Box>
                      {msg.creditsUsed != null && (
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.disabled', display: 'block', textAlign: 'right', mt: 0.5 }}
                        >
                          {msg.creditsUsed} credits used
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ) : (
                  <Stack direction="row" gap={1} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, mt: 0.25,
                      }}
                    >
                      <Box component="img" src={BlueflameSvg} sx={{ width: 13, height: 13 }} />
                    </Box>
                    <Box
                      sx={{
                        px: 1.5, py: 1,
                        borderRadius: '12px 12px 12px 2px',
                        border: '1px solid', borderColor: 'divider',
                        bgcolor: 'background.paper', maxWidth: 340,
                      }}
                    >
                      <Typography variant="body2" sx={{ lineHeight: 1.7 }}>{msg.content}</Typography>
                    </Box>
                  </Stack>
                )}
              </Box>
            ))}

            {isTyping && (
              <Stack direction="row" gap={1} alignItems="flex-start">
                <Box
                  sx={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: `linear-gradient(135deg, #5046e5 0%, ${BLUEFLAME_PURPLE} 100%)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}
                >
                  <Box component="img" src={BlueflameSvg} sx={{ width: 13, height: 13 }} />
                </Box>
                <Box
                  sx={{
                    px: 1.5, py: 1.25,
                    borderRadius: '12px 12px 12px 2px',
                    border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
                  }}
                >
                  <Stack direction="row" gap={0.5} alignItems="center">
                    {[0, 1, 2].map(i => (
                      <Box
                        key={i}
                        sx={{
                          width: 6, height: 6, borderRadius: '50%',
                          bgcolor: moondust[500],
                          animation: 'pulse 1.2s ease-in-out infinite',
                          animationDelay: `${i * 0.2}s`,
                          '@keyframes pulse': {
                            '0%, 100%': { opacity: 0.3, transform: 'scale(0.8)' },
                            '50%': { opacity: 1, transform: 'scale(1)' },
                          },
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            )}
            <div ref={messagesEndRef} />
          </Stack>
        </Box>
      )}

      {/* Input */}
      <Box
        sx={{
          px: 2, py: 1.5,
          borderTop: '1px solid', borderColor: 'divider',
          bgcolor: 'background.paper', flexShrink: 0,
        }}
      >
        {exhausted ? (
          <HaloButton
            variant="contained"
            fullWidth
            startIcon={<Box sx={{ fontSize: 13, display: 'flex' }}><FontAwesomeIcon icon={faArrowTrendUp} /></Box>}
            onClick={onOpenUpgrade}
          >
            Upgrade to continue using Blaze
          </HaloButton>
        ) : (
          <Stack gap={1}>
            {creditState === 'warn' && (
              <Typography variant="caption" sx={{ color: amber[400] }}>
                <Box component="span" sx={{ fontWeight: 600 }}>
                  <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 10 }} /> {credits} credits remaining
                </Box>{' '}
                — {Math.floor(credits / CREDITS_PER_QUERY)} more{' '}
                {Math.floor(credits / CREDITS_PER_QUERY) === 1 ? 'query' : 'queries'} available before upgrade is required.
              </Typography>
            )}
            <TextField
              fullWidth
              size="small"
              placeholder="Ask Blaze anything about your documents…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              multiline
              maxRows={3}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Box
                      component="button"
                      onClick={handleSend}
                      disabled={!input.trim() || isTyping}
                      sx={{
                        width: 30, height: 30, borderRadius: 1, border: 'none',
                        bgcolor: input.trim() && !isTyping ? BLUEFLAME_PURPLE : 'transparent',
                        color: input.trim() && !isTyping ? 'white' : moondust[600],
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: input.trim() && !isTyping ? 'pointer' : 'default',
                        transition: 'all 150ms', fontSize: 13,
                      }}
                    >
                      <FontAwesomeIcon icon={faPaperPlaneTop} />
                    </Box>
                  </InputAdornment>
                ),
              }}
            />
            <Typography variant="caption" sx={{ color: 'text.disabled', textAlign: 'center' }}>
              Each query costs {CREDITS_PER_QUERY} credits · {credits} remaining
            </Typography>
          </Stack>
        )}
      </Box>
    </Box>
  );
}
