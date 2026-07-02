import {
  faAngleLeft,
  faArrowsRotate,
  faChevronDown,
  faCloudArrowDown,
  faMagnifyingGlass,
  faPlus,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Chip,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { HaloButton, HaloIconButton } from '~/theme/halo/components';
import { jade, ruby } from '~/theme/halo/theme';
import MockDocumentPage from '../shared/MockDocumentPage';

const DOC_V1 = 'DataTrainWorkshops_1.pdf';
const DOC_V2 = 'DataTrainWorkshops_2.pdf';

// ── Change list entry blocks ───────────────────────────────────────────────

function DiffBlock({ kind, label }: { kind: 'old' | 'new'; label: string }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const bg = kind === 'old'
    ? (isDark ? alpha(ruby[900], 0.4) : ruby[50])
    : (isDark ? alpha(jade[900], 0.4) : jade[50]);
  const borderColor = kind === 'old'
    ? (isDark ? alpha(ruby[400], 0.5) : alpha(ruby[400], 0.5))
    : (isDark ? alpha(jade[400], 0.5) : alpha(jade[400], 0.5));
  const titleColor = kind === 'old'
    ? (isDark ? ruby[300] : ruby[700])
    : (isDark ? jade[300] : jade[700]);
  return (
    <Box
      sx={{
        bgcolor: bg,
        border: `1px solid ${borderColor}`,
        borderRadius: 2,
        px: 2,
        py: 1.25,
      }}
    >
      <Typography variant="caption" sx={{ display: 'block', color: titleColor, fontWeight: 600 }}>
        {kind === 'old' ? 'Old' : 'New'}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
    </Box>
  );
}

function ChangeEntry({ section, oldLabel, newLabel }: { section: string; oldLabel: string; newLabel: string }) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paperAlt',
        borderRadius: 2,
        p: 2,
      }}
    >
      <Stack spacing={1.5}>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {section}
        </Typography>
        <DiffBlock kind="old" label={oldLabel} />
        <DiffBlock kind="new" label={newLabel} />
      </Stack>
    </Box>
  );
}

// ── Left panel: change list ────────────────────────────────────────────────

function LeftPanel() {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Sticky top */}
      <Box sx={{ p: 3, pb: 2, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Chip
            size="small"
            label="Unlimited comparisons"
            sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
          />
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </HaloIconButton>
        </Stack>

        <TextField
          size="small"
          placeholder="Search documents"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 13 }} />
              </InputAdornment>
            ),
          }}
        />

        <Stack direction="row" alignItems="center" gap={1} sx={{ mt: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Change list
          </Typography>
          <Typography variant="caption" color="text.secondary">
            76
          </Typography>
        </Stack>
      </Box>

      {/* Scrollable middle */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 3 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
          Page 1
        </Typography>
        <Stack spacing={2.5}>
          <ChangeEntry section="Change"  oldLabel="PDF" newLabel="GHI" />
          <ChangeEntry section="Removal" oldLabel="PDF" newLabel="GHI" />
          <ChangeEntry section="Removal" oldLabel="PDF" newLabel="GHI" />
        </Stack>
      </Box>

      {/* Sticky bottom */}
      <Box sx={{ p: 3, pt: 2, flexShrink: 0 }}>
        <Stack direction="row" gap={1} justifyContent="flex-end">
          <HaloButton
            variant="outlined"
            startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
            sx={{ textTransform: 'capitalize' }}
          >
            New Comparison
          </HaloButton>
          <HaloButton
            variant="contained"
            startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}
            sx={{ textTransform: 'capitalize' }}
          >
            Download Comparison
          </HaloButton>
        </Stack>
      </Box>
    </Box>
  );
}

// ── Doc viewer with refresh + Open In toolbar ──────────────────────────────

function DocViewer({ fileName }: { fileName: string }) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paperAlt',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      {/* Toolbar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 2.5,
          height: 58,
          flexShrink: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <Chip
            size="small"
            label={fileName}
            sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
          />
          <HaloButton
            size="small"
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
            sx={{
              textTransform: 'none',
              color: 'text.secondary',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '4px',
              px: 1,
              minWidth: 0,
              fontSize: 12,
            }}
          >
            100%
          </HaloButton>
          <HaloIconButton size="small" sx={{ color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faArrowsRotate} style={{ fontSize: 13 }} />
          </HaloIconButton>
        </Stack>
        <HaloButton
          variant="text"
          size="small"
          endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />}
          sx={{
            textTransform: 'none',
            color: 'text.primary',
            px: 1,
            minWidth: 0,
            fontSize: 12,
          }}
        >
          Open In
        </HaloButton>
      </Stack>

      <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
        <MockDocumentPage />
      </Stack>
    </Box>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────

export default function DocComparisonSuccess() {
  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px minmax(0, 1fr) minmax(0, 1fr)' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      <LeftPanel />
      <DocViewer fileName={DOC_V1} />
      <DocViewer fileName={DOC_V2} />
    </Box>
  );
}
