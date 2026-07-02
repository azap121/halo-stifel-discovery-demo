/**
 * PermissionsStep — three matrix variations toggled by a segmented control.
 * Automation: "Suggest for this role" applies a recipe based on the
 * currently-selected role type — the highest-value automation in the
 * prototype because it eliminates the most clicks.
 */
import { faFolder, faLock, faSparkles } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { amber, moondust } from '~/theme/halo/theme';
import {
  FILEROOMS,
  PERM_LEVELS,
  suggestPermissionsForRole,
  type MatrixVariant,
  type PermissionLevel,
  type WizardData,
} from '../data';

interface PermissionsStepProps {
  data: WizardData;
  onChange: (next: WizardData) => void;
  variant: MatrixVariant;
  onVariantChange: (next: MatrixVariant) => void;
}

export default function PermissionsStep({
  data,
  onChange,
  variant,
  onVariantChange,
}: PermissionsStepProps) {
  const perms = data.permissions;
  const setPerm = (fr: string, val: PermissionLevel) =>
    onChange({ ...data, permissions: { ...perms, [fr]: val } });
  const bulkSet = (val: PermissionLevel) => {
    const next: Record<string, PermissionLevel> = {};
    FILEROOMS.forEach((f) => {
      next[f.id] = val;
    });
    onChange({ ...data, permissions: next });
  };
  const onSuggest = () =>
    onChange({ ...data, permissions: suggestPermissionsForRole(data.roleType) });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2.5}>
        <Box>
          <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
            Permissions by fileroom
          </Typography>
          <Typography sx={{ fontSize: 14, color: moondust[700], mt: 1.25 }}>
            Set the maximum access level for each fileroom in Project Catalyst.
          </Typography>
        </Box>

        <Stack alignItems="flex-end" spacing={0.75}>
          <Typography
            sx={{
              fontSize: 11,
              color: moondust[600],
              textTransform: 'uppercase',
              letterSpacing: 1,
              fontWeight: 500,
            }}
          >
            Matrix style
          </Typography>
          <ToggleButtonGroup
            value={variant}
            exclusive
            size="small"
            onChange={(_, v) => v && onVariantChange(v as MatrixVariant)}
          >
            <ToggleButton value="matrix">Radio matrix</ToggleButton>
            <ToggleButton value="dropdown">Dropdown</ToggleButton>
            <ToggleButton value="cards">Cards</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        sx={{
          mt: 2.5,
          mb: 2,
          p: '10px 14px',
          bgcolor: moondust[50],
          borderRadius: 1,
          border: `1px solid ${moondust[100]}`,
        }}
      >
        <Button
          size="small"
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faSparkles} style={{ color: amber[400], fontSize: 12 }} />}
          onClick={onSuggest}
        >
          Suggest for this role
        </Button>
        <Typography sx={{ fontSize: 13, color: moondust[700], mx: 1 }}>
          or bulk-apply:
        </Typography>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {PERM_LEVELS.map((p) => (
            <Button
              key={p.id}
              size="small"
              variant="outlined"
              onClick={() => bulkSet(p.id)}
              sx={{ fontSize: 12, py: 0.25, px: 1.25, textTransform: 'none' }}
            >
              {p.label}
            </Button>
          ))}
        </Stack>
      </Stack>

      {variant === 'matrix' && <MatrixView perms={perms} setPerm={setPerm} />}
      {variant === 'dropdown' && <DropdownView perms={perms} setPerm={setPerm} />}
      {variant === 'cards' && <CardsView perms={perms} setPerm={setPerm} />}
    </Box>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <Box
      component="span"
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        bgcolor: color,
        display: 'inline-block',
        verticalAlign: 'middle',
      }}
    />
  );
}

interface SubViewProps {
  perms: Record<string, PermissionLevel>;
  setPerm: (fr: string, val: PermissionLevel) => void;
}

function MatrixView({ perms, setPerm }: SubViewProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'separate',
          borderSpacing: 0,
          fontSize: 13,
        }}
      >
        <thead>
          <Box component="tr">
            <Box
              component="th"
              sx={{
                width: '32%',
                p: '10px 12px',
                textAlign: 'left',
                fontSize: 12,
                fontWeight: 500,
                color: moondust[700],
                textTransform: 'uppercase',
                letterSpacing: 0.4,
                bgcolor: moondust[50],
                borderBottom: `1px solid ${moondust[200]}`,
              }}
            >
              Fileroom
            </Box>
            {PERM_LEVELS.map((p) => (
              <Box
                component="th"
                key={p.id}
                sx={{
                  textAlign: 'center',
                  p: '10px 12px',
                  fontSize: 11,
                  fontWeight: 500,
                  color: moondust[700],
                  bgcolor: moondust[50],
                  borderBottom: `1px solid ${moondust[200]}`,
                }}
              >
                <Stack alignItems="center" spacing={0.5}>
                  <Dot color={p.color} />
                  <span>{p.label}</span>
                </Stack>
              </Box>
            ))}
          </Box>
        </thead>
        <tbody>
          {FILEROOMS.map((fr) => (
            <Box component="tr" key={fr.id} sx={{ '&:hover': { bgcolor: 'rgba(25,25,25,0.02)' } }}>
              <Box
                component="td"
                sx={{ p: '10px 12px', borderBottom: `1px solid ${moondust[100]}` }}
              >
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <FontAwesomeIcon icon={faFolder} style={{ color: moondust[600], fontSize: 14 }} />
                  <Box>
                    <Typography sx={{ fontSize: 13, color: moondust[900], fontWeight: 500 }}>
                      {fr.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: moondust[600] }}>
                      {fr.files} files
                      {fr.confidential && (
                        <Box component="span" sx={{ ml: 0.75, color: amber[700] }}>
                          <FontAwesomeIcon icon={faLock} style={{ fontSize: 10 }} /> Confidential
                        </Box>
                      )}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              {PERM_LEVELS.map((p) => {
                const on = (perms[fr.id] || 'none') === p.id;
                return (
                  <Box
                    component="td"
                    key={p.id}
                    sx={{
                      textAlign: 'center',
                      p: '10px 12px',
                      borderBottom: `1px solid ${moondust[100]}`,
                      cursor: 'pointer',
                    }}
                    onClick={() => setPerm(fr.id, p.id)}
                  >
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: `1.5px solid ${on ? moondust[900] : moondust[400]}`,
                        bgcolor: on ? moondust[900] : 'transparent',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {on && (
                        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#fff' }} />
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          ))}
        </tbody>
      </Box>
    </Paper>
  );
}

function DropdownView({ perms, setPerm }: SubViewProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {FILEROOMS.map((fr, i) => {
        const cur = PERM_LEVELS.find((p) => p.id === (perms[fr.id] || 'none'))!;
        return (
          <Box
            key={fr.id}
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 260px',
              alignItems: 'center',
              p: '14px 18px',
              borderTop: i > 0 ? `1px solid ${moondust[100]}` : 'none',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <FontAwesomeIcon icon={faFolder} style={{ color: moondust[600], fontSize: 16 }} />
              <Box>
                <Typography sx={{ fontSize: 14, color: moondust[900], fontWeight: 500 }}>
                  {fr.name}
                </Typography>
                <Typography sx={{ fontSize: 12, color: moondust[600] }}>
                  {fr.files} files {fr.confidential && '· Confidential'}
                </Typography>
              </Box>
            </Stack>
            <TextField
              select
              size="small"
              value={cur.id}
              onChange={(e) => setPerm(fr.id, e.target.value as PermissionLevel)}
            >
              {PERM_LEVELS.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        );
      })}
    </Paper>
  );
}

function CardsView({ perms, setPerm }: SubViewProps) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.75 }}>
      {FILEROOMS.map((fr) => {
        const cur = perms[fr.id] || 'none';
        return (
          <Paper key={fr.id} variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <FontAwesomeIcon icon={faFolder} style={{ color: moondust[600], fontSize: 16 }} />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontSize: 14, color: moondust[900], fontWeight: 500 }}>
                  {fr.name}
                </Typography>
                <Typography sx={{ fontSize: 11, color: moondust[600] }}>{fr.files} files</Typography>
              </Box>
              {fr.confidential && (
                <Box
                  sx={{
                    fontSize: 10,
                    color: amber[700],
                    bgcolor: 'rgba(239,118,38,0.1)',
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 0.5,
                  }}
                >
                  <FontAwesomeIcon icon={faLock} style={{ fontSize: 10 }} /> Confidential
                </Box>
              )}
            </Stack>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {PERM_LEVELS.map((p) => {
                const on = cur === p.id;
                return (
                  <Button
                    key={p.id}
                    size="small"
                    onClick={() => setPerm(fr.id, p.id)}
                    sx={{
                      fontSize: 12,
                      py: 0.5,
                      px: 1.25,
                      borderRadius: 14,
                      textTransform: 'none',
                      border: `1px solid ${on ? p.color : moondust[200]}`,
                      bgcolor: on ? p.color : 'transparent',
                      color: on ? '#fff' : moondust[800],
                      fontWeight: on ? 500 : 400,
                      '&:hover': { bgcolor: on ? p.color : moondust[50] },
                    }}
                  >
                    {p.label}
                  </Button>
                );
              })}
            </Stack>
          </Paper>
        );
      })}
    </Box>
  );
}
