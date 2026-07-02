import { faAngleLeft, faTrash } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Divider,
  List,
  ListItem,
  Paper,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { HaloSelect, type HaloSelectOption } from '~/theme/halo/components/HaloSelect';
import { HaloTextField } from '~/theme/halo/components/HaloTextField';

interface Props {
  onBack: () => void;
}

interface FieldError {
  id: string;
  label: string;
}

// [fieldId, label] — all on a single scroll page (no tabs)
const REQUIRED_FIELDS: [string, string][] = [
  ['name', 'Name'],
  ['description', 'Description'],
  ['tagline', 'Tagline'],
  ['website', 'Partnership Website'],
  ['ctaLabel', 'Call-to-Action Label'],
  ['ctaUrl', 'Call-to-Action URL'],
  ['internalName', 'Contact Name'],
  ['internalEmail', 'Email Address'],
  ['internalCountryCode', 'Country Code'],
  ['internalPhone', 'Phone Number'],
];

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

export function AddPartnershipPage({ onBack }: Props) {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [banner, setBanner] = useState<FieldError[]>([]);
  const [services, setServices] = useState(['']);
  const [benefits, setBenefits] = useState(['']);
  const [faqs, setFaqs] = useState([{ q: '', a: '' }]);
  const contentRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const setField = (id: string) => (value: string) => {
    setFields((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) setErrors((prev) => ({ ...prev, [id]: false }));
  };

  const setSelectField = (id: string) => (value: string | number) => {
    setFields((prev) => ({ ...prev, [id]: String(value) }));
    if (errors[id]) setErrors((prev) => ({ ...prev, [id]: false }));
  };

  const jumpToField = (id: string) => {
    const el = fieldRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = el.querySelector('input, textarea, select') as HTMLElement | null;
      input?.focus();
    }
  };

  const handleSubmit = () => {
    const newErrors: Record<string, boolean> = {};
    const newBanner: FieldError[] = [];

    for (const [id, label] of REQUIRED_FIELDS) {
      const val = fields[id] ?? '';
      if (!val.trim()) {
        newErrors[id] = true;
        newBanner.push({ id, label });
      }
    }

    if (!(services[0] ?? '').trim()) {
      newErrors['service0'] = true;
      if (!newBanner.find((e) => e.id === 'service0')) newBanner.push({ id: 'service0', label: 'Service #1' });
    }
    if (!(benefits[0] ?? '').trim()) {
      newErrors['benefit0'] = true;
      if (!newBanner.find((e) => e.id === 'benefit0')) newBanner.push({ id: 'benefit0', label: 'Key Feature #1' });
    }

    setErrors(newErrors);
    setBanner(newBanner);

    if (newBanner.length > 0) {
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    onBack();
  };

  const fref = (id: string) => (el: HTMLDivElement | null) => { fieldRefs.current[id] = el; };

  // Helper for required HaloTextField props
  const fp = (id: string, label: string, required = true) => ({
    label: required ? `${label} *` : label,
    value: fields[id] ?? '',
    onChange: setField(id),
    error: !!errors[id],
    helperText: errors[id] ? 'Required' : undefined,
    fullWidth: true as const,
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
      <Box sx={{ px: 3, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Button size="small" variant="text" color="inherit" startIcon={<FontAwesomeIcon icon={faAngleLeft} />}
          onClick={onBack} sx={{ color: 'text.secondary', mb: 1, px: 0, minWidth: 0 }}>
          Back to Partnerships
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 500, flex: 1 }}>Add Partner</Typography>
          <Button variant="outlined" size="small" onClick={onBack}>Cancel</Button>
          <Button variant="contained" size="small" onClick={handleSubmit}>Submit for Approval</Button>
        </Box>
      </Box>

      {/* Error banner */}
      {banner.length > 0 && (
        <Alert severity="error"
          sx={{ mx: 3, mt: 2, borderRadius: 2, flexShrink: 0, '& .MuiAlert-message': { width: '100%' } }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Please fill out all required fields before submitting.
          </Typography>
          <List dense disablePadding>
            {banner.map((e) => (
              <ListItem key={e.id} disablePadding sx={{ py: 0 }}>
                <Button variant="text" size="small" onClick={() => jumpToField(e.id)}
                  sx={{ color: 'error.main', p: 0, minWidth: 0, fontWeight: 400, fontSize: 13, textDecoration: 'underline', textTransform: 'none' }}>
                  {e.label}
                </Button>
              </ListItem>
            ))}
          </List>
        </Alert>
      )}

      {/* Scrollable content */}
      <Box ref={contentRef} sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>

        {/* Card 1: Partnership Info */}
        <FormCard>
          <SectionTitle>Partnership Info</SectionTitle>
          <SectionSub>Provide essential information about the partner</SectionSub>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Box ref={fref('name')} sx={{ flex: 1 }}>
              <HaloTextField {...fp('name', 'Name')} placeholder="Enter partner name" />
            </Box>
            <HaloSelect
              label="Tier"
              value={fields['tier'] ?? ''}
              onChange={setSelectField('tier')}
              placeholder="Select tier"
              options={TIER_OPTIONS}
              sx={{ flex: 1 }}
            />
          </Box>
          <Box ref={fref('description')} sx={{ mb: 2 }}>
            <HaloTextField {...fp('description', 'Description')} multiline minRows={3}
              placeholder="Provide a detailed description of the partner's purpose and services" />
          </Box>
          <Box ref={fref('tagline')}>
            <HaloTextField
              label="Tagline *"
              value={fields['tagline'] ?? ''}
              onChange={setField('tagline')}
              error={!!errors['tagline']}
              helperText={errors['tagline'] ? 'Required' : undefined}
              placeholder="Enter a short description for the app card"
              characterCount
              maxLength={100}
              fullWidth
            />
          </Box>
        </FormCard>

        {/* Card 2: Visual Assets */}
        <FormCard>
          <SectionTitle>Visual Assets</SectionTitle>
          <SectionSub>Upload visual assets for the partnership listing</SectionSub>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Company Logo *</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Format: JPG, PNG, SVG · Max file size: 5MB · Recommended dimensions: 72×72px
          </Typography>
          <Button variant="outlined" size="small" sx={{ mb: 2 }}>Upload Icon</Button>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Images</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Format: JPG, PNG, SVG · Recommended dimensions: 1280×720
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" size="small">Upload Images</Button>
            <Button variant="outlined" size="small">Add Video</Button>
          </Box>
        </FormCard>

        {/* Card 3: Services */}
        <FormCard>
          <SectionTitle>Services</SectionTitle>
          <SectionSub>List up to 5 key services this partner provides.</SectionSub>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
            {services.map((val, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                <Box ref={i === 0 ? fref('service0') : undefined} sx={{ flex: 1 }}>
                  <HaloTextField
                    label={`Service #${i + 1}${i === 0 ? ' *' : ''}`}
                    value={val}
                    onChange={(value) => {
                      const next = [...services]; next[i] = value; setServices(next);
                      if (i === 0 && errors['service0']) setErrors((prev) => ({ ...prev, service0: false }));
                    }}
                    error={i === 0 && !!errors['service0']}
                    helperText={i === 0 && errors['service0'] ? 'Required' : undefined}
                    placeholder="Describe a key service"
                    fullWidth
                  />
                </Box>
                <Box sx={{ visibility: services.length > 1 ? 'visible' : 'hidden', mb: '2px' }}>
                  <Button size="small" variant="text" color="error" sx={{ minWidth: 0, px: 1 }}
                    onClick={() => setServices(services.filter((_, j) => j !== i))}>
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
          {services.length < 5 && (
            <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => setServices([...services, ''])}>
              + Add Services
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
                <Box ref={i === 0 ? fref('benefit0') : undefined} sx={{ flex: 1 }}>
                  <HaloTextField
                    label={`Key Benefit #${i + 1}${i === 0 ? ' *' : ''}`}
                    value={val}
                    onChange={(value) => {
                      const next = [...benefits]; next[i] = value; setBenefits(next);
                      if (i === 0 && errors['benefit0']) setErrors((prev) => ({ ...prev, benefit0: false }));
                    }}
                    error={i === 0 && !!errors['benefit0']}
                    helperText={i === 0 && errors['benefit0'] ? 'Required' : undefined}
                    placeholder="Describe a key benefit"
                    fullWidth
                  />
                </Box>
                <Box sx={{ visibility: benefits.length > 1 ? 'visible' : 'hidden', mb: '2px' }}>
                  <Button size="small" variant="text" color="error" sx={{ minWidth: 0, px: 1 }}
                    onClick={() => setBenefits(benefits.filter((_, j) => j !== i))}>
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
          {benefits.length < 5 && (
            <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => setBenefits([...benefits, ''])}>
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
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>FAQ #{i + 1}</Typography>
                  <Box sx={{ visibility: faqs.length > 1 ? 'visible' : 'hidden' }}>
                    <Button size="small" variant="text" color="error" sx={{ minWidth: 0, px: 1 }}
                      onClick={() => setFaqs(faqs.filter((_, j) => j !== i))}>
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                  </Box>
                </Box>
                <HaloTextField
                  label="Question"
                  value={faq.q}
                  onChange={(value) => { const next = [...faqs]; next[i] = { ...next[i], q: value }; setFaqs(next); }}
                  placeholder="Enter question"
                  fullWidth
                  sx={{ mb: 1.5 }}
                />
                <HaloTextField
                  label="Answer"
                  value={faq.a}
                  onChange={(value) => { const next = [...faqs]; next[i] = { ...next[i], a: value }; setFaqs(next); }}
                  placeholder="Enter answer"
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Box>
            ))}
          </Box>
          {faqs.length < 10 && (
            <Button variant="outlined" size="small" sx={{ mt: 2 }}
              onClick={() => setFaqs([...faqs, { q: '', a: '' }])}>
              + Add FAQ
            </Button>
          )}
        </FormCard>

        {/* Card 6: Contact Partnership Info (public) */}
        <FormCard>
          <SectionTitle>Contact Partnership Info</SectionTitle>
          <SectionSub>Provide contact details for users who want to reach out to this partner directly.</SectionSub>
          <Box ref={fref('website')} sx={{ mb: 2 }}>
            <HaloTextField {...fp('website', 'Partnership Website')} placeholder="https://www.example.com" />
          </Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <HaloTextField
              label="Email Address"
              value={fields['publicEmail'] ?? ''}
              onChange={setField('publicEmail')}
              placeholder="Enter email address"
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 1.5, flex: 1, alignItems: 'flex-end' }}>
              <HaloSelect
                label="Country Code"
                value={fields['publicCountryCode'] ?? ''}
                onChange={setSelectField('publicCountryCode')}
                placeholder="Select"
                options={COUNTRY_CODE_OPTIONS}
                sx={{ flex: '0 0 200px' }}
              />
              <HaloTextField
                label="Phone Number"
                value={fields['publicPhone'] ?? ''}
                onChange={setField('publicPhone')}
                placeholder="Enter phone number"
                fullWidth
              />
            </Box>
          </Box>
          <Box ref={fref('ctaLabel')} sx={{ mb: 2 }}>
            <HaloSelect
              label="Call-to-Action Label *"
              value={fields['ctaLabel'] ?? ''}
              onChange={setSelectField('ctaLabel')}
              error={!!errors['ctaLabel']}
              helperText={errors['ctaLabel'] ? 'Required' : undefined}
              placeholder="Select a label"
              options={CTA_LABEL_OPTIONS}
              fullWidth
            />
          </Box>
          <Box ref={fref('ctaUrl')}>
            <HaloTextField
              {...fp('ctaUrl', 'Call-to-Action URL')}
              placeholder="https://"
              helperText={errors['ctaUrl'] ? 'Required' : 'Opens in a new tab when users click the call-to-action.'}
            />
          </Box>
        </FormCard>

        {/* Card 7: Internal Contact Info */}
        <FormCard>
          <SectionTitle>Internal Contact Info</SectionTitle>
          <SectionSub>Used by Datasite to manage the partnership. Not displayed on the listing.</SectionSub>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Box ref={fref('internalName')} sx={{ flex: 1 }}>
              <HaloTextField {...fp('internalName', 'Contact Name')} placeholder="Enter contact name" />
            </Box>
            <Box ref={fref('internalEmail')} sx={{ flex: 1 }}>
              <HaloTextField {...fp('internalEmail', 'Email Address')} placeholder="Enter email address" />
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <HaloTextField
              label="Job Title"
              value={fields['internalJobTitle'] ?? ''}
              onChange={setField('internalJobTitle')}
              placeholder="Enter job title of primary contact"
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 1.5, flex: 1, alignItems: 'flex-end' }}>
              <Box ref={fref('internalCountryCode')} sx={{ flex: '0 0 200px' }}>
                <HaloSelect
                  label="Country Code *"
                  value={fields['internalCountryCode'] ?? ''}
                  onChange={setSelectField('internalCountryCode')}
                  error={!!errors['internalCountryCode']}
                  helperText={errors['internalCountryCode'] ? 'Required' : undefined}
                  placeholder="Select"
                  options={COUNTRY_CODE_OPTIONS}
                  fullWidth
                />
              </Box>
              <Box ref={fref('internalPhone')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('internalPhone', 'Phone Number')} placeholder="Enter phone number" />
              </Box>
            </Box>
          </Box>
        </FormCard>

        {/* Card 8: SEO */}
        <FormCard>
          <SectionTitle>SEO</SectionTitle>
          <SectionSub>Customize how this partner's listing appears in search engine results.</SectionSub>
          <HaloTextField
            label="Meta Title"
            value={fields['metaTitle'] ?? ''}
            onChange={setField('metaTitle')}
            placeholder="Enter meta title"
            characterCount
            maxLength={60}
            fullWidth
            sx={{ mb: 2 }}
          />
          <HaloTextField
            label="Meta Description"
            value={fields['metaDesc'] ?? ''}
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
          <Button variant="outlined" size="small" onClick={onBack}>Cancel</Button>
          <Button variant="contained" size="small" onClick={handleSubmit}>Submit for Approval</Button>
        </Box>
      </Box>
    </Box>
  );
}
