import {
  faFileLines,
  faGrid2Plus,
  faHouse,
  faRectangleHistory,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, styled } from '@mui/material';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import CompanyResearch from './components/Main';

// Prototype-scoped shell overrides: match the top bar to the left-nav surface
// (background.defaultAlt) and drop the dividers between nav and top bar.
const ShellWrap = styled(Box)(({ theme }) => ({
  height: '100%',
  '& nav[aria-label="Primary navigation"]': {
    borderRight: 'none',
  },
  '& header.MuiStack-root': {
    borderBottom: 'none',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    backgroundColor: (theme.palette.background as any).defaultAlt ?? theme.palette.background.default,
  },
}));

// Home-mode nav with Marketplace selected — Company Research is a Marketplace app.
const marketplaceNavItems: NavItem[] = [
  { label: 'Home',         icon: <FontAwesomeIcon icon={faHouse} /> },
  { label: 'Projects',     icon: <FontAwesomeIcon icon={faRectangleHistory} /> },
  { label: 'Marketplace',  icon: <FontAwesomeIcon icon={faGrid2Plus} />, active: true },
  { label: 'My Documents', icon: <FontAwesomeIcon icon={faFileLines} /> },
];

export default function CompanyResearchPrototype() {
  return (
    <ShellWrap>
      <DatasitePrototypeShell navItems={marketplaceNavItems}>
        <CompanyResearch />
      </DatasitePrototypeShell>
    </ShellWrap>
  );
}
