/**
 * SummaryStep — read-only review of the staged role with per-section Edit
 * links that jump back to the step in question. Permission summary chips
 * the per-level counts and lists every fileroom with its level.
 */
import { faCheck, faFolder, faPencil } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { ReactNode } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { jade, moondust, tanzanite } from '~/theme/halo/theme';
import {
  FEATURE_GROUPS,
  FILEROOMS,
  PERM_LEVELS,
  ROLE_PRESETS,
  type StepId,
  type WizardData,
} from '../data';

interface SummaryStepProps {
  data: WizardData;
  onEdit: (step: StepId) => void;
}

export default function SummaryStep({ data, onEdit }: SummaryStepProps) {
  const selRole = ROLE_PRESETS.find((r) => r.id === data.roleType);
  const permCounts: Record<string, number> = {};
  PERM_LEVELS.forEach((p) => {
    permCounts[p.id] = 0;
  });
  FILEROOMS.forEach((f) => {
    const id = data.permissions[f.id] || 'none';
    permCounts[id] = (permCounts[id] || 0) + 1;
  });
  const enabledFeatures = FEATURE_GROUPS.flatMap((g) =>
    g.features.filter((f) => Boolean(data[f.key])).map((f) => f.label),
  );

  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
        Review and save
      </Typography>
      <Typography sx={{ fontSize: 14, color: moondust[700], mt: 1.25, mb: 3.5 }}>
        Confirm settings for <b>{data.name || '(unnamed role)'}</b>. You can change anything later from the Users tab.
      </Typography>

      <Section title="Role details" onEdit={() => onEdit('details')}>
        <KV k="Role name" v={data.name || <Muted>Not set</Muted>} />
        <KV k="Description" v={data.description || <Muted>No description</Muted>} />
        <KV k="Starting template" v={selRole?.title || '—'} />
        <KV
          k="Labels"
          v={
            data.tags.length > 0 ? (
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {data.tags.map((t) => (
                  <Chip key={t} label={t} size="small" />
                ))}
              </Stack>
            ) : (
              <Muted>None</Muted>
            )
          }
        />
      </Section>

      <Section title="Download options" onEdit={() => onEdit('download')}>
        <KV k="Original files" v={data.downloadOrig ? 'Allowed' : 'Blocked'} />
        <KV k="Watermarked PDF" v={data.downloadPdf ? 'Allowed' : 'Blocked'} />
        <KV k="Print from viewer" v={data.print ? 'Allowed' : 'Blocked'} />
        <KV k="Bulk download" v={data.bulkDownload ? 'Allowed' : 'Blocked'} />
        <KV
          k="Dynamic watermark"
          v={
            data.watermark
              ? `On · ${data.watermarkPos === 'diagonal' ? 'Diagonal' : data.watermarkPos === 'header-footer' ? 'Header & footer' : 'Tiled'}`
              : 'Off'
          }
        />
      </Section>

      <Section title="Permissions" onEdit={() => onEdit('permissions')}>
        <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
          {PERM_LEVELS.map(
            (p) =>
              permCounts[p.id] > 0 && (
                <Chip
                  key={p.id}
                  size="small"
                  label={`${permCounts[p.id]} × ${p.label}`}
                  icon={
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: p.color,
                        ml: 1,
                      }}
                    />
                  }
                  sx={{ bgcolor: moondust[100], pl: 0.5 }}
                />
              ),
          )}
        </Stack>
        <Box sx={{ maxHeight: 180, overflow: 'auto', fontSize: 13 }}>
          {FILEROOMS.map((fr) => {
            const pid = data.permissions[fr.id] || 'none';
            const p = PERM_LEVELS.find((x) => x.id === pid)!;
            return (
              <Stack
                key={fr.id}
                direction="row"
                alignItems="center"
                sx={{ py: 0.75, borderTop: `1px solid ${moondust[100]}` }}
              >
                <FontAwesomeIcon icon={faFolder} style={{ color: moondust[500], fontSize: 12, marginRight: 8 }} />
                <Typography sx={{ flex: 1, fontSize: 13, color: moondust[800] }}>{fr.name}</Typography>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: p.color }} />
                  <Typography sx={{ fontSize: 12 }}>{p.label}</Typography>
                </Stack>
              </Stack>
            );
          })}
        </Box>
      </Section>

      <Section title="Feature access" onEdit={() => onEdit('features')}>
        {enabledFeatures.length === 0 ? (
          <Typography sx={{ fontSize: 13, color: moondust[600] }}>No features enabled.</Typography>
        ) : (
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
            {enabledFeatures.map((label) => (
              <Chip
                key={label}
                size="small"
                icon={<FontAwesomeIcon icon={faCheck} style={{ fontSize: 10, color: jade[700] }} />}
                label={label}
                sx={{ bgcolor: 'rgba(116,144,90,0.12)', color: jade[700] }}
              />
            ))}
          </Stack>
        )}
      </Section>

      <Alert
        severity="info"
        icon={false}
        sx={{ mt: 0.5, bgcolor: moondust[50], color: moondust[800], border: `1px solid ${moondust[100]}` }}
      >
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Box sx={{ color: tanzanite[600], pt: 0.25 }}>
            <FontAwesomeIcon icon={faCheck} style={{ fontSize: 16 }} />
          </Box>
          <Box>
            When you save, this role becomes available on the Users tab. Invited users won't see the data
            room until the project admin publishes the fileroom.
          </Box>
        </Box>
      </Alert>
    </Box>
  );
}

function Section({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <Paper variant="outlined" sx={{ mb: 1.75 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ p: '14px 20px', borderBottom: `1px solid ${moondust[100]}` }}
      >
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: moondust[900] }}>{title}</Typography>
        <Button
          size="small"
          variant="text"
          startIcon={<FontAwesomeIcon icon={faPencil} style={{ fontSize: 12 }} />}
          onClick={onEdit}
          sx={{ textTransform: 'none', color: moondust[800] }}
        >
          Edit
        </Button>
      </Stack>
      <Box sx={{ p: '16px 20px' }}>{children}</Box>
    </Paper>
  );
}

function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '170px 1fr', gap: 2, py: 0.75, fontSize: 13 }}>
      <Box sx={{ color: moondust[600] }}>{k}</Box>
      <Box sx={{ color: moondust[900] }}>{v}</Box>
    </Box>
  );
}

function Muted({ children }: { children: ReactNode }) {
  return <Box component="span" sx={{ color: moondust[600] }}>{children}</Box>;
}
