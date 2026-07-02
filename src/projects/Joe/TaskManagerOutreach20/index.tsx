/**
 * Task Manager: Outreach 2.0
 *
 * Buyer-sourcing task management surface — list of tasks across an outreach
 * project with filters, sorts, bulk edit, and an inline task management
 * side panel. Wrapped in DatasitePrototypeShell so the prototype shows the
 * full Outreach 2.0 left rail with Task manager active and a badge for the
 * count of new tasks since the user last looked.
 */
import {
  faBuildingMagnifyingGlass,
  faComments,
  faFileSignature,
  faFolderOpen,
  faGear,
  faHandshake,
  faListCheck,
  faMicroscope,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import { AdapterDayjs, HaloLocalizationProvider } from '~/theme/halo/components';
import TaskManager from './components/Main';
import { CURRENT_USER_ID, PROJECT_NAME, SEED_TASKS } from './data';

export default function TaskManagerOutreach20Prototype() {
  // Badge count = "new since you last looked" tasks visible to the current
  // user (isNew + Open + assigned-to-them-or-unassigned). The badge signals
  // *what's newly demanding attention*, not the total open backlog.
  const [newCount, setNewCount] = useState(() =>
    SEED_TASKS.filter(
      (t) =>
        t.isNew &&
        t.status === 'Open' &&
        (t.assigneeId === CURRENT_USER_ID || t.assigneeId === null),
    ).length,
  );
  const [navExpanded, setNavExpanded] = useState(true);

  const navItems = useMemo<NavItem[]>(
    () => [
      { label: 'Bake-off prep',    icon: <FontAwesomeIcon icon={faMicroscope} /> },
      { label: 'Buyer sourcing',   icon: <FontAwesomeIcon icon={faBuildingMagnifyingGlass} /> },
      {
        // When collapsed the badge sits on the icon as a primary dot;
        // when expanded the icon is bare and the count chip is inlined
        // after the "Task manager" label. The inner Box width must stay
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
              Task manager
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
        ) : ('Task manager')) as unknown as string,
        icon: navExpanded ? (
          <FontAwesomeIcon icon={faListCheck} />
        ) : (
          <Badge
            variant="dot"
            color="primary"
            overlap="circular"
            invisible={newCount === 0}
            sx={{ '& .MuiBadge-badge': { height: 8, minWidth: 8 } }}
          >
            <FontAwesomeIcon icon={faListCheck} />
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
    <HaloLocalizationProvider dateAdapter={AdapterDayjs}>
      <DatasitePrototypeShell
        productName="Outreach"
        navItems={navItems}
        projectName={PROJECT_NAME}
        notificationsCount={2}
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
        <TaskManager onNewCountChange={setNewCount} />
      </DatasitePrototypeShell>
    </HaloLocalizationProvider>
  );
}
