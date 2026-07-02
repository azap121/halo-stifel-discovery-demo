/**
 * DownloadOptionsStep — download checkboxes + dynamic watermark toggle with
 * a live preview. Automation: "Suggest watermark text" generates a
 * context-aware label from the role type + Project Catalyst scenario.
 */
import { faSparkles } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Checkbox,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { amber, moondust } from '~/theme/halo/theme';
import { suggestWatermarkText, type WatermarkPlacement, type WizardData } from '../data';

interface DownloadOptionsStepProps {
  data: WizardData;
  onChange: (next: WizardData) => void;
}

interface OptionRowProps {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

function OptionRow({ title, desc, checked, onChange, disabled }: OptionRowProps) {
  return (
    <Paper
      variant="outlined"
      onClick={() => !disabled && onChange(!checked)}
      sx={{
        p: '14px 16px',
        display: 'flex',
        gap: 1.75,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.65 : 1,
        bgcolor: disabled ? moondust[50] : 'background.paper',
      }}
    >
      <Checkbox
        checked={checked}
        size="small"
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        sx={{ p: 0 }}
      />
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 500, color: moondust[900] }}>{title}</Typography>
        <Typography sx={{ fontSize: 13, color: moondust[700], mt: 0.25 }}>{desc}</Typography>
      </Box>
    </Paper>
  );
}

export default function DownloadOptionsStep({ data, onChange }: DownloadOptionsStepProps) {
  const set = (patch: Partial<WizardData>) => onChange({ ...data, ...patch });

  const onSuggestWatermark = () => set({ watermarkText: suggestWatermarkText(data.roleType) });

  const placementLabel: Record<WatermarkPlacement, string> = {
    diagonal: 'Diagonal across page',
    'header-footer': 'Header & footer',
    tiled: 'Tiled (5×5 grid)',
  };

  return (
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 400, color: moondust[900], letterSpacing: '-0.2px' }}>
        Download options
      </Typography>
      <Typography sx={{ fontSize: 14, color: moondust[700], mt: 1.25, mb: 3.5 }}>
        Control how users with this role can take documents off the platform.
      </Typography>

      <Box sx={{ maxWidth: 720 }}>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 500,
            color: moondust[700],
            letterSpacing: 1,
            textTransform: 'uppercase',
            mb: 1.5,
          }}
        >
          What can they download?
        </Typography>

        <Stack spacing={1.25}>
          <OptionRow
            title="Original files"
            desc="Users download files in their native format (XLSX, DOCX, PPTX, PDF, etc.)."
            checked={data.downloadOrig}
            onChange={(v) => set({ downloadOrig: v })}
          />
          <OptionRow
            title="Watermarked PDF"
            desc="Files are converted to PDF and stamped with a dynamic watermark on download."
            checked={data.downloadPdf}
            onChange={(v) => set({ downloadPdf: v })}
          />
          <OptionRow
            title="Print to PDF from viewer"
            desc="Users can print from the built-in viewer. Print output is watermarked."
            checked={data.print}
            onChange={(v) => set({ print: v })}
          />
          <OptionRow
            title="Bulk download (zip export)"
            desc="Users can select multiple files or folders and export as a single archive."
            checked={data.bulkDownload}
            onChange={(v) => set({ bulkDownload: v })}
            disabled={!data.downloadOrig && !data.downloadPdf}
          />
        </Stack>

        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 500,
            color: moondust[700],
            letterSpacing: 1,
            textTransform: 'uppercase',
            mt: 3.5,
            mb: 1.5,
          }}
        >
          Watermark settings
        </Typography>

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.75 }}>
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 500, color: moondust[900] }}>
                Dynamic watermark
              </Typography>
              <Typography sx={{ fontSize: 12, color: moondust[700], mt: 0.25 }}>
                Stamp each download with the viewer's email, IP, and timestamp.
              </Typography>
            </Box>
            <Switch
              checked={data.watermark}
              onChange={(_, v) => set({ watermark: v })}
              color="primary"
            />
          </Stack>

          {data.watermark && (
            <Box sx={{ pt: 1.75, borderTop: `1px solid ${moondust[100]}` }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, alignItems: 'end' }}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.75 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700] }}>
                      Watermark text
                    </Typography>
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<FontAwesomeIcon icon={faSparkles} style={{ color: amber[600], fontSize: 12 }} />}
                      onClick={onSuggestWatermark}
                      sx={{ textTransform: 'none', color: moondust[900], py: 0, fontSize: 12 }}
                    >
                      Suggest
                    </Button>
                  </Stack>
                  <TextField
                    fullWidth
                    size="small"
                    value={data.watermarkText}
                    onChange={(e) => set({ watermarkText: e.target.value })}
                  />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700], mb: 0.75 }}>
                    Placement
                  </Typography>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    value={data.watermarkPos}
                    onChange={(e) => set({ watermarkPos: e.target.value as WatermarkPlacement })}
                  >
                    {(Object.keys(placementLabel) as WatermarkPlacement[]).map((k) => (
                      <MenuItem key={k} value={k}>
                        {placementLabel[k]}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Box>

              <Box sx={{ mt: 1.5 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 500, color: moondust[700], mb: 0.75 }}>
                  Preview
                </Typography>
                <Box
                  sx={{
                    border: `1px solid ${moondust[200]}`,
                    borderRadius: 1,
                    height: 140,
                    bgcolor: '#fff',
                    position: 'relative',
                    overflow: 'hidden',
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography
                    sx={{
                      color: moondust[300],
                      fontSize: 28,
                      fontWeight: 500,
                      letterSpacing: 2,
                      transform: 'rotate(-22deg)',
                      userSelect: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {(data.watermarkText || 'CONFIDENTIAL') + '   ' + (data.watermarkText || 'CONFIDENTIAL')}
                  </Typography>
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 2,
                      color: moondust[500],
                      fontSize: 10,
                      fontFamily: 'monospace',
                    }}
                  >
                    <div>project_catalyst / 02.01_Audited_Financials_FY25.pdf</div>
                    <Box sx={{ position: 'absolute', bottom: 0, left: 0 }}>
                      viewer@bank.com · 200.54.131.22 · May 14, 2026 09:32 GMT-5
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
