/**
 * Q&A: Outreach 2.0
 *
 * Buyer Q&A management surface — toggle between buyer questions and FAQs,
 * filter / sort / bulk-update, slide-in question panel with thread + AI
 * suggestions, and an "Add a new FAQ" panel. Wrapped in DatasitePrototypeShell
 * so the prototype shows the full Outreach 2.0 left rail with Q&A active and
 * a badge for the count of attention-required questions available to me
 * (assigned to me or unassigned).
 */
import {
  faBuildingMagnifyingGlass,
  faComments,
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
import { HaloChip } from '~/theme/halo/components';
import QandA from './components/Main';
import {
  attentionAvailableCount,
  PROJECT_NAME,
  SEED_BUYER_QUESTIONS_DATA,
} from './data';

export default function QAndAOutreach20Prototype() {
  const [attentionCount, setAttentionCount] = useState(() =>
    attentionAvailableCount(SEED_BUYER_QUESTIONS_DATA),
  );
  const [navExpanded, setNavExpanded] = useState(true);

  const navItems = useMemo<NavItem[]>(
    () => [
      { label: 'Bake-off prep',     icon: <FontAwesomeIcon icon={faMicroscope} /> },
      { label: 'Buyer sourcing',    icon: <FontAwesomeIcon icon={faBuildingMagnifyingGlass} /> },
      { label: 'Materials',         icon: <FontAwesomeIcon icon={faFolderOpen} /> },
      { label: 'Buyer comms',       icon: <FontAwesomeIcon icon={faComments} /> },
      {
        // When collapsed the badge sits on the icon as a primary dot;
        // when expanded the icon is bare and the count chip is inlined
        // after the "Q&A" label. The inner Box width must stay inside
        // the Typography render budget (~127px on a 200px expanded rail
        // after 24px wrapper px, 12px row px, 25px icon and 12px Stack
        // gap). Prior width:148 pushed the badge past the visible edge
        // so Typography's overflow:hidden clipped it. width:116 + text
        // flex:1 minWidth:0 + badge flexShrink:0 keeps the badge visible
        // in every nav state and lets the label ellipse safely.
        label: (navExpanded ? (
          <Box
            component="span"
            sx={{ display: 'flex', alignItems: 'center', width: 116, gap: 1 }}
          >
            <Box
              component="span"
              sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              Q&amp;A
            </Box>
            {attentionCount > 0 && (
              <HaloChip
                size="small"
                color="warning"
                label={String(attentionCount)}
                sx={{ flexShrink: 0 }}
              />
            )}
          </Box>
        ) : ('Q&A')) as unknown as string,
        icon: navExpanded ? (
          <FontAwesomeIcon icon={faComments} />
        ) : (
          <Badge
            variant="dot"
            color="warning"
            overlap="circular"
            invisible={attentionCount === 0}
            sx={{ '& .MuiBadge-badge': { height: 8, minWidth: 8 } }}
          >
            <FontAwesomeIcon icon={faComments} />
          </Badge>
        ),
        active: true,
      },
      { label: 'IOIs & diligence',  icon: <FontAwesomeIcon icon={faHandshake} /> },
      { label: 'Settings',          icon: <FontAwesomeIcon icon={faGear} /> },
    ],
    [attentionCount, navExpanded],
  );

  return (
    <DatasitePrototypeShell
      productName="Outreach"
      navItems={navItems}
      projectName={PROJECT_NAME}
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
      <QandA onAttentionCountChange={setAttentionCount} />
    </DatasitePrototypeShell>
  );
}
