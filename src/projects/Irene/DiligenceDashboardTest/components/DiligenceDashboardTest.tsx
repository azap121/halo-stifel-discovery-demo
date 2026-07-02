import {
  faArrowTrendUp,
  faChevronDown,
  faCircleInfo,
  faGear,
  faInbox,
  faRotate,
  faSliders,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  Link,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import type { ReactNode } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import { amber, jade, moondust, tanzanite, turquoise } from '~/theme/halo/theme';

// ── Widget card shell ─────────────────────────────────────────────────────────

interface WidgetCardProps {
  title: string;
  filter?: string;
  children: ReactNode;
}

function WidgetCard({ title, filter, children }: WidgetCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        p: 2.5,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        bgcolor: 'background.paper',
      }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" gap={0.75}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {title}
          </Typography>
          <Tooltip title="Widget information" arrow placement="top">
            <Box component="span" sx={{ color: 'text.secondary', lineHeight: 0, cursor: 'default' }}>
              <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 14 }} />
            </Box>
          </Tooltip>
        </Stack>
        {filter && (
          <Button
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
            sx={{
              color: tanzanite[600],
              px: 1,
              py: 0.25,
              minWidth: 0,
              '&:hover': { bgcolor: 'action.hover' },
            }}>
            {filter}
          </Button>
        )}
      </Stack>
      {children}
    </Paper>
  );
}

// ── Upsell tip row ────────────────────────────────────────────────────────────

function UpsellTip({ icon, text, linkText }: { icon: typeof faCircleInfo; text: string; linkText: string }) {
  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      gap={1}
      sx={{
        mt: 'auto',
        bgcolor: 'background.defaultAlt',
        borderRadius: 1.5,
        p: 1.5,
      }}>
      <Box sx={{ color: tanzanite[600], flexShrink: 0, pt: '2px' }}>
        <FontAwesomeIcon icon={icon} style={{ fontSize: 14 }} />
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
        <Link href="#" underline="hover" sx={{ color: tanzanite[600], fontWeight: 500 }}>
          {linkText}
        </Link>{' '}
        {text}
      </Typography>
    </Stack>
  );
}

// ── Individual widgets ────────────────────────────────────────────────────────

function DocumentShortcuts() {
  const items = [
    { label: 'New', icon: faGear, count: 0 },
    { label: 'Inbox', icon: faInbox, count: 0 },
    { label: 'Action Required', icon: faTriangleExclamation, count: 1, countColor: 'error.main' },
  ];
  return (
    <WidgetCard title="Document Shortcuts">
      <Stack gap={0.5}>
        {items.map(({ label, icon, count, countColor }) => (
          <Stack
            key={label}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              px: 1.5,
              py: 1,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.default',
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover' },
            }}>
            <Stack direction="row" alignItems="center" gap={1.25}>
              <Box sx={{ color: 'text.secondary', width: 16, textAlign: 'center' }}>
                <FontAwesomeIcon icon={icon} style={{ fontSize: 15 }} />
              </Box>
              <Typography variant="body2">{label}</Typography>
            </Stack>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: countColor ?? 'text.secondary' }}>
              {count}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </WidgetCard>
  );
}

function TrackerUploadProgress() {
  return (
    <WidgetCard title="Tracker Upload Progress">
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          You haven't configured an index linked tracker yet.
        </Typography>
        <Link href="#" underline="hover" sx={{ color: tanzanite[600], fontWeight: 500, fontSize: '0.875rem' }}>
          Add Tracker
        </Link>
      </Box>
      <UpsellTip
        icon={faCircleInfo}
        text="reduces deal time by 34 days on average."
        linkText="Trackers usage"
      />
    </WidgetCard>
  );
}

function EmptyFoldersWidget() {
  return (
    <WidgetCard title="Empty Folders" filter="Eagle">
      <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, py: 1 }}>
        <Typography
          variant="h2"
          sx={{ fontWeight: 700, color: amber[700], lineHeight: 1, mb: 0.5 }}>
          1
        </Typography>
        <Link href="#" underline="hover" sx={{ color: tanzanite[600], fontWeight: 500, fontSize: '0.875rem' }}>
          Empty Folders
        </Link>
      </Stack>
    </WidgetCard>
  );
}

function PlaceholdersWidget() {
  return (
    <WidgetCard title="Placeholders" filter="Eagle">
      <Stack alignItems="center" justifyContent="center" sx={{ flex: 1, py: 1 }}>
        <Typography
          variant="h2"
          sx={{ fontWeight: 700, color: moondust[800], lineHeight: 1, mb: 0.5 }}>
          0
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Placeholders
        </Typography>
      </Stack>
      <UpsellTip
        icon={faCircleInfo}
        text="accelerate deal preparation."
        linkText="Placeholders"
      />
    </WidgetCard>
  );
}

function ProjectVolume() {
  return (
    <WidgetCard title="Project Volume" filter="All Locations">
      <Stack direction="row" alignItems="center" justifyContent="center" gap={3} sx={{ flex: 1, py: 1 }}>
        <Stack alignItems="center">
          <Typography variant="h3" sx={{ fontWeight: 700, color: tanzanite[600], lineHeight: 1, mb: 0.5 }}>
            14
          </Typography>
          <Typography variant="body2" color="text.secondary">Documents</Typography>
        </Stack>
        <Box sx={{ width: '1px', height: 48, bgcolor: 'divider' }} />
        <Stack alignItems="center">
          <Typography variant="h3" sx={{ fontWeight: 700, color: tanzanite[600], lineHeight: 1, mb: 0.5 }}>
            2
          </Typography>
          <Typography variant="body2" color="text.secondary">Folders</Typography>
        </Stack>
      </Stack>
    </WidgetCard>
  );
}

function DocumentsByFolder() {
  const folders = [
    { label: '(root)', pct: 72 },
    { label: '(1) added j…', pct: 28 },
  ];
  return (
    <WidgetCard title="Documents by Folder" filter="Eagle">
      <Stack gap={1.5} sx={{ flex: 1 }}>
        {folders.map(({ label, pct }) => (
          <Stack key={label} gap={0.5}>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
            <Box
              sx={{
                height: 10,
                borderRadius: 1,
                bgcolor: 'background.defaultAlt',
                overflow: 'hidden',
              }}>
              <Box
                sx={{
                  height: '100%',
                  width: `${pct}%`,
                  bgcolor: turquoise[600],
                  borderRadius: 1,
                }}
              />
            </Box>
          </Stack>
        ))}
      </Stack>
    </WidgetCard>
  );
}

function DocumentsByLanguage() {
  return (
    <WidgetCard title="Documents by Language" filter="Eagle">
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          There are no folders or documents in this fileroom.
        </Typography>
        <Link href="#" underline="hover" sx={{ color: tanzanite[600], fontWeight: 500, fontSize: '0.875rem' }}>
          Add Documents
        </Link>
      </Box>
      <UpsellTip
        icon={faCircleInfo}
        text="entire documents in seconds."
        linkText="Translate"
      />
    </WidgetCard>
  );
}

function DocumentsRedacted() {
  return (
    <WidgetCard title="Documents Redacted" filter="Eagle">
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          You haven't marked any documents for redaction yet.
        </Typography>
        <Link href="#" underline="hover" sx={{ color: tanzanite[600], fontWeight: 500, fontSize: '0.875rem' }}>
          Open Redaction
        </Link>
      </Box>
      <UpsellTip
        icon={faCircleInfo}
        text="saves 12 days per deal on average."
        linkText="AI Redaction"
      />
    </WidgetCard>
  );
}

// ── Page header ───────────────────────────────────────────────────────────────

function DashboardPageHeader() {
  return (
    <Box
      sx={{
        px: 4,
        py: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Sonoma
          </Typography>
          <Chip
            label="Active"
            size="small"
            sx={{
              bgcolor: 'background.alertSuccess',
              color: jade[700],
              fontWeight: 600,
              fontSize: '0.7rem',
              height: 22,
            }}
          />
        </Stack>
        <Stack direction="row" alignItems="center" gap={1}>
          <Button
            startIcon={<FontAwesomeIcon icon={faArrowTrendUp} style={{ fontSize: 16 }} />}
            sx={{ color: 'text.secondary' }}>
            Suggest &amp; Vote
          </Button>
          <Button
            startIcon={<FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 16 }} />}
            sx={{ color: 'text.secondary' }}>
            Show Me Around
          </Button>
          <Button
            startIcon={<FontAwesomeIcon icon={faRotate} style={{ fontSize: 16 }} />}
            sx={{ color: 'text.secondary' }}>
            Reset Filters
          </Button>
          <Button
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
            sx={{ color: 'text.secondary' }}>
            Custom View
          </Button>
          <Button
            startIcon={<FontAwesomeIcon icon={faSliders} style={{ fontSize: 16 }} />}
            endIcon={<FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 12 }} />}
            sx={{ color: 'text.secondary' }}>
            Manage Widgets
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// ── Root component ────────────────────────────────────────────────────────────

export default function DiligenceDashboardTest() {
  return (
    <DatasitePrototypeShell productMode="diligence">
      <DashboardPageHeader />

      {/* Launched-phase info banner */}
      <Alert
        severity="info"
        variant="standard"
        sx={{
          borderRadius: 0,
          border: 'none',
          borderBottom: '1px solid',
          borderColor: 'action.focus',
          '& .MuiAlert-message': { width: '100%' },
        }}
        action={
          <Stack direction="row" alignItems="center" gap={2}>
            <Link
              href="#"
              underline="hover"
              sx={{ color: tanzanite[600], fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
              Update To Launched View
            </Link>
            <IconButton size="small" aria-label="Dismiss">
              <Typography sx={{ fontSize: 16, lineHeight: 1, color: 'text.secondary' }}>×</Typography>
            </IconButton>
          </Stack>
        }>
        Your project is in the Launched phase. Update your dashboard to the Launched view to see the most relevant widgets for this deal phase. You can change views any time in Manage Dashboard.
      </Alert>

      {/* Widget grid */}
      <Box sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <DocumentShortcuts />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TrackerUploadProgress />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <EmptyFoldersWidget />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <PlaceholdersWidget />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <ProjectVolume />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <DocumentsByFolder />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <DocumentsByLanguage />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <DocumentsRedacted />
          </Grid>
        </Grid>
      </Box>
    </DatasitePrototypeShell>
  );
}
