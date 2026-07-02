import type { ReactNode } from 'react';
import { Box, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/pro-light-svg-icons';
import { amethyst, amber, moondust, ruby } from '~/theme/halo/theme';

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Typography
      sx={{
        fontSize: 11, fontWeight: 600, color: 'text.disabled',
        textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.5,
      }}
    >
      {children}
    </Typography>
  );
}

function Quote({ text, source }: { text: string; source: string }) {
  return (
    <Box sx={{ borderLeft: `3px solid ${moondust[200]}`, pl: 2.5, py: 0.25 }}>
      <Typography sx={{ fontSize: 13, color: 'text.primary', lineHeight: 1.7, fontStyle: 'italic', mb: 0.75 }}>
        "{text}"
      </Typography>
      <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>
        — {source}
      </Typography>
    </Box>
  );
}

function ThemeChip({ label, color }: { label: string; color: 'ruby' | 'amber' }) {
  const styles =
    color === 'ruby'
      ? { bgcolor: ruby[50],  color: ruby[700]  }
      : { bgcolor: amber[50], color: amber[700] };
  return (
    <Chip
      label={label}
      size="small"
      sx={{ fontSize: 12, fontWeight: 400, border: 'none', ...styles }}
    />
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PartiesTabCover() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.paper' }}>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: moondust[900], px: { xs: 3, sm: 5, md: 10 }, pt: 7, pb: 8 }}>
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>

          {/* Meta row */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 6 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: moondust[500], textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Datasite Halo · Design
            </Typography>
            <Stack direction="row" spacing={0.75}>
              <Box component="span" sx={{ fontSize: 11, px: '8px', py: '3px', borderRadius: '20px', bgcolor: 'rgba(255,255,255,0.07)', color: moondust[400] }}>
                Mid-fidelity
              </Box>
              <Box component="span" sx={{ fontSize: 11, px: '8px', py: '3px', borderRadius: '20px', bgcolor: 'rgba(255,255,255,0.07)', color: moondust[400] }}>
                Q3 2026
              </Box>
            </Stack>
          </Stack>

          {/* Title */}
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: amethyst[400], textTransform: 'uppercase', letterSpacing: '0.1em', mb: 1.5 }}>
            Permissions Experience
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 28, sm: 36 },
              fontWeight: 700,
              color: 'white',
              lineHeight: 1.15,
              mb: 2.5,
              letterSpacing: '-0.01em',
            }}
          >
            Redesigned Parties &<br />Access Management
          </Typography>
          <Typography sx={{ fontSize: 15, color: moondust[400], lineHeight: 1.7, maxWidth: 520 }}>
            A mid-fidelity prototype nearly ready for development — built for project admins, informed by 1,069 user insights.
          </Typography>
        </Box>
      </Box>

      {/* ── Body ──────────────────────────────────────────────────────────── */}
      <Box sx={{ px: { xs: 3, sm: 5, md: 10 }, py: 7 }}>
        <Box sx={{ maxWidth: 760, mx: 'auto' }}>

          {/* ── Objective + KR ────────────────────────────────────────────── */}
          <SectionLabel>Objective</SectionLabel>
          <Typography sx={{ fontSize: 22, fontWeight: 600, color: 'text.primary', mb: 1 }}>
            Simplicity and Ease of Use
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7, mb: 3.5, maxWidth: 620 }}>
            Optimize core platform efficiency and revenue capture by modernizing and simplifying the architecture and features.
          </Typography>

          {/* KR1 card */}
          <Box
            sx={{
              p: 3, borderRadius: 2,
              border: '1px solid', borderColor: amethyst[100],
              bgcolor: amethyst[50],
            }}
          >
            <Typography sx={{ fontSize: 11, fontWeight: 600, color: amethyst[600], textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1.25 }}>
              KR1 · Q4 Target
            </Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 500, color: 'text.primary', lineHeight: 1.6, mb: 3 }}>
              Decrease Prepare &amp; Diligence time-to-initial-value by{' '}
              <Box component="span" sx={{ color: amethyst[600], fontWeight: 700 }}>20%</Box>
              {' '}by Q4.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 4 }} divider={<Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', color: moondust[300], fontSize: 20 }}>→</Box>}>
              <Box>
                <Typography sx={{ fontSize: 11, color: 'text.disabled', mb: 0.5 }}>Reviewer — login to first review</Typography>
                <Typography sx={{ fontSize: 28, fontWeight: 700, color: 'text.primary', lineHeight: 1, mb: 0.25 }}>~90s</Typography>
                <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>current baseline</Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11, color: amethyst[600], fontWeight: 500, mb: 0.5 }}>Target</Typography>
                <Typography sx={{ fontSize: 28, fontWeight: 700, color: amethyst[600], lineHeight: 1, mb: 0.25 }}>≤ 72s</Typography>
                <Typography sx={{ fontSize: 11, color: 'text.disabled' }}>−20%</Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 11, color: 'text.disabled', mb: 0.5 }}>Admin — project creation to first download</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.5, mt: 0.5 }}>
                  Also measured; addressed by reducing<br />pre-launch configuration friction.
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Divider sx={{ my: 6 }} />

          {/* ── Who + What ────────────────────────────────────────────────── */}
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={5}>
            <Box sx={{ flex: 1 }}>
              <SectionLabel>Who</SectionLabel>
              <Typography sx={{ fontSize: 18, fontWeight: 600, color: 'text.primary', mb: 1.25 }}>
                Project admins
              </Typography>
              <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
                The people responsible for setting up user access and permissions before a deal goes live. They configure which teams can see which folders — often under time pressure, right before a data room opens.
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <SectionLabel>What we built</SectionLabel>
              <Typography sx={{ fontSize: 18, fontWeight: 600, color: 'text.primary', mb: 1.25 }}>
                A unified Teams model
              </Typography>
              <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
                Consolidates the Users and Permissions tabs under a single Teams model, paired with a refined permissions grid with clearer visual states, a content access matrix, and deep folder search.
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 6 }} />

          {/* ── Why ───────────────────────────────────────────────────────── */}
          <SectionLabel>Why we built it</SectionLabel>

          <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ mb: 2.5 }}>
            <Typography sx={{ fontSize: 40, fontWeight: 700, color: 'text.primary', lineHeight: 1, letterSpacing: '-0.02em' }}>
              1,069
            </Typography>
            <Typography sx={{ fontSize: 15, color: 'text.secondary' }}>
              ProductBoard notes tagged "permissions"
            </Typography>
          </Stack>

          <Typography sx={{ fontSize: 13, color: 'text.disabled', mb: 1.5 }}>
            Top addressed pain themes
          </Typography>
          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 3.5 }}>
            {[
              'Navigation confusion',
              'Visual ambiguity in the grid',
              'Pre-launch configuration friction',
              'Role & group organization complexity',
            ].map(t => <ThemeChip key={t} label={t} color="ruby" />)}
          </Stack>

          <Stack spacing={2.5}>
            <Quote
              text="Setting permissions has become confusing and unintuitive. Basic file and folder permissions are hard to locate and configure, especially before project launch."
              source="The Stepping Stones Group · Aug 2025"
            />
            <Quote
              text="Permissions can get tangled. We had different buyer teams who needed access to different folders. One group could see everything."
              source="Anonymous G2 · Mar 2026"
            />
          </Stack>

          <Divider sx={{ my: 6 }} />

          {/* ── What's next ───────────────────────────────────────────────── */}
          <SectionLabel>What's next — not yet addressed</SectionLabel>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7, mb: 2.5, maxWidth: 580 }}>
            The highest-signal unaddressed themes from the same dataset. Candidates for the next iteration.
          </Typography>

          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 3.5 }}>
            {['Copy / inherit permissions', 'Bulk operations at scale'].map(t => (
              <ThemeChip key={t} label={t} color="amber" />
            ))}
          </Stack>

          <Stack spacing={2.5}>
            <Quote
              text="I made some permission changes accidentally 15 mins ago but I am not sure what I changed, and I just want to revert."
              source="Morgan Stanley · Jul 2025"
            />
            <Quote
              text="ya just super annoying for 5 [roles]"
              source="William Blair on copying permissions between roles · Feb 2026"
            />
          </Stack>

          <Divider sx={{ my: 6 }} />

          {/* ── CTA ───────────────────────────────────────────────────────── */}
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography sx={{ fontSize: 13, color: 'text.disabled', mb: 0.75 }}>
              Mid-fidelity · Nearly ready for development
            </Typography>
            <Typography sx={{ fontSize: 22, fontWeight: 600, color: 'text.primary', mb: 3 }}>
              Ready to explore the prototype?
            </Typography>
            <Link to="/projects/sean-parties-tab-v3" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 13 }} />}
                sx={{ textTransform: 'none', fontSize: 15, px: 4, py: 1.5, borderRadius: 2 }}
              >
                Open prototype
              </Button>
            </Link>
            <Typography sx={{ fontSize: 11, color: 'text.disabled', mt: 2 }}>
              Prototype updates automatically as the design evolves — no need to re-share this link.
            </Typography>
          </Box>

        </Box>
      </Box>
    </Box>
  );
}
