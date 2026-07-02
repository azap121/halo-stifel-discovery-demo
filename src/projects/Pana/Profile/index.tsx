import { useState } from 'react';
import {
  faFileLines,
  faGrid2Plus,
  faHouse,
  faRectangleHistory,
} from '@fortawesome/pro-light-svg-icons';
import {
  faHouse as faHouseSolid,
} from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Typography } from '@mui/material';
import { DatasitePrototypeShell } from '~/shared';
import type { NavItem } from '~/shared/types';
import danielAvatar from '~/assets/daniel.png';
import { ProfileSettings } from './ProfileSettings';

const USER = { name: 'Daniel Samuels', initials: 'DS', avatarUrl: danielAvatar };

type View = 'home' | 'settings';

export default function Profile() {
  const [view, setView] = useState<View>('home');

  const navItems: NavItem[] = [
    {
      label: 'Home',
      icon: <FontAwesomeIcon icon={view === 'home' ? faHouseSolid : faHouse} />,
      active: view === 'home',
      onClick: () => setView('home'),
    },
    {
      label: 'Projects',
      icon: <FontAwesomeIcon icon={faRectangleHistory} />,
    },
    {
      label: 'Marketplace',
      icon: <FontAwesomeIcon icon={faGrid2Plus} />,
    },
    {
      label: 'My Documents',
      icon: <FontAwesomeIcon icon={faFileLines} />,
    },
  ];

  return (
    <DatasitePrototypeShell
      navItems={navItems}
      user={USER}
      profileMenuProps={{
        onEditProfile: () => setView('settings'),
        onSettings: () => setView('settings'),
      }}>
      {view === 'settings' ? (
        <ProfileSettings user={USER} />
      ) : (
        <Box sx={{ p: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Click the avatar in the bottom-left nav to open the profile menu.
          </Typography>
        </Box>
      )}
    </DatasitePrototypeShell>
  );
}
