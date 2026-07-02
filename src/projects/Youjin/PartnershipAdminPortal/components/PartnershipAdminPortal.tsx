import {
  faCircleExclamation,
  faFileLines,
  faHandshake,
  faHouse,
  faRectangleHistory,
  faStar,
  faStore,
  faTableList,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Box, Stack, Tooltip, Typography, type SxProps } from '@mui/material';
import { useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import { AddAppPage } from './AddAppPage';
import { AddPartnershipPage } from './AddPartnershipPage';
import { AppsListPage, type App } from './AppsListPage';
import { AppEditPage } from './AppEditPage';
import { PartnershipEditPage } from './PartnershipEditPage';
import { PartnershipsListPage, type Partner } from './PartnershipsListPage';
import { PendingPage, type PendingReviewItem } from './PendingPage';
import { FeaturedPage } from './FeaturedPage';
import { ReviewPage } from './ReviewPage';

export type PageView =
  | 'apps-list'
  | 'apps-add'
  | 'apps-edit'
  | 'partnerships-list'
  | 'partnerships-add'
  | 'partnerships-edit'
  | 'pending'
  | 'featured'
  | 'review-new-app'
  | 'review-update-app'
  | 'review-new-partnership';

// Global left nav — Home context, Marketplace active
const globalNavItems: NavItem[] = [
  { label: 'Home',         icon: <FontAwesomeIcon icon={faHouse} /> },
  { label: 'Projects',     icon: <FontAwesomeIcon icon={faRectangleHistory} /> },
  { label: 'Marketplace',  icon: <FontAwesomeIcon icon={faStore} />, active: true },
  { label: 'My Documents', icon: <FontAwesomeIcon icon={faFileLines} /> },
];

// Matches DatasitePrototypeShell NavRow style (Figma node 25933:1705)
const sidebarItemSx = (active: boolean): SxProps => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '10px',
  width: '100%',
  px: '6px',
  py: '4px',
  minHeight: 36,
  border: 'none',
  bgcolor: active ? 'action.selected' : 'transparent',
  borderRadius: '8px',
  cursor: 'pointer',
  color: 'text.primary',
  textAlign: 'left',
  WebkitAppearance: 'none',
  transition: 'background-color 150ms ease-out',
  '&:hover': { bgcolor: active ? 'action.focus' : 'action.hover' },
});

export default function PartnershipAdminPortal() {
  const [page, setPage] = useState<PageView>('apps-list');
  const [pendingCount] = useState(19);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [selectedApp, setSelectedApp] = useState<App | null>(null);
  const [selectedReview, setSelectedReview] = useState<PendingReviewItem | null>(null);

  const navAppsActive = page === 'apps-list' || page === 'apps-add' || page === 'apps-edit';
  const navPartnersActive = page === 'partnerships-list' || page === 'partnerships-add' || page === 'partnerships-edit';
  const navPendingActive = page === 'pending' || page.startsWith('review-');
  const navFeaturedActive = page === 'featured';

  const adminNavItems = [
    {
      label: 'Apps',
      icon: <FontAwesomeIcon icon={faTableList} style={{ fontSize: 15 }} />,
      active: navAppsActive,
      onClick: () => setPage('apps-list'),
    },
    {
      label: 'Partnerships',
      icon: <FontAwesomeIcon icon={faHandshake} style={{ fontSize: 15 }} />,
      active: navPartnersActive,
      onClick: () => setPage('partnerships-list'),
    },
    {
      label: 'Needs Review',
      icon: (
        <Badge badgeContent={pendingCount} color="error" sx={{ '& .MuiBadge-badge': { fontSize: 10, height: 16, minWidth: 16 } }}>
          <FontAwesomeIcon icon={faCircleExclamation} style={{ fontSize: 15 }} />
        </Badge>
      ),
      active: navPendingActive,
      onClick: () => setPage('pending'),
    },
    {
      label: 'Featured',
      icon: <FontAwesomeIcon icon={faStar} style={{ fontSize: 15 }} />,
      active: navFeaturedActive,
      onClick: () => setPage('featured'),
    },
  ];

  const renderPage = () => {
    switch (page) {
      case 'apps-list':
        return (
          <AppsListPage
            onEdit={(app) => { setSelectedApp(app); setPage('apps-edit'); }}
            onAdd={() => setPage('apps-add')}
            onReview={(app) => { setSelectedReview({ name: app.name, initials: app.initials, color: app.color, company: app.company, submitter: '', email: '', reviewType: 'update-app', pendingCount: app.pendingCount }); setPage('review-update-app'); }}
          />
        );
      case 'apps-add':
        return <AddAppPage onBack={() => setPage('apps-list')} />;
      case 'apps-edit':
        return <AppEditPage onBack={() => setPage('apps-list')} app={selectedApp ?? undefined} />;
      case 'partnerships-list':
        return (
          <PartnershipsListPage
            onEdit={(partner) => { setSelectedPartner(partner); setPage('partnerships-edit'); }}
            onAdd={() => setPage('partnerships-add')}
            onReview={(partner) => { setSelectedReview({ name: partner.name, initials: partner.initials, color: partner.color, submitter: partner.contact, email: '', tier: partner.tier, reviewType: 'new-partnership' }); setPage('review-new-partnership'); }}
          />
        );
      case 'partnerships-add':
        return <AddPartnershipPage onBack={() => setPage('partnerships-list')} />;
      case 'partnerships-edit':
        return <PartnershipEditPage onBack={() => setPage('partnerships-list')} partner={selectedPartner ?? undefined} />;
      case 'pending':
        return (
          <PendingPage
            onReviewApp={(item) => { setSelectedReview(item); setPage(item.reviewType === 'update-app' ? 'review-update-app' : 'review-new-app'); }}
            onReviewPartnership={(item) => { setSelectedReview(item); setPage('review-new-partnership'); }}
          />
        );
      case 'featured':
        return <FeaturedPage />;
      case 'review-new-app':
      case 'review-update-app':
        return (
          <ReviewPage
            type={page === 'review-new-app' ? 'new-app' : 'update-app'}
            item={selectedReview ?? undefined}
            onBack={() => setPage('pending')}
            onApprove={() => setPage('pending')}
            onReject={() => setPage('pending')}
          />
        );
      case 'review-new-partnership':
        return (
          <ReviewPage
            type="new-partnership"
            item={selectedReview ?? undefined}
            onBack={() => setPage('pending')}
            onApprove={() => setPage('pending')}
            onReject={() => setPage('pending')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <DatasitePrototypeShell
      navItems={globalNavItems}
      defaultExpanded
      user={{ name: 'Jeremy Crane', initials: 'JC' }}
      notificationsCount={3}
    >
      {/* Secondary layout: left drawer + main content */}
      <Box sx={{ display: 'flex', height: '100%' }}>

        {/* Secondary sidebar — Marketplace Admin section nav */}
        <Box
          component="nav"
          aria-label="Marketplace admin navigation"
          sx={{
            width: 220,
            borderRight: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            flexShrink: 0,
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 2,
              pt: 2,
              pb: 1,
              display: 'block',
              fontWeight: 600,
              color: 'text.disabled',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontSize: 10,
            }}
          >
            Marketplace Admin
          </Typography>
          <Stack sx={{ px: '12px', py: '4px', gap: '2px' }}>
            {adminNavItems.map((item) => (
              <Tooltip key={item.label} title="" placement="right" arrow>
                <Box
                  component="button"
                  type="button"
                  onClick={item.onClick}
                  sx={sidebarItemSx(item.active)}
                >
                  <Box sx={{ width: 22, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {item.icon}
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 400, letterSpacing: '0.17px' }}>
                    {item.label}
                  </Typography>
                </Box>
              </Tooltip>
            ))}
          </Stack>
        </Box>

        {/* Main content */}
        <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {renderPage()}
        </Box>

      </Box>
    </DatasitePrototypeShell>
  );
}
