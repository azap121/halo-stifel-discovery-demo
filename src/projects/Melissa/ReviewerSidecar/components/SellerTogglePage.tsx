/**
 * SellerTogglePage.tsx  —  "Seller Permissioning" scene
 *
 * Sell-side admin Project Settings page.
 * The featured card is "Buyer Access to Blueflame AI" — a one-way enable.
 * Once on, it cannot be turned off.
 *
 *   State 1 (not enabled) — upsell card with value props + confirm flow
 *   State 2 (enabled)     — permanent badge, cannot-disable notice
 */

import {
  faCheck,
  faCircleCheck,
  faGear,
  faLock,
  faPen,
  faShieldCheck,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { DatasitePrototypeShell } from '~/shared';
import { diligenceNavItems } from '~/shared/productNavItems';

// Diligence nav with Settings active
const SETTINGS_NAV = diligenceNavItems.map(item => ({
  ...item,
  active: item.label === 'Settings',
}));

// ── Shared secondary cards ────────────────────────────────────────────────────

interface GearCardProps {
  title: string;
  subtitle: string;
  description: string;
}

function GearCard({ title, subtitle, description }: GearCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, pr: 1, lineHeight: 1.4 }}>
          {title}
        </Typography>
        <Box sx={{ fontSize: 14, color: 'text.disabled', display: 'flex', flexShrink: 0, mt: '1px' }}>
          <FontAwesomeIcon icon={faGear} />
        </Box>
      </Stack>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.5 }}>
        {subtitle}
      </Typography>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
        {description}
      </Typography>
    </Paper>
  );
}

interface ToggleCardProps {
  title: string;
  subtitle: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleCard({ title, subtitle, description, checked, onChange }: ToggleCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, pr: 1, lineHeight: 1.4 }}>
          {title}
        </Typography>
        <Switch checked={checked} onChange={e => onChange(e.target.checked)} sx={{ flexShrink: 0 }} />
      </Stack>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.5 }}>
        {subtitle}
      </Typography>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
        {description}
      </Typography>
    </Paper>
  );
}

// ── Value props (upsell card only) ────────────────────────────────────────────

const VALUE_PROPS = [
  'Buyers can review dataroom content faster',
  'Ask better, more informed questions',
  'Reach a decision sooner',
  'Documents stay in your secured Datasite dataroom',
];

// ── Buyer Access card: NOT enabled ────────────────────────────────────────────

function BuyerAccessUpsellCard({ onEnable }: { onEnable: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
        <Box sx={{ fontSize: 13, color: 'text.secondary', display: 'flex' }}>
          <FontAwesomeIcon icon={faLock} />
        </Box>
        <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.4 }}>
          Buyer Access to Blueflame AI
        </Typography>
      </Stack>

      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.5 }}>
        Give buyers in your project access to Blueflame AI — at no extra cost to you.
      </Typography>

      {/* Value props */}
      <Stack spacing={0.625} sx={{ mb: 2 }}>
        {VALUE_PROPS.map(vp => (
          <Stack key={vp} direction="row" alignItems="flex-start" spacing={0.75}>
            <Box sx={{ fontSize: 11, color: 'text.secondary', display: 'flex', mt: '2px', flexShrink: 0 }}>
              <FontAwesomeIcon icon={faCheck} />
            </Box>
            <Typography variant="caption" component="span" sx={{ color: 'text.primary', lineHeight: 1.5 }}>
              {vp}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Box>
        <Button
          variant="contained"
          size="small"
          onClick={onEnable}
          sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
        >
          Enable Buyer Access
        </Button>
      </Box>
    </Paper>
  );
}

// ── Buyer Access card: ENABLED ────────────────────────────────────────────────

function BuyerAccessEnabledCard({ onResetDemo }: { onResetDemo: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.5 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ fontSize: 13, color: 'success.main', display: 'flex' }}>
            <FontAwesomeIcon icon={faCircleCheck} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.4 }}>
            Buyer Access
          </Typography>
        </Stack>
        <Chip
          label="Enabled"
          size="small"
          sx={{
            height: 20,
            fontSize: '0.68rem',
            fontWeight: 600,
            color: 'success.main',
            bgcolor: 'transparent',
            border: '1px solid',
            borderColor: 'success.main',
            borderRadius: '4px',
            flexShrink: 0,
          }}
        />
      </Stack>

      <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.5 }}>
        Buyers in this project can use Blueflame AI to review dataroom content and ask more informed questions. Documents remain in your secured Datasite dataroom.
      </Typography>

      {/* Cannot-disable notice */}
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.5 }}>
        <Box sx={{ fontSize: 11, color: 'text.disabled', display: 'flex', flexShrink: 0 }}>
          <FontAwesomeIcon icon={faShieldCheck} />
        </Box>
        <Typography variant="caption" component="span" sx={{ color: 'text.disabled', lineHeight: 1.5 }}>
          This setting cannot be turned off.
        </Typography>
      </Stack>

      {/* Demo reset — prototype helper only */}
      <Box sx={{ mt: 'auto' }}>
        <Typography
          variant="caption"
          component="span"
          onClick={onResetDemo}
          sx={{
            color: 'text.disabled',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontSize: '0.65rem',
            '&:hover': { color: 'text.secondary' },
          }}
        >
          ↺ reset demo
        </Typography>
      </Box>
    </Paper>
  );
}

// ── Confirmation dialog ───────────────────────────────────────────────────────

interface ConfirmEnableDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function ConfirmEnableDialog({ open, onCancel, onConfirm }: ConfirmEnableDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        Enable Buyer Access?
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
          This cannot be undone. Once enabled, buyer access cannot be turned off for this project.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          variant="outlined"
          size="small"
          onClick={onCancel}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={onConfirm}
          sx={{ textTransform: 'none', fontWeight: 700 }}
        >
          Yes, Enable Buyer Access
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function SellerTogglePage() {
  const [mobileEnabled, setMobileEnabled] = useState(true);
  const [emailAlertsOn, setEmailAlertsOn] = useState(false);
  const [permEnabled,   setPermEnabled]   = useState(false);
  const [confirmOpen,   setConfirmOpen]   = useState(false);

  return (
    <DatasitePrototypeShell
      navItems={SETTINGS_NAV}
      productName="Diligence"
      projectName="Project Lighthouse"
      user={{ name: 'Sam Healy', initials: 'SH' }}
    >
      <Box sx={{ overflow: 'auto', height: '100%' }}>
        <Box sx={{ px: { xs: 3, md: 5 }, py: 4, maxWidth: 1100, mx: 'auto' }}>

          {/* ── Project header ─────────────────────────────────────────────── */}
          <Box sx={{ mb: 3.5 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Project Lighthouse
              </Typography>
              <Box sx={{ fontSize: 14, color: 'text.disabled', display: 'flex', cursor: 'pointer' }}>
                <FontAwesomeIcon icon={faPen} />
              </Box>
            </Stack>
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', mb: 0.25 }}>
              Name last updated on 04/12/2026 at 09:14 by Sam Healy
            </Typography>
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled', mb: 0.25 }}>
              Project Launched: 01/08/2026 by Sam Healy
            </Typography>
            <Typography variant="caption" component="p" sx={{ color: 'text.disabled' }}>
              Project ID: 64cab936b70fea2ec6369850
            </Typography>
          </Box>

          {/* ── Phase ──────────────────────────────────────────────────────── */}
          <Paper
            variant="outlined"
            sx={{
              px: 3, py: 2, mb: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body2">
                Phase: <Box component="span" sx={{ fontWeight: 700 }}>Active</Box>
              </Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.25 }}>
                This project is open to reviewers.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <Button variant="outlined" size="small" sx={{ textTransform: 'none', fontWeight: 500, fontSize: '0.8125rem' }}>
                Lock Content/Freeze Project
              </Button>
              <Button variant="contained" size="small" sx={{ textTransform: 'none', fontWeight: 500, fontSize: '0.8125rem' }}>
                Begin Project Closure
              </Button>
            </Stack>
          </Paper>

          {/* ── Security ───────────────────────────────────────────────────── */}
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Security</Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
              mb: 4,
            }}
          >
            <ToggleCard
              title="Mobile"
              subtitle="Allow project access on our mobile app"
              description="Manage your deal on any device. Admins can manage reviewers, scan documents, update disclaimers, and more."
              checked={mobileEnabled}
              onChange={setMobileEnabled}
            />

            {/* ── Buyer Access to Blueflame AI ───────────────────────────── */}
            {permEnabled ? (
              <BuyerAccessEnabledCard onResetDemo={() => setPermEnabled(false)} />
            ) : (
              <BuyerAccessUpsellCard onEnable={() => setConfirmOpen(true)} />
            )}

            <GearCard
              title="Multi-factor Authentication"
              subtitle="Status: Off"
              description="Extra security for your project. This will add a mandatory authentication step for every user accessing this project."
            />
            <GearCard
              title="Disclaimer"
              subtitle="Display frequency: First login"
              description="Customize the disclaimer text and display frequency for reviewers when they first access your project."
            />
            <GearCard
              title="Default Permissions"
              subtitle="Moving files: Maintain permissions · Adding files: Inherit permissions"
              description="Customize default permissions when adding or moving existing files."
            />
            <GearCard
              title="Watermark"
              subtitle="Status: On"
              description="Display and customize watermark text for document reviewers."
            />
          </Box>

          <Divider sx={{ mb: 4 }} />

          {/* ── Communications ─────────────────────────────────────────────── */}
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Communications</Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
              mb: 4,
            }}
          >
            <ToggleCard
              title="Email Alerts"
              subtitle="No alerts set for new docs"
              description="Turning this off will disable email notifications to all users in this project. Alerts sent from service@datasite.com."
              checked={emailAlertsOn}
              onChange={setEmailAlertsOn}
            />
            <GearCard
              title="Inbox"
              subtitle="Allowed: Active, registered users"
              description="Easily allow specific users to upload documents directly to the project by copying this inbox email address."
            />
            <GearCard
              title="Custom Branding"
              subtitle="Branding: Standard Datasite branding"
              description="Customize the project logo to add company branding."
            />
          </Box>

          <Divider sx={{ mb: 4 }} />

          {/* ── Project Setup ──────────────────────────────────────────────── */}
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Project Setup</Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
              mb: 6,
            }}
          >
            <GearCard
              title="Guided Setup"
              subtitle="Copy templates into project"
              description="Easily copy personally saved, or Datasite best-practice templates for filerooms and trackers."
            />
            <GearCard
              title="Copy From a Project"
              subtitle="Copy elements into project"
              description="Easily copy filerooms, trackers, users, and roles from other active projects."
            />
          </Box>

        </Box>
      </Box>

      {/* ── Confirmation dialog ─────────────────────────────────────────────── */}
      <ConfirmEnableDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setPermEnabled(true);
          setConfirmOpen(false);
        }}
      />
    </DatasitePrototypeShell>
  );
}
