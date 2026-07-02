import { useState } from 'react';
import {
  faAngleLeft,
  faChevronDown,
  faCloudArrowDown,
  faFilePdf,
  faFont,
  faPenLine,
  faPlus,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
  useTheme,
} from '@mui/material';
import { HaloAlert, HaloButton } from '~/theme/halo/components';
import MockDocumentPage from '../shared/MockDocumentPage';

export default function ESignatureReviewSign() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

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
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
          <Chip size="small" label="Unlimited signatures" sx={{ bgcolor: 'action.selected', color: 'text.primary', fontWeight: 400 }} />
          <IconButton size="small">
            <FontAwesomeIcon icon={faAngleLeft} style={{ fontSize: 14 }} />
          </IconButton>
        </Stack>

        {/* Uploaded file row */}
        <HaloAlert
          severity="info"
          icon={<FontAwesomeIcon icon={faFilePdf} style={{ fontSize: 14, color: theme.palette.error.main }} />}
          action={
            <IconButton size="small" sx={{ p: 0.5 }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            </IconButton>
          }
          sx={{ flexShrink: 0 }}
        >
          DataTrainWorkshops.pdf
        </HaloAlert>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{ minHeight: 'auto', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
        >
          <Tab
            icon={<FontAwesomeIcon icon={faFont} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Sign"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
          <Tab
            icon={<FontAwesomeIcon icon={faPenLine} style={{ fontSize: 12 }} />}
            iconPosition="start"
            label="Fill"
            sx={{ minHeight: 40, py: 1, textTransform: 'capitalize', gap: 0.75, fontSize: 14 }}
          />
        </Tabs>

        {/* Signatures tab content */}
        {activeTab === 0 && (
          <>
            {/* Signature chip — draggable onto document */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{
              bgcolor: 'background.paperAlt',
              borderRadius: 2,
              px: 1.5,
              py: 1,
              flexShrink: 0,
            }}>
              <Typography variant="subtitle2" sx={{ fontStyle: 'italic', fontWeight: 500 }}>
                Joe Machin
              </Typography>
              <Box sx={{
                bgcolor: 'background.paperAlt',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '6px',
                px: 1,
                py: 0.25,
              }}>
                <Typography variant="caption" sx={{ fontWeight: 500 }}>JM</Typography>
              </Box>
            </Stack>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 11 }} />}
                sx={{ textTransform: 'capitalize' }}
              >
                New Signature
              </Button>
            </Box>
          </>
        )}

        <Box sx={{ flex: 1 }} />
      </Box>

      {/* ── Right panel — document viewer ── */}
      <Box sx={{
        bgcolor: 'background.paperAlt',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}>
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
            borderRadius: '16px 16px 0 0',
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
          <Box sx={{ flex: 1 }} />
          <HaloButton
            variant="contained"
            size="small"
            startIcon={<FontAwesomeIcon icon={faCloudArrowDown} style={{ fontSize: 12 }} />}
          >
            Download
          </HaloButton>
        </Stack>

        {/* Document pages */}
        <Stack alignItems="center" spacing={3} sx={{ flex: 1, overflowY: 'auto', py: 3 }}>
          <MockDocumentPage />
          <MockDocumentPage />
        </Stack>
      </Box>

    </Box>
  );
}
