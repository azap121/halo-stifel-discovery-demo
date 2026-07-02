import {
  faDownload,
  faPen,
  faShare,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, MenuList, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import {
  HaloBreadcrumbs,
  HaloButton,
  HaloDivider,
  HaloLink,
  HaloMenu,
  HaloMenuItem,
  HaloPagination,
  HaloStepper,
  HaloTab,
  HaloTabs,
} from '~/theme/halo/components';
import { ComponentSection, VariantGroup } from './shared';

export default function NavigationSection({ selectedId }: { selectedId: string }) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [tab, setTab] = useState(0);
  const [stepActive, setStepActive] = useState(1);
  const [page, setPage] = useState(1);

  return (
    <>
      {/* ── Breadcrumbs ────────────────────────────────── */}
      {selectedId === 'breadcrumbs' && (
      <ComponentSection id="breadcrumbs" title="Breadcrumbs">
        <VariantGroup label="1 crumb" column>
          <HaloBreadcrumbs
            items={[{ label: 'Index' }]}
          />
        </VariantGroup>
        <VariantGroup label="2 crumbs" column>
          <HaloBreadcrumbs
            items={[
              { label: 'Index', href: '#' },
              { label: 'Fileroom' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="3 crumbs" column>
          <HaloBreadcrumbs
            items={[
              { label: 'Index', href: '#' },
              { label: 'Fileroom', href: '#' },
              { label: 'Folder 1' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="4 crumbs" column>
          <HaloBreadcrumbs
            items={[
              { label: 'Index', href: '#' },
              { label: 'Fileroom', href: '#' },
              { label: 'Folder 1', href: '#' },
              { label: 'Folder 1.1' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="5+ collapsed" column>
          <HaloBreadcrumbs
            maxItems={4}
            itemsBeforeCollapse={1}
            itemsAfterCollapse={3}
            items={[
              { label: 'Index', href: '#' },
              { label: 'Fileroom', href: '#' },
              { label: 'Folder 1', href: '#' },
              { label: 'Folder 1.1', href: '#' },
              { label: 'Folder 1.1.1' },
            ]}
          />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Link ───────────────────────────────────────── */}
      {selectedId === 'link' && (
      <ComponentSection id="link" title="Link">
        <VariantGroup label="Always underline">
          <HaloLink href="#" underline="always">Link</HaloLink>
        </VariantGroup>
        <VariantGroup label="On hover">
          <HaloLink href="#" underline="hover">Link</HaloLink>
        </VariantGroup>
        <VariantGroup label="Colors">
          <HaloLink href="#">Default (text/primary)</HaloLink>
          <HaloLink href="#" color="primary">Primary</HaloLink>
          <HaloLink href="#" color="text.secondary">Secondary</HaloLink>
          <HaloLink href="#" color="error">Error</HaloLink>
        </VariantGroup>
        <VariantGroup label="In body copy" column>
          <Typography variant="body2">
            View the{' '}
            <HaloLink href="#">deal room overview</HaloLink>
            {' '}or browse{' '}
            <HaloLink href="#">all documents</HaloLink>.
          </Typography>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Menu ───────────────────────────────────────── */}
      {selectedId === 'menu' && (
      <ComponentSection id="menu" title="Menu">
        <VariantGroup label="Interactive">
          <HaloButton variant="outlined" onClick={(e) => setMenuAnchor(e.currentTarget)}>
            Open menu
          </HaloButton>
          <HaloMenu
            open={Boolean(menuAnchor)}
            anchorEl={menuAnchor}
            onClose={() => setMenuAnchor(null)}
          >
            <HaloMenuItem icon={<FontAwesomeIcon icon={faPen} />} onClick={() => setMenuAnchor(null)}>
              Rename
            </HaloMenuItem>
            <HaloMenuItem icon={<FontAwesomeIcon icon={faShare} />} onClick={() => setMenuAnchor(null)}>
              Share
            </HaloMenuItem>
            <HaloMenuItem icon={<FontAwesomeIcon icon={faDownload} />} onClick={() => setMenuAnchor(null)}>
              Download
            </HaloMenuItem>
            <HaloDivider />
            <HaloMenuItem icon={<FontAwesomeIcon icon={faTrash} />} destructive onClick={() => setMenuAnchor(null)}>
              Delete
            </HaloMenuItem>
          </HaloMenu>
        </VariantGroup>

        <VariantGroup label="All states">
          <Box
            sx={(theme) => ({
              width: 220,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: `${theme.shape.borderRadius}px`,
              overflow: 'hidden',
              boxShadow: `0 4px 16px ${alpha(theme.palette.common.black, 0.10)}`,
            })}
          >
            <MenuList sx={{ pt: '4px', pb: '8px' }}>
              <HaloMenuItem icon={<FontAwesomeIcon icon={faPen} />}>Rename</HaloMenuItem>
              <HaloMenuItem icon={<FontAwesomeIcon icon={faShare} />}>Share</HaloMenuItem>
              <HaloMenuItem icon={<FontAwesomeIcon icon={faDownload} />}>Download</HaloMenuItem>
              <HaloMenuItem icon={<FontAwesomeIcon icon={faDownload} />} disabled>
                Move to archive
              </HaloMenuItem>
              <HaloDivider />
              <HaloMenuItem icon={<FontAwesomeIcon icon={faTrash} />} destructive>
                Delete
              </HaloMenuItem>
            </MenuList>
          </Box>
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Pagination ─────────────────────────────────── */}
      {selectedId === 'pagination' && (
      <ComponentSection id="pagination" title="Pagination">
        <VariantGroup label="Default" column>
          <HaloPagination count={10} page={page} onChange={setPage} />
        </VariantGroup>
        <VariantGroup label="With first and last buttons" column>
          <HaloPagination count={10} page={1} showFirstButton showLastButton />
        </VariantGroup>
        <VariantGroup label="Without previous and next" column>
          <HaloPagination count={10} hidePrevButton hideNextButton />
        </VariantGroup>
        <VariantGroup label="Collapsed ellipsis" column>
          <HaloPagination count={20} boundaryCount={1} siblingCount={1} page={10} />
        </VariantGroup>
        <VariantGroup label="Disabled" column>
          <HaloPagination count={10} page={3} disabled />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Stepper ────────────────────────────────────── */}
      {selectedId === 'stepper' && (
      <ComponentSection id="stepper" title="Stepper">
        <VariantGroup label="Horizontal" column>
          <Box sx={{ width: '100%', maxWidth: 600 }}>
            <HaloStepper
              activeStep={stepActive}
              steps={[
                { label: 'Deal info' },
                { label: 'Participants', optional: 'Optional' },
                { label: 'Documents' },
                { label: 'Review & launch' },
              ]}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
              <HaloButton
                variant="outlined"
                size="small"
                disabled={stepActive === 0}
                onClick={() => setStepActive((s) => s - 1)}
              >
                Back
              </HaloButton>
              <HaloButton
                variant="contained"
                size="small"
                disabled={stepActive === 3}
                onClick={() => setStepActive((s) => s + 1)}
              >
                Next
              </HaloButton>
            </Box>
          </Box>
        </VariantGroup>
        <VariantGroup label="Vertical">
          <HaloStepper
            orientation="vertical"
            activeStep={2}
            steps={[
              { label: 'Create deal', optional: 'Completed Apr 20' },
              { label: 'Add participants', optional: 'Completed Apr 21' },
              { label: 'Upload documents' },
              { label: 'Launch deal room' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Non-linear">
          <HaloStepper
            nonLinear
            activeStep={1}
            onStepClick={setStepActive}
            steps={[
              { label: 'Overview' },
              { label: 'Financials' },
              { label: 'Legal' },
              { label: 'Close' },
            ]}
          />
        </VariantGroup>
        <VariantGroup label="Completed">
          <HaloStepper
            activeStep={4}
            steps={[
              { label: 'Setup' },
              { label: 'Review' },
              { label: 'Approve' },
              { label: 'Complete' },
            ]}
          />
        </VariantGroup>
      </ComponentSection>
      )}

      {/* ── Tabs ───────────────────────────────────────── */}
      {selectedId === 'tabs' && (
      <ComponentSection id="tabs" title="Tabs">
        <VariantGroup label="Text" column>
          <HaloTabs value={tab} onChange={setTab}>
            <HaloTab label="Overview" />
            <HaloTab label="Documents" />
            <HaloTab label="Q&A" />
            <HaloTab label="Participants" />
          </HaloTabs>
        </VariantGroup>
        <VariantGroup label="With disabled tab" column>
          <HaloTabs value={0}>
            <HaloTab label="Active" />
            <HaloTab label="Pending" />
            <HaloTab label="Archived" disabled />
          </HaloTabs>
        </VariantGroup>
        <VariantGroup label="With icons" column>
          <HaloTabs value={0}>
            <HaloTab
              label="Rename"
              icon={<FontAwesomeIcon icon={faPen} />}
              iconPosition="start"
            />
            <HaloTab
              label="Share"
              icon={<FontAwesomeIcon icon={faShare} />}
              iconPosition="start"
            />
            <HaloTab
              label="Download"
              icon={<FontAwesomeIcon icon={faDownload} />}
              iconPosition="start"
            />
          </HaloTabs>
        </VariantGroup>
      </ComponentSection>
      )}
    </>
  );
}
