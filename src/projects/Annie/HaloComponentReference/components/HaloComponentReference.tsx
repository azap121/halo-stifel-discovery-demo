import { Box, Typography } from '@mui/material';
import DataDisplaySection from './DataDisplaySection';
import DateTimeSection from './DateTimeSection';
import FeedbackSection from './FeedbackSection';
import InputsSection from './InputsSection';
import NavSidebar from './NavSidebar';
import NavigationSection from './NavigationSection';
import SurfacesSection from './SurfacesSection';

const NAV_SECTIONS = [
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

export default function HaloComponentReference() {
  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100%' }}>
      <NavSidebar sections={NAV_SECTIONS} />
      <Box
        component="main"
        sx={{
          flex: 1,
          px: { xs: 3, md: 6 },
          py: 5,
          maxWidth: 960,
        }}
      >
        <Box sx={{ mb: 6 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
            Halo Components
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Complete reference for all Halo components and their variations.
          </Typography>
        </Box>

        <InputsSection />
        <DataDisplaySection />
        <FeedbackSection />
        <SurfacesSection />
        <NavigationSection />
        <DateTimeSection />
      </Box>
    </Box>
  );
}
