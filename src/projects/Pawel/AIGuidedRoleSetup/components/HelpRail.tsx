/**
 * HelpRail — contextual Q&A list that changes with the current step + a
 * "Chat with AI Assistant" link that opens the AIPanel drawer.
 */
import { faSparkles } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Button, Stack, Typography } from '@mui/material';
import { amber, moondust } from '~/theme/halo/theme';
import { HELP_RAIL_CONTENT, type StepId } from '../data';

interface HelpRailProps {
  stepId: StepId;
  onOpenAI: () => void;
}

export default function HelpRail({ stepId, onOpenAI }: HelpRailProps) {
  const rows = HELP_RAIL_CONTENT[stepId] ?? HELP_RAIL_CONTENT.start;

  return (
    <Box>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 500,
          color: moondust[600],
          letterSpacing: 1,
          textTransform: 'uppercase',
          mb: 2,
        }}
      >
        On this step
      </Typography>

      <Stack spacing={2.5}>
        {rows.map(([q, a]) => (
          <Box key={q}>
            <Typography sx={{ fontSize: 14, fontWeight: 600, color: moondust[900], mb: 0.75 }}>
              {q}
            </Typography>
            <Typography sx={{ fontSize: 13, color: moondust[700], lineHeight: 1.55 }}>
              {a}
            </Typography>
          </Box>
        ))}
      </Stack>

      <Box sx={{ mt: 3.5, pt: 2.5, borderTop: `1px solid ${moondust[100]}` }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: moondust[900], mb: 1 }}>
          More questions?
        </Typography>
        <Button
          variant="text"
          size="small"
          onClick={onOpenAI}
          endIcon={<FontAwesomeIcon icon={faSparkles} style={{ color: amber[600], fontSize: 14 }} />}
          sx={{ pl: 0, textTransform: 'none', color: moondust[900] }}
        >
          Chat with AI Assistant
        </Button>
      </Box>
    </Box>
  );
}
