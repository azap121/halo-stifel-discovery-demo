import {
  faBuilding,
  faChartLine,
  faFileLines,
  faGavel,
  faScaleBalanced,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import {
  HaloAccordion,
  HaloAccordionGroup,
  HaloButton,
  HaloPaper,
  HaloPopover,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

export default function SurfacesSection({ selectedId }: { selectedId: string }) {
  const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      {/* ── Accordion ──────────────────────────────────── */}
      {selectedId === 'accordion' && (
      <ComponentSection id="accordion" title="Accordion">

        {/* showIcon: false (default) · showSubtitle: false (default) */}
        <VariantGroup label="Default — no icon, no subtitle" column>
          <HaloAccordion title="Deal overview">
            <Typography>
              Horizon Acquisition is a $2.4B strategic merger between two mid-cap financial
              services companies. The deal room contains 847 documents across 12 workstreams.
            </Typography>
          </HaloAccordion>
          <HaloAccordion title="Financials" defaultExpanded>
            <Typography>Revenue: $2.1B | EBITDA: $380M | Leverage: 4.2x</Typography>
          </HaloAccordion>
        </VariantGroup>

        {/* showIcon: true · showSubtitle: false */}
        <VariantGroup label="With left icon  (showIcon)" column>
          <HaloAccordion
            title="Documents"
            icon={<FontAwesomeIcon icon={faFileLines} />}
          >
            <Typography>847 files across 12 workstreams. 23 flagged for review.</Typography>
          </HaloAccordion>
          <HaloAccordion
            title="Financials"
            icon={<FontAwesomeIcon icon={faChartLine} />}
            defaultExpanded
          >
            <Typography>Revenue: $2.1B | EBITDA: $380M | Leverage: 4.2x</Typography>
          </HaloAccordion>
        </VariantGroup>

        {/* showIcon: false · showSubtitle: true */}
        <VariantGroup label="With inline subtitle  (showSubtitle)" column>
          <HaloAccordion title="Due Diligence" subtitle="72% complete">
            <Typography>3 workstreams pending review. Estimated completion by end of week.</Typography>
          </HaloAccordion>
          <HaloAccordion title="Documents" subtitle="847 files" defaultExpanded>
            <Typography>Across 12 workstreams. 23 flagged for review.</Typography>
          </HaloAccordion>
        </VariantGroup>

        {/* showIcon: true · showSubtitle: true */}
        <VariantGroup label="Icon + subtitle  (showIcon + showSubtitle)" column>
          <HaloAccordion
            title="Due Diligence"
            icon={<FontAwesomeIcon icon={faScaleBalanced} />}
            subtitle="72% complete"
          >
            <Typography>3 workstreams pending review. Estimated completion by end of week.</Typography>
          </HaloAccordion>
          <HaloAccordion
            title="Financials"
            icon={<FontAwesomeIcon icon={faChartLine} />}
            subtitle="Committed"
            defaultExpanded
          >
            <Typography>$1.6B senior debt, $400M equity rollover. Committed facilities in place.</Typography>
          </HaloAccordion>
        </VariantGroup>

        {/* Group with icons — demonstrates aligned icon slots */}
        <VariantGroup label="Group — with icons, one open at a time" column>
          <HaloAccordionGroup
            items={[
              {
                title: 'Due Diligence',
                icon: <FontAwesomeIcon icon={faScaleBalanced} />,
                subtitle: '72% complete',
                children: <Typography>Status: 72% complete. 3 workstreams pending review.</Typography>,
              },
              {
                title: 'Financing',
                icon: <FontAwesomeIcon icon={faChartLine} />,
                subtitle: 'Committed',
                children: (
                  <Typography>
                    $1.6B senior debt, $400M equity rollover. Committed facilities in place.
                  </Typography>
                ),
              },
              {
                title: 'Regulatory',
                icon: <FontAwesomeIcon icon={faGavel} />,
                children: <Typography>HSR filed. CFIUS review pending. Expected close Q4 2026.</Typography>,
              },
              {
                title: 'Corporate',
                icon: <FontAwesomeIcon icon={faBuilding} />,
                children: <Typography>4 of 7 conditions satisfied. Board approval received.</Typography>,
              },
            ]}
          />
        </VariantGroup>

        {/* Group — multiple open */}
        <VariantGroup label="Group — multiple open" column>
          <HaloAccordionGroup
            multiple
            items={[
              {
                title: 'Section A',
                subtitle: '3 items',
                children: <Typography>Content for section A.</Typography>,
              },
              {
                title: 'Section B',
                subtitle: '7 items',
                children: <Typography>Content for section B.</Typography>,
              },
            ]}
          />
        </VariantGroup>

        {/* Disabled */}
        <VariantGroup label="Disabled" column>
          <HaloAccordion title="Disabled accordion" disabled>
            <Typography>This content is not reachable.</Typography>
          </HaloAccordion>
          <HaloAccordionGroup
            items={[
              { title: 'Active section', children: <Typography>Can be opened.</Typography> },
              { title: 'Disabled section', disabled: true, children: <Typography>Cannot be opened.</Typography> },
              { title: 'Another active section', children: <Typography>Can also be opened.</Typography> },
            ]}
          />
        </VariantGroup>

        {/* Full width */}
        <VariantGroup label="Full width" column>
          <HaloAccordion
            title="Full width accordion"
            icon={<FontAwesomeIcon icon={faFileLines} />}
            subtitle="Fluid"
            fullWidth
          >
            <Typography>This accordion stretches to fill its container width.</Typography>
          </HaloAccordion>
        </VariantGroup>

      </ComponentSection>
      )}

      {/* ── Paper ──────────────────────────────────────── */}
      {selectedId === 'paper' && (
      <ComponentSection id="paper" title="Paper">
        <VariantGroup label="Default">
          <HaloPaper sx={{ p: 3, width: 240 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Default Paper
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Uses background.paper (#ffffff)
            </Typography>
          </HaloPaper>
        </VariantGroup>
        <VariantGroup label="With alt background">
          <HaloPaper background="alt" sx={{ p: 3, width: 240 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Alt Paper
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Uses background.default (#fafaf7)
            </Typography>
          </HaloPaper>
        </VariantGroup>
        <VariantGroup label="With padding">
          <HaloPaper padding sx={{ width: 220 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              With padding
            </Typography>
            <Typography variant="body2" color="text.secondary">
              padding prop adds 16px (p: 2) inside the card.
            </Typography>
          </HaloPaper>
          <HaloPaper sx={{ p: 3, width: 220 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Custom via sx
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Use sx for other sizes (p: 3, p: 4…)
            </Typography>
          </HaloPaper>
        </VariantGroup>
        <VariantGroup label="As a card surface">
          <HaloPaper sx={{ p: 3, width: 280 }}>
            <Typography variant="overline" color="text.disabled" display="block" sx={{ mb: 1 }}>
              Deal Room
            </Typography>
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Horizon Acquisition
            </Typography>
            <Typography variant="body2" color="text.secondary">
              $2.4B · M&A · Closing Q4 2026
            </Typography>
          </HaloPaper>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Popover ────────────────────────────────────── */}
      {selectedId === 'popover' && (
      <ComponentSection id="popover" title="Popover">
        <VariantGroup label="With padding">
          <HaloButton
            variant="outlined"
            onClick={(e) => setPopoverAnchor(e.currentTarget)}
          >
            Open popover
          </HaloButton>
          <HaloPopover
            open={Boolean(popoverAnchor)}
            anchorEl={popoverAnchor}
            onClose={() => setPopoverAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          >
            <Box sx={{ p: 2, maxWidth: 300 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Deal Room Access
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You have view access to 3 of 5 workstreams. Contact your deal admin to request
                additional access.
              </Typography>
            </Box>
          </HaloPopover>
        </VariantGroup>
        <VariantGroup label="Without padding">
          <Box
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
              width: 240,
              display: 'inline-block',
            }}
          >
            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.default',
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                WORKSTREAMS
              </Typography>
            </Box>
            <Box>
              {['Financials', 'Legal', 'Management', 'Operations'].map((item) => (
                <Box
                  key={item}
                  sx={{
                    px: 2,
                    py: 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 'none' },
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Typography variant="body2">{item}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </VariantGroup>
      </ComponentSection>
      )}
    </>
  );
}
