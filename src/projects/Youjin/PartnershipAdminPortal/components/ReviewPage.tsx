import { faAngleLeft, faCheck, faXmark } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Link,
  List,
  ListItem,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { AppLogo } from './shared/AppLogo';

type ReviewType = 'new-app' | 'update-app' | 'new-partnership';

interface ReviewItem {
  name: string;
  initials: string;
  color: string;
  company?: string;
  submitter?: string;
  email?: string;
  tier?: string;
  pendingCount?: number;
}

interface Props {
  type: ReviewType;
  item?: ReviewItem;
  onBack: () => void;
  onApprove: () => void;
  onReject: () => void;
}

function ReviewField({ label, value, changed }: { label: string; value: ReactNode; changed?: boolean }) {
  return (
    <Box
      sx={{
        py: 1.25,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-child': { borderBottom: 0, pb: 0 },
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, letterSpacing: '0.04em' }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
        {changed && (
          <Typography variant="body2" sx={{ color: 'text.disabled', textDecoration: 'line-through' }}>
            Previous value
          </Typography>
        )}
        {changed && <Typography variant="body2" color="text.secondary">→</Typography>}
        <Typography variant="body1" sx={{ color: 'text.primary', lineHeight: 1.5 }}>
          {value}
        </Typography>
        {changed && <Chip label="changed" size="small" color="warning" sx={{ height: 18, fontSize: 10 }} />}
      </Box>
    </Box>
  );
}

function ReviewCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mb: 2 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, pb: 1.5, borderBottom: 1, borderColor: 'divider', color: 'text.secondary' }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

const NEW_APP_CONTENT = {
  name: 'Blueflame AI',
  tagline: 'AI-native M&A intelligence for deal teams',
  initials: 'BA',
  color: 'blue',
  submitter: 'Alex Morgan',
  email: 'alex@blueflame.ai',
  company: 'Blueflame Technologies',
  submitted: 'Mar 24, 2026, 10:42 AM',
};

const UPDATE_APP_CONTENT = {
  name: 'Grata',
  tagline: 'The leading private market intelligence platform',
  initials: 'GR',
  color: 'teal',
  submitter: 'Michael Kim',
  email: 'm.kim@grata.com',
  company: 'Grata Inc.',
  submitted: 'Mar 28, 2026, 2:15 PM',
  changes: 18,
};

const NEW_PARTNER_CONTENT = {
  name: 'Lazard',
  tagline: 'Global independent investment banking and asset management',
  initials: 'LZ',
  color: 'blue',
  submitter: 'Sophie Laurent',
  email: 's.laurent@lazard.com',
  company: 'Lazard Ltd',
  submitted: 'Feb 26, 2026, 02:10 PM',
  tier: 'Strategic',
};

export function ReviewPage({ type, item, onBack, onApprove, onReject }: Props) {
  const [showChangesOnly, setShowChangesOnly] = useState(false);

  const isUpdate = type === 'update-app';
  const isPartnership = type === 'new-partnership';
  const baseContent = type === 'new-app' ? NEW_APP_CONTENT : type === 'update-app' ? UPDATE_APP_CONTENT : NEW_PARTNER_CONTENT;
  // Merge passed item over the hardcoded defaults so header reflects the actual selection
  const content = item ? { ...baseContent, ...item } : baseContent;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Sticky review header */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
          px: 3,
          pt: 2,
          pb: 0,
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        {/* Back + queue nav */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Button
            size="small"
            variant="text"
            color="inherit"
            startIcon={<FontAwesomeIcon icon={faAngleLeft} />}
            onClick={onBack}
            sx={{ color: 'text.secondary', px: 0, minWidth: 0 }}
          >
            Back to Needs Review
          </Button>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button size="small" variant="outlined" disabled>← Prev</Button>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 80, textAlign: 'center' }}>
              1 of {isPartnership ? '3' : '2'} pending
            </Typography>
            <Button size="small" variant="outlined">Next →</Button>
          </Box>
        </Box>

        {/* Title row */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pb: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 500 }}>{content.name}</Typography>
              {!isUpdate && (
                <Chip
                  label={isPartnership ? 'New Partnership' : 'New Submission'}
                  size="small"
                  color="success"
                  variant="outlined"
                />
              )}
              {isPartnership && (
                <Chip label={(content as typeof NEW_PARTNER_CONTENT).tier} size="small" sx={{ bgcolor: 'action.selected', color: 'text.secondary' }} />
              )}
              {isUpdate && (
                <>
                  <Chip label={`${(content as typeof UPDATE_APP_CONTENT).changes} changes`} size="small" color="warning" />
                  <ToggleButtonGroup
                    value={showChangesOnly ? 'changes' : 'all'}
                    exclusive
                    onChange={(_, v) => v && setShowChangesOnly(v === 'changes')}
                    size="small"
                    sx={{ '& .MuiToggleButton-root': { py: 0.25, px: 1.5, fontSize: 12, textTransform: 'none' } }}
                  >
                    <ToggleButton value="all">All fields</ToggleButton>
                    <ToggleButton value="changes">Changes only</ToggleButton>
                  </ToggleButtonGroup>
                </>
              )}
            </Box>
            <Typography variant="body2" color="text.secondary">{content.tagline}</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<FontAwesomeIcon icon={faXmark} />}
              onClick={onReject}
              sx={{ borderRadius: 2 }}
            >
              Reject
            </Button>
            <Button
              variant="contained"
              color="success"
              size="small"
              startIcon={<FontAwesomeIcon icon={faCheck} />}
              onClick={onApprove}
              sx={{ borderRadius: 2 }}
            >
              {isPartnership ? 'Approve Partner' : isUpdate ? 'Approve' : 'Approve & Publish'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Scrollable content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        {/* Submission metadata card */}
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 500, mb: 0.5 }}>Submitted By</Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>{content.submitter}</Typography>
              <Typography variant="caption" color="text.secondary">{content.email}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 500, mb: 0.5 }}>Company</Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>{content.company}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 500, mb: 0.5 }}>Submitted</Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>{content.submitted}</Typography>
            </Box>
            {isPartnership && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 500, mb: 0.5 }}>Tier Requested</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{(content as typeof NEW_PARTNER_CONTENT).tier}</Typography>
              </Box>
            )}
          </Box>
        </Paper>

        {isUpdate && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>Update submission</Typography>
            <Typography variant="body2">This app has submitted 18 changes. Review each field below — changed fields are highlighted.</Typography>
          </Alert>
        )}

        {isPartnership ? (
          <>
            <ReviewCard title="Partnership Info">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                <AppLogo initials={content.initials} color={content.color} size={56} />
              </Box>
              <ReviewField label="Name" value="Lazard" />
              <ReviewField label="Tier" value="Strategic" />
              <ReviewField label="Tagline" value="Global independent investment banking and asset management" />
              <ReviewField label="Description" value="Lazard is one of the world's preeminent financial advisory and asset management firms. With offices in 40+ cities across 25 countries, Lazard advises on the most complex M&A transactions globally — serving corporations, governments, and financial sponsors on buy-side, sell-side, restructuring, and capital markets mandates." />
            </ReviewCard>

            <ReviewCard title="Services">
              <ReviewField label="Services" value={
                <List dense disablePadding sx={{ listStyleType: 'disc', pl: 2 }}>
                  {['Buy-Side M&A Advisory', 'Sell-Side M&A Advisory', 'Restructuring Advisory', 'Capital Markets Advisory'].map((s) => (
                    <ListItem key={s} disablePadding sx={{ display: 'list-item', py: 0.25 }}>
                      <Typography variant="body1">{s}</Typography>
                    </ListItem>
                  ))}
                </List>
              } />
            </ReviewCard>

            <ReviewCard title="Company Information">
              <ReviewField label="Company Name" value="Lazard Ltd" />
              <ReviewField label="Website" value={<Link href="#" underline="hover" color="text.primary">https://www.lazard.com</Link>} />
              <ReviewField label="Headquarters" value="New York, NY" />
              <ReviewField label="Year Founded" value="1848" />
            </ReviewCard>
          </>
        ) : (
          <>
            <ReviewCard title="App Info">
              <ReviewField label="Name" value={content.name} changed={isUpdate} />
              <ReviewField label="Category" value="Data & Analytics" changed={isUpdate} />
              <ReviewField label="Tagline" value={content.tagline} changed={isUpdate} />
              <ReviewField
                label="Description"
                value={isUpdate
                  ? 'Grata is the leading private company intelligence platform, purpose-built for dealmakers who need accurate, comprehensive data on middle-market companies. Search by financials, technology, headcount, and more.'
                  : 'Blueflame AI is an AI-native M&A intelligence platform that connects to your Datasite deal room and generates deal summaries, flags key risks, and answers natural-language questions about your documents — in seconds.'}
              />
            </ReviewCard>

            <ReviewCard title="App Functionality">
              <ReviewField label="Key Features" value="AI document Q&A, Deal memo generation, Risk flagging, Multi-deal workspace" changed={isUpdate} />
              <ReviewField label="Integration Methods" value="REST API, Webhooks" />
              <ReviewField label="Webhook Support" value="Yes" />
              <ReviewField label="Real-Time Updates" value="Yes" />
            </ReviewCard>

            <ReviewCard title="Company Information">
              <ReviewField label="Company Name" value={isUpdate ? 'Grata Inc.' : 'Blueflame Technologies'} />
              <ReviewField label="Website" value={<Link href="#" underline="hover" color="text.primary">{isUpdate ? 'https://grata.com' : 'https://blueflame.ai'}</Link>} />
              <ReviewField label="Headquarters" value={isUpdate ? 'New York, NY' : 'San Francisco, CA'} />
              <ReviewField label="Founded" value={isUpdate ? '2016' : '2021'} />
            </ReviewCard>

            <ReviewCard title="Data Security & Privacy">
              <ReviewField label="GDPR Compliant" value="Yes" />
              <ReviewField label="Encryption at Rest" value="AES-256" />
              <ReviewField label="Encryption in Transit" value="TLS 1.3" />
              <ReviewField label="Security Certifications" value="SOC 2 Type II" />
              <ReviewField label="Data Retention" value="1 year" changed={isUpdate} />
            </ReviewCard>
          </>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Footer actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, pb: 2 }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<FontAwesomeIcon icon={faXmark} />}
            onClick={onReject}
            sx={{ borderRadius: 2 }}
          >
            Reject Submission
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<FontAwesomeIcon icon={faCheck} />}
            onClick={onApprove}
            sx={{ borderRadius: 2 }}
          >
            {isPartnership ? 'Approve Partner' : 'Approve & Publish'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
