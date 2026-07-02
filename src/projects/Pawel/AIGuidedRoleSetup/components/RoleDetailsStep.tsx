/**
 * RoleDetailsStep — name + description + tag picker.
 *
 * Automation: "Draft with AI" button populates the description from the
 * current role type, tags, and the Project Catalyst scenario. The button
 * is the visible payoff for the "automations" claim in the gallery card.
 */
import { faCircleInfo, faSparkles } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Alert, Box, Button, Chip, Stack, TextField, Typography } from '@mui/material';
import { amber, moondust, tanzanite } from '~/theme/halo/theme';
import { draftDescription, type WizardData } from '../data';

interface RoleDetailsStepProps {
  data: WizardData;
  onChange: (next: WizardData) => void;
  validation: string | null;
}

const AVAILABLE_TAGS = ['Buy-side', 'Sell-side', 'Financing', 'Advisors', 'Internal', 'Regulator'];

export default function RoleDetailsStep({ data, onChange, validation }: RoleDetailsStepProps) {
  const toggleTag = (tag: string) => {
    const on = data.tags.includes(tag);
    onChange({
      ...data,
      tags: on ? data.tags.filter((t) => t !== tag) : [...data.tags, tag],
    });
  };

  const onDraft = () => {
    onChange({ ...data, description: draftDescription(data.roleType, data.name, data.tags) });
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
        Name this role
      </Typography>
      <Typography sx={{ fontSize: 14, color: moondust[700], mt: 1.25, mb: 4 }}>
        Give the role a clear name and description so teammates know who it's for.
      </Typography>

      <Stack spacing={2.75} sx={{ maxWidth: 620 }}>
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700], mb: 0.75 }}>
            Role name
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={data.name}
            inputProps={{ maxLength: 64 }}
            onChange={(e) => onChange({ ...data, name: e.target.value })}
            placeholder="e.g. Buy-side diligence — LATAM banks"
            error={Boolean(validation)}
            helperText={validation ?? `${data.name.length}/64 characters · visible to users and admins`}
          />
        </Box>

        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.75 }}>
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700] }}>
              Description
            </Typography>
            <Button
              size="small"
              variant="text"
              startIcon={<FontAwesomeIcon icon={faSparkles} style={{ color: amber[600], fontSize: 13 }} />}
              onClick={onDraft}
              sx={{ textTransform: 'none', color: moondust[900], py: 0 }}
            >
              Draft with AI
            </Button>
          </Stack>
          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            value={data.description}
            onChange={(e) => onChange({ ...data, description: e.target.value })}
            placeholder="Describe what this role should see and do."
            helperText="Shown on the Users tab and in the role picker."
          />
        </Box>

        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700], mb: 1 }}>
            Internal label (optional)
          </Typography>
          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            {AVAILABLE_TAGS.map((t) => {
              const on = data.tags.includes(t);
              return (
                <Chip
                  key={t}
                  label={t}
                  variant={on ? 'filled' : 'outlined'}
                  onClick={() => toggleTag(t)}
                  sx={{
                    bgcolor: on ? moondust[900] : 'transparent',
                    color: on ? '#fff' : moondust[800],
                    borderColor: on ? moondust[900] : moondust[300],
                    '&:hover': { bgcolor: on ? moondust[800] : moondust[50] },
                  }}
                />
              );
            })}
          </Stack>
          <Typography sx={{ fontSize: 12, color: moondust[600], mt: 0.75 }}>
            Used for filtering on the Users tab. Not visible to users.
          </Typography>
        </Box>

        <Alert
          icon={<FontAwesomeIcon icon={faCircleInfo} style={{ color: tanzanite[600] }} />}
          severity="info"
          sx={{ bgcolor: moondust[50], color: moondust[800], borderColor: moondust[100] }}
        >
          This role is assigned to <b>0 users</b>. You can invite users from the Users tab after saving.
        </Alert>
      </Stack>
    </Box>
  );
}
