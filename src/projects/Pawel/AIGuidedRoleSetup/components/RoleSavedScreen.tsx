/**
 * RoleSavedScreen — wizard's end state after "Save role".
 *
 * Shows the just-created role in a tabbed role-management layout (Default
 * vs Custom roles), with a "Create another role" CTA that resets the
 * wizard for re-entry. JT's Access prototype inspired the tab + count-chip
 * shape; all content here is independent of JT's prototype.
 */
import { faPlus } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { jade, moondust, tanzanite } from '~/theme/halo/theme';
import {
  FILEROOMS,
  PROJECT_NAME,
  PROJECT_SUBTITLE,
  ROLE_PRESETS,
  type WizardData,
} from '../data';

interface RoleSavedScreenProps {
  data: WizardData;
  onCreateAnother: () => void;
  onExit: () => void;
}

interface RoleSummary {
  id: string;
  name: string;
  description: string;
  tags: string[];
  filerooms: number;
  users: number;
  isNew?: boolean;
}

const DEFAULT_ROLES: RoleSummary[] = [
  {
    id: 'def-admin',
    name: 'Project administrator',
    description: 'Full access — manage files, users, settings, and audit log.',
    tags: ['Internal'],
    filerooms: 8,
    users: 4,
  },
  {
    id: 'def-sellside',
    name: 'Sell-side core team',
    description: 'Day-to-day deal-team access across all filerooms.',
    tags: ['Sell-side'],
    filerooms: 8,
    users: 11,
  },
  {
    id: 'def-buyside',
    name: 'Buy-side reviewer',
    description: 'Standard buy-side diligence access — view and Q&A only.',
    tags: ['Buy-side'],
    filerooms: 6,
    users: 7,
  },
  {
    id: 'def-observer',
    name: 'Observer',
    description: 'Watermarked view-only for advisors, auditors, and counsel.',
    tags: ['Advisors'],
    filerooms: 8,
    users: 3,
  },
];

const PREVIOUS_CUSTOM_ROLES: RoleSummary[] = [
  {
    id: 'cust-tax-latam',
    name: 'Tax counsel — LATAM',
    description: 'Cross-border tax review (Tax + Legal & regulatory filerooms only).',
    tags: ['Advisors', 'Regulator'],
    filerooms: 2,
    users: 2,
  },
];

export default function RoleSavedScreen({ data, onCreateAnother, onExit }: RoleSavedScreenProps) {
  const [tab, setTab] = useState<'default' | 'custom'>('custom');

  const accessibleFilerooms = FILEROOMS.filter(
    (f) => (data.permissions[f.id] ?? 'none') !== 'none',
  ).length;

  const newRole: RoleSummary = {
    id: 'new',
    name: data.name || ROLE_PRESETS.find((r) => r.id === data.roleType)?.title || 'Untitled role',
    description: data.description || 'No description.',
    tags: data.tags,
    filerooms: accessibleFilerooms,
    users: 0,
    isNew: true,
  };

  const customRoles = [newRole, ...PREVIOUS_CUSTOM_ROLES];
  const active = tab === 'custom' ? customRoles : DEFAULT_ROLES;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* End-state topbar — replaces the wizard topbar */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{
          height: 56,
          flex: 'none',
          px: 3,
          borderBottom: `1px solid ${moondust[200]}`,
          bgcolor: 'background.paper',
        }}
      >
        <Box>
          <Typography sx={{ fontSize: 15, fontWeight: 500, color: moondust[900] }}>
            Roles for {PROJECT_NAME}
          </Typography>
          <Typography sx={{ fontSize: 11, color: moondust[600] }}>
            {PROJECT_SUBTITLE}
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" size="small" onClick={onExit}>
          Done
        </Button>
        <Button
          variant="contained"
          size="small"
          startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
          onClick={onCreateAnother}
        >
          Create another role
        </Button>
      </Stack>

      {/* Body */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', bgcolor: 'background.paper' }}>
        <Box sx={{ maxWidth: 1080, mx: 'auto', p: '32px 48px 48px' }}>
          {/* Tabs */}
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{
              borderBottom: `1px solid ${moondust[200]}`,
              minHeight: 44,
              '& .MuiTab-root': {
                minHeight: 44,
                fontSize: 14,
                textTransform: 'none',
                color: moondust[600],
                fontWeight: 400,
                px: 1.5,
              },
              '& .Mui-selected': {
                color: `${moondust[900]} !important`,
                fontWeight: 500,
              },
              '& .MuiTabs-indicator': { bgcolor: moondust[900] },
            }}
          >
            <Tab
              disableRipple
              value="default"
              label={
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <span>Default roles</span>
                  <TabCount n={DEFAULT_ROLES.length} />
                </Stack>
              }
            />
            <Tab
              disableRipple
              value="custom"
              label={
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <span>Custom roles</span>
                  <TabCount n={customRoles.length} highlight />
                </Stack>
              }
            />
          </Tabs>

          {/* Section header */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mt: 3, mb: 2 }}
          >
            <Box>
              <Typography sx={{ fontSize: 13, color: moondust[600] }}>
                {tab === 'custom'
                  ? `${customRoles.length} custom role${customRoles.length === 1 ? '' : 's'} on this project`
                  : `${DEFAULT_ROLES.length} default roles available to assign`}
              </Typography>
            </Box>
            {tab === 'custom' && (
              <Typography sx={{ fontSize: 13, color: jade[700], fontWeight: 500 }}>
                ✓ Role saved
              </Typography>
            )}
          </Stack>

          {/* Role list */}
          <Stack spacing={1.5}>
            {active.map((r) => (
              <RoleRow key={r.id} role={r} />
            ))}
          </Stack>

          {/* Footer re-entry hint */}
          {tab === 'custom' && (
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
              sx={{ mt: 4, p: '20px 24px', bgcolor: moondust[50], borderRadius: 1, border: `1px solid ${moondust[100]}` }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: moondust[900], mb: 0.25 }}>
                  Need another role for this deal?
                </Typography>
                <Typography sx={{ fontSize: 13, color: moondust[700] }}>
                  Re-enter the wizard — your previously created roles stay listed here.
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<FontAwesomeIcon icon={faPlus} style={{ fontSize: 12 }} />}
                onClick={onCreateAnother}
              >
                Create another role
              </Button>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}

function TabCount({ n, highlight }: { n: number; highlight?: boolean }): ReactNode {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 20,
        minWidth: 20,
        px: '6px',
        borderRadius: '100px',
        bgcolor: highlight ? tanzanite[600] : moondust[100],
        fontSize: 11,
        fontWeight: 500,
        color: highlight ? '#fff' : moondust[700],
      }}
    >
      {n}
    </Box>
  );
}

function RoleRow({ role }: { role: RoleSummary }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: '18px 22px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2.5,
        borderColor: role.isNew ? tanzanite[600] : moondust[200],
        borderWidth: role.isNew ? '1.5px' : '1px',
        transition: 'border-color 120ms ease',
        '&:hover': { borderColor: role.isNew ? tanzanite[600] : moondust[400] },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 0.5 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 500, color: moondust[900] }}>
            {role.name}
          </Typography>
          {role.isNew && (
            <Chip
              size="small"
              label="New"
              sx={{
                bgcolor: tanzanite[600],
                color: '#fff',
                height: 20,
                fontSize: 11,
                fontWeight: 500,
              }}
            />
          )}
        </Stack>
        <Typography sx={{ fontSize: 13, color: moondust[700], mb: 1.25 }}>
          {role.description}
        </Typography>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {role.tags.map((t) => (
            <Chip
              key={t}
              size="small"
              label={t}
              variant="outlined"
              sx={{ borderColor: moondust[300], color: moondust[800], fontSize: 11 }}
            />
          ))}
        </Stack>
      </Box>

      <Stack alignItems="flex-end" spacing={0.25} sx={{ minWidth: 140 }}>
        <Typography sx={{ fontSize: 12, color: moondust[600] }}>
          {role.filerooms} / {FILEROOMS.length} filerooms
        </Typography>
        <Typography sx={{ fontSize: 12, color: moondust[600] }}>
          {role.users} {role.users === 1 ? 'user' : 'users'} assigned
        </Typography>
      </Stack>
    </Paper>
  );
}
