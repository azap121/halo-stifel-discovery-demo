import {
  faBell,
  faCircleUser,
  faPen,
  faShieldHalved,
} from '@fortawesome/pro-light-svg-icons';
import {
  faBell as faBellSolid,
  faCircleUser as faCircleUserSolid,
  faShieldHalved as faShieldHalvedSolid,
} from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Avatar,
  Box,
  DialogActions,
  DialogContent,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import {
  HaloButton,
  HaloDialog,
  HaloSelect,
  HaloSwitch,
  HaloTextField,
} from '~/theme/halo/components';

type SettingsSection = 'profile' | 'security' | 'notifications';

interface ProfileSettingsProps {
  user: { name: string; initials?: string; avatarUrl?: string };
}

const sidebarNavItems: {
  id: SettingsSection;
  label: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
}[] = [
  {
    id: 'profile',
    label: 'Profile',
    icon: <FontAwesomeIcon icon={faCircleUser} />,
    activeIcon: <FontAwesomeIcon icon={faCircleUserSolid} />,
  },
  {
    id: 'security',
    label: 'Security',
    icon: <FontAwesomeIcon icon={faShieldHalved} />,
    activeIcon: <FontAwesomeIcon icon={faShieldHalvedSolid} />,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <FontAwesomeIcon icon={faBell} />,
    activeIcon: <FontAwesomeIcon icon={faBellSolid} />,
  },
];

export function ProfileSettings({ user }: ProfileSettingsProps) {
  const [section, setSection] = useState<SettingsSection>('profile');
  const initials = user.initials ?? user.name.slice(0, 2).toUpperCase();

  return (
    <Box sx={{ display: 'flex', height: '100%', minHeight: 0 }}>
      {/* ── Left drawer ── */}
      <Box
        sx={{
          width: 300,
          flexShrink: 0,
          borderRight: '1px solid rgba(31, 34, 39, 0.12)',
          px: '8px',
          py: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>

        {/* Avatar + identity */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <Box sx={{ position: 'relative', width: 90, height: 90 }}>
            <Avatar
              src={user.avatarUrl}
              sx={{
                width: 90,
                height: 90,
                border: '1px solid',
                borderColor: 'background.paper',
                fontSize: 28,
              }}>
              {!user.avatarUrl && initials}
            </Avatar>
            <Box
              component="button"
              type="button"
              sx={{
                position: 'absolute',
                left: 66,
                top: 66,
                width: 24,
                height: 24,
                borderRadius: '15px',
                bgcolor: 'background.paper',
                border: 'none',
                p: '7px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0px 2px 1px -1px rgba(0,0,0,0.20), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)',
                '&:hover': { bgcolor: 'action.hover' },
              }}>
              <Box sx={{ width: 12, height: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FontAwesomeIcon icon={faPen} style={{ fontSize: 10 }} />
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', width: '100%' }}>
            <Typography variant="h6" sx={{ textAlign: 'center' }}>
              {user.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              d.samuels@acmecorp.com
            </Typography>
          </Box>
        </Box>

        {/* Settings nav */}
        <Box sx={{ bgcolor: '#fafaf7', borderRadius: '8px', px: '8px', pb: '8px' }}>
          <Box sx={{ px: '6px', py: '8px' }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, lineHeight: 1.57, letterSpacing: '0.1px', color: 'text.secondary' }}>
              Settings
            </Typography>
          </Box>
          <Stack gap="2px">
            {sidebarNavItems.map((item) => {
              const active = section === item.id;
              return (
                <Stack
                  key={item.id}
                  component="button"
                  type="button"
                  direction="row"
                  alignItems="center"
                  gap="8px"
                  onClick={() => setSection(item.id)}
                  sx={{
                    px: '8px',
                    py: '4px',
                    border: 'none',
                    borderRadius: '8px',
                    bgcolor: active ? 'action.selected' : 'transparent',
                    cursor: 'pointer',
                    color: 'text.primary',
                    WebkitAppearance: 'none',
                    minHeight: 36,
                    '&:hover': { bgcolor: active ? 'action.focus' : 'action.hover' },
                  }}>
                  <Box sx={{ width: 20, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {active ? item.activeIcon : item.icon}
                  </Box>
                  <Typography variant="body2">{item.label}</Typography>
                </Stack>
              );
            })}
          </Stack>
        </Box>
      </Box>

      {/* ── Main content ── */}
      <Box sx={{ flex: 1, overflow: 'auto', px: '40px', py: '32px' }}>
        {section === 'profile' && <ProfileContent />}
        {section === 'security' && <SecurityContent />}
        {section === 'notifications' && (
          <Typography variant="h6">Notifications</Typography>
        )}
      </Box>
    </Box>
  );
}

// ── Profile section ───────────────────────────────────────────────────────────

function ProfileContent() {
  return (
    <>
      <Typography variant="h6" sx={{ mb: '24px' }}>Profile</Typography>
      <Stack gap="16px" sx={{ maxWidth: 600 }}>
        <SectionCard title="Personal Info">
          <FormRow>
            <HaloTextField label="First Name*" value="Daniel" />
            <HaloTextField label="Last Name*" value="Samuels" />
          </FormRow>
          <FormRow cols={3}>
            <HaloTextField label="Language*" value="English" />
            <HaloSelect
              label="Country Code"
              value="us"
              options={[
                { value: 'us', label: '🇺🇸 US +1' },
                { value: 'uk', label: '🇬🇧 UK +44' },
                { value: 'ca', label: '🇨🇦 CA +1' },
              ]}
              fullWidth
            />
            <HaloTextField label="Phone" value="651-555-1234" />
          </FormRow>
        </SectionCard>

        <SectionCard title="Company Info">
          <FormRow>
            <HaloTextField label="Company*" value="Acme Corp" />
            <HaloSelect
              label="Organization Type"
              options={[
                { value: 'corp', label: 'Corporation' },
                { value: 'llc', label: 'LLC' },
                { value: 'nonprofit', label: 'Non-profit' },
              ]}
              fullWidth
            />
          </FormRow>
          <FormRow>
            <HaloSelect
              label="Job Role*"
              options={[
                { value: 'designer', label: 'Designer' },
                { value: 'engineer', label: 'Engineer' },
                { value: 'manager', label: 'Manager' },
              ]}
              fullWidth
            />
            <HaloSelect
              label="Job Level*"
              options={[
                { value: 'ic', label: 'Individual Contributor' },
                { value: 'senior', label: 'Senior' },
                { value: 'lead', label: 'Lead' },
                { value: 'director', label: 'Director' },
              ]}
              fullWidth
            />
          </FormRow>
          <HaloSelect
            label="Country*"
            value="us"
            options={[
              { value: 'us', label: '🇺🇸 United States' },
              { value: 'uk', label: '🇬🇧 United Kingdom' },
              { value: 'ca', label: '🇨🇦 Canada' },
            ]}
            fullWidth
          />
          <FormRow>
            <HaloTextField label="Address" />
            <HaloTextField label="Address Line 2" />
          </FormRow>
          <FormRow cols={3}>
            <HaloTextField label="City" />
            <HaloSelect
              label="State"
              options={[
                { value: 'mn', label: 'Minnesota' },
                { value: 'ca', label: 'California' },
                { value: 'ny', label: 'New York' },
              ]}
              fullWidth
            />
            <HaloTextField label="Zip Code" />
          </FormRow>
        </SectionCard>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <HaloButton variant="contained">Save</HaloButton>
        </Box>
      </Stack>
    </>
  );
}

// ── Security section ──────────────────────────────────────────────────────────

function SecurityContent() {
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Typography variant="h6" sx={{ mb: '24px' }}>Security</Typography>
      <Stack gap="16px" sx={{ maxWidth: 600 }}>
        <SectionCard title="Change Password">
          <Typography variant="body2" color="text.secondary">
            Update your password to keep your account secure.
          </Typography>
          <Box>
            <HaloButton variant="outlined" onClick={() => setDialogOpen(true)}>
              Change Password
            </HaloButton>
          </Box>
        </SectionCard>

        <SectionCard title="Multi-Factor Authentication">
          <Typography variant="body2" color="text.secondary">
            Add an extra layer of security. When enabled, you'll be asked to verify your identity each time you sign in.
          </Typography>
          <HaloSwitch
            label="Enable Multi-factor Authentication"
            checked={mfaEnabled}
            onChange={setMfaEnabled}
          />
        </SectionCard>
      </Stack>

      <ChangePasswordDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}

// ── Change Password dialog ────────────────────────────────────────────────────

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <HaloDialog title="Change Password" open={open} onClose={onClose}>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '16px', pt: '8px !important' }}>
        <HaloTextField label="Current Password" type="password" placeholder="Enter current password" />
        <HaloTextField label="New Password" type="password" placeholder="Enter new password" />
        <HaloTextField label="Confirm New Password" type="password" placeholder="Confirm new password" />
      </DialogContent>
      <DialogActions sx={{ px: '24px', pb: '24px', gap: '8px' }}>
        <HaloButton variant="outlined" onClick={onClose}>Cancel</HaloButton>
        <HaloButton variant="contained" onClick={onClose}>Update Password</HaloButton>
      </DialogActions>
    </HaloDialog>
  );
}

// ── Shared helpers ────────────────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        p: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        bgcolor: 'background.paper',
      }}>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function FormRow({ children, cols = 2 }: { children: React.ReactNode; cols?: number }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>
      {children}
    </Box>
  );
}
