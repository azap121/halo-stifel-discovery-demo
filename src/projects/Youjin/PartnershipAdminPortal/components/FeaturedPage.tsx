import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useState } from 'react';

interface FeaturedItem { name: string }

interface FeaturedBlockProps {
  title: string;
  description: string;
  items: FeaturedItem[];
  onRemove: (name: string) => void;
}

function FeaturedBlock({ title, description, items, onRemove }: FeaturedBlockProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{description}</Typography>

      {/* Multi-select chip display */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0.75,
          p: 1,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          mb: 2,
          minHeight: 40,
          alignItems: 'center',
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>Featured:</Typography>
        {items.map((item) => (
          <Chip
            key={item.name}
            label={item.name}
            size="small"
            onDelete={() => onRemove(item.name)}
            sx={{ fontSize: 12 }}
          />
        ))}
      </Box>

      {/* Ordered list */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {items.map((item, i) => (
          <Box
            key={item.name}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: 1,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.paper',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ width: 18, textAlign: 'center', fontWeight: 600 }}>
              {i + 1}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>
              {item.name}
            </Typography>
            <Button
              size="small"
              variant="text"
              color="error"
              sx={{ minWidth: 0, px: 1, fontSize: 12 }}
              onClick={() => onRemove(item.name)}
            >
              Remove
            </Button>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export function FeaturedPage() {
  const [homeFeaturedApps, setHomeFeaturedApps] = useState<FeaturedItem[]>([
    { name: 'DealPulse' },
    { name: 'SecureInsight' },
    { name: 'DataXpert Pro' },
  ]);

  const [marketplaceFeaturedApps, setMarketplaceFeaturedApps] = useState<FeaturedItem[]>([
    { name: 'VaultReporter' },
    { name: 'FlowConnect' },
  ]);

  const [marketplaceFeaturedPartners, setMarketplaceFeaturedPartners] = useState<FeaturedItem[]>([
    { name: 'Deloitte LLP' },
    { name: 'Azure (Microsoft)' },
  ]);

  const removeFrom = (setter: React.Dispatch<React.SetStateAction<FeaturedItem[]>>) => (name: string) => {
    setter((prev) => prev.filter((i) => i.name !== name));
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 3,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 500, flex: 1 }}>
          Featured Apps and Partnerships
        </Typography>
        <Button variant="outlined" size="small">Cancel</Button>
        <Button variant="contained" size="small">Publish</Button>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 700 }}>
          <FeaturedBlock
            title="Home Featured Apps *"
            description="Select and order the apps you want to feature first on the Home page."
            items={homeFeaturedApps}
            onRemove={removeFrom(setHomeFeaturedApps)}
          />
          <Divider />
          <FeaturedBlock
            title="Marketplace Featured Apps *"
            description="Select and order 2 apps you want to feature in the Marketplace."
            items={marketplaceFeaturedApps}
            onRemove={removeFrom(setMarketplaceFeaturedApps)}
          />
          <FeaturedBlock
            title="Marketplace Featured Partnerships *"
            description="Select and order 2 partnerships you want to feature in the Marketplace."
            items={marketplaceFeaturedPartners}
            onRemove={removeFrom(setMarketplaceFeaturedPartners)}
          />
        </Box>
      </Box>
    </Box>
  );
}
