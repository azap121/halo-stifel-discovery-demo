import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine,
  faChevronRight,
  faClone,
  faCopy,
  faEllipsisVertical,
  faEye,
  faTriangleExclamation,
  faUserMinus,
  faUserPlus,
  faUsers,
} from '@fortawesome/pro-light-svg-icons';
import { amber, amethyst, jade, moondust, ruby } from '~/theme/halo/theme';
import { PartyAvatar, PARTY_COLORS } from '../shared/PartyAvatar';
import type { Member, Party } from '../mockData';
import { getExternalParties, getInternalParties } from '../mockData';
import { CopyContentPermissionsDialog } from '../shared/CopyContentPermissionsDialog';

// ─── Status tag styles ────────────────────────────────────────────────────────

const TAG_STYLES: Record<string, { bg: string; text: string }> = {
  'Full access':    { bg: amethyst[50],  text: amethyst[600] },
  'All good':       { bg: jade[50],      text: jade[700]     },
  'Limited upload': { bg: moondust[100], text: moondust[500] },
  'Exception':      { bg: ruby[50],      text: ruby[700]     },
  'Restricted':     { bg: amber[50],     text: amber[700]    },
};

const MEMBER_STATUS_COLORS: Record<string, string> = {
  active:  jade[700],
  invited: amber[700],
  pending: moondust[500],
};

// ─── Types ────────────────────────────────────────────────────────────────────

type TeamSelectionState = 'none' | 'partial' | 'all';

interface MenuState {
  anchor: HTMLElement;
  type: 'team' | 'person';
  partyId: string;
  personId?: string;
}

interface NestedListViewProps {
  onNavigateToAccess: (partyId: string) => void;
}

// ─── Person row ───────────────────────────────────────────────────────────────

function PersonRow({
  member,
  party,
  selected,
  onSelect,
  onMenu,
}: {
  member: Member;
  party: Party;
  selected: boolean;
  onSelect: (personId: string, checked: boolean) => void;
  onMenu: (e: React.MouseEvent<HTMLElement>, type: 'person', partyId: string, personId: string) => void;
}) {
  const { bg, text } = PARTY_COLORS[party.colorScheme];
  const initials = member.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        pl: '52px',
        pr: 1.5,
        py: 0.625,
        minHeight: 36,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: selected ? amethyst[50] : 'background.default',
        '&:last-child': { borderBottom: 'none' },
        transition: 'background-color 150ms ease-out',
        '&:hover': { bgcolor: selected ? amethyst[50] : 'action.hover' },
      }}
    >
      {/* Checkbox */}
      <Checkbox
        size="small"
        checked={selected}
        onChange={(e) => onSelect(member.id, e.target.checked)}
        onClick={(e) => e.stopPropagation()}
        sx={{ p: 0.5, mr: 1, color: 'text.disabled', '&.Mui-checked': { color: amethyst[600] } }}
      />

      {/* Small avatar */}
      <Avatar
        sx={{
          width: 22,
          height: 22,
          fontSize: 9,
          fontWeight: 600,
          bgcolor: bg,
          color: text,
          mr: 1.25,
          flexShrink: 0,
        }}
      >
        {initials}
      </Avatar>

      {/* Name + email */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 12, color: 'text.primary', lineHeight: '16px' }} noWrap>
          {member.name}
        </Typography>
        <Typography sx={{ fontSize: 11, color: 'text.disabled', lineHeight: '14px' }} noWrap>
          {member.email}
        </Typography>
      </Box>

      {/* Status */}
      <Typography
        sx={{
          fontSize: 11,
          color: MEMBER_STATUS_COLORS[member.status] ?? moondust[500],
          flexShrink: 0,
          mr: 1.5,
          minWidth: 48,
          textAlign: 'right',
          textTransform: 'capitalize',
        }}
      >
        {member.status}
      </Typography>

      {/* ⋯ */}
      <IconButton
        size="small"
        onClick={(e) => { e.stopPropagation(); onMenu(e, 'person', party.id, member.id); }}
        sx={{ color: 'text.disabled', p: '3px', '&:hover': { color: 'text.secondary' } }}
      >
        <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 12 }} />
      </IconButton>
    </Stack>
  );
}

// ─── Team row ─────────────────────────────────────────────────────────────────

function TeamRow({
  party,
  expanded,
  selectionState,
  onToggle,
  onSelectTeam,
  onSelectPerson,
  selectedPersonIds,
  onMenu,
  onNavigateToAccess,
}: {
  party: Party;
  expanded: boolean;
  selectionState: TeamSelectionState;
  onToggle: (id: string) => void;
  onSelectTeam: (party: Party, checked: boolean) => void;
  onSelectPerson: (personId: string, checked: boolean) => void;
  selectedPersonIds: Set<string>;
  onMenu: (e: React.MouseEvent<HTMLElement>, type: 'team' | 'person', partyId: string, personId?: string) => void;
  onNavigateToAccess: (partyId: string) => void;
}) {
  const tagStyle = TAG_STYLES[party.statusTag] ?? { bg: moondust[100], text: moondust[500] };
  const isTeamSelected = selectionState === 'all';
  const isIndeterminate = selectionState === 'partial';
  const hasException = party.accessSummary.hasExceptions;

  return (
    <Box
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-child': { borderBottom: 'none' },
      }}
    >
      {/* Team header row */}
      <Stack
        direction="row"
        alignItems="center"
        onClick={() => onNavigateToAccess(party.id)}
        sx={{
          px: 1.5,
          py: 0.875,
          minHeight: 44,
          cursor: 'pointer',
          bgcolor: isTeamSelected || isIndeterminate ? amethyst[50] : 'background.paper',
          borderLeft: hasException ? `3px solid ${ruby[700]}` : '3px solid transparent',
          transition: 'background-color 150ms ease-out',
          '&:hover': { bgcolor: isTeamSelected || isIndeterminate ? amethyst[50] : 'action.hover' },
        }}
      >
        {/* Checkbox */}
        <Checkbox
          size="small"
          checked={isTeamSelected}
          indeterminate={isIndeterminate}
          onChange={(e) => { e.stopPropagation(); onSelectTeam(party, e.target.checked || isIndeterminate); }}
          onClick={(e) => e.stopPropagation()}
          sx={{
            p: 0.5,
            mr: 1,
            color: 'text.disabled',
            '&.Mui-checked': { color: amethyst[600] },
            '&.MuiCheckbox-indeterminate': { color: amethyst[600] },
          }}
        />

        {/* Avatar */}
        <PartyAvatar
          initials={party.avatarInitials}
          colorScheme={party.colorScheme}
          size={28}
          sx={{ mr: 1.25, flexShrink: 0 }}
        />

        {/* Name + function */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: 'text.primary', lineHeight: '18px' }} noWrap>
            {party.label}
          </Typography>
          <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: '14px' }} noWrap>
            {party.function}
          </Typography>
        </Box>

        {/* Status badge */}
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            px: '8px',
            py: '2px',
            borderRadius: '20px',
            bgcolor: tagStyle.bg,
            color: tagStyle.text,
            fontSize: '11px',
            fontWeight: 400,
            flexShrink: 0,
            mr: 0.5,
          }}
        >
          {hasException && <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: 10 }} />}
          {party.statusTag}
        </Box>

        {/* People expand/collapse */}
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onToggle(party.id); }}
          sx={{
            color: expanded ? 'text.secondary' : 'text.disabled',
            p: '3px',
            ml: 0.25,
            flexShrink: 0,
            '&:hover': { color: 'text.primary' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <FontAwesomeIcon icon={faUsers} style={{ fontSize: 13 }} />
            <Box
              sx={{
                fontSize: 8,
                display: 'flex',
                alignItems: 'center',
                transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                transition: 'transform 150ms ease-out',
              }}
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </Box>
          </Box>
        </IconButton>

        {/* ⋯ */}
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onMenu(e, 'team', party.id); }}
          sx={{ color: 'text.disabled', p: '3px', '&:hover': { color: 'text.secondary' }, flexShrink: 0 }}
        >
          <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: 13 }} />
        </IconButton>
      </Stack>

      {/* People */}
      <Collapse in={expanded} unmountOnExit>
        <Box>
          {party.members.map((member) => (
            <PersonRow
              key={member.id}
              member={member}
              party={party}
              selected={selectedPersonIds.has(member.id)}
              onSelect={onSelectPerson}
              onMenu={onMenu}
            />
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}

// ─── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ label, count }: { label: string; count: number }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1}
      sx={{
        px: 2,
        py: 0.875,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default',
        position: 'sticky',
        top: 0,
        zIndex: 1,
      }}
    >
      <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </Typography>
      <Chip
        label={count}
        size="small"
        sx={{ height: 16, fontSize: 10, bgcolor: 'transparent', border: '1px solid', borderColor: 'divider', color: 'text.disabled', '& .MuiChip-label': { px: 0.75 } }}
      />
    </Stack>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function NestedListView({ onNavigateToAccess }: NestedListViewProps) {
  const internal = getInternalParties();
  const external = getExternalParties();
  const allTeams = [...internal, ...external];
  const allPersonIds = allTeams.flatMap((t) => t.members.map((m) => m.id));

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedPersonIds, setSelectedPersonIds] = useState<Set<string>>(new Set());
  const [menuState, setMenuState] = useState<MenuState | null>(null);
  const [copyPermsOpen, setCopyPermsOpen] = useState(false);
  const [copySourceId, setCopySourceId] = useState('');

  // ── Selection helpers ──────────────────────────────────────────────────────

  const getTeamSelectionState = (party: Party): TeamSelectionState => {
    const memberIds = party.members.map((m) => m.id);
    if (memberIds.length === 0) return 'none';
    const count = memberIds.filter((id) => selectedPersonIds.has(id)).length;
    if (count === 0) return 'none';
    if (count === memberIds.length) return 'all';
    return 'partial';
  };

  const handleTeamToggle = (partyId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(partyId) ? next.delete(partyId) : next.add(partyId);
      return next;
    });
  };

  const handleTeamSelect = (party: Party, checked: boolean) => {
    const memberIds = party.members.map((m) => m.id);
    setSelectedPersonIds((prev) => {
      const next = new Set(prev);
      memberIds.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  };

  const handlePersonSelect = (personId: string, checked: boolean) => {
    setSelectedPersonIds((prev) => {
      const next = new Set(prev);
      checked ? next.add(personId) : next.delete(personId);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedPersonIds(checked ? new Set(allPersonIds) : new Set());
  };

  // Header checkbox state
  const totalSelected = selectedPersonIds.size;
  const allSelected = allPersonIds.length > 0 && totalSelected === allPersonIds.length;
  const someSelected = totalSelected > 0 && !allSelected;

  // ── Shared context menu ────────────────────────────────────────────────────

  const handleMenu = (
    e: React.MouseEvent<HTMLElement>,
    type: 'team' | 'person',
    partyId: string,
    personId?: string,
  ) => {
    e.stopPropagation();
    setMenuState({ anchor: e.currentTarget, type, partyId, personId });
  };

  const closeMenu = () => setMenuState(null);

  return (
    <Box>
      {/* Bulk action bar */}
      {totalSelected > 0 && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          sx={{ mb: 1.5, px: 2, py: 1, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider', borderRadius: 1.5 }}
        >
          <Chip label={`${totalSelected} selected`} size="small" sx={{ bgcolor: 'action.selected', fontSize: 12 }} />
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faUserPlus} style={{ fontSize: 11 }} />} sx={{ textTransform: 'none', fontSize: 12 }}>
            Invite
          </Button>
          <Button size="small" variant="outlined" startIcon={<FontAwesomeIcon icon={faCopy} style={{ fontSize: 11 }} />} sx={{ textTransform: 'none', fontSize: 12 }}>
            Copy content permissions
          </Button>
          <Button
            size="small"
            variant="text"
            onClick={() => setSelectedPersonIds(new Set())}
            sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary', ml: 'auto !important' }}
          >
            Clear
          </Button>
        </Stack>
      )}

      {/* List container */}
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>

        {/* Column header */}
        <Stack
          direction="row"
          alignItems="center"
          sx={{ px: 1.5, py: 0.75, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}
        >
          {/* Select-all (checkbox) */}
          <Checkbox
            size="small"
            checked={allSelected}
            indeterminate={someSelected}
            onChange={(e) => handleSelectAll(e.target.checked || someSelected)}
            sx={{ p: 0.5, mr: 1, color: 'text.disabled', '&.Mui-checked': { color: amethyst[600] }, '&.MuiCheckbox-indeterminate': { color: amethyst[600] } }}
          />
          <Box sx={{ width: 28, mr: 1.25 }} /> {/* avatar spacer */}
          <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.05em', flex: 1 }}>
            Name
          </Typography>
          <Typography sx={{ fontSize: 11, fontWeight: 500, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: '0.05em', mr: 9, minWidth: 80 }}>
            Status
          </Typography>
        </Stack>

        {/* Internal section */}
        <SectionLabel label="Internal" count={internal.length} />
        {internal.map((party) => (
          <TeamRow
            key={party.id}
            party={party}
            expanded={expandedIds.has(party.id)}
            selectionState={getTeamSelectionState(party)}
            onToggle={handleTeamToggle}
            onSelectTeam={handleTeamSelect}
            onSelectPerson={handlePersonSelect}
            selectedPersonIds={selectedPersonIds}
            onMenu={handleMenu}
            onNavigateToAccess={onNavigateToAccess}
          />
        ))}

        {/* External section */}
        <SectionLabel label="External" count={external.length} />
        {external.map((party) => (
          <TeamRow
            key={party.id}
            party={party}
            expanded={expandedIds.has(party.id)}
            selectionState={getTeamSelectionState(party)}
            onToggle={handleTeamToggle}
            onSelectTeam={handleTeamSelect}
            onSelectPerson={handlePersonSelect}
            selectedPersonIds={selectedPersonIds}
            onMenu={handleMenu}
            onNavigateToAccess={onNavigateToAccess}
          />
        ))}
      </Box>

      {/* Shared context menu — team */}
      {menuState?.type === 'team' && (
        <Menu
          anchorEl={menuState.anchor}
          open
          onClose={closeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider', minWidth: 220, mt: 0.5 } }}
          sx={{ '& .MuiMenuItem-root': { fontSize: 13, gap: 1.25, py: 0.875 } }}
        >
          <MenuItem onClick={() => { closeMenu(); onNavigateToAccess(menuState.partyId); }}>
            <FontAwesomeIcon icon={faEye} style={{ fontSize: 13, width: 16 }} />
            View as
          </MenuItem>
          <MenuItem onClick={() => { closeMenu(); setCopySourceId(menuState.partyId); setCopyPermsOpen(true); }}>
            <FontAwesomeIcon icon={faCopy} style={{ fontSize: 13, width: 16 }} />
            Copy content permissions
          </MenuItem>
          <MenuItem onClick={closeMenu}>
            <FontAwesomeIcon icon={faClone} style={{ fontSize: 13, width: 16 }} />
            Duplicate team
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem disabled>
            <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13, width: 16 }} />
            <Box sx={{ flex: 1 }}>Activity</Box>
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>Coming soon</Typography>
          </MenuItem>
        </Menu>
      )}

      {/* Shared context menu — person */}
      {menuState?.type === 'person' && (
        <Menu
          anchorEl={menuState.anchor}
          open
          onClose={closeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ elevation: 0, sx: { border: '1px solid', borderColor: 'divider', minWidth: 200, mt: 0.5 } }}
          sx={{ '& .MuiMenuItem-root': { fontSize: 13, gap: 1.25, py: 0.875 } }}
        >
          <MenuItem onClick={closeMenu}>
            <FontAwesomeIcon icon={faEye} style={{ fontSize: 13, width: 16 }} />
            View access
          </MenuItem>
          <MenuItem onClick={closeMenu}>
            <FontAwesomeIcon icon={faUserMinus} style={{ fontSize: 13, width: 16 }} />
            Remove from team
          </MenuItem>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem disabled>
            <FontAwesomeIcon icon={faChartLine} style={{ fontSize: 13, width: 16 }} />
            <Box sx={{ flex: 1 }}>Activity</Box>
            <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>Coming soon</Typography>
          </MenuItem>
        </Menu>
      )}

      <CopyContentPermissionsDialog
        open={copyPermsOpen}
        onClose={() => setCopyPermsOpen(false)}
        initialSourcePartyId={copySourceId}
      />
    </Box>
  );
}
