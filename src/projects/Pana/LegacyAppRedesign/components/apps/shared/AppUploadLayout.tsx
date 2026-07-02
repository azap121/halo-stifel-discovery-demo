import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAngleLeft,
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
import type { ReactNode } from 'react';
import { HaloAlert } from '~/theme/halo/components';
import { moondust, tanzanite } from '~/theme/halo/theme';

interface ToolItem {
  label: string;
  icon: IconDefinition;
}

interface AppUploadLayoutProps {
  /** Used by the default header chip. Ignored when `headerLeft` is provided. */
  chipLabel?: string;
  /** Optional. When provided, replaces the default chip on the left side of the uploader-card header row. */
  headerLeft?: ReactNode;
  dropZoneHint?: string;
  dropZoneContent?: ReactNode;
  /** When omitted, the document illustration renders without the foreground icon + back rectangle. */
  illustrationIcon?: IconDefinition;
  emptyStateTitle: string;
  emptyStateBody: string;
  /** Optional. Renders absolute-positioned in the top-left of the right empty-state panel. */
  rightPanelTopLeft?: ReactNode;
  /** Optional. Renders absolute-positioned in the top-right of the right empty-state panel. */
  rightPanelTopRight?: ReactNode;
  /** Optional. When provided, fully replaces the upload card body (chrome preserved, padding reset to 0). */
  topLeftContent?: ReactNode;
  /** Optional. When provided, replaces the inner content of the right panel (chrome + top slots preserved). */
  rightPanelContent?: ReactNode;
  /** Flex weight for the top-left card. Default 1 — pair with `bottomLeftFlex` to set a split ratio. */
  topLeftFlex?: number;
  /** Flex weight for the bottom-left card. Default 1. */
  bottomLeftFlex?: number;
  /** Default content for the bottom-left card. Ignored when `bottomLeftContent` is provided. */
  moreTools?: ToolItem[];
  /** Optional. When provided, replaces the entire body of the bottom-left card (card chrome preserved). */
  bottomLeftContent?: ReactNode;
  /** Optional. When provided, adds a third column to the right with its own chrome (rendered as-is). */
  extraColumn?: ReactNode;
}

function DefaultMoreToolsContent({ tools, isDark }: { tools: ToolItem[]; isDark: boolean }) {
  return (
    <>
      <Typography variant="subtitle1" sx={{ mb: 2, flexShrink: 0 }}>
        More M&amp;A tools
      </Typography>
      <Stack spacing={1.5} sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
        {tools.map((tool) => (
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
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: isDark ? moondust[600] : moondust[400],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon icon={tool.icon} style={{ fontSize: 14 }} />
            </Box>
            <Typography variant="subtitle2">{tool.label}</Typography>
          </Box>
        ))}
      </Stack>
    </>
  );
}

function DocumentIllustration({ icon }: { icon?: IconDefinition }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const borderColor = isDark ? moondust[500] : moondust[700];
  const titleColor  = isDark ? moondust[500] : moondust[400];
  const bodyColor   = isDark ? moondust[700] : moondust[200];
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
        <Box sx={{ position: 'absolute', top: 26, left: 26, width: 51,  height: 8.5, borderRadius: '3px', bgcolor: titleColor }} />
        <Box sx={{ position: 'absolute', top: 43, left: 26, width: 68,  height: 8.5, borderRadius: '3px', bgcolor: titleColor }} />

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

        {icon && (
          <Box sx={{ position: 'absolute', top: 90, left: 67, color: iconColor, lineHeight: 1, zIndex: 2 }}>
            <FontAwesomeIcon icon={icon} style={{ fontSize: 64 }} />
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default function AppUploadLayout({
  chipLabel,
  headerLeft,
  dropZoneHint,
  dropZoneContent,
  illustrationIcon,
  emptyStateTitle,
  emptyStateBody,
  rightPanelTopLeft,
  rightPanelTopRight,
  moreTools,
  bottomLeftContent,
  topLeftContent,
  rightPanelContent,
  topLeftFlex = 6,
  bottomLeftFlex = 4,
  extraColumn,
}: AppUploadLayoutProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gridLineColor = alpha(isDark ? moondust[600] : moondust[300], 0.6);

  return (
    <Box sx={{
      display: 'grid',
      gridTemplateColumns: extraColumn
        ? { xs: '1fr', lg: '445px minmax(0, 1fr) minmax(0, 1fr)' }
        : { xs: '1fr', lg: '445px 1fr' },
      gridTemplateRows: '1fr',
      gap: 2,
      height: '100%',
      pt: 2,
    }}>

      {/* ── Left panel ── */}
      <Stack spacing={2} sx={{ height: '100%', overflow: 'hidden' }}>

        {/* Top-left card — Uploader by default, or fully custom content */}
        <Box sx={{
          height: `calc(${(topLeftFlex / (topLeftFlex + bottomLeftFlex)) * 100}% - 8px)`,
          minHeight: 0,
          flexShrink: 0,
          bgcolor: 'background.paper',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          ...(topLeftContent ? { p: 0 } : { p: 3, gap: 2 }),
        }}>
          {topLeftContent ?? (
            <>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
                {headerLeft ?? (
                  <Chip
                    size="small"
                    label={chipLabel}
                    sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }}
                  />
                )}
                <IconButton size="small">
                  <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
                </IconButton>
              </Stack>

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
                {dropZoneContent ?? (
                  <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 240 }}>
                    <Button
                      variant="contained"
                      startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
                    >
                      Add A File
                    </Button>
                    <Typography variant="caption" color="text.secondary">
                      {dropZoneHint}
                    </Typography>
                  </Stack>
                )}
              </Box>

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
            </>
          )}
        </Box>

        {/* Bottom-left card — More M&A tools by default, or custom content */}
        <Box sx={{ height: `calc(${(bottomLeftFlex / (topLeftFlex + bottomLeftFlex)) * 100}% - 8px)`, minHeight: 0, flexShrink: 0, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRadius: '16px', p: 3 }}>
          {bottomLeftContent ?? <DefaultMoreToolsContent tools={moreTools ?? []} isDark={isDark} />}
        </Box>
      </Stack>

      {/* ── Right panel ── */}
      <Box sx={{
        position: 'relative',
        bgcolor: 'background.paper',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {rightPanelTopLeft && (
          <Box sx={{ position: 'absolute', top: 24, left: 24, zIndex: 2 }}>
            {rightPanelTopLeft}
          </Box>
        )}
        {rightPanelTopRight && (
          <Box sx={{ position: 'absolute', top: 24, right: 24, zIndex: 2 }}>
            {rightPanelTopRight}
          </Box>
        )}

        {rightPanelContent ? (
          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', width: '100%' }}>
            {rightPanelContent}
          </Box>
        ) : (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', position: 'relative', p: 3 }}>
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
              <DocumentIllustration icon={illustrationIcon} />

              <Stack spacing={3} sx={{ maxWidth: 480 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1.235 }}>
                  {emptyStateTitle}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {emptyStateBody}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        )}
      </Box>

      {/* ── Extra (3rd) column ── */}
      {extraColumn && (
        <Box sx={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {extraColumn}
        </Box>
      )}

    </Box>
  );
}
