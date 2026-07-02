/**
 * OutreachBakeoffPrepHalo — React + MUI port of the bake-off prep prototype.
 *
 * Same UX as `joe-outreach-bakeoff-prep` (the iframe-hosted HTML version),
 * but built with real MUI components from @ds/ui-common-react and the
 * Halo theme. Wrapped in DatasitePrototypeShell so it shows the full app
 * chrome (Outreach 2.0 left rail, top bar with search + AI + app switcher).
 */
import {
  faCake,
  faComments,
  faFileSignature,
  faFolderOpen,
  faGear,
  faHandshake,
  faMagnifyingGlassDollar,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import OutreachBakeoffPrep from './components/Main';

// Outreach 2.0 left-rail items per Joe's spec (April 2026).
// Order: prep → sourcing → materials → comms → NDA/Q&A → IOIs/diligence → settings.
// Notifications is rendered by DatasitePrototypeShell in the bottom slot.
const outreachNavItems: NavItem[] = [
  { label: 'Bake-off prep',     icon: <FontAwesomeIcon icon={faCake} />,                  active: true },
  { label: 'Buyer sourcing',    icon: <FontAwesomeIcon icon={faMagnifyingGlassDollar} /> },
  { label: 'Materials',         icon: <FontAwesomeIcon icon={faFolderOpen} /> },
  { label: 'Buyer comms',       icon: <FontAwesomeIcon icon={faComments} /> },
  { label: 'NDA & Q&A',         icon: <FontAwesomeIcon icon={faFileSignature} /> },
  { label: 'IOIs & diligence',  icon: <FontAwesomeIcon icon={faHandshake} /> },
  { label: 'Settings',          icon: <FontAwesomeIcon icon={faGear} /> },
];

export default function OutreachBakeoffPrepHaloPrototype() {
  return (
    <DatasitePrototypeShell
      productName="Outreach"
      navItems={outreachNavItems}
      projectName="Helios Climate Systems"
      notificationsCount={3}
      defaultExpanded
      // Outreach 2.0 visual: thin divider lines on the right of the left
      // rail and below the top bar. Scoped to this prototype via
      // descendant selectors — the shell itself is unchanged.
      sx={{
        '& > nav': { borderRight: 1, borderColor: 'divider' },
        '& header': { borderBottom: 1, borderColor: 'divider' },
      }}
    >
      <OutreachBakeoffPrep />
    </DatasitePrototypeShell>
  );
}
