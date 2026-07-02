/**
 * AI-Guided Role Setup — context-first role-creation wizard prototype.
 *
 * Sits inside the Datasite app shell (diligence mode) with Users active in
 * the left nav and "Project Catalyst" surfaced as the project name. The
 * wizard owns its own internal three-column layout (stepper / main / help
 * rail) below the shell's TopNav.
 */
import { DatasitePrototypeShell, diligenceNavItems } from '~/shared';
import type { NavItem } from '~/shared/types';
import Main from './components/Main';
import { PROJECT_NAME } from './data';

const navItems: NavItem[] = diligenceNavItems.map((item) => ({
  ...item,
  active: item.label === 'Users',
}));

export default function AIGuidedRoleSetupPrototype() {
  return (
    <DatasitePrototypeShell
      productMode="diligence"
      projectName={PROJECT_NAME}
      navItems={navItems}
      defaultExpanded
      user={{ name: 'Mariana Reyes', initials: 'MR' }}
    >
      <Main />
    </DatasitePrototypeShell>
  );
}
