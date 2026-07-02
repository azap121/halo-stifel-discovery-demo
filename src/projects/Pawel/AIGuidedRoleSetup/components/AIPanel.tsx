/**
 * AIPanel — slide-out chat drawer with canned responses keyed off the
 * current wizard step. Replaces the bundle's `window.claude.complete` call
 * with deterministic, scenario-aware replies so the prototype demos without
 * any network dependency.
 */
import { faPaperPlaneTop, faSparkles, faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Button, Drawer, IconButton, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { amber, moondust } from '~/theme/halo/theme';
import { AI_SUGGESTIONS, getAIResponse, type StepId } from '../data';

interface Message {
  role: 'ai' | 'user';
  text: string;
}

interface AIPanelProps {
  open: boolean;
  onClose: () => void;
  stepId: StepId;
}

const GREETING: Message = {
  role: 'ai',
  text:
    "Hi Mariana — I can help you configure this role. Ask me what a permission does, or say \"recommend settings for a LATAM lender\".",
};

export default function AIPanel({ open, onClose, stepId }: AIPanelProps) {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  const send = (rawQ?: string) => {
    const q = (rawQ ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { role: 'ai', text: getAIResponse(stepId, q) }]);
      setBusy(false);
    }, 450);
  };

  const suggestions = AI_SUGGESTIONS[stepId] ?? AI_SUGGESTIONS.start;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: 420, display: 'flex', flexDirection: 'column' },
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ p: 2.5, borderBottom: `1px solid ${moondust[200]}` }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${amber[500]}, ${amber[600]})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
          }}
        >
          <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 14 }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: moondust[900] }}>
            Datasite AI Assistant
          </Typography>
          <Typography sx={{ fontSize: 12, color: moondust[600] }}>
            Grounded on this wizard's context
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 16 }} />
        </IconButton>
      </Stack>

      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
        }}
      >
        {messages.map((m, i) => (
          <Box
            key={i}
            sx={{
              maxWidth: '85%',
              p: '12px 14px',
              borderRadius: 1.5,
              fontSize: 14,
              lineHeight: 1.5,
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              bgcolor: m.role === 'user' ? moondust[900] : moondust[100],
              color: m.role === 'user' ? '#fff' : moondust[900],
              borderBottomRightRadius: m.role === 'user' ? 0.5 : 1.5,
              borderBottomLeftRadius: m.role === 'ai' ? 0.5 : 1.5,
            }}
          >
            {m.text}
          </Box>
        ))}
        {busy && (
          <Box
            sx={{
              maxWidth: '85%',
              p: '12px 14px',
              borderRadius: 1.5,
              bgcolor: moondust[100],
              alignSelf: 'flex-start',
              display: 'flex',
              gap: 0.5,
            }}
          >
            {[0, 0.2, 0.4].map((delay) => (
              <Box
                key={delay}
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: moondust[500],
                  '@keyframes aiPulse': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.3 },
                  },
                  animation: `aiPulse 1.4s infinite`,
                  animationDelay: `${delay}s`,
                }}
              />
            ))}
          </Box>
        )}
      </Box>

      {messages.length <= 1 && (
        <Stack spacing={0.75} sx={{ px: 2.5, pb: 1.5 }}>
          {suggestions.map((s) => (
            <Button
              key={s}
              variant="outlined"
              size="small"
              onClick={() => send(s)}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: moondust[800],
                borderColor: moondust[200],
              }}
            >
              {s}
            </Button>
          ))}
        </Stack>
      )}

      <Stack
        direction="row"
        spacing={1}
        sx={{ p: 2, borderTop: `1px solid ${moondust[200]}`, alignItems: 'center' }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Ask about this role…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
          disabled={busy}
        />
        <IconButton
          color="primary"
          onClick={() => send()}
          disabled={busy || !input.trim()}
          sx={{ bgcolor: moondust[900], color: '#fff', '&:hover': { bgcolor: moondust[800] } }}
        >
          <FontAwesomeIcon icon={faPaperPlaneTop} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>
    </Drawer>
  );
}
