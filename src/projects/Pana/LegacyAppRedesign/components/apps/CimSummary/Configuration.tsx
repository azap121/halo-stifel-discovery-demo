import { faAngleLeft, faChevronDown } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  Stack,
} from '@mui/material';
import { useState } from 'react';
import {
  HaloAlert,
  HaloButton,
  HaloIconButton,
} from '~/theme/halo/components';
import MockDocumentPage from '../shared/MockDocumentPage';
import CimSummaryShell from './CimSummaryShell';
import { CountdownChip, FilePill, StrategicAnalysisSelector } from './chips';
import SummaryIncludesCard, { type SummaryItem } from './SummaryIncludesCard';

export const summaryItemLabels = [
  'Executive Summary',
  'Investment Highlights & Risks',
  'Market Overview & Competitive Landscape',
  'Management Team Overview',
  'Product/Service Offering Summary',
  'Customer Overview',
  'Operations Summary',
  'Historical Financial Performance',
  'Management Forecast',
  'Missing Information',
];

const queuedItems: SummaryItem[] = summaryItemLabels.map((label) => ({ label, status: 'queued' }));

function ConfigurationLeft() {
  const [filePresent, setFilePresent] = useState(true);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Sticky top */}
      <Box sx={{ p: 3, pb: 0, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Stack direction="row" alignItems="center" gap={2}>
            <CountdownChip />
            <StrategicAnalysisSelector />
          </Stack>
          <HaloIconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </HaloIconButton>
        </Stack>
        {filePresent && <FilePill name="American Casino (2).pdf" onRemove={() => setFilePresent(false)} />}
      </Box>

      {/* Scrollable middle */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 3, py: 2 }}>
        <SummaryIncludesCard items={queuedItems} />
      </Box>

      {/* Sticky bottom */}
      <Box sx={{ p: 3, pt: 0, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Stack direction="row" justifyContent="flex-end" gap={1}>
          <HaloButton variant="text" color="inherit" sx={{ textTransform: 'none', color: 'text.primary' }}>
            Back
          </HaloButton>
          <HaloButton variant="contained" sx={{ textTransform: 'none' }}>
            Summarize
          </HaloButton>
        </Stack>
        <HaloAlert
          severity="info"
          action={
            <HaloButton size="small" color="inherit" sx={{ textTransform: 'capitalize', alignSelf: 'center' }}>
              Learn More
            </HaloButton>
          }
          sx={{ alignItems: 'center' }}
        >
          Your files are processed securely
        </HaloAlert>
      </Box>
    </Box>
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
      {/* Toolbar */}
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

      {/* Document pages */}
      <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
        <MockDocumentPage />
        <MockDocumentPage />
      </Stack>
    </Box>
  );
}

export default function CimSummaryConfiguration() {
  return (
    <CimSummaryShell
      topLeftContent={<ConfigurationLeft />}
      rightPanelContent={<DocViewer />}
      rightPanelTopLeft={null}
      rightPanelTopRight={null}
    />
  );
}
