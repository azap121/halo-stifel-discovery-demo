import {
  faAngleLeft,
  faChevronDown,
  faChevronUp,
  faCopy,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { Box, Button, Chip, Stack, Typography, alpha, useTheme } from '@mui/material';
import { HaloAlert, HaloButton, HaloIconButton } from '~/theme/halo/components';
import BlueflameSvg from '~/assets/blueflame-icon.svg';
import { tanzanite } from '~/theme/halo/theme';
import MockDocumentPage from '../shared/MockDocumentPage';
import CimSummaryShell from './CimSummaryShell';
import { CountdownChip, FilePill, StrategicAnalysisSelector } from './chips';
import { summaryItemLabels } from './Configuration';
import SummaryIncludesCard, { type SummaryItem } from './SummaryIncludesCard';

const progressItems: SummaryItem[] = summaryItemLabels.map((label, i) => ({
  label,
  status: i === 0 ? 'completed' : i === 1 ? 'in-progress' : 'queued',
}));

function ConversionLeft() {
  const [filePresent, setFilePresent] = useState(true);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Sticky top */}
      <Box sx={{ p: 3, pb: 0, flexShrink: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Stack direction="row" alignItems="center" gap={2}>
            <CountdownChip count={9} />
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
        <SummaryIncludesCard items={progressItems} />
      </Box>

      {/* Sticky bottom */}
      <Box sx={{ p: 3, pt: 0, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Stack direction="row" justifyContent="flex-end" gap={1}>
          <HaloButton variant="text" color="inherit" sx={{ textTransform: 'none', color: 'text.primary' }}>
            Back
          </HaloButton>
          <HaloButton variant="contained" loading sx={{ textTransform: 'none' }}>
            Summarizing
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
}: {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  return (
    <Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={() => setExpanded((v) => !v)}
        sx={{ cursor: 'pointer', py: 2, px: 2.5 }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} style={{ fontSize: 12 }} />
      </Stack>
      {expanded && (
        <Box sx={{ px: 2.5, pb: 2.5 }}>
          {children}
        </Box>
      )}
    </Box>
  );
}

function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <Stack component="ul" spacing={1.25} sx={{ pl: 2.5, m: 0, listStyleType: 'disc' }}>
      {items.map((item, i) => (
        <Typography component="li" variant="body2" key={i} sx={{ lineHeight: 1.55 }}>
          {item}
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
      {/* Header */}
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
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Summary
        </Typography>
        <HaloButton
          variant="outlined"
          size="small"
          disabled
          startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 12 }} />}
          sx={{ textTransform: 'none' }}
        >
          Copy Summary
        </HaloButton>
      </Stack>

      {/* Scrollable sections */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Section title="1. Executive Summary" defaultExpanded>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Company Overview
            </Typography>
            <Bullets
              items={[
                <>
                  <Typography component="strong" variant="inherit" sx={{ fontWeight: 700 }}>
                    American Casino and Entertainment Properties, LLC (&quot;ACEP&quot;)
                  </Typography>{' '}
                  is a wholly-owned indirect subsidiary of American Real Estate Partners, L.P.
                  (&quot;AREP&quot;) (NYSE: ACP), owning and operating four gaming and
                  entertainment properties across Nevada — the Stratosphere Casino Hotel &amp;
                  Tower (Las Vegas Strip), Arizona Charlie&apos;s Decatur (West Las Vegas),
                  Arizona Charlie&apos;s Boulder (East Las Vegas), and Aquarius Casino Resort
                  (Laughlin, NV).
                </>,
                <>
                  The company serves a diversified customer base spanning Las Vegas Strip
                  tourists, local Las Vegas residents, and destination visitors from Southern
                  California and Arizona; each property offers a value-oriented experience
                  encompassing casino gaming, hotel accommodations, dining, and entertainment.
                </>,
                <>
                  ACEP was formed in Delaware on{' '}
                  <Typography component="strong" variant="inherit" sx={{ fontWeight: 700 }}>
                    December 29, 2003
                  </Typography>{' '}
                  for the purpose of acquiring the entities that own and operate its properties;
                  the Stratosphere was originally acquired in 1998, Arizona Charlie&apos;s
                  Decatur in 1999, Arizona Charlie&apos;s Boulder in 2000, and the Aquarius
                  (formerly Flamingo Laughlin) in May 2006; the company is headquartered and
                  operates exclusively in{' '}
                  <Typography component="strong" variant="inherit" sx={{ fontWeight: 700 }}>
                    Nevada
                  </Typography>
                  .
                </>,
              ]}
            />
          </Stack>
        </Section>

        <Section title="2. Investment Highlights & Risks" defaultExpanded>
          <Bullets
            items={[
              <>
                <Typography component="strong" variant="inherit" sx={{ fontWeight: 700 }}>
                  Highlights:
                </Typography>{' '}
                Strategically diversified portfolio of four Nevada casino assets across distinct
                markets; recently completed ~$50 million capital improvement program across all
                properties positioning them for renewed growth; compelling 17-acre undeveloped
                land parcel adjacent to the Stratosphere offering development optionality
                (potential 1,000-room expansion and/or convention center); largest hotel in the
                Laughlin market (Aquarius, 1,907 rooms) recently repositioned with $40M capex;
                slot-heavy revenue mix (80%+ of gaming revenues).
              </>,
            ]}
          />
        </Section>

        <Section title="3. Market Overview & Competitive Landscape">
          <Typography variant="body2" color="text.secondary">
            Generating…
          </Typography>
        </Section>
        <Section title="4. Management Team Overview">
          <Typography variant="body2" color="text.secondary">
            Queued.
          </Typography>
        </Section>
        <Section title="5. Product/Service Offering Summary">
          <Typography variant="body2" color="text.secondary">
            Queued.
          </Typography>
        </Section>
      </Box>

      {/* Sticky footer */}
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
          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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

export default function CimSummaryConversionInProgress() {
  return (
    <CimSummaryShell
      topLeftContent={<ConversionLeft />}
      rightPanelContent={<DocViewer />}
      rightPanelTopLeft={null}
      rightPanelTopRight={null}
      extraColumn={<SummaryPanel />}
    />
  );
}
