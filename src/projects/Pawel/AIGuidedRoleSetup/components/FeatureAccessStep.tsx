/**
 * FeatureAccessStep — grouped feature toggles (Q&A, Documents, Users & roles,
 * AI & analytics). The group header shows an enabled count out of total.
 */
import { faComments, faFileLines, faSparkles, faUsers } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { Box, Paper, Stack, Switch, Typography } from '@mui/material';
import { moondust } from '~/theme/halo/theme';
import { FEATURE_GROUPS, type WizardData } from '../data';

const ICON_MAP: Record<string, IconDefinition> = {
  qa: faComments,
  docs: faFileLines,
  users: faUsers,
  sparkle: faSparkles,
};

interface FeatureAccessStepProps {
  data: WizardData;
  onChange: (next: WizardData) => void;
}

export default function FeatureAccessStep({ data, onChange }: FeatureAccessStepProps) {
  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
        Feature access
      </Typography>
      <Typography sx={{ fontSize: 14, color: moondust[700], mt: 1.25, mb: 3.5 }}>
        Toggle what this role can do across Project Catalyst.
      </Typography>

      <Stack spacing={2.5}>
        {FEATURE_GROUPS.map((g) => {
          const enabled = g.features.filter((f) => Boolean(data[f.key])).length;
          return (
            <Paper key={g.title} variant="outlined" sx={{ overflow: 'hidden' }}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.25}
                sx={{
                  p: '14px 18px',
                  borderBottom: `1px solid ${moondust[100]}`,
                  bgcolor: moondust[50],
                }}
              >
                <FontAwesomeIcon icon={ICON_MAP[g.icon]} style={{ color: moondust[700], fontSize: 16 }} />
                <Typography sx={{ fontSize: 14, fontWeight: 600, color: moondust[900], flex: 1 }}>
                  {g.title}
                </Typography>
                <Typography sx={{ fontSize: 12, color: moondust[600] }}>
                  {enabled}/{g.features.length} enabled
                </Typography>
              </Stack>
              <Box>
                {g.features.map((f, i) => (
                  <Stack
                    key={String(f.key)}
                    direction="row"
                    alignItems="center"
                    spacing={2}
                    sx={{
                      p: '14px 18px',
                      borderTop: i > 0 ? `1px solid ${moondust[100]}` : 'none',
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontSize: 14, color: moondust[900], fontWeight: 500 }}>
                        {f.label}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: moondust[700], mt: 0.25 }}>
                        {f.desc}
                      </Typography>
                    </Box>
                    <Switch
                      color="primary"
                      checked={Boolean(data[f.key])}
                      onChange={(_, v) => onChange({ ...data, [f.key]: v } as WizardData)}
                    />
                  </Stack>
                ))}
              </Box>
            </Paper>
          );
        })}
      </Stack>
    </Box>
  );
}
