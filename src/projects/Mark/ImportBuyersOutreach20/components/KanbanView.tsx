/**
 * KanbanView — buyer tracker as a stage-by-stage board.
 *
 * One column per filtered workflow stage in spec order. Each card shows
 * the data subset called out in the spec. Drag-and-drop is supported
 * via native HTML5 events; dropping on a different column updates the
 * buyer's stage.
 */
import { Box, Checkbox, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import { STAGES, type Buyer, type Stage } from '../../../Joe/BuyerTrackerOutreach/data';
import { AnchorIcon, OwnerAvatar, ScoreNumber, WarningIcon } from './BuyerPills';

interface Props {
  rows: Buyer[];
  totalsByStage: Record<Stage, number>;
  visibleStages: Stage[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleStage: (stage: Stage) => void;
  onOpen: (id: string) => void;
  onMoveStage: (id: string, stage: Stage) => void;
}

export default function KanbanView({
  rows,
  totalsByStage,
  visibleStages,
  selected,
  onToggleSelect,
  onToggleStage,
  onOpen,
  onMoveStage,
}: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<Stage | null>(null);

  const byStage: Record<Stage, Buyer[]> = STAGES.reduce(
    (acc, s) => ({ ...acc, [s]: [] }),
    {} as Record<Stage, Buyer[]>,
  );
  rows.forEach((b) => byStage[b.stage].push(b));

  return (
    <Box
      sx={{
        flex: 1,
        overflow: 'auto',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ height: '100%', minHeight: 0, pb: 1 }}
      >
        {visibleStages.map((stage) => {
          const cards = byStage[stage];
          const ids = cards.map((c) => c.id);
          const visibleSelected = ids.filter((id) => selected.has(id));
          const allSel = ids.length > 0 && visibleSelected.length === ids.length;
          const someSel = visibleSelected.length > 0 && !allSel;
          return (
            <Box
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragId) setDragOverStage(stage);
              }}
              onDragLeave={() => setDragOverStage((s) => (s === stage ? null : s))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) {
                  onMoveStage(dragId, stage);
                }
                setDragOverStage(null);
                setDragId(null);
              }}
              sx={{
                width: 280,
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paperAlt',
                borderRadius: 1,
                border: 1,
                borderColor: dragOverStage === stage ? 'primary.main' : 'divider',
                transition: 'border-color 120ms ease-out',
              }}
            >
              {/* Column header */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  px: 1.5,
                  py: 1.25,
                  borderBottom: 1,
                  borderColor: 'divider',
                }}
              >
                <Checkbox
                  size="small"
                  checked={allSel}
                  indeterminate={someSel}
                  onChange={() => onToggleStage(stage)}
                  sx={{ p: 0.5 }}
                />
                <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>
                  {stage}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                  {cards.length} / {totalsByStage[stage]}
                </Typography>
              </Stack>

              {/* Cards */}
              <Box sx={{ flex: 1, overflowY: 'auto', p: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {cards.length === 0 ? (
                  <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="caption">No buyers in this stage</Typography>
                  </Box>
                ) : (
                  cards.map((b) => (
                    <KanbanCard
                      key={b.id}
                      buyer={b}
                      selected={selected.has(b.id)}
                      onToggleSelect={() => onToggleSelect(b.id)}
                      onOpen={() => onOpen(b.id)}
                      onDragStart={() => setDragId(b.id)}
                      onDragEnd={() => { setDragId(null); setDragOverStage(null); }}
                      isDragging={dragId === b.id}
                    />
                  ))
                )}
              </Box>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}

function KanbanCard({
  buyer,
  selected,
  onToggleSelect,
  onOpen,
  onDragStart,
  onDragEnd,
  isDragging,
}: {
  buyer: Buyer;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  isDragging: boolean;
}) {
  const theme = useTheme();
  return (
    <Box
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(); }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      sx={{
        bgcolor: 'background.paper',
        border: 1,
        borderColor: selected ? 'primary.main' : 'divider',
        borderRadius: 1,
        p: 1.25,
        cursor: 'pointer',
        opacity: isDragging ? 0.4 : 1,
        transition: 'border-color 120ms ease-out, box-shadow 120ms ease-out, opacity 120ms ease-out',
        '&:hover': {
          borderColor: selected ? 'primary.main' : alpha(theme.palette.text.primary, 0.3),
          boxShadow: `0 1px 3px ${alpha(theme.palette.text.primary, 0.06)}`,
        },
        boxShadow: selected ? `0 0 0 1px ${theme.palette.primary.main}` : 'none',
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1}>
        <Checkbox
          size="small"
          checked={selected}
          onChange={onToggleSelect}
          onClick={(e) => e.stopPropagation()}
          sx={{ p: 0.25, mt: -0.25 }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="body2" sx={{ fontWeight: 500, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {buyer.name}
            </Typography>
            {buyer.anchor && <AnchorIcon size={10} />}
          </Stack>
          {/* Bottom row — datapoints right-aligned with equal spacing:
                ⚠N · Score · Assignee */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{ mt: 3.25, justifyContent: 'flex-end' }}
          >
            <WarningIcon count={buyer.warnings.length} />
            <ScoreNumber score={buyer.score} direction={buyer.scoreDir} />
            <OwnerAvatar ownerId={buyer.ownerId} size={22} />
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
