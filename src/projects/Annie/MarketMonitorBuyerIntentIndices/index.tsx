import { faChartBar, faTableCells } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import BidderGroupDashboard from './components/BidderGroupDashboard';
import MarketMonitorDashboard from './components/MarketMonitorDashboard';

type View = 'buyer-intent' | 'bidder-group';

export default function MarketMonitorBuyerIntentIndicesPrototype() {
  const [view, setView] = useState<View>('buyer-intent');
  return (
    <DatasitePrototypeShell
      productName="The MAdex"
      navItems={[
        {
          label: 'Buyer Intent',
          icon: <FontAwesomeIcon icon={faChartBar} style={{ fontSize: 14 }} />,
          active: view === 'buyer-intent',
          onClick: () => setView('buyer-intent'),
        },
        {
          label: 'Bidder Group',
          icon: <FontAwesomeIcon icon={faTableCells} style={{ fontSize: 14 }} />,
          active: view === 'bidder-group',
          onClick: () => setView('bidder-group'),
        },
      ]}
      user={{ name: 'Daniel Samuels', initials: 'DS' }}
      defaultExpanded
    >
      {view === 'buyer-intent' ? <MarketMonitorDashboard /> : <BidderGroupDashboard />}
    </DatasitePrototypeShell>
  );
}
