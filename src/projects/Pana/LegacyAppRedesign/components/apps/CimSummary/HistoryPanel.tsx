import {
  faEllipsisVertical,
  faEye,
  faMagnifyingGlass,
  faPenToSquare,
  faRectangleHistory,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, type MouseEvent } from 'react';
import {
  Box,
  Divider,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  HaloIconButton,
  HaloMenu,
  HaloMenuItem,
  HaloTextField,
  HaloTooltip,
} from '~/theme/halo/components';
import { moondust } from '~/theme/halo/theme';

interface HistoryItem {
  id: string;
  title: string;
  lens: string;
  timeAgo: string;
  /** Render a divider above this item. */
  divider?: boolean;
}

const items: HistoryItem[] = [
  { id: '1', title: 'Merlin Entertainments plc', lens: 'Financial Analysis', timeAgo: '1 day ago' },
  { id: '2', title: 'Project Silverline - Investment Overview', lens: 'Strategic Analysis', timeAgo: '2 weeks ago' },
  { id: '3', title: 'Project_Orion_V1_Confidential_Information_Memorandum', lens: 'Strategic Analysis', timeAgo: '1 month ago' },
  { id: '4', title: 'Project Falcon - Confidential Information Memorandum', lens: 'Strategic Analysis', timeAgo: '1 year ago' },
];

function Header({ showEmpty, onToggleEmpty }: { showEmpty: boolean; onToggleEmpty: () => void }) {
  return (
    <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 2, flexShrink: 0 }}>
      <FontAwesomeIcon icon={faRectangleHistory} style={{ fontSize: 14 }} />
      <Typography variant="subtitle1">History</Typography>
      <HaloTooltip title={showEmpty ? 'Show populated state' : 'Show empty state'} placement="top">
        <HaloIconButton
          size="small"
          onClick={onToggleEmpty}
          sx={{ color: 'text.secondary', opacity: 0.6, '&:hover': { opacity: 1 } }}
        >
          <FontAwesomeIcon icon={faEye} style={{ fontSize: 11 }} />
        </HaloIconButton>
      </HaloTooltip>
    </Stack>
  );
}

function EmptyState() {
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        borderRadius: 2,
        bgcolor: 'action.hover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Stack alignItems="center" spacing={2} sx={{ color: 'text.secondary', textAlign: 'center' }}>
        <FontAwesomeIcon icon={faRectangleHistory} style={{ fontSize: 28 }} />
        <Stack alignItems="center" spacing={0.5}>
          <Typography variant="body2">You haven't summarized a CIM yet.</Typography>
          <Typography variant="body2">Upload a CIM above to get started</Typography>
        </Stack>
      </Stack>
    </Box>
  );
}

function HistoryRow({
  item,
  selected,
  onSelect,
  onOpenMenu,
}: {
  item: HistoryItem;
  selected: boolean;
  onSelect: () => void;
  onOpenMenu: (anchor: HTMLElement, id: string) => void;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <Box
      onClick={onSelect}
      sx={{
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        cursor: 'pointer',
        bgcolor: selected ? (isDark ? alpha(moondust[700], 0.5) : moondust[100]) : 'transparent',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 1,
        '&:hover': { bgcolor: selected ? (isDark ? alpha(moondust[700], 0.6) : moondust[100]) : 'action.hover' },
        '&:hover .history-row-kebab': { opacity: 1 },
      }}
    >
      <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {item.lens} · {item.timeAgo}
        </Typography>
      </Stack>
      <HaloIconButton
        className="history-row-kebab"
        size="small"
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          e.stopPropagation();
          onOpenMenu(e.currentTarget, item.id);
        }}
        sx={{
          opacity: selected ? 1 : 0,
          flexShrink: 0,
          transition: 'opacity 0.15s ease',
        }}
      >
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 12 }} />
      </HaloIconButton>
    </Box>
  );
}

export default function HistoryPanel() {
  const [selectedId, setSelectedId] = useState<string | null>('2');
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<{ anchor: HTMLElement; id: string } | null>(null);
  const [showEmpty, setShowEmpty] = useState(false);

  const toggleEmpty = () => setShowEmpty((v) => !v);

  if (showEmpty || items.length === 0) {
    return (
      <>
        <Header showEmpty onToggleEmpty={toggleEmpty} />
        <EmptyState />
      </>
    );
  }

  const filtered = items.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <Header showEmpty={false} onToggleEmpty={toggleEmpty} />
      <Box sx={{ mb: 1, flexShrink: 0 }}>
        <HaloTextField
          placeholder="Find your summaries..."
          value={query}
          onChange={setQuery}
          startAdornment={<FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 12 }} />}
          fullWidth
        />
      </Box>
      <Stack spacing={0} sx={{ flex: 1, minHeight: 0, overflowY: 'auto', mx: -1 }}>
        {filtered.map((item) => (
          <Box key={item.id}>
            {item.divider && <Divider sx={{ my: 0.5 }} />}
            <HistoryRow
              item={item}
              selected={item.id === selectedId}
              onSelect={() => setSelectedId(item.id)}
              onOpenMenu={(anchor, id) => setMenu({ anchor, id })}
            />
          </Box>
        ))}
      </Stack>

      <HaloMenu
        anchorEl={menu?.anchor ?? null}
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={faPenToSquare} />}
          onClick={() => setMenu(null)}
        >
          Rename
        </HaloMenuItem>
        <HaloMenuItem
          icon={<FontAwesomeIcon icon={faTrash} />}
          destructive
          onClick={() => setMenu(null)}
        >
          Delete
        </HaloMenuItem>
      </HaloMenu>
    </>
  );
}
