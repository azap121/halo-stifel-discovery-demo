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
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useRef, useState } from 'react';
import { HaloSelect } from '~/theme/halo/components/HaloSelect';
import { HaloTextField } from '~/theme/halo/components/HaloTextField';

interface Props {
  onBack: () => void;
}

interface FieldError {
  id: string;
  label: string;
  tab: number;
}

// Required fields per tab: [tabIndex, fieldId, label]
const REQUIRED_FIELDS: [number, string, string][] = [
  [0, 'name', 'Name'],
  [0, 'category', 'App Category'],
  [0, 'description', 'Description'],
  [0, 'tagline', 'Tagline'],
  [2, 'companyName', 'Company Name'],
  [2, 'companyWebsite', 'Company Website'],
  [2, 'companyDescription', 'Description'],
  [2, 'contactName', 'Contact Name'],
  [2, 'contactEmail', 'Email Address'],
  [2, 'contactJobTitle', 'Job Title'],
  [2, 'contactPhone', 'Phone Number'],
  [3, 'termsUrl', 'Terms of Use URL'],
  [3, 'securityUrl', 'Security Policy URL'],
  [3, 'privacyUrl', 'Privacy Policy URL'],
  [3, 'dataProcessed', 'End-user data processed outside Datasite'],
  [3, 'dataStored', 'End-user data stored outside Datasite'],
  [3, 'dataShared', 'End-user data shared with third parties'],
  [3, 'dataAfterUninstall', 'End-user data stored after uninstall'],
];

const TAB_NAMES = ['Basic Information', 'App Functionality', 'Company Information', 'Data, Security & Privacy'];

const CATEGORY_OPTIONS = [
  { value: 'Analytics', label: 'Analytics' },
  { value: 'Data Room', label: 'Data Room' },
  { value: 'Efficiency & Productivity', label: 'Efficiency & Productivity' },
  { value: 'Integration', label: 'Integration' },
  { value: 'Security', label: 'Security' },
  { value: 'Compliance', label: 'Compliance' },
];

const APP_TYPE_OPTIONS = [
  { value: 'Standalone', label: 'Standalone' },
  { value: 'Embedded', label: 'Embedded' },
  { value: 'Integration', label: 'Integration' },
];

const RELEASE_PHASE_OPTIONS = [
  { value: 'alpha', label: 'Alpha – Internal Datasite Employees' },
  { value: 'beta', label: 'Beta' },
  { value: 'ga', label: 'Generally Available' },
];

const COUNTRY_CODE_OPTIONS = [
  { value: 'US +1', label: 'US +1' },
  { value: 'CA +1', label: 'CA +1' },
  { value: 'GB +44', label: 'GB +44' },
  { value: 'AU +61', label: 'AU +61' },
  { value: 'DE +49', label: 'DE +49' },
  { value: 'FR +33', label: 'FR +33' },
  { value: 'JP +81', label: 'JP +81' },
];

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

export function AddAppPage({ onBack }: Props) {
  const [tab, setTab] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [banner, setBanner] = useState<FieldError[]>([]);
  const [features, setFeatures] = useState(['', '', '']);
  const [faqs, setFaqs] = useState([{ q: '', a: '' }]);
  const contentRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const setField = (id: string) => (value: string) => {
    setFields((f) => ({ ...f, [id]: value }));
    if (value.trim()) setErrors((err) => ({ ...err, [id]: false }));
  };

  const setSelectField = (id: string) => (value: string | number) => {
    setFields((f) => ({ ...f, [id]: String(value) }));
    if (value) setErrors((err) => ({ ...err, [id]: false }));
  };

  const handleSubmit = () => {
    const newErrors: Record<string, boolean> = {};
    const newBanner: FieldError[] = [];

    REQUIRED_FIELDS.forEach(([tabIdx, id, label]) => {
      if (!fields[id]?.trim()) {
        newErrors[id] = true;
        newBanner.push({ id, label, tab: tabIdx });
      }
    });

    setErrors(newErrors);
    setBanner(newBanner);

    if (newBanner.length === 0) {
      alert('Submitted for approval!');
      return;
    }

    const firstErrorTab = newBanner[0].tab;
    setTab(firstErrorTab);
    setTimeout(() => {
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      const firstId = newBanner.find((f) => f.tab === firstErrorTab)?.id;
      if (firstId && fieldRefs.current[firstId]) {
        fieldRefs.current[firstId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (fieldRefs.current[firstId]?.querySelector('input,textarea,select') as HTMLElement)?.focus();
      }
    }, 60);
  };

  const jumpToField = (fieldId: string, tabIdx: number) => {
    setTab(tabIdx);
    setTimeout(() => {
      const el = fieldRefs.current[fieldId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el.querySelector('input,textarea,select') as HTMLElement)?.focus();
      }
    }, 60);
  };

  const ref = (id: string) => (el: HTMLDivElement | null) => { fieldRefs.current[id] = el; };

  // Helpers returning HaloTextField / HaloSelect props
  const fp = (id: string, label: string, required = true) => ({
    label: required ? `${label} *` : label,
    value: fields[id] ?? '',
    onChange: setField(id),
    error: !!errors[id],
    helperText: errors[id] ? 'This field is required' : undefined,
    fullWidth: true as const,
  });

  const bannerByTab = banner.filter((f) => f.tab === tab);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page topbar */}
      <Box sx={{ px: 3, pt: 2, pb: 1.5, bgcolor: 'background.paper', flexShrink: 0 }}>
        <Button size="small" variant="text" color="inherit" startIcon={<FontAwesomeIcon icon={faAngleLeft} />} onClick={onBack}
          sx={{ color: 'text.secondary', mb: 1, px: 0, minWidth: 0 }}>
          Back to Apps
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 500, flex: 1 }}>Add App</Typography>
          <Button variant="outlined" size="small" onClick={onBack}>Cancel</Button>
          <Button variant="contained" size="small" onClick={handleSubmit}>Submit for Approval</Button>
        </Box>
      </Box>

      {/* Tab bar */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
          {TAB_NAMES.map((name) => (
            <Tab key={name} label={name} sx={{ textTransform: 'none', fontSize: 14 }} />
          ))}
        </Tabs>
      </Box>

      {/* Error banner */}
      {bannerByTab.length > 0 && (
        <Alert
          severity="error"
          sx={{ borderRadius: 0, flexShrink: 0, '& .MuiAlert-message': { width: '100%' } }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Correct {banner.length} error{banner.length > 1 ? 's' : ''} to continue:
          </Typography>
          <List dense disablePadding sx={{ columns: banner.length >= 6 ? 2 : 1 }}>
            {banner.map((f) => (
              <ListItem key={f.id} disablePadding sx={{ breakInside: 'avoid' }}>
                <Button
                  variant="text"
                  size="small"
                  onClick={() => jumpToField(f.id, f.tab)}
                  sx={{
                    p: 0, minWidth: 0, fontSize: 13, color: 'error.dark',
                    textDecoration: 'underline', textDecorationStyle: 'dotted',
                    justifyContent: 'flex-start',
                    '&:hover': { textDecorationStyle: 'solid', bgcolor: 'transparent' },
                  }}
                >
                  {f.label} {f.tab !== tab ? `(${TAB_NAMES[f.tab]})` : ''}
                </Button>
              </ListItem>
            ))}
          </List>
        </Alert>
      )}

      {/* Scrollable content */}
      <Box ref={contentRef} sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>

        {/* ── Tab 0: Basic Information ── */}
        {tab === 0 && (
          <>
            <FormCard>
              <SectionTitle>App Info</SectionTitle>
              <SectionSub>Provide essential information about your app</SectionSub>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Box ref={ref('name')} sx={{ flex: 1 }}>
                  <HaloTextField {...fp('name', 'Name')} placeholder="Enter app name" />
                </Box>
                <Box ref={ref('category')} sx={{ flex: 1 }}>
                  <HaloSelect
                    label="App Category *"
                    value={fields['category'] ?? ''}
                    onChange={setSelectField('category')}
                    error={!!errors['category']}
                    helperText={errors['category'] ? 'This field is required' : undefined}
                    placeholder="Select an app category"
                    options={CATEGORY_OPTIONS}
                    fullWidth
                  />
                </Box>
              </Box>
              <Box ref={ref('description')} sx={{ mb: 2 }}>
                <HaloTextField {...fp('description', 'Description')} multiline minRows={3}
                  placeholder="Provide a detailed description of your app's purpose and functionality" />
              </Box>
              <Box ref={ref('tagline')}>
                <HaloTextField
                  label="Tagline *"
                  value={fields['tagline'] ?? ''}
                  onChange={setField('tagline')}
                  error={!!errors['tagline']}
                  helperText={errors['tagline'] ? 'This field is required' : undefined}
                  placeholder="Enter a short description for the app card"
                  characterCount
                  maxLength={100}
                  fullWidth
                />
              </Box>
            </FormCard>

            <FormCard>
              <SectionTitle>Visual Assets</SectionTitle>
              <SectionSub>Upload visual assets for your app listing</SectionSub>
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>App Icon *</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Format: JPG, PNG, SVG · Max file size: 5MB · Recommended dimensions: 72×72px
              </Typography>
              <Button variant="outlined" size="small" sx={{ mb: 2 }}>Upload Icon</Button>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>App Images * &amp; Video</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Images: JPG, PNG, SVG · Max 5MB · 1280×720px recommended
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Button variant="outlined" size="small">Upload Images</Button>
                <Button variant="outlined" size="small">Upload Video</Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                {[
                  { label: '🖼 Preview 1', name: 'app-image-1.png' },
                  { label: '🖼 Preview 2', name: 'app-image-2.png' },
                  { label: '🖼 Preview 3', name: 'app-image-3.png' },
                  { label: '🖼 Preview 4', name: 'app-image-4.png' },
                  { label: '▶ Video', name: 'app-video.mp4' },
                ].map(({ label, name }) => (
                  <Box key={name} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
                    <Box sx={{ width: 110, height: 72, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">{name}</Typography>
                  </Box>
                ))}
              </Box>
            </FormCard>

            <FormCard>
              <SectionTitle>App Status &amp; Release</SectionTitle>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <HaloSelect
                  label="Type of Application *"
                  value={fields['appType'] ?? ''}
                  onChange={setSelectField('appType')}
                  placeholder="Select type"
                  options={APP_TYPE_OPTIONS}
                  sx={{ minWidth: 200 }}
                />
                <HaloSelect
                  label="Release Phase *"
                  value={fields['releasePhase'] ?? ''}
                  onChange={setSelectField('releasePhase')}
                  placeholder="Select phase"
                  options={RELEASE_PHASE_OPTIONS}
                  sx={{ minWidth: 240 }}
                />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>Featured App Image *</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Format: JPG, PNG, SVG · Max 5MB · 72×72px recommended
              </Typography>
              <Button variant="outlined" size="small">Upload Image</Button>
            </FormCard>

            <FormCard>
              <SectionTitle>SEO</SectionTitle>
              <SectionSub>Customize how this app appears in search engine results.</SectionSub>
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
          </>
        )}

        {/* ── Tab 1: App Functionality ── */}
        {tab === 1 && (
          <FormCard>
            <SectionTitle>Key Features *</SectionTitle>
            <SectionSub>List up to 5 key features of your app.</SectionSub>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
              {features.map((v, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                  <HaloTextField
                    label={`Key Feature #${i + 1}${i === 0 ? ' *' : ''}`}
                    value={v}
                    onChange={(value) => setFeatures((f) => f.map((x, j) => j === i ? value : x))}
                    placeholder="Enter key feature"
                    fullWidth
                  />
                  <Box sx={{ width: 32, display: 'flex', justifyContent: 'center', mb: '2px' }}>
                    {i > 0 && (
                      <Button size="small" variant="text" color="error" sx={{ minWidth: 0, px: 0.5 }}
                        onClick={() => setFeatures((f) => f.filter((_, j) => j !== i))}>
                        <FontAwesomeIcon icon={faTrash} style={{ fontSize: 14 }} />
                      </Button>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
            {features.length < 5 && (
              <Button variant="outlined" size="small" onClick={() => setFeatures((f) => [...f, ''])}>
                + Add Key Feature
              </Button>
            )}

            <Divider sx={{ my: 3 }} />

            <SectionTitle>Frequently Asked Questions (FAQ)</SectionTitle>
            <SectionSub>Add up to 10 common questions and answers to help users.</SectionSub>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
              {faqs.map((faq, i) => (
                <Box key={i} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', letterSpacing: '0.04em' }}>FAQ #{i + 1}</Typography>
                    {i > 0 && (
                      <Button size="small" variant="text" color="error" sx={{ minWidth: 0 }}
                        onClick={() => setFaqs((f) => f.filter((_, j) => j !== i))}>
                        <FontAwesomeIcon icon={faTrash} style={{ fontSize: 13 }} />
                      </Button>
                    )}
                  </Box>
                  <HaloTextField
                    label="Question"
                    value={faq.q}
                    onChange={(value) => setFaqs((f) => f.map((x, j) => j === i ? { ...x, q: value } : x))}
                    placeholder="Enter question"
                    fullWidth
                    sx={{ mb: 1.5 }}
                  />
                  <HaloTextField
                    label="Answer"
                    value={faq.a}
                    onChange={(value) => setFaqs((f) => f.map((x, j) => j === i ? { ...x, a: value } : x))}
                    placeholder="Enter answer"
                    multiline
                    minRows={3}
                    fullWidth
                  />
                </Box>
              ))}
            </Box>
            {faqs.length < 10 && (
              <Button variant="outlined" size="small" onClick={() => setFaqs((f) => [...f, { q: '', a: '' }])}>
                + Add FAQ
              </Button>
            )}

            <Divider sx={{ my: 3 }} />

            <SectionTitle>Additional Documentation</SectionTitle>
            <SectionSub>Provide essential information about your app</SectionSub>
            <Typography variant="body2" sx={{ fontWeight: 500, mb: 1.5 }}>App Documentation</Typography>
            <HaloTextField
              label="Installation Guide URL"
              value={fields['installUrl'] ?? ''}
              onChange={setField('installUrl')}
              placeholder="Enter the URL of the installation guide"
              fullWidth
              sx={{ mb: 2 }}
            />
            <HaloTextField
              label="App Documentation URL"
              value={fields['docsUrl'] ?? ''}
              onChange={setField('docsUrl')}
              placeholder="Enter the URL of the App Documentation"
              fullWidth
            />
          </FormCard>
        )}

        {/* ── Tab 2: Company Information ── */}
        {tab === 2 && (
          <FormCard>
            <SectionTitle>Company Details</SectionTitle>
            <SectionSub>Provide details about your company</SectionSub>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Box ref={ref('companyName')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('companyName', 'Company Name')} placeholder="Enter company name" />
              </Box>
              <Box ref={ref('companyWebsite')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('companyWebsite', 'Company Website')} placeholder="Enter company website" />
              </Box>
            </Box>
            <Box ref={ref('companyDescription')}>
              <HaloTextField {...fp('companyDescription', 'Description')} multiline minRows={3}
                placeholder="Provide a brief description of your company" />
            </Box>

            <Divider sx={{ my: 3 }} />
            <SectionTitle>Contact Information</SectionTitle>
            <SectionSub>Provide primary contact details for this app submission</SectionSub>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Box ref={ref('contactName')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('contactName', 'Contact Name')} placeholder="Enter contact name" />
              </Box>
              <Box ref={ref('contactEmail')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('contactEmail', 'Email Address')} placeholder="Enter email address" />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Box ref={ref('contactJobTitle')} sx={{ flex: 1 }}>
                <HaloTextField {...fp('contactJobTitle', 'Job Title')} placeholder="Enter job title of primary contact" />
              </Box>
              <Box ref={ref('contactPhone')} sx={{ flex: 1, display: 'flex', gap: 1.5, alignItems: 'flex-end' }}>
                <HaloSelect
                  label="Country Code *"
                  value={fields['countryCode'] ?? 'US +1'}
                  onChange={(value) => setFields((f) => ({ ...f, countryCode: String(value) }))}
                  options={COUNTRY_CODE_OPTIONS}
                  sx={{ width: 130 }}
                />
                <HaloTextField {...fp('contactPhone', 'Phone Number')} placeholder="Enter phone number" />
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />
            <SectionTitle>Support Information</SectionTitle>
            <SectionSub>How users can get help with the app. At least one field below is required.</SectionSub>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <HaloTextField
                label="Support Email"
                value={fields['supportEmail'] ?? ''}
                onChange={setField('supportEmail')}
                placeholder="Enter email address"
                fullWidth
              />
              <HaloTextField
                label="Phone Number"
                value={fields['supportPhone'] ?? ''}
                onChange={setField('supportPhone')}
                placeholder="Enter phone number"
                fullWidth
              />
            </Box>
            <HaloTextField
              label="Support Website"
              value={fields['supportWeb'] ?? ''}
              onChange={setField('supportWeb')}
              placeholder="Enter support website"
              fullWidth
              sx={{ mb: 2 }}
            />
            <HaloTextField
              label="Support Hours"
              value={fields['supportHours'] ?? ''}
              onChange={setField('supportHours')}
              placeholder="Enter when support is available. For example, Monday–Friday 9AM–5PM EST."
              multiline
              minRows={2}
              fullWidth
            />
          </FormCard>
        )}

        {/* ── Tab 3: Data, Security & Privacy ── */}
        {tab === 3 && (
          <FormCard>
            <SectionTitle>Security &amp; Terms of Use</SectionTitle>
            <Box ref={ref('termsUrl')} sx={{ mb: 2 }}>
              <HaloTextField {...fp('termsUrl', 'Terms of Use URL')} placeholder="Enter Terms of Use URL" />
            </Box>
            <Box ref={ref('securityUrl')}>
              <HaloTextField {...fp('securityUrl', 'Security Policy URL')} placeholder="Enter Security Policy URL" />
            </Box>

            <Divider sx={{ my: 3 }} />
            <SectionTitle>Privacy &amp; Data Governance</SectionTitle>
            <SectionSub>Information about data handling and privacy policies</SectionSub>
            <Box ref={ref('privacyUrl')} sx={{ mb: 2 }}>
              <HaloTextField {...fp('privacyUrl', 'Privacy Policy URL')} placeholder="Enter Privacy Policy URL" />
            </Box>
            <Box ref={ref('dataProcessed')} sx={{ mb: 2 }}>
              <HaloTextField {...fp('dataProcessed', 'End-user data processed outside Datasite')} multiline minRows={2}
                placeholder="Enter details" />
            </Box>
            <Box ref={ref('dataStored')} sx={{ mb: 2 }}>
              <HaloTextField {...fp('dataStored', 'End-user data stored outside Datasite')} multiline minRows={2}
                placeholder="Enter details" />
            </Box>
            <Box ref={ref('dataShared')} sx={{ mb: 2 }}>
              <HaloTextField {...fp('dataShared', 'End-user data shared with third parties')} multiline minRows={2}
                placeholder="Enter details" />
            </Box>
            <Box ref={ref('dataAfterUninstall')}>
              <HaloTextField {...fp('dataAfterUninstall', 'End-user data stored after uninstall')} multiline minRows={2}
                placeholder="Enter details" />
            </Box>
          </FormCard>
        )}
      </Box>
    </Box>
  );
}
