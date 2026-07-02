import {
  faCheck,
  faChevronDown,
  faChevronUp,
  faCircleExclamation,
  faCopy,
  faPlus,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { Box, Button, Chip, Stack, Typography, alpha, useTheme } from '@mui/material';
import { HaloButton, HaloSnackbar } from '~/theme/halo/components';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import { moondust, tanzanite } from '~/theme/halo/theme';
import MockDocumentPage from '../shared/MockDocumentPage';
import CimSummaryShell from './CimSummaryShell';
import MoreToolsMenu from './MoreToolsMenu';

const FILENAME = 'American Casino (2).pdf';

function SuccessDropZoneContent() {
  return (
    <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', maxWidth: 280 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          bgcolor: 'success.main',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <FontAwesomeIcon icon={faCheck} style={{ fontSize: 20 }} />
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {FILENAME} summarized.
      </Typography>
      <HaloButton
        variant="outlined"
        startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 13 }} />}
        sx={{ textTransform: 'none' }}
      >
        New Summary
      </HaloButton>
      <Typography variant="caption" color="text.secondary">
        Drag and drop a PDF, Doc or Docx file up to 50MB
      </Typography>
    </Stack>
  );
}

function DocViewer() {
  return (
    <Box
      sx={{
        bgcolor: 'background.paperAlt',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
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
          label="Uploaded Document"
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

      <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
        <MockDocumentPage />
        <MockDocumentPage />
      </Stack>
    </Box>
  );
}

function Section({
  title,
  children,
  defaultExpanded = false,
  highlight,
  warning,
}: {
  title: string;
  children?: React.ReactNode;
  defaultExpanded?: boolean;
  highlight?: boolean;
  warning?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const headerBg = highlight
    ? isDark
      ? alpha(tanzanite[700], 0.3)
      : alpha(tanzanite[100], 0.6)
    : warning
    ? isDark
      ? alpha(theme.palette.warning.main, 0.15)
      : alpha(theme.palette.warning.main, 0.08)
    : 'transparent';

  return (
    <Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={() => setExpanded((v) => !v)}
        sx={{
          cursor: 'pointer',
          py: 1.5,
          px: 2.5,
          bgcolor: headerBg,
          '&:hover': { bgcolor: headerBg === 'transparent' ? 'action.hover' : headerBg },
        }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {warning && (
            <FontAwesomeIcon
              icon={faCircleExclamation}
              style={{ fontSize: 13, color: theme.palette.warning.main }}
            />
          )}
        </Stack>
        <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} style={{ fontSize: 12 }} />
      </Stack>
      {expanded && children && (
        <Box sx={{ px: 2.5, py: 2, bgcolor: highlight ? headerBg : 'transparent' }}>{children}</Box>
      )}
    </Box>
  );
}

function DealSnapshotContent() {
  const rows: Array<[string, React.ReactNode]> = [
    ['Company', <>American Casino and Entertainment Properties, LLC (&quot;ACEP&quot;)</>],
    ['Sector', <>Gaming &amp; entertainment / regional casino operator</>],
    [
      'Products / Services',
      <>Casino gaming, hotel accommodations, dining, and entertainment across four Nevada properties</>,
    ],
    [
      'Customer Type',
      <>Las Vegas Strip tourists, local Las Vegas residents, and destination visitors from Southern California and Arizona</>,
    ],
    [
      'Geography',
      <>Four properties in Nevada — Stratosphere (Las Vegas Strip), Arizona Charlie&apos;s Decatur and Boulder (West/East Las Vegas), and Aquarius Casino Resort (Laughlin, NV)</>,
    ],
    [
      'Ownership Structure',
      <>Wholly-owned indirect subsidiary of American Real Estate Partners, L.P. (&quot;AREP&quot;) — NYSE: ACP</>,
    ],
  ];
  return (
    <Stack spacing={1.5}>
      {rows.map(([label, value]) => (
        <Typography variant="body2" key={label} sx={{ lineHeight: 1.55 }}>
          <Typography component="span" variant="inherit" sx={{ fontWeight: 700 }}>
            {label}:
          </Typography>{' '}
          {value}
        </Typography>
      ))}
    </Stack>
  );
}

function SummaryPanel() {
  const theme = useTheme();
  const flameColor = theme.palette.mode === 'dark' ? tanzanite[300] : tanzanite[500];
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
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
        }}
      >
        <Chip
          size="small"
          label="Summary"
          sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 500 }}
        />
        <Stack direction="row" alignItems="center" gap={1}>
          <MoreToolsMenu />
          <HaloButton
            variant="outlined"
            size="small"
            startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 12 }} />}
            sx={{ textTransform: 'none' }}
          >
            Copy Summary
          </HaloButton>
        </Stack>
      </Stack>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Section title="Deal Snapshot" defaultExpanded highlight>
          <DealSnapshotContent />
        </Section>
        <Section title="Strategic Rationale">
          <Typography variant="body2" color="text.secondary">
            Value-oriented portfolio anchored by the Stratosphere&apos;s Strip presence, with development optionality from a 17-acre undeveloped parcel and recently repositioned regional assets in Laughlin and Las Vegas locals markets.
          </Typography>
        </Section>
        <Section title="Investment Highlights & Risks" warning>
          <Typography variant="body2" color="text.secondary">
            Diversified four-asset Nevada portfolio with ~$50M in recently completed capex; key risks include Las Vegas cyclicality, concentration in regional gaming, and slot-heavy revenue mix (80%+).
          </Typography>
        </Section>
        <Section title="Market Overview & Competitive Landscape">
          <Typography variant="body2" color="text.secondary">
            Stratosphere competes with mid-market Strip casinos; Arizona Charlie&apos;s assets target Las Vegas locals; Aquarius is the largest hotel in the Laughlin market by room count.
          </Typography>
        </Section>
        <Section title="Management Team Overview">
          <Typography variant="body2" color="text.secondary">
            Experienced operating team with regional casino expertise; reports up through AREP.
          </Typography>
        </Section>
        <Section title="Product/Service Offering Summary">
          <Typography variant="body2" color="text.secondary">
            Casino gaming (slot-heavy), hotel accommodations, food and beverage, and entertainment programming.
          </Typography>
        </Section>
        <Section title="Historical Financial Performance">
          <Typography variant="body2" color="text.secondary">
            Multi-year revenue and EBITDA trends across the four properties — see source CIM for detailed financials.
          </Typography>
        </Section>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        sx={{
          px: 2.5,
          py: 1.5,
          flexShrink: 0,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 10,
              height: 14,
              bgcolor: flameColor,
              WebkitMask: `url(${BlueflameSvg}) center / contain no-repeat`,
              mask: `url(${BlueflameSvg}) center / contain no-repeat`,
              flexShrink: 0,
            }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            Powered by Blueflame AI · Verify responses.{' '}
            <Typography
              component="span"
              variant="caption"
              sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 500 }}
            >
              Learn More
            </Typography>
          </Typography>
        </Stack>
        <HaloButton variant="contained" size="small" sx={{ textTransform: 'none', flexShrink: 0 }}>
          Get A Demo
        </HaloButton>
      </Stack>
    </Box>
  );
}

export default function CimSummaryConversionSuccess() {
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  // Fire snackbar on mount
  useEffect(() => {
    setSnackbarOpen(true);
  }, []);

  return (
    <>
      <CimSummaryShell
        dropZoneContent={<SuccessDropZoneContent />}
        rightPanelContent={<DocViewer />}
        rightPanelTopLeft={null}
        rightPanelTopRight={null}
        extraColumn={<SummaryPanel />}
        summariesRemaining={9}
      />
      <HaloSnackbar
        open={snackbarOpen}
        onClose={() => setSnackbarOpen(false)}
        message={`Success! ${FILENAME} summarized.`}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={6000}
      />
    </>
  );
}
