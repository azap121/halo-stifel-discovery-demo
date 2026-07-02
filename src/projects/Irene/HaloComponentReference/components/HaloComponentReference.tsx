import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { HaloDivider } from '~/theme/halo/components';
import DataDisplaySection from './DataDisplaySection';
import DateTimeSection from './DateTimeSection';
import descriptions from './descriptions';
import FeedbackSection from './FeedbackSection';
import InputsSection from './InputsSection';
import NavSidebar from './NavSidebar';
import NavigationSection from './NavigationSection';
import SurfacesSection from './SurfacesSection';
import TemplatesSection from './TemplatesSection';

const NAV_SECTIONS = [
  {
    category: 'Templates',
    items: [
      { id: 'product-shell', label: 'Product Shell' },
    ],
  },
  {
    category: 'Inputs',
    items: [
      { id: 'autocomplete', label: 'Autocomplete' },
      { id: 'button', label: 'Button' },
      { id: 'button-group', label: 'Button Group' },
      { id: 'checkbox', label: 'Checkbox' },
      { id: 'radio-group', label: 'Radio Group' },
      { id: 'rating', label: 'Rating' },
      { id: 'select', label: 'Select' },
      { id: 'slider', label: 'Slider' },
      { id: 'switch', label: 'Switch' },
      { id: 'text-field', label: 'Text Field' },
      { id: 'toggle-button-group', label: 'Toggle Button Group' },
    ],
  },
  {
    category: 'Data Display',
    items: [
      { id: 'avatar', label: 'Avatar' },
      { id: 'badge', label: 'Badge' },
      { id: 'chip', label: 'Chip' },
      { id: 'divider', label: 'Divider' },
      { id: 'list', label: 'List' },
      { id: 'tooltip', label: 'Tooltip' },
      { id: 'tree', label: 'Tree' },
      { id: 'left-drawer-tree', label: 'Left Drawer Tree' },
    ],
  },
  {
    category: 'Feedback',
    items: [
      { id: 'alert', label: 'Alert' },
      { id: 'backdrop', label: 'Backdrop' },
      { id: 'dialog', label: 'Dialog' },
      { id: 'empty-state', label: 'Empty State' },
      { id: 'progress', label: 'Progress' },
      { id: 'skeleton', label: 'Skeleton' },
      { id: 'snackbar', label: 'Snackbar' },
    ],
  },
  {
    category: 'Surfaces',
    items: [
      { id: 'accordion', label: 'Accordion' },
      { id: 'paper', label: 'Paper' },
      { id: 'popover', label: 'Popover' },
    ],
  },
  {
    category: 'Navigation',
    items: [
      { id: 'breadcrumbs', label: 'Breadcrumbs' },
      { id: 'link', label: 'Link' },
      { id: 'menu', label: 'Menu' },
      { id: 'pagination', label: 'Pagination' },
      { id: 'stepper', label: 'Stepper' },
      { id: 'tabs', label: 'Tabs' },
    ],
  },
  {
    category: 'Date & Time',
    items: [
      { id: 'date-picker', label: 'Date Picker' },
      { id: 'time-picker', label: 'Time Picker' },
      { id: 'date-range-picker', label: 'Date Range Picker' },
    ],
  },
];

const TEMPLATE_IDS = new Set(['product-shell']);

export default function HaloComponentReference() {
  const [selectedId, setSelectedId] = useState('product-shell');

  const isTemplate = TEMPLATE_IDS.has(selectedId);
  const currentSection = NAV_SECTIONS.find((s) => s.items.some((i) => i.id === selectedId));
  const currentItem = currentSection?.items.find((i) => i.id === selectedId);

  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100%' }}>
      <NavSidebar sections={NAV_SECTIONS} selectedId={selectedId} onSelect={setSelectedId} />

      {isTemplate ? (
        <Box
          component="main"
          sx={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            justifyContent: 'center',
            py: 6,
            px: { xs: 3, md: 6 },
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 1080 }}>
            {currentSection && currentItem && (
              <Box sx={{ mb: 5 }}>
                <Typography
                  variant="overline"
                  sx={{ color: 'text.disabled', display: 'block', mb: 0.5, letterSpacing: '0.12em' }}
                >
                  {currentSection.category}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                  {currentItem.label}
                </Typography>
                <HaloDivider sx={{ mb: 2 }} />
                {descriptions[selectedId] && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body1" color="text.secondary">
                      {descriptions[selectedId].description}
                    </Typography>
                    {descriptions[selectedId].aliases && (
                      <Typography variant="body2" color="text.disabled">
                        <Box component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>Also called: </Box>
                        {descriptions[selectedId].aliases!.join(', ')}
                      </Typography>
                    )}
                    {descriptions[selectedId].seeAlso && (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        {descriptions[selectedId].seeAlso}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            )}
            <TemplatesSection selectedId={selectedId} />
          </Box>
        </Box>
      ) : (
        <Box
          component="main"
          sx={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            justifyContent: 'center',
            py: 6,
            px: { xs: 3, md: 6 },
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 880 }}>
            {currentSection && currentItem && (
              <Box sx={{ mb: 5 }}>
                <Typography
                  variant="overline"
                  sx={{ color: 'text.disabled', display: 'block', mb: 0.5, letterSpacing: '0.12em' }}
                >
                  {currentSection.category}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
                  {currentItem.label}
                </Typography>
                <HaloDivider sx={{ mb: 2 }} />
                {descriptions[selectedId] && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body1" color="text.secondary">
                      {descriptions[selectedId].description}
                    </Typography>
                    {descriptions[selectedId].aliases && (
                      <Typography variant="body2" color="text.disabled">
                        <Box component="span" sx={{ fontWeight: 600, color: 'text.secondary' }}>Also called: </Box>
                        {descriptions[selectedId].aliases!.join(', ')}
                      </Typography>
                    )}
                    {descriptions[selectedId].seeAlso && (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        {descriptions[selectedId].seeAlso}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            )}

            <InputsSection selectedId={selectedId} />
            <DataDisplaySection selectedId={selectedId} />
            <FeedbackSection selectedId={selectedId} />
            <SurfacesSection selectedId={selectedId} />
            <NavigationSection selectedId={selectedId} />
            <DateTimeSection selectedId={selectedId} />
          </Box>
        </Box>
      )}
    </Box>
  );
}
