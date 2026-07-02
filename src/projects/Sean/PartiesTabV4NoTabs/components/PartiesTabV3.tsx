import { useRef, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';
import { PeopleView } from './people/PeopleView';
import { AccessView } from './access/AccessView';
import { ContentAccessOverlay } from './access/ContentAccessOverlay';
import { getPartyById, PARTIES } from './mockData';
import type { Party } from './mockData';

// Custom nav — "Teams" replaces "Users" (marked active), Documents de-activated
const teamsNavItems = diligenceNavItems.map((item) => {
  if (item.label === 'Users')     return { ...item, label: 'Teams', active: true };
  if (item.label === 'Documents') return { ...item, active: false };
  return item;
});

type PeopleSubView = 'list' | 'party-detail';

export default function PartiesTabV3() {
  const [peopleSubView, setPeopleSubView] = useState<PeopleSubView>('list');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [displayMode, setDisplayMode] = useState<'grid' | 'list' | 'people'>('grid');
  const [contentAccessOpen, setContentAccessOpen] = useState(false);
  const [contentAccessParties, setContentAccessParties] = useState<Party[]>([]);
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

  const handleOpenContentAccess = (partyIds: string[]) => {
    const parties = partyIds.map((id) => PARTIES.find((p) => p.id === id)).filter(Boolean) as Party[];
    setContentAccessParties(parties);
    setContentAccessOpen(true);
  };

  const isPartyDetail = peopleSubView === 'party-detail';

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      navItems={teamsNavItems}
      user={{ name: 'Sean Kwon', initials: 'SK' }}
      defaultExpanded
    >
      <Box ref={scrollRef} sx={{ height: '100%', overflowY: 'auto', px: 4, py: 3 }}>
        {/* Page heading — hidden when drilled into a party */}
        {!isPartyDetail && (
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
            <Typography sx={{ fontWeight: 600, fontSize: 18, color: 'text.primary' }}>
              Teams
            </Typography>
          </Stack>
        )}

        {peopleSubView === 'list' && (
          <PeopleView
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            onNavigateToAccess={navigateToPartyDetail}
            onOpenContentAccess={handleOpenContentAccess}
          />
        )}

        {isPartyDetail && selectedParty && (
          <AccessView
            party={selectedParty}
            onBack={navigateBackToPeopleList}
          />
        )}
      </Box>

      <ContentAccessOverlay
        open={contentAccessOpen}
        onClose={() => setContentAccessOpen(false)}
        parties={contentAccessParties}
      />

    </DatasitePrototypeShell>
  );
}
