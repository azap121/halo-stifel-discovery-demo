/**
 * BuyerSourcingOutreach — React + MUI port of the Outreach 2.0 Buyer
 * Sourcing prototype.
 *
 * Wrapped in DatasitePrototypeShell so it shows the full Outreach 2.0
 * left rail (with Buyer sourcing active) and top bar. All colors map to
 * Halo theme tokens — no hardcoded hex values in the page UI.
 */
import {
  faBuildingMagnifyingGlass,
  faComments,
  faFileSignature,
  faFolderOpen,
  faGear,
  faHandshake,
  faMicroscope,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import BuyerSourcing from './components/Main';
import { ALL_BUYERS } from './data';

export default function BuyerSourcingOutreachPrototype() {
  const [newCount, setNewCount] = useState(
    () => ALL_BUYERS.filter((b) => b.isNew).length,
  );
  const [navExpanded, setNavExpanded] = useState(true);

  const navItems = useMemo<NavItem[]>(
    () => [
      { label: 'Bake-off prep',     icon: <FontAwesomeIcon icon={faMicroscope} /> },
      {
        // When collapsed the badge sits on the icon as a primary dot;
        // when expanded the icon is bare and the count chip is inlined
        // after the "Buyer sourcing" label. The inner Box width must stay
        // inside the Typography render budget (~127px on a 200px expanded
        // rail after 24px wrapper px, 12px row px, 25px icon and 12px
        // Stack gap). Prior width:148 pushed the badge past the visible
        // edge so Typography's overflow:hidden clipped it. width:116 +
        // text flex:1 minWidth:0 + badge flexShrink:0 keeps the badge
        // visible in every nav state and lets the label ellipse safely.
        label: (navExpanded ? (
          <Box
            component="span"
            sx={{ display: 'flex', alignItems: 'center', width: 116, gap: 1 }}
          >
            <Box
              component="span"
              sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              Buyer sourcing
            </Box>
            {newCount > 0 && (
              <Box
                component="span"
                sx={{
                  flexShrink: 0,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  minWidth: 18, height: 18, px: 0.625, borderRadius: 100,
                  bgcolor: 'primary.main', color: 'primary.contrastText',
                  fontSize: 11, fontWeight: 500,
                }}
              >
                {newCount}
              </Box>
            )}
          </Box>
        ) : ('Buyer sourcing')) as unknown as string,
        icon: navExpanded ? (
          <FontAwesomeIcon icon={faBuildingMagnifyingGlass} />
        ) : (
          <Badge
            variant="dot"
            color="primary"
            overlap="circular"
            invisible={newCount === 0}
            sx={{ '& .MuiBadge-badge': { height: 8, minWidth: 8 } }}
          >
            <FontAwesomeIcon icon={faBuildingMagnifyingGlass} />
          </Badge>
        ),
        active: true,
      },
      { label: 'Materials',         icon: <FontAwesomeIcon icon={faFolderOpen} /> },
      { label: 'Buyer comms',       icon: <FontAwesomeIcon icon={faComments} /> },
      { label: 'NDA & Q&A',         icon: <FontAwesomeIcon icon={faFileSignature} /> },
      { label: 'IOIs & diligence',  icon: <FontAwesomeIcon icon={faHandshake} /> },
      { label: 'Settings',          icon: <FontAwesomeIcon icon={faGear} /> },
    ],
    [newCount, navExpanded],
  );

  return (
    <DatasitePrototypeShell
      productName="Outreach"
      navItems={navItems}
      projectName="Helios Climate Systems"
      notificationsCount={3}
      expanded={navExpanded}
      onExpandedChange={setNavExpanded}
      // Outreach 2.0 visual: thin divider lines on the right of the left
      // rail and below the top bar. Scoped to this prototype via
      // descendant selectors — the shell itself is unchanged.
      sx={{
        '& > nav': { borderRight: 1, borderColor: 'divider' },
        '& header': { borderBottom: 1, borderColor: 'divider' },
      }}
    >
      <BuyerSourcing onNewCountChange={setNewCount} />
    </DatasitePrototypeShell>
  );
}
