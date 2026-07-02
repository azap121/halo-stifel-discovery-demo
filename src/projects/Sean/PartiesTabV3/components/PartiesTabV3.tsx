import { useRef, useState } from 'react';
import { Box, Stack, Tab, Tabs, Typography } from '@mui/material';
import { DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';
import { PeopleView } from './people/PeopleView';
import { AccessView } from './access/AccessView';
import { MatrixView } from './matrix/MatrixView';
import { getPartyById } from './mockData';
import type { Party } from './mockData';

// Custom nav — "Teams" replaces "Users" (marked active), Documents de-activated
const teamsNavItems = diligenceNavItems.map((item) => {
  if (item.label === 'Users')     return { ...item, label: 'Teams', active: true };
  if (item.label === 'Documents') return { ...item, active: false };
  return item;
});

type PeopleSubView = 'list' | 'party-detail';
type SubTab = 'teams' | 'access';

export default function PartiesTabV3() {
  const [subTab, setSubTab] = useState<SubTab>('teams');
  const [peopleSubView, setPeopleSubView] = useState<PeopleSubView>('list');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [displayMode, setDisplayMode] = useState<'grid' | 'list' | 'people'>('grid');
  const scrollRef = useRef<HTMLDivElement>(null);
  const savedScrollPos = useRef(0);

  const navigateToPartyDetail = (partyId: string) => {
    const party = getPartyById(partyId);
    if (!party) return;
    savedScrollPos.current = scrollRef.current?.scrollTop ?? 0;
    setSelectedParty(party);
    setPeopleSubView('party-detail');
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const navigateBackToPeopleList = () => {
    setPeopleSubView('list');
    setSelectedParty(null);
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = savedScrollPos.current;
    });
  };

  const handleTabChange = (_: React.SyntheticEvent, value: SubTab) => {
    setSubTab(value);
    if (value === 'teams') {
      setPeopleSubView('list');
      setSelectedParty(null);
    }
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const isPartyDetail = subTab === 'teams' && peopleSubView === 'party-detail';

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      navItems={teamsNavItems}
      user={{ name: 'Sean Kwon', initials: 'SK' }}
      defaultExpanded
    >
      <Box ref={scrollRef} sx={{ height: '100%', overflowY: 'auto', px: 4, py: 3 }}>
        {/* Parties heading + sub-tabs — hidden when drilled into a party */}
        {!isPartyDetail && (
          <Box sx={{ mb: 3 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 18, color: 'text.primary' }}>
                Teams
              </Typography>
            </Stack>
            <Tabs value={subTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tab value="teams" label="Teams" sx={{ fontSize: 13, textTransform: 'none', minWidth: 70 }} />
              <Tab value="access" label="Content access" sx={{ fontSize: 13, textTransform: 'none', minWidth: 70 }} />
            </Tabs>
          </Box>
        )}

        {subTab === 'teams' && peopleSubView === 'list' && (
          <PeopleView
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            onNavigateToAccess={navigateToPartyDetail}
          />
        )}

        {isPartyDetail && selectedParty && (
          <AccessView
            party={selectedParty}
            onBack={navigateBackToPeopleList}
          />
        )}

        {subTab === 'access' && (
          <MatrixView />
        )}
      </Box>

    </DatasitePrototypeShell>
  );
}
