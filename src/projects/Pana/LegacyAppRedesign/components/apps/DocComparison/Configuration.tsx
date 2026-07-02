import {
  faAngleLeft,
  faChevronDown,
  faFileWord,
  faPlus,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { HaloAlert } from '~/theme/halo/components';
import { moondust, tanzanite } from '~/theme/halo/theme';
import FileAlert from '../shared/FileAlert';
import MockDocumentPage from '../shared/MockDocumentPage';

const DOC_V1 = 'Lorem_ipsum v1.pdf';
const DOC_V2 = 'Lorem_ipsum v2.pdf';

// ── Doc viewer toolbar (file chip + 100% dropdown) ──────────────────────────

function DocViewerToolbar({ fileName }: { fileName: string }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      sx={{
        px: 2.5,
        height: 58,
        flexShrink: 0,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Chip
        size="small"
        label={fileName}
        sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
      />
      <Button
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
      </Button>
    </Stack>
  );
}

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
      <DocViewerToolbar fileName={fileName} />
      <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
        <MockDocumentPage />
      </Stack>
    </Box>
  );
}

// ── Empty-state right panel (when only one doc) ─────────────────────────────

function AddSecondDocIllustration() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const borderColor = isDark ? tanzanite[400] : tanzanite[600];
  const titleColor  = isDark ? tanzanite[400] : tanzanite[600];
  const bodyColor   = isDark ? moondust[700] : moondust[300];
  const iconColor   = isDark ? tanzanite[400] : tanzanite[600];

  const W = 197, H = 240;

  return (
    <Box sx={{ position: 'relative', width: W, height: H, flexShrink: 0 }}>
      <Box sx={{
        position: 'absolute',
        inset: 0,
        borderRadius: '11px',
        border: `2.4px solid ${borderColor}`,
        bgcolor: theme.palette.background.paper,
        overflow: 'hidden',
      }}>
        {/* Title lines */}
        <Box sx={{ position: 'absolute', top: 26, left: 26, width: 51, height: 8.5, borderRadius: '3px', bgcolor: titleColor }} />
        <Box sx={{ position: 'absolute', top: 43, left: 26, width: 68, height: 8.5, borderRadius: '3px', bgcolor: titleColor }} />

        {/* Body lines */}
        {[
          { y: 86,  w: 146 },
          { y: 103, w: 116 },
          { y: 120, w: 146 },
          { y: 137, w: 116 },
          { y: 154, w: 146 },
          { y: 171, w: 116 },
          { y: 188, w: 146 },
          { y: 206, w: 116 },
        ].map(({ y, w }, i) => (
          <Box key={i} sx={{ position: 'absolute', top: y, left: 26, width: w, height: 8.5, borderRadius: '3px', bgcolor: bodyColor }} />
        ))}

        {/* W icon */}
        <Box sx={{ position: 'absolute', top: 90, left: 67, color: iconColor, lineHeight: 1, zIndex: 2 }}>
          <FontAwesomeIcon icon={faFileWord} style={{ fontSize: 64 }} />
        </Box>
      </Box>
    </Box>
  );
}

function AddSecondDocEmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <Stack alignItems="center" spacing={2} sx={{ width: '100%', textAlign: 'center' }}>
      <AddSecondDocIllustration />
      <Typography variant="body1" color="text.secondary">
        Upload a second document.
      </Typography>
      <Button
        variant="text"
        startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
        onClick={onAdd}
        sx={{ textTransform: 'capitalize', fontWeight: 500 }}
      >
        Add A File
      </Button>
    </Stack>
  );
}

// ── Left panel ──────────────────────────────────────────────────────────────

interface LeftPanelProps {
  hasSecondDoc: boolean;
  onAddSecond: () => void;
  onRemoveFirst: () => void;
  onRemoveSecond: () => void;
}

function LeftPanel({ hasSecondDoc, onAddSecond, onRemoveFirst, onRemoveSecond }: LeftPanelProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{
      bgcolor: 'background.paper',
      borderRadius: '16px',
      p: 3,
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      height: '100%',
      overflow: 'hidden',
    }}>
      {/* Header row */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Chip
          size="small"
          label="Unlimited Comparisons"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
        />
        <IconButton size="small">
          <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
        </IconButton>
      </Stack>

      {/* Dropzone — only when there's room for another file. minHeight matches Landing/Uploading. */}
      {!hasSecondDoc && (
        <Box sx={{
          minHeight: 262,
          border: `1.5px dashed ${theme.palette.text.primary}`,
          borderRadius: 2,
          bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
          flexShrink: 0,
        }}>
          <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 240 }}>
            <Button
              variant="contained"
              startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
              onClick={onAddSecond}
            >
              Add Files
            </Button>
            <Typography variant="caption" color="text.secondary">
              Drag and drop PDF, Word, or PowerPoint files up to 50MB
            </Typography>
          </Stack>
        </Box>
      )}

      {/* File list */}
      <Stack spacing={1} sx={{ flexShrink: 0 }}>
        <FileAlert name={DOC_V1} onRemove={onRemoveFirst} />
        {hasSecondDoc && <FileAlert name={DOC_V2} onRemove={onRemoveSecond} />}
      </Stack>

      {/* Back + Compare */}
      <Stack direction="row" justifyContent="flex-end" gap={1} sx={{ flexShrink: 0 }}>
        <Button variant="text" color="inherit" sx={{ textTransform: 'capitalize', color: 'text.primary' }}>
          Back
        </Button>
        <Button
          variant="contained"
          disabled={!hasSecondDoc}
          sx={{ textTransform: 'capitalize' }}
        >
          Compare
        </Button>
      </Stack>

      {/* Spacer pushes alert to bottom */}
      <Box sx={{ flex: 1, minHeight: 0 }} />

      {/* Security alert */}
      <HaloAlert
        severity="info"
        action={
          <Button size="small" color="inherit" sx={{ textTransform: 'capitalize', alignSelf: 'center' }}>
            Learn More
          </Button>
        }
        sx={{ alignItems: 'center', flexShrink: 0 }}
      >
        Your files are processed securely
      </HaloAlert>
    </Box>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────

export default function DocComparisonConfiguration() {
  const [hasSecondDoc, setHasSecondDoc] = useState(false);

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px minmax(0, 1fr) minmax(0, 1fr)' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>
      <LeftPanel
        hasSecondDoc={hasSecondDoc}
        onAddSecond={() => setHasSecondDoc(true)}
        onRemoveFirst={() => setHasSecondDoc(false)}
        onRemoveSecond={() => setHasSecondDoc(false)}
      />

      <DocViewer fileName={DOC_V1} />

      {hasSecondDoc ? (
        <DocViewer fileName={DOC_V2} />
      ) : (
        <Box sx={{
          bgcolor: 'background.paper',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
        }}>
          <AddSecondDocEmptyState onAdd={() => setHasSecondDoc(true)} />
        </Box>
      )}
    </Box>
  );
}
