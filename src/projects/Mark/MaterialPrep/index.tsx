/**
 * MaterialPrep — Outreach 2.0 Material Prep module prototype.
 *
 * Outreach shell with "Materials" as the active nav item. Tracks the
 * live "requires attention" count from the Main view so the nav-rail badge
 * reflects current issues. Clicking the badge opens the issues panel.
 */
import {
  faComments,
  faFiles,
  faFileSignature,
  faGear,
  faHandshake,
  faListCheck,
  faMagnifyingGlassDollar,
  faMicroscope,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import Main from './components/Main';

export default function MaterialPrepPrototype() {
  const [attentionCount, setAttentionCount] = useState(0);
  const [navExpanded, setNavExpanded] = useState(true);
  const [openIssuesSignal, setOpenIssuesSignal] = useState(0);

  const outreachNavItems = useMemo<NavItem[]>(() => [
    { label: 'Bake-off prep',     icon: <FontAwesomeIcon icon={faMicroscope} /> },
    { label: 'Buyer sourcing',    icon: <FontAwesomeIcon icon={faMagnifyingGlassDollar} /> },
    { label: 'Buyer tracker',     icon: <FontAwesomeIcon icon={faListCheck} /> },
    {
      label: (navExpanded ? (
        <Box
          component="span"
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 122, gap: 1 }}
        >
          <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Documents
          </Box>
          {attentionCount > 0 && (
            <Box
              component="span"
              sx={{
                flexShrink: 0,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                minWidth: 18, height: 18, px: 0.625, borderRadius: 100,
                bgcolor: 'warning.main', color: 'warning.contrastText',
                fontSize: 11, fontWeight: 500,
              }}
            >
              {attentionCount}
            </Box>
          )}
        </Box>
      ) : 'Documents') as unknown as string,
      icon: navExpanded ? (
        <FontAwesomeIcon icon={faFiles} />
      ) : (
        <Badge
          variant="dot"
          color="warning"
          overlap="circular"
          invisible={attentionCount === 0}
          sx={{ '& .MuiBadge-badge': { height: 8, minWidth: 8 } }}
        >
          <FontAwesomeIcon icon={faFiles} />
        </Badge>
      ),
      active: true,
      onClick: () => {
        // Re-clicking the active nav item opens the issues panel.
        if (attentionCount > 0) setOpenIssuesSignal((s) => s + 1);
      },
    },
    { label: 'Buyer comms',       icon: <FontAwesomeIcon icon={faComments} /> },
    { label: 'NDA & Q&A',         icon: <FontAwesomeIcon icon={faFileSignature} /> },
    { label: 'IOIs & diligence',  icon: <FontAwesomeIcon icon={faHandshake} /> },
    { label: 'Settings',          icon: <FontAwesomeIcon icon={faGear} /> },
  ], [navExpanded, attentionCount]);

  return (
    <DatasitePrototypeShell
      productName="Outreach"
      navItems={outreachNavItems}
      projectName="Project Atlas"
      expanded={navExpanded}
      onExpandedChange={setNavExpanded}
      sx={{
        '& > nav': { borderRight: 1, borderColor: 'divider' },
        '& header': { borderBottom: 1, borderColor: 'divider' },
      }}
    >
      <Main
        onAttentionCountChange={setAttentionCount}
        openIssuesSignal={openIssuesSignal}
      />
    </DatasitePrototypeShell>
  );
}
