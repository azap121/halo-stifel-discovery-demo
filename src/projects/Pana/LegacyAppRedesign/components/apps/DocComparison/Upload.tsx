import {
  faAngleLeft,
  faCopy,
  faDroplet,
  faFileExcel,
  faHighlighter,
  faLanguage,
  faMagnifyingGlass,
  faPlus,
  faSignature,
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
import { HaloAlert } from '~/theme/halo/components';
import { moondust, tanzanite } from '~/theme/halo/theme';

const moreTools = [
  { label: 'Convert to Excel', icon: faFileExcel },
  { label: 'Fill & Sign',      icon: faSignature },
  { label: 'Find Targets',     icon: faMagnifyingGlass },
  { label: 'Redact',           icon: faHighlighter },
  { label: 'Translate',        icon: faLanguage },
  { label: 'Watermark',        icon: faDroplet },
];

function DocumentIllustration() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const borderColor   = isDark ? moondust[500] : moondust[700];
  const titleColor    = isDark ? moondust[500] : moondust[400];
  const bodyColor     = isDark ? moondust[700] : moondust[200];
  const iconColor     = isDark ? tanzanite[400] : tanzanite[600];
  const rectColor     = isDark ? tanzanite[700] : tanzanite[700];

  // Card dimensions matching Figma: 197×240px
  const W = 197, H = 240;

  return (
    <Box sx={{ position: 'relative', width: W, height: H, flexShrink: 0 }}>
      {/* Document card */}
      <Box sx={{
        position: 'absolute',
        inset: 0,
        borderRadius: '11px',
        border: `2.4px solid ${borderColor}`,
        bgcolor: theme.palette.background.paper,
        overflow: 'hidden',
      }}>
        {/* Title lines at ~26px from left/top */}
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

        {/* Back-page rectangle — sits behind the icon */}
        <Box sx={{
          position: 'absolute',
          top: 96,
          left: 97,
          width: 29,
          height: 37,
          bgcolor: rectColor,
          borderRadius: '2px',
          zIndex: 1,
        }} />

        {/* Copy icon — overlaid at (67px, 90px) from card TL */}
        <Box sx={{
          position: 'absolute',
          top: 90,
          left: 67,
          color: iconColor,
          lineHeight: 1,
          zIndex: 2,
        }}>
          <FontAwesomeIcon icon={faCopy} style={{ fontSize: 64 }} />
        </Box>
      </Box>
    </Box>
  );
}

export default function DocComparisonUpload() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gridLineColor = alpha(isDark ? moondust[600] : moondust[300], 0.6);

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>

      {/* ── Left panel ── */}
      <Stack spacing={2} sx={{ height: '100%', overflow: 'hidden' }}>

        {/* Uploader card */}
        <Box sx={{
          height: 'calc(60% - 8px)',
          minHeight: 0,
          flexShrink: 0,
          bgcolor: 'background.paper',
          borderRadius: '16px',
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}>
          {/* Header row */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
            <Chip
              size="small"
              label="Unlimited comparisons"
              sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
            />
            <IconButton size="small">
              <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
            </IconButton>
          </Stack>

          {/* Drop zone */}
          <Box sx={{
            flex: 1,
            minHeight: 0,
            border: `1.5px dashed ${theme.palette.text.primary}`,
            borderRadius: 2,
            bgcolor: isDark ? alpha(moondust[900], 0.4) : moondust[50],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
          }}>
            <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 240 }}>
              <Button
                variant="contained"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
              >
                Add Files
              </Button>
              <Typography variant="caption" color="text.secondary">
                Drag and drop PDF, Word, or PowerPoint files up to 50MB
              </Typography>
            </Stack>
          </Box>

          {/* Info alert */}
          <HaloAlert
            severity="info"
            action={
              <Button size="small" color="inherit" sx={{ textTransform: 'capitalize', alignSelf: 'center' }}>
                Learn More
              </Button>
            }
            sx={{ alignItems: 'center' }}
          >
            Your files are processed securely
          </HaloAlert>
        </Box>

        {/* More M&A tools — white card, header fixed, list scrolls */}
        <Box sx={{ height: 'calc(40% - 8px)', minHeight: 0, flexShrink: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRadius: '16px', p: 3 }}>
          <Typography variant="subtitle1" sx={{ mb: 2, flexShrink: 0 }}>More M&A tools</Typography>
          <Stack spacing={1.5} sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
            {moreTools.map((tool) => (
              <Box
                key={tool.label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 1,
                  borderRadius: 2,
                  bgcolor: isDark ? moondust[800] : moondust[50],
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: isDark ? moondust[600] : moondust[400],
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  flexShrink: 0,
                }}>
                  <FontAwesomeIcon icon={tool.icon} style={{ fontSize: 14 }} />
                </Box>
                <Typography variant="subtitle2">{tool.label}</Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      </Stack>

      {/* ── Right panel — empty state with grid background ── */}
      <Box sx={{
        position: 'relative',
        bgcolor: 'background.paper',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}>
        {/* Grid — inset from card edges so white space shows at borders */}
        <Box sx={{
          position: 'absolute',
          inset: '64px 240px',
          borderRadius: '200px',
          backgroundImage: [
            `linear-gradient(${gridLineColor} 1px, transparent 1px)`,
            `linear-gradient(90deg, ${gridLineColor} 1px, transparent 1px)`,
          ].join(', '),
          backgroundSize: '56px 56px',
        }} />

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={5}
          alignItems="center"
          sx={{ maxWidth: 780, position: 'relative', zIndex: 1 }}
        >
          <DocumentIllustration />

          <Stack spacing={3} sx={{ maxWidth: 480 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.235 }}>
              See exactly what changed between two documents in seconds.
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Reviewing contracts and agreements? Compare shows you every difference between two versions instantly — no more reading page by page to find what's new.
            </Typography>
          </Stack>
        </Stack>
      </Box>

    </Box>
  );
}
