/**
 * StartStep — role preset picker. Selecting a card stages that role's
 * defaults; the admin can still customize every field in the steps that
 * follow.
 */
import { faAnglesRight } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Button, Link, Paper, Radio, Stack, Typography } from '@mui/material';
import { moondust } from '~/theme/halo/theme';
import { ROLE_PRESETS } from '../data';

interface StartStepProps {
  selectedRole: string;
  onSelect: (id: string) => void;
  onInviteAdmin: () => void;
}

export default function StartStep({ selectedRole, onSelect, onInviteAdmin }: StartStepProps) {
  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
        Select a project role to customize
      </Typography>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.25, mb: 3 }}>
        <Typography sx={{ fontSize: 14, color: moondust[700] }}>
          You can adjust settings for every role anytime.
        </Typography>
        <Link
          component="button"
          underline="hover"
          sx={{ fontSize: 13, color: moondust[800], display: 'inline-flex', gap: 0.75, alignItems: 'center' }}
        >
          <FontAwesomeIcon icon={faAnglesRight} style={{ fontSize: 11 }} />
          Datasite Guide
        </Link>
      </Stack>

      <Stack spacing={1.5}>
        {ROLE_PRESETS.map((r) => {
          const isSel = selectedRole === r.id;
          return (
            <Paper
              key={r.id}
              variant="outlined"
              onClick={() => onSelect(r.id)}
              sx={{
                p: '20px 24px',
                cursor: 'pointer',
                display: 'flex',
                gap: 2,
                borderColor: isSel ? moondust[900] : moondust[200],
                borderWidth: isSel ? '1.5px' : '1px',
                transition: 'border-color 120ms ease',
                '&:hover': { borderColor: isSel ? moondust[900] : moondust[400] },
              }}
            >
              <Radio
                checked={isSel}
                size="small"
                sx={{ p: 0, mt: 0.25, '& .MuiSvgIcon-root': { fontSize: 20 } }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 500, color: moondust[900], mb: 0.5 }}>
                  {r.title}
                </Typography>
                <Typography sx={{ fontSize: 13, color: moondust[700], mb: 1 }}>{r.best}</Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.25, color: moondust[700], fontSize: 13, lineHeight: 1.55 }}>
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </Box>
              </Box>
            </Paper>
          );
        })}
      </Stack>

      <Stack
        direction="row"
        spacing={2.5}
        alignItems="flex-start"
        justifyContent="space-between"
        sx={{ mt: 4, pt: 3.5, borderTop: `1px solid ${moondust[200]}` }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 500, color: moondust[900], mb: 0.5 }}>
            Do you need to invite another project admin?
          </Typography>
          <Typography sx={{ fontSize: 13, color: moondust[700] }}>
            Project admins have full access and can fully modify project contents and access levels.
          </Typography>
        </Box>
        <Button variant="outlined" onClick={onInviteAdmin}>
          Invite project admin
        </Button>
      </Stack>
    </Box>
  );
}
