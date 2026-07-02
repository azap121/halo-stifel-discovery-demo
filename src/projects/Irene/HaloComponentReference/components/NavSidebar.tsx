import { faSearch, faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, IconButton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import { HaloList, HaloListGroup, HaloListItem, HaloTextField } from '~/theme/halo/components';
import descriptions from './descriptions';

interface NavItem {
  id: string;
  label: string;
}

interface NavSection {
  category: string;
  items: NavItem[];
}

interface NavSidebarProps {
  sections: NavSection[];
  selectedId: string;
  onSelect: (id: string) => void;
}

function matchesQuery(item: NavItem, query: string): boolean {
  const q = query.toLowerCase();
  if (item.label.toLowerCase().includes(q)) return true;
  const meta = descriptions[item.id];
  if (!meta) return false;
  return meta.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false;
}

export default function NavSidebar({ sections, selectedId, onSelect }: NavSidebarProps) {
  const [query, setQuery] = useState('');
  const trimmed = query.trim();

  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () => new Set(sections[0] ? [sections[0].category] : [])
  );

  const filtered = sections
    .map((section) => ({
      ...section,
      items: trimmed ? section.items.filter((item) => matchesQuery(item, trimmed)) : section.items,
    }))
    .filter((section) => section.items.length > 0);

  const isExpanded = (category: string) => trimmed ? true : openGroups.has(category);

  const handleToggle = (category: string, open: boolean) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (open) next.add(category); else next.delete(category);
      return next;
    });
  };

  return (
    <Box
      component="nav"
      sx={(theme) => ({
        width: 240,
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',

        bgcolor: (theme.palette.background as any).paperAlt,
        py: 2.5,
        px: 1.5,
        scrollbarWidth: 'thin',
        scrollbarColor: `${alpha(theme.palette.common.black, 0.15)} transparent`,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      })}
    >
      <HaloTextField
        placeholder="Search components…"
        value={query}
        onChange={setQuery}
        startAdornment={<FontAwesomeIcon icon={faSearch} style={{ fontSize: 13, opacity: 0.45 }} />}
        endAdornment={
          query ? (
            <IconButton size="small" onClick={() => setQuery('')} edge="end" aria-label="Clear search" sx={{ mr: -0.5 }}>
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 13 }} />
            </IconButton>
          ) : undefined
        }
        fullWidth
        sx={{}}
      />

      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.disabled" sx={{ px: 1, mt: 1 }}>
          No components match "{trimmed}"
        </Typography>
      ) : (
        <Box sx={{ bgcolor: 'background.default', borderRadius: '8px', p: 1, display: 'flex', flexDirection: 'column' }}>
          {filtered.map((section) => (
            <HaloListGroup
              key={section.category}
              label={section.category}
              expanded={isExpanded(section.category)}
              onToggle={(open) => handleToggle(section.category, open)}
              fullWidth
            >
              {section.items.map((item) => (
                <HaloListItem
                  key={item.id}
                  label={item.label}
                  selected={selectedId === item.id}
                  onClick={() => onSelect(item.id)}
                />
              ))}
            </HaloListGroup>
          ))}
        </Box>
      )}
    </Box>
  );
}
