import { faAngleLeft } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Divider,
  Paper,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { HaloSelect } from '~/theme/halo/components/HaloSelect';
import { HaloTextField } from '~/theme/halo/components/HaloTextField';
import { AppLogo } from './shared/AppLogo';
import type { App } from './AppsListPage';

interface Props {
  onBack: () => void;
  isPartnership?: boolean;
  app?: App;
}

export function AppEditPage({ onBack, isPartnership = false, app }: Props) {
  const [tab, setTab] = useState(0);

  const tabs = isPartnership
    ? ['Partnership Profile', 'Visual Assets', 'Services & Benefits', 'Contact Info']
    : ['Basic Information', 'App Functionality', 'Company Information', 'Data, Security & Privacy'];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
      <Box sx={{ px: 3, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Button size="small" variant="text" color="inherit" startIcon={<FontAwesomeIcon icon={faAngleLeft} />}
          onClick={onBack} sx={{ color: 'text.secondary', mb: 1, px: 0, minWidth: 0 }}>
          Back to {isPartnership ? 'Partnerships' : 'Apps'}
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 500, flex: 1 }}>
            {isPartnership ? 'Deloitte LLP' : (app?.name ?? 'Watermarking')}
          </Typography>
          <Button variant="outlined" size="small" onClick={onBack}>Cancel</Button>
          <Button variant="contained" size="small">Submit for Approval</Button>
        </Box>
      </Box>

      {/* Tab bar */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
          {tabs.map((label) => (
            <Tab key={label} label={label} sx={{ textTransform: 'none', fontSize: 14 }} />
          ))}
        </Tabs>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        {tab === 0 && (isPartnership ? <PartnershipProfileTab /> : <BasicInfoTab app={app} />)}
        {tab === 1 && (isPartnership ? <VisualAssetsTab isPartnership /> : <VisualAssetsTab app={app} />)}
        {tab === 2 && (isPartnership ? <ServicesTab /> : <CompanyInfoTab />)}
        {tab === 3 && (isPartnership ? <ContactInfoTab /> : <DataSecurityTab />)}
      </Box>
    </Box>
  );
}

function FormCard({ children }: { children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
      {children}
    </Paper>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>{children}</Typography>;
}

function SectionSub({ children }: { children: ReactNode }) {
  return <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{children}</Typography>;
}

function BasicInfoTab({ app }: { app?: App }) {
  const [category, setCategory] = useState(app?.category ?? 'Efficiency & Productivity');
  const [status, setStatus] = useState(app?.status === 'featured' ? 'published' : (app?.status ?? 'published'));
  const [phase, setPhase] = useState(app?.phase?.toLowerCase() ?? 'production');

  return (
    <>
      <FormCard>
        <SectionTitle>App Info</SectionTitle>
        <SectionSub>Provide essential information about your app</SectionSub>
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <HaloTextField label="Name *" defaultValue={app?.name ?? 'Watermarking'} fullWidth />
          <HaloSelect
            label="App Category *"
            value={category}
            onChange={(v) => setCategory(String(v))}
            options={[
              { value: 'Efficiency & Productivity', label: 'Efficiency & Productivity' },
              { value: 'Analytics', label: 'Analytics' },
              { value: 'Integration', label: 'Integration' },
              { value: 'Data Room', label: 'Data Room' },
              { value: 'Security', label: 'Security' },
            ]}
            fullWidth
          />
        </Box>
        <HaloTextField
          label="Description *"
          multiline
          minRows={3}
          defaultValue="Datasite Watermarking enables deal teams to apply dynamic, recipient-specific watermarks across all documents in a data room."
          fullWidth
          sx={{ mb: 2 }}
        />
        <HaloTextField
          label="Tagline *"
          defaultValue="Dynamic watermarking for every document, every recipient"
          characterCount
          maxLength={100}
          fullWidth
        />
      </FormCard>

      <FormCard>
        <SectionTitle>App Status &amp; Release</SectionTitle>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <HaloSelect
            label="Status"
            value={status}
            onChange={(v) => setStatus(String(v))}
            options={[
              { value: 'published', label: 'Published' },
              { value: 'draft', label: 'Draft' },
              { value: 'archived', label: 'Archived' },
            ]}
            sx={{ minWidth: 160 }}
          />
          <HaloSelect
            label="Release Phase"
            value={phase}
            onChange={(v) => setPhase(String(v))}
            options={[
              { value: 'production', label: 'Production' },
              { value: 'preproduction', label: 'Preproduction' },
              { value: 'alpha', label: 'Alpha' },
              { value: 'beta', label: 'Beta' },
            ]}
            sx={{ minWidth: 160 }}
          />
        </Box>
      </FormCard>
    </>
  );
}

function VisualAssetsTab({ isPartnership = false, app }: { isPartnership?: boolean; app?: App }) {
  return (
    <FormCard>
      <SectionTitle>{isPartnership ? 'Company Logo' : 'App Icon'} *</SectionTitle>
      <SectionSub>PNG or SVG · {isPartnership ? '512×512px' : '72×72px'} recommended · Max 5MB</SectionSub>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <AppLogo initials={isPartnership ? 'DL' : (app?.initials ?? 'WM')} color={app?.color ?? 'blue'} size={56} />
        <Button variant="outlined" size="small">Replace {isPartnership ? 'Logo' : 'Icon'}</Button>
      </Box>
      <Divider sx={{ mb: 2 }} />
      <SectionTitle>{isPartnership ? 'Cover Images' : 'App Images & Video'} *</SectionTitle>
      <SectionSub>JPG, PNG · 1280×720 recommended · Max 5MB each</SectionSub>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button variant="outlined" size="small">Upload Images</Button>
        {!isPartnership && <Button variant="outlined" size="small">Upload Video</Button>}
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        {['Preview 1', 'Preview 2', isPartnership ? 'Preview 3' : 'Video'].map((label) => (
          <Box key={label} sx={{ width: 130, height: 80, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
          </Box>
        ))}
      </Box>
    </FormCard>
  );
}

function CompanyInfoTab() {
  return (
    <FormCard>
      <SectionTitle>Company Information</SectionTitle>
      <SectionSub>Details about the company that built this app</SectionSub>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Company Name *" defaultValue="Datasite" fullWidth />
        <HaloTextField label="Website *" defaultValue="https://www.datasite.com" fullWidth />
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Support Email *" defaultValue="support@datasite.com" fullWidth />
        <HaloTextField label="Support Phone" defaultValue="+1 (888) 336-8744" fullWidth />
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <HaloTextField label="Headquarters" defaultValue="Minneapolis, MN" fullWidth />
        <HaloTextField label="Year Founded" defaultValue="1968" fullWidth />
      </Box>
    </FormCard>
  );
}

function DataSecurityTab() {
  const [retention, setRetention] = useState('1 year');
  const [gdpr, setGdpr] = useState('Yes');

  return (
    <FormCard>
      <SectionTitle>Data &amp; Privacy</SectionTitle>
      <SectionSub>Describe how this app handles user data</SectionSub>
      <HaloTextField
        label="Data Processing Activities *"
        multiline
        minRows={2}
        defaultValue="Document watermarking, User activity logging, Anonymized usage analytics"
        fullWidth
        sx={{ mb: 2 }}
      />
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloSelect
          label="Data Retention Period *"
          value={retention}
          onChange={(v) => setRetention(String(v))}
          options={[
            { value: '30 days', label: '30 days' },
            { value: '90 days', label: '90 days' },
            { value: '1 year', label: '1 year' },
            { value: '3 years', label: '3 years' },
          ]}
          fullWidth
        />
        <HaloTextField label="Data Storage Location *" defaultValue="US-EAST (AWS)" fullWidth />
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloSelect
          label="GDPR Compliant *"
          value={gdpr}
          onChange={(v) => setGdpr(String(v))}
          options={[
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ]}
          fullWidth
        />
        <HaloTextField label="Security Certifications" defaultValue="SOC 2 Type II, ISO 27001" fullWidth />
      </Box>
      <HaloTextField label="Privacy Policy URL *" defaultValue="https://datasite.com/privacy" fullWidth sx={{ mb: 2 }} />
      <HaloTextField label="Terms of Service URL *" defaultValue="https://datasite.com/terms" fullWidth />
    </FormCard>
  );
}

function PartnershipProfileTab() {
  const [tier, setTier] = useState('Strategic');

  return (
    <FormCard>
      <SectionTitle>Partnership Profile</SectionTitle>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Company Name *" defaultValue="Deloitte LLP" fullWidth />
        <HaloSelect
          label="Tier *"
          value={tier}
          onChange={(v) => setTier(String(v))}
          options={[
            { value: 'Listed', label: 'Listed' },
            { value: 'Preferred', label: 'Preferred' },
            { value: 'Strategic', label: 'Strategic' },
          ]}
          fullWidth
        />
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Category" defaultValue="Advisory" fullWidth />
        <HaloTextField label="Tagline" defaultValue="Global professional services leader for M&A advisory" fullWidth />
      </Box>
      <HaloTextField
        label="Description *"
        multiline
        minRows={3}
        defaultValue="Deloitte LLP is a leading global professional services firm providing audit, advisory, tax, and consulting services. A strategic integration partner for enterprise M&A advisory workflows on Datasite."
        fullWidth
        sx={{ mb: 2 }}
      />
      <Box sx={{ display: 'flex', gap: 2 }}>
        <HaloTextField label="Primary CTA Label" defaultValue="Visit Website" fullWidth />
        <HaloTextField label="Secondary CTA Label" defaultValue="Contact Deloitte" fullWidth />
      </Box>
    </FormCard>
  );
}

function ServicesTab() {
  return (
    <FormCard>
      <SectionTitle>Services</SectionTitle>
      <SectionSub>List the services this partner provides</SectionSub>
      {['Buy-Side M&A Advisory', 'Sell-Side M&A Advisory', 'Restructuring Advisory', 'Capital Markets Advisory'].map((s, i) => (
        <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-end' }}>
          <HaloTextField defaultValue={s} fullWidth />
          <Button variant="outlined" size="small" color="error" sx={{ mb: '2px' }}>Remove</Button>
        </Box>
      ))}
      <Button variant="outlined" size="small" sx={{ mt: 1 }}>+ Add Service</Button>
    </FormCard>
  );
}

function ContactInfoTab() {
  return (
    <FormCard>
      <SectionTitle>Public Contact</SectionTitle>
      <SectionSub>Displayed on the partnership listing</SectionSub>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Contact Name" defaultValue="Partnerships Team" fullWidth />
        <HaloTextField label="Email Address" defaultValue="partnerships@deloitte.com" fullWidth />
      </Box>
      <Divider sx={{ my: 2 }} />
      <SectionTitle>Internal Contact</SectionTitle>
      <SectionSub>Used by Datasite to manage the partnership. Not displayed publicly.</SectionSub>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <HaloTextField label="Contact Name *" defaultValue="Marie Dupont" fullWidth />
        <HaloTextField label="Email Address *" defaultValue="m.dupont@deloitte.com" fullWidth />
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <HaloTextField label="Job Title" defaultValue="Managing Director" fullWidth />
        <HaloTextField label="Phone Number *" defaultValue="+1 (212) 489-1600" fullWidth />
      </Box>
    </FormCard>
  );
}
