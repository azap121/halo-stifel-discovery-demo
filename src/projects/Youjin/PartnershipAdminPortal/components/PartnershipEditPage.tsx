import { faAngleLeft, faTrash } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Box,
  Button,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { HaloSelect, type HaloSelectOption } from '~/theme/halo/components/HaloSelect';
import { HaloTextField } from '~/theme/halo/components/HaloTextField';
import { AppLogo } from './shared/AppLogo';
import type { Partner } from './PartnershipsListPage';

interface Props {
  onBack: () => void;
  partner?: Partner;
}

const TIER_OPTIONS: HaloSelectOption[] = [
  { value: 'Listed', label: 'Listed' },
  { value: 'Preferred', label: 'Preferred' },
  { value: 'Strategic', label: 'Strategic' },
];

const CTA_LABEL_OPTIONS: HaloSelectOption[] = [
  { value: 'Contact Us', label: 'Contact Us' },
  { value: 'Start Free Trial', label: 'Start Free Trial' },
  { value: 'Request a Demo', label: 'Request a Demo' },
  { value: 'Book a Demo', label: 'Book a Demo' },
  { value: 'Get Started', label: 'Get Started' },
  { value: 'Learn More', label: 'Learn More' },
  { value: 'View Website', label: 'View Website' },
  { value: 'Sign Up', label: 'Sign Up' },
];

const COUNTRY_CODE_OPTIONS: HaloSelectOption[] = [
  'US +1 – United States', 'CA +1 – Canada', 'GB +44 – United Kingdom',
  'AU +61 – Australia', 'DE +49 – Germany', 'FR +33 – France',
  'JP +81 – Japan', 'CN +86 – China', 'IN +91 – India',
  'BR +55 – Brazil', 'MX +52 – Mexico', 'ES +34 – Spain',
  'IT +39 – Italy', 'NL +31 – Netherlands', 'SE +46 – Sweden',
  'NO +47 – Norway', 'DK +45 – Denmark', 'FI +358 – Finland',
  'CH +41 – Switzerland', 'BE +32 – Belgium', 'AT +43 – Austria',
  'PL +48 – Poland', 'PT +351 – Portugal', 'IE +353 – Ireland',
  'SG +65 – Singapore', 'HK +852 – Hong Kong', 'KR +82 – South Korea',
  'NZ +64 – New Zealand', 'ZA +27 – South Africa', 'AE +971 – UAE',
].map((cc) => ({ value: cc, label: cc }));

function FormCard({ children }: { children: React.ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 2, borderRadius: 2 }}>
      {children}
    </Paper>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>{children}</Typography>;
}

function SectionSub({ children }: { children: React.ReactNode }) {
  return <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{children}</Typography>;
}

// Pre-filled Deloitte data
const INITIAL_FIELDS: Record<string, string> = {
  name: 'Deloitte LLP',
  tier: 'Strategic',
  description:
    'Deloitte LLP is a leading global professional services firm providing audit, advisory, tax, and consulting services. A strategic integration partner for enterprise M&A advisory workflows on Datasite.',
  tagline: 'Global professional services leader for M&A advisory',
  website: 'https://www.deloitte.com',
  publicEmail: 'partnerships@deloitte.com',
  publicCountryCode: 'US +1 – United States',
  publicPhone: '(212) 489-1600',
  ctaLabel: 'Contact Us',
  ctaUrl: 'https://www.deloitte.com/contact',
  internalName: 'Mark Chen',
  internalEmail: 'mark.chen@deloitte.com',
  internalJobTitle: 'Head of Partnerships',
  internalCountryCode: 'US +1 – United States',
  internalPhone: '(212) 489-1601',
  metaTitle: '',
  metaDesc: '',
};

const INITIAL_SERVICES = [
  'M&A Advisory',
  'Financial Due Diligence',
  'Transaction Services',
  'Restructuring & Turnaround',
];

const INITIAL_BENEFITS = [
  "Access to Deloitte's global M&A advisory network",
  'Integrated financial due diligence workflows',
  'Dedicated deal support and transaction management',
  'Compliance and regulatory expertise across 150+ countries',
];

const INITIAL_FAQS = [
  {
    q: 'How does the Deloitte integration work with Datasite?',
    a: "The integration connects Datasite's data room with Deloitte's advisory workflows, enabling seamless document sharing and real-time collaboration during M&A transactions.",
  },
];

export function PartnershipEditPage({ onBack, partner }: Props) {
  const [fields, setFields] = useState<Record<string, string>>(() => ({
    ...INITIAL_FIELDS,
    ...(partner ? { name: partner.name, tier: partner.tier } : {}),
  }));
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [benefits, setBenefits] = useState(INITIAL_BENEFITS);
  const [faqs, setFaqs] = useState(INITIAL_FAQS);
  const logoInitials = partner?.initials ?? 'DL';
  const logoColor = partner?.color ?? 'blue';

  const setField = (id: string) => (value: string) =>
    setFields((prev) => ({ ...prev, [id]: value }));

  const setSelectField = (id: string) => (value: string | number) =>
    setFields((prev) => ({ ...prev, [id]: String(value) }));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
      <Box
        sx={{
          px: 3,
          pt: 2,
          pb: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0,
        }}
      >
        <Button
          size="small"
          variant="text"
          color="inherit"
          startIcon={<FontAwesomeIcon icon={faAngleLeft} />}
          onClick={onBack}
          sx={{ color: 'text.secondary', mb: 1, px: 0, minWidth: 0 }}
        >
          Back to Partnerships
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 500, flex: 1 }}>
            {partner?.name ?? 'Deloitte LLP'}
          </Typography>
          <Button variant="outlined" size="small" onClick={onBack}>
            Cancel
          </Button>
          <Button variant="contained" size="small" onClick={onBack}>
            Save Changes
          </Button>
        </Box>
      </Box>

      {/* Scrollable content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>

        {/* Card 1: Partnership Info */}
        <FormCard>
          <SectionTitle>Partnership Info</SectionTitle>
          <SectionSub>Provide essential information about the partner</SectionSub>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <HaloTextField
              label="Name *"
              value={fields['name']}
              onChange={setField('name')}
              fullWidth
            />
            <HaloSelect
              label="Tier"
              value={fields['tier']}
              onChange={setSelectField('tier')}
              options={TIER_OPTIONS}
              sx={{ flex: 1 }}
            />
          </Box>
          <Box sx={{ mb: 2 }}>
            <HaloTextField
              label="Description *"
              value={fields['description']}
              onChange={setField('description')}
              multiline
              minRows={3}
              fullWidth
            />
          </Box>
          <HaloTextField
            label="Tagline *"
            value={fields['tagline']}
            onChange={setField('tagline')}
            characterCount
            maxLength={100}
            fullWidth
          />
        </FormCard>

        {/* Card 2: Visual Assets */}
        <FormCard>
          <SectionTitle>Visual Assets</SectionTitle>
          <SectionSub>Upload visual assets for the partnership listing</SectionSub>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Company Logo *
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Format: JPG, PNG, SVG · Max file size: 5MB · Recommended dimensions: 72×72px
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <AppLogo initials={logoInitials} color={logoColor} size={56} />
            <Button variant="outlined" size="small">
              Replace Logo
            </Button>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Images
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Format: JPG, PNG, SVG · Recommended dimensions: 1280×720
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Button variant="outlined" size="small">
              Upload Images
            </Button>
            <Button variant="outlined" size="small">
              Add Video
            </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            {['Preview 1', 'Preview 2', 'Preview 3'].map((label) => (
              <Box
                key={label}
                sx={{
                  width: 130,
                  height: 80,
                  bgcolor: 'action.hover',
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {label}
                </Typography>
              </Box>
            ))}
          </Box>
        </FormCard>

        {/* Card 3: Services */}
        <FormCard>
          <SectionTitle>Services</SectionTitle>
          <SectionSub>List up to 5 key services this partner provides.</SectionSub>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
            {services.map((val, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                <HaloTextField
                  label={`Service #${i + 1}`}
                  value={val}
                  onChange={(value) => {
                    const next = [...services];
                    next[i] = value;
                    setServices(next);
                  }}
                  fullWidth
                />
                <Box sx={{ mb: '2px' }}>
                  <Button
                    size="small"
                    variant="text"
                    color="error"
                    sx={{ minWidth: 0, px: 1 }}
                    onClick={() => setServices(services.filter((_, j) => j !== i))}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
          {services.length < 5 && (
            <Button
              variant="outlined"
              size="small"
              sx={{ mt: 2 }}
              onClick={() => setServices([...services, ''])}
            >
              + Add Service
            </Button>
          )}
        </FormCard>

        {/* Card 4: Key Benefits */}
        <FormCard>
          <SectionTitle>Key Benefits</SectionTitle>
          <SectionSub>List up to 5 key benefits for Datasite users.</SectionSub>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
            {benefits.map((val, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                <HaloTextField
                  label={`Key Benefit #${i + 1}`}
                  value={val}
                  onChange={(value) => {
                    const next = [...benefits];
                    next[i] = value;
                    setBenefits(next);
                  }}
                  fullWidth
                />
                <Box sx={{ mb: '2px' }}>
                  <Button
                    size="small"
                    variant="text"
                    color="error"
                    sx={{ minWidth: 0, px: 1 }}
                    onClick={() => setBenefits(benefits.filter((_, j) => j !== i))}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
          {benefits.length < 5 && (
            <Button
              variant="outlined"
              size="small"
              sx={{ mt: 2 }}
              onClick={() => setBenefits([...benefits, ''])}
            >
              + Add Key Benefit
            </Button>
          )}
        </FormCard>

        {/* Card 5: FAQ */}
        <FormCard>
          <SectionTitle>Frequently Asked Questions (FAQ)</SectionTitle>
          <SectionSub>Add up to 10 common questions and answers about the partner.</SectionSub>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {faqs.map((faq, i) => (
              <Box key={i}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    FAQ #{i + 1}
                  </Typography>
                  <Box sx={{ visibility: faqs.length > 1 ? 'visible' : 'hidden' }}>
                    <Button
                      size="small"
                      variant="text"
                      color="error"
                      sx={{ minWidth: 0, px: 1 }}
                      onClick={() => setFaqs(faqs.filter((_, j) => j !== i))}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </Box>
                </Box>
                <HaloTextField
                  label="Question"
                  value={faq.q}
                  onChange={(value) => {
                    const next = [...faqs];
                    next[i] = { ...next[i], q: value };
                    setFaqs(next);
                  }}
                  fullWidth
                  sx={{ mb: 1.5 }}
                />
                <HaloTextField
                  label="Answer"
                  value={faq.a}
                  onChange={(value) => {
                    const next = [...faqs];
                    next[i] = { ...next[i], a: value };
                    setFaqs(next);
                  }}
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Box>
            ))}
          </Box>
          {faqs.length < 10 && (
            <Button
              variant="outlined"
              size="small"
              sx={{ mt: 2 }}
              onClick={() => setFaqs([...faqs, { q: '', a: '' }])}
            >
              + Add FAQ
            </Button>
          )}
        </FormCard>

        {/* Card 6: Contact Partnership Info (public) */}
        <FormCard>
          <SectionTitle>Contact Partnership Info</SectionTitle>
          <SectionSub>
            Provide contact details for users who want to reach out to this partner directly.
          </SectionSub>
          <Box sx={{ mb: 2 }}>
            <HaloTextField
              label="Partnership Website *"
              value={fields['website']}
              onChange={setField('website')}
              fullWidth
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <HaloTextField
              label="Email Address"
              value={fields['publicEmail']}
              onChange={setField('publicEmail')}
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 1.5, flex: 1, alignItems: 'flex-end' }}>
              <HaloSelect
                label="Country Code"
                value={fields['publicCountryCode']}
                onChange={setSelectField('publicCountryCode')}
                options={COUNTRY_CODE_OPTIONS}
                sx={{ flex: '0 0 200px' }}
              />
              <HaloTextField
                label="Phone Number"
                value={fields['publicPhone']}
                onChange={setField('publicPhone')}
                fullWidth
              />
            </Box>
          </Box>
          <Box sx={{ mb: 2 }}>
            <HaloSelect
              label="Call-to-Action Label *"
              value={fields['ctaLabel']}
              onChange={setSelectField('ctaLabel')}
              options={CTA_LABEL_OPTIONS}
              fullWidth
            />
          </Box>
          <HaloTextField
            label="Call-to-Action URL *"
            value={fields['ctaUrl']}
            onChange={setField('ctaUrl')}
            helperText="Opens in a new tab when users click the call-to-action."
            fullWidth
          />
        </FormCard>

        {/* Card 7: Internal Contact Info */}
        <FormCard>
          <SectionTitle>Internal Contact Info</SectionTitle>
          <SectionSub>
            Used by Datasite to manage the partnership. Not displayed on the listing.
          </SectionSub>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <HaloTextField
              label="Contact Name *"
              value={fields['internalName']}
              onChange={setField('internalName')}
              fullWidth
            />
            <HaloTextField
              label="Email Address *"
              value={fields['internalEmail']}
              onChange={setField('internalEmail')}
              fullWidth
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <HaloTextField
              label="Job Title"
              value={fields['internalJobTitle']}
              onChange={setField('internalJobTitle')}
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 1.5, flex: 1, alignItems: 'flex-end' }}>
              <HaloSelect
                label="Country Code *"
                value={fields['internalCountryCode']}
                onChange={setSelectField('internalCountryCode')}
                options={COUNTRY_CODE_OPTIONS}
                sx={{ flex: '0 0 200px' }}
              />
              <HaloTextField
                label="Phone Number *"
                value={fields['internalPhone']}
                onChange={setField('internalPhone')}
                fullWidth
              />
            </Box>
          </Box>
        </FormCard>

        {/* Card 8: SEO */}
        <FormCard>
          <SectionTitle>SEO</SectionTitle>
          <SectionSub>
            Customize how this partner's listing appears in search engine results.
          </SectionSub>
          <HaloTextField
            label="Meta Title"
            value={fields['metaTitle']}
            onChange={setField('metaTitle')}
            placeholder="Enter meta title"
            characterCount
            maxLength={60}
            fullWidth
            sx={{ mb: 2 }}
          />
          <HaloTextField
            label="Meta Description"
            value={fields['metaDesc']}
            onChange={setField('metaDesc')}
            placeholder="Enter meta description"
            multiline
            minRows={3}
            characterCount
            maxLength={160}
            fullWidth
          />
        </FormCard>

        {/* Footer actions */}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, pb: 2 }}>
          <Button variant="outlined" size="small" onClick={onBack}>
            Cancel
          </Button>
          <Button variant="contained" size="small" onClick={onBack}>
            Save Changes
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
