import {
  Box,
  Button,
  Chip,
  Paper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { amethyst, jade, ruby, tanzanite } from '~/theme/halo/theme';
import { AppLogo } from './shared/AppLogo';

export interface PendingReviewItem {
  name: string;
  initials: string;
  color: string;
  company?: string;
  submitter: string;
  email: string;
  tier?: string;
  pendingCount?: number;
  reviewType: 'new-app' | 'update-app' | 'new-partnership';
}

const PENDING_APPS: Array<{ initials: string; color: string; name: string; company: string; date: string; type: string; submitter: string; email: string; pendingCount?: number; reviewType: 'new-app' | 'update-app' }> = [
  { initials: 'BA', color: 'blue', name: 'Blueflame AI', company: 'Blueflame Technologies', date: 'Mar 24, 2026', type: 'new', submitter: 'Alex Morgan', email: 'alex@blueflame.ai', reviewType: 'new-app' as const },
  { initials: 'VA', color: 'purple', name: 'Visible Alpha', company: 'Visible Alpha LLC', date: 'Mar 22, 2026', type: 'new', submitter: 'Sarah Chen', email: 's.chen@visiblealpha.com', reviewType: 'new-app' as const },
  { initials: 'DC', color: 'orange', name: 'DealCloud', company: 'Intapp Inc.', date: 'Mar 19, 2026', type: 'new', submitter: 'Jason Park', email: 'j.park@intapp.com', reviewType: 'new-app' as const },
  { initials: 'KI', color: 'teal', name: 'Kira', company: 'Litera Inc.', date: 'Mar 14, 2026', type: 'new', submitter: 'Emma Clarke', email: 'e.clarke@litera.com', reviewType: 'new-app' as const },
  { initials: 'AN', color: 'red', name: 'Ansarada', company: 'Ansarada Pty Ltd', date: 'Mar 10, 2026', type: 'new', submitter: 'Tom Walsh', email: 't.walsh@ansarada.com', reviewType: 'new-app' as const },
];

const PENDING_PARTNERS = [
  { initials: 'FT', color: 'red', name: 'FTI Consulting', tier: 'Strategic', date: 'Nov 20, 2025', type: 'new', submitter: 'BD Team', email: 'bd@fticonsulting.com' },
  { initials: 'LZ', color: 'blue', name: 'Lazard', tier: 'Strategic', date: 'Feb 26, 2026', type: 'new', submitter: 'Sophie Laurent', email: 's.laurent@lazard.com' },
  { initials: 'HL', color: 'teal', name: 'Houlihan Lokey', tier: 'Listed', date: 'Mar 18, 2026', type: 'new', submitter: 'Partners Team', email: 'partners@hl.com' },
  { initials: 'LE', color: 'purple', name: 'Legora', tier: 'Strategic', date: 'Apr 8, 2026', type: 'new', submitter: 'Sofia Anderson', email: 'sofia.andersen@legora.ai' },
  { initials: 'SH', color: 'teal', name: 'Sherpany', tier: 'Preferred', date: 'Apr 3, 2026', type: 'update', submitter: 'L. Müller', email: 'l.muller@sherpany.com' },
];

const USER_REVIEWS = [
  { initials: 'WM', color: 'blue', name: 'Watermarking', avgRating: 4.5, count: 2, type: 'App', category: 'Efficiency & Productivity', reviews: [
    { avatar: 'JR', avatarBg: undefined, author: 'James Rothwell', stars: 5, date: 'Feb 8, 2026', text: 'Watermarking has been essential for our sell-side process. Batch-apply watermarks across all bidder-specific document sets saved hours on every deal.' },
    { avatar: 'AM', avatarBg: amethyst[100], avatarColor: amethyst[600], author: 'Annika Müller', stars: 4, date: 'Feb 22, 2026', text: 'Very reliable document protection. Works seamlessly across PDF and Word formats. Recipient management flow could be smoother.' },
  ]},
  { initials: 'ML', color: 'green', name: 'MergerLinks', avgRating: 4.0, count: 2, type: 'Partnership', category: 'Go-to-market · Listed', reviews: [
    { avatar: 'SK', avatarBg: jade[100], avatarColor: jade[700], author: 'Sasha Kim', stars: 5, date: 'Mar 17, 2026', text: 'MergerLinks transformed how we source advisors and intermediaries. The network is deep and well-categorised.' },
    { avatar: 'BN', avatarBg: ruby[100], avatarColor: ruby[700], author: 'Ben Nakamura', stars: 3, date: 'Mar 21, 2026', text: 'Solid directory of M&A dealmakers. Profiles are mostly up to date. Search filters could be more granular.' },
  ]},
  { initials: 'DL', color: 'blue', name: 'Deloitte LLP', avgRating: 4.5, count: 2, type: 'Partnership', category: 'Advisory · Strategic', reviews: [
    { avatar: 'CL', avatarBg: tanzanite[100], avatarColor: tanzanite[700], author: 'Claire Leblanc', stars: 5, date: 'Feb 12, 2026', text: "Outstanding partnership. Deloitte's M&A advisory team was invaluable throughout our acquisition process." },
    { avatar: 'RV', avatarBg: amethyst[100], avatarColor: amethyst[600], author: 'Rachael Voss', stars: 4, date: 'Mar 3, 2026', text: 'Strong advisory team with deep sector expertise. Communication could improve slightly at key milestones.' },
  ]},
];

function Stars({ value }: { value: number }) {
  return (
    <Box sx={{ display: 'inline-flex', gap: 0.25 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Typography key={n} component="span" sx={{ fontSize: 13, color: n <= Math.round(value) ? 'warning.main' : 'action.disabled' }}>
          ★
        </Typography>
      ))}
    </Box>
  );
}

interface Props {
  onReviewApp: (item: PendingReviewItem) => void;
  onReviewPartnership: (item: PendingReviewItem) => void;
}

export function PendingPage({ onReviewApp, onReviewPartnership }: Props) {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ px: 3, py: 1.5, bgcolor: 'background.paper', flexShrink: 0 }}>
        <Typography variant="h6" sx={{ fontWeight: 500 }}>Needs Review</Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
          <Tab label={<span>Apps <Chip label={5} size="small" sx={{ ml: 0.5, height: 18, fontSize: 11 }} /></span>} sx={{ textTransform: 'none' }} />
          <Tab label={<span>Partnerships <Chip label={5} size="small" sx={{ ml: 0.5, height: 18, fontSize: 11 }} /></span>} sx={{ textTransform: 'none' }} />
          <Tab label={<span>User Reviews <Chip label={9} size="small" sx={{ ml: 0.5, height: 18, fontSize: 11 }} /></span>} sx={{ textTransform: 'none' }} />
        </Tabs>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', p: 3, bgcolor: 'background.default' }}>
        {tab === 0 && (
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>App</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Submitted By</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {PENDING_APPS.map((a) => (
                    <TableRow key={a.name} hover sx={{ cursor: 'pointer' }} onClick={() => onReviewApp({ name: a.name, initials: a.initials, color: a.color, company: a.company, submitter: a.submitter, email: a.email, pendingCount: a.pendingCount, reviewType: a.reviewType })}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <AppLogo initials={a.initials} color={a.color} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{a.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{a.company} · {a.date}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {a.type === 'new'
                          ? <Chip label="New Submission" size="small" color="success" variant="outlined" />
                          : <Chip label={`${a.pendingCount} Pending Updates`} size="small" color="warning" />}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{a.submitter}</Typography>
                        <Typography variant="caption" color="text.secondary">{a.email}</Typography>
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Button size="small" variant="text" onClick={() => onReviewApp({ name: a.name, initials: a.initials, color: a.color, company: a.company, submitter: a.submitter, email: a.email, pendingCount: a.pendingCount, reviewType: a.reviewType })}>
                          {a.type === 'update' ? 'Review Update' : 'Review →'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {tab === 1 && (
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Partner</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Applied By</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {PENDING_PARTNERS.map((p) => (
                    <TableRow key={p.name} hover sx={{ cursor: 'pointer' }} onClick={() => onReviewPartnership({ name: p.name, initials: p.initials, color: p.color, submitter: p.submitter, email: p.email, tier: p.tier, reviewType: 'new-partnership' })}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <AppLogo initials={p.initials} color={p.color} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{p.tier} · {p.date}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {p.type === 'new'
                          ? <Chip label="New Submission" size="small" color="success" variant="outlined" />
                          : <Chip label="Pending Update" size="small" color="warning" variant="outlined" />}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.submitter}</Typography>
                        <Typography variant="caption" color="text.secondary">{p.email}</Typography>
                      </TableCell>
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Button size="small" variant="text" onClick={() => onReviewPartnership({ name: p.name, initials: p.initials, color: p.color, submitter: p.submitter, email: p.email, tier: p.tier, reviewType: 'new-partnership' })}>Review →</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {tab === 2 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {USER_REVIEWS.map((group) => (
              <Paper key={group.name} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                {/* Group header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
                  <AppLogo initials={group.initials} color={group.color} size={44} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{group.name}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Stars value={group.avgRating} />
                      <Typography variant="caption" color="text.secondary">
                        {group.avgRating.toFixed(1)} avg · {group.count} reviews
                      </Typography>
                      <Chip label={`${group.count} pending`} size="small" color="warning" sx={{ height: 18, fontSize: 11 }} />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={group.type} size="small" color={group.type === 'App' ? 'primary' : 'secondary'} variant="outlined" sx={{ fontSize: 11 }} />
                    <Typography variant="caption" color="text.secondary">{group.category}</Typography>
                  </Box>
                </Box>
                {/* Review items */}
                {group.reviews.map((r, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 2,
                      px: 2.5,
                      py: 1.5,
                      borderBottom: i < group.reviews.length - 1 ? 1 : 0,
                      borderColor: 'divider',
                    }}
                  >
                    <Box sx={{ display: 'flex', gap: 1.5, flex: 1 }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          bgcolor: r.avatarBg ?? 'primary.light',
                          color: (r as any).avatarColor ?? 'primary.contrastText',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        {r.avatar}
                      </Box>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.author}</Typography>
                          <Stars value={r.stars} />
                          <Typography variant="caption" color="text.secondary">{r.date}</Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">{r.text}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                      <Button size="small" variant="outlined" color="error">Reject</Button>
                      <Button size="small" variant="contained" color="success">Approve</Button>
                    </Box>
                  </Box>
                ))}
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
