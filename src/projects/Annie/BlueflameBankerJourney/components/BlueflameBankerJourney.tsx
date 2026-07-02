import {
  faBell,
  faBolt,
  faBriefcase,
  faChartColumn,
  faComment,
  faLightbulb,
  faList,
  faMagnifyingGlass,
  faMobileScreen,
  faQuoteLeft,
  faSparkle,
  faTrain,
  faWindow,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { HaloChip, HaloPaper } from '~/theme/halo/components';
import { amber, jade, moondust, tanzanite, turquoise } from '~/theme/halo/theme';

// ── Types ────────────────────────────────────────────────────────────────────

type GemstoneColor = typeof tanzanite | typeof jade | typeof turquoise | typeof amber;

interface ThreeLayerDetail {
  hostSurface: { label: string; detail: string };
  sidecarScope: { label: string; detail: string };
  globalQuery: { label: string; detail: string };
}

interface Scenario {
  id: string;
  time: string;
  timeIcon: typeof faTrain;
  scope: 'mobile' | 'desktop';
  title: string;
  setting: string;
  mode: 'Reactive' | 'Proactive';
  output: 'Chat answer' | 'List + chat' | 'Proactive push';
  outputIcon: typeof faComment;
  outputColor: GemstoneColor;
  accent: GemstoneColor;
  accentName: string;
  layers: ThreeLayerDetail;
  example: string;
  netNew: string[];
  existingPrecedent: string;
}

// ── Data — Alexandra's four moments ─────────────────────────────────────────

const SCENARIOS: Scenario[] = [
  {
    id: 'monday-7-45',
    time: '7:45 AM',
    timeIcon: faTrain,
    scope: 'mobile',
    title: 'Monday Portfolio Review',
    setting: 'On the train, briefly opening Datasite on her phone before her 9 AM with CALAO management',
    mode: 'Reactive',
    output: 'Chat answer',
    outputIcon: faComment,
    outputColor: tanzanite,
    accent: tanzanite,
    accentName: 'tanzanite',
    layers: {
      hostSurface: {
        label: 'Launchpad / Home — mobile',
        detail: 'Phone-sized layout. She lands here when she opens the app. Glances at notifications + active mandates.',
      },
      sidecarScope: {
        label: 'Portfolio-wide',
        detail: 'Auto-inherits all 4 active mandates as context. No deal selected — Blueflame answers across the whole book.',
      },
      globalQuery: {
        label: 'Recessed',
        detail: 'Limited utility on mobile. Sidecar leads. Search bar collapses to an icon.',
      },
    },
    example: 'Groupement Les Mousquetaires increased doc depth to 94.6% overnight — consistent with FAST_STARTER behavior. Crédit Agricole CIB hit 99.6% download concentration on Eagle — bid prep signal.',
    netNew: [
      'Mobile sidecar pattern — the 460px drawer does not fit on a 375px viewport. Needs a full-screen takeover or bottom-sheet variant.',
      'Auto-open on session start when overnight changes exist, or wait for a tap?',
      'Two-sentence prose budget — answers must be glanceable, not paragraph-length.',
    ],
    existingPrecedent: 'None in halo-app. Closest is Melissa/MobileRedactionFlowConcept.',
  },
  {
    id: 'cvc-9-30',
    time: '9:30 AM',
    timeIcon: faBriefcase,
    scope: 'desktop',
    title: 'CVC has gone quiet — what does it mean?',
    setting: 'At her desk. Her analyst messages her about CVC filing no Q&As on Eagle for five days. She needs a read before her 10 AM.',
    mode: 'Reactive',
    output: 'Chat answer',
    outputIcon: faComment,
    outputColor: jade,
    accent: jade,
    accentName: 'jade',
    layers: {
      hostSurface: {
        label: 'Diligence → Project Eagle VDR',
        detail: 'Active Deal Analytics view, CVC row selected in the buyer list. Standard Datasite deal-room context.',
      },
      sidecarScope: {
        label: 'Project Eagle + CVC',
        detail: 'Both inherited automatically. She clicked CVC before opening the sidecar — Daniel\'s "viewer + AI in sync" pattern.',
      },
      globalQuery: {
        label: 'Not used',
        detail: 'She is already in the right deal context. Top search would unnecessarily broaden scope.',
      },
    },
    example: "CVC's silence is consistent with their pre-submission pattern (FAST_STARTER, 44% win rate across 18 deals). On 2 prior Datasite processes the same silence preceded a formal position 8–10 days later. Expect movement next week.",
    netNew: [
      'Context indicator UX — does the sidecar show a chip like "Context: Project Eagle · CVC" so Alexandra knows what scope the AI is answering in?',
      'Bespoke Halo comparison chart inline — CVC\'s last 2 silences → exit lag 8–10 days. Same chart pattern as the Davidson Kempner alert.',
      'Recommended-action affordance — "Schedule outreach" or "Add to follow-up list" as a click target inside the response.',
    ],
    existingPrecedent: 'Nate/PreHaloReviewerDashboard sidecar — inherits the open doc as context. Banker version inherits a deal + buyer instead of a doc.',
  },
  {
    id: 'german-2-00',
    time: '2:00 PM',
    timeIcon: faBolt,
    scope: 'desktop',
    title: 'Build me a buyer list — €800m German industrial software',
    setting: 'A prospective client calls about a sell-side mandate. Alexandra needs a defensible buyer list before the call ends.',
    mode: 'Reactive',
    output: 'List + chat',
    outputIcon: faList,
    outputColor: turquoise,
    accent: turquoise,
    accentName: 'turquoise',
    layers: {
      hostSurface: {
        label: 'Deal Intelligence → Buyer List Builder (new product surface)',
        detail: "Mike's 4-tab product surface, Halo-ified. Buyer List Builder tab populates with 14 ranked names.",
      },
      sidecarScope: {
        label: 'Deal profile',
        detail: '€800m, German, industrial software, sell-side. Sidecar narrates the scoring methodology and CRM overlaps.',
      },
      globalQuery: {
        label: 'Likely entry point',
        detail: 'Alexandra could type the request into the top bar — opens Buyer List Builder with criteria pre-filled. JT\'s Google pattern: typed-as-task → product surface; typed-as-question → AI chat.',
      },
    },
    example: '14 firms ranked by sector alignment + behavioral history. 3 already in your CRM (highlighted). Top result: HgCapital — 87% relevance, 23 prior Datasite engagements, recent shift toward European industrial tech.',
    netNew: [
      'Global bar → product surface deep-link — how does a typed task open the right product with pre-filled state?',
      'List + chat coexistence — sidecar shows summary/scoring; main surface shows the list with bulk actions (add to outreach, request intros). Matt Summers\' concern from Nate\'s demo.',
      'Confirmed vs. Illustrative badges on each ranked firm (Datasite-engaged vs. Grata-only enrichment).',
    ],
    existingPrecedent: 'Joe/BuyerSourcingOutreach + Mark/ImportBuyersOutreach20 are buyer-list-shaped surfaces. Neither has the AI-pre-filled-criteria pattern yet.',
  },
  {
    id: 'davidson-5-30',
    time: '5:30 PM',
    timeIcon: faBell,
    scope: 'desktop',
    title: 'Davidson Kempner — Proactive anomaly alert',
    setting: 'She is about to close her laptop. A scheduled Snowflake signal check fires. The AI surfaces an unprompted insight — the conversion moment Mike\'s persona doc names.',
    mode: 'Proactive',
    output: 'Proactive push',
    outputIcon: faBell,
    outputColor: amber,
    accent: amber,
    accentName: 'amber',
    layers: {
      hostSurface: {
        label: 'Launchpad / Home — notification badge',
        detail: 'Badge on the Blueflame icon in the top nav. Click → sidecar opens with the alert. Optional deep-link into Diligence → Project Springer with sidecar pre-loaded.',
      },
      sidecarScope: {
        label: 'Pre-loaded · Project Springer + Davidson Kempner',
        detail: "Alert defines the scope. Alexandra didn't navigate — the AI did. Sidecar opens to the proactive message at the top of the conversation.",
      },
      globalQuery: {
        label: 'Not used',
        detail: 'Alert is the trigger, not a search query.',
      },
    },
    example: 'Davidson Kempner has accessed 1,606 documents over the past two weeks but filed zero Q&As and engaged no advisors. On 2 prior EMEA processes with this same signature, the buyer exited within 10–14 days. Recommend direct outreach this week.',
    netNew: [
      'Proactive notification surface — where does the badge live? Launchpad, Datasite AI icon, browser push notification?',
      'Snooze / dismiss / "tell me more" affordances on the alert itself.',
      'Deep-link from alert → Diligence with sidecar context preserved through the navigation.',
      "This is the only scenario not covered by any existing Datasite AI pattern in the repo — every other sidecar (Nate, Graham, Melissa) is reactive only.",
    ],
    existingPrecedent: 'Annie/BlueflameDealIntelligence — your current prototype builds this scenario.',
  },
];

// ── Reusable bits ────────────────────────────────────────────────────────────

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <Typography
      variant="overline"
      sx={{
        color: tanzanite[600],
        fontWeight: 700,
        letterSpacing: '0.16em',
        display: 'block',
      }}>
      {children}
    </Typography>
  );
}

function ModeBadge({ mode }: { mode: 'Reactive' | 'Proactive' }) {
  const isProactive = mode === 'Proactive';
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.5}
      sx={{
        px: 1,
        py: 0.4,
        borderRadius: 0.75,
        bgcolor: isProactive ? alpha(amber[600], 0.12) : alpha(moondust[900], 0.06),
        color: isProactive ? amber[700] : 'text.secondary',
      }}>
      <FontAwesomeIcon icon={isProactive ? faBell : faComment} style={{ fontSize: 10 }} />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontSize: '0.65rem',
        }}>
        {mode}
      </Typography>
    </Stack>
  );
}

function OutputPill({ output, color, icon }: { output: string; color: GemstoneColor; icon: typeof faComment }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.5}
      sx={{
        px: 1,
        py: 0.4,
        borderRadius: 0.75,
        bgcolor: alpha(color[600], 0.12),
        color: color[700],
      }}>
      <FontAwesomeIcon icon={icon} style={{ fontSize: 10 }} />
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontSize: '0.65rem',
        }}>
        {output}
      </Typography>
    </Stack>
  );
}

function LayerPanel({
  icon,
  layerName,
  label,
  detail,
  accent,
}: {
  icon: typeof faWindow;
  layerName: string;
  label: string;
  detail: string;
  accent: GemstoneColor;
}) {
  return (
    <HaloPaper
      variant="outlined"
      sx={{
        p: 1.75,
        flex: 1,
        minWidth: 220,
        borderRadius: 1.5,
        bgcolor: alpha(accent[600], 0.03),
        borderColor: alpha(accent[600], 0.25),
      }}>
      <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 1 }}>
        <Box
          sx={{
            width: 22,
            height: 22,
            borderRadius: 0.75,
            bgcolor: alpha(accent[600], 0.15),
            color: accent[700],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
          <FontAwesomeIcon icon={icon} style={{ fontSize: 11 }} />
        </Box>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: accent[700],
            fontSize: '0.65rem',
          }}>
          {layerName}
        </Typography>
      </Stack>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, lineHeight: 1.3 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.5, display: 'block' }}>
        {detail}
      </Typography>
    </HaloPaper>
  );
}

function ScenarioCard({ scenario, index, isLast }: { scenario: Scenario; index: number; isLast: boolean }) {
  const accent = scenario.accent;
  const isProactive = scenario.mode === 'Proactive';

  return (
    <Stack direction="row" gap={3} sx={{ position: 'relative' }}>
      {/* Time anchor + thread */}
      <Box sx={{ width: 96, flexShrink: 0, position: 'relative' }}>
        <Box
          sx={{
            width: 88,
            height: 88,
            borderRadius: '50%',
            bgcolor: alpha(accent[600], 0.08),
            border: '2px solid',
            borderColor: accent[600],
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 2,
          }}>
          <FontAwesomeIcon
            icon={scenario.timeIcon}
            style={{ fontSize: 18, color: accent[700], marginBottom: 4 }}
          />
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: accent[700],
              fontSize: '0.75rem',
              letterSpacing: '0.04em',
            }}>
            {scenario.time}
          </Typography>
        </Box>
        {!isLast && (
          <Box
            sx={{
              position: 'absolute',
              top: 88,
              left: 43,
              bottom: -48,
              width: 2,
              bgcolor: alpha(moondust[900], 0.08),
              zIndex: 1,
            }}
          />
        )}
      </Box>

      {/* Card body */}
      <HaloPaper
        variant="outlined"
        sx={{
          flex: 1,
          borderRadius: 2,
          borderTop: '4px solid',
          borderTopColor: accent[600],
          p: 3,
          mb: 5,
          boxShadow: isProactive ? `0 0 0 3px ${alpha(amber[600], 0.06)}` : 'none',
        }}>
        {/* Scenario header */}
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          gap={2}
          flexWrap="wrap"
          sx={{ mb: 1.5 }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" sx={{ mb: 0.5 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontSize: '0.7rem',
                }}>
                Scene {index + 1}
              </Typography>
              {scenario.scope === 'mobile' && (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={0.4}
                  sx={{
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 0.75,
                    bgcolor: alpha(moondust[900], 0.06),
                    color: 'text.secondary',
                  }}>
                  <FontAwesomeIcon icon={faMobileScreen} style={{ fontSize: 9 }} />
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.6rem' }}>
                    Mobile
                  </Typography>
                </Stack>
              )}
            </Stack>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.25, mb: 0.5 }}>
              {scenario.title}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
              {scenario.setting}
            </Typography>
          </Box>
          <Stack direction="row" gap={1} sx={{ flexShrink: 0 }}>
            <ModeBadge mode={scenario.mode} />
            <OutputPill output={scenario.output} color={scenario.outputColor} icon={scenario.outputIcon} />
          </Stack>
        </Stack>

        {/* Three-layer panels */}
        <Stack direction="row" gap={1.5} flexWrap="wrap" sx={{ mt: 2 }}>
          <LayerPanel
            icon={faWindow}
            layerName="Datasite platform"
            label={scenario.layers.hostSurface.label}
            detail={scenario.layers.hostSurface.detail}
            accent={accent}
          />
          <LayerPanel
            icon={faSparkle}
            layerName="Sidecar scope"
            label={scenario.layers.sidecarScope.label}
            detail={scenario.layers.sidecarScope.detail}
            accent={accent}
          />
          <LayerPanel
            icon={faMagnifyingGlass}
            layerName="Global query"
            label={scenario.layers.globalQuery.label}
            detail={scenario.layers.globalQuery.detail}
            accent={accent}
          />
        </Stack>

        {/* Example AI response */}
        <Stack direction="row" gap={1.5} sx={{ mt: 3, alignItems: 'flex-start' }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              bgcolor: amber[600],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
            <FontAwesomeIcon icon={faSparkle} style={{ color: moondust[100], fontSize: 12 }} />
          </Box>
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 1.5,
              bgcolor: alpha(moondust[900], 0.03),
              borderLeft: '3px solid',
              borderLeftColor: alpha(accent[600], 0.5),
              position: 'relative',
            }}>
            <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 0.75 }}>
              <FontAwesomeIcon icon={faQuoteLeft} style={{ fontSize: 10, color: moondust[600] }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'text.secondary',
                  fontSize: '0.65rem',
                }}>
                What Blueflame says
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
              {scenario.example}
            </Typography>
          </Box>
        </Stack>

        {/* Net-new design work */}
        <Box sx={{ mt: 2.5 }}>
          <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 1 }}>
            <FontAwesomeIcon icon={faLightbulb} style={{ fontSize: 12, color: tanzanite[600] }} />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: tanzanite[700],
                fontSize: '0.65rem',
              }}>
              Net-new design work
            </Typography>
          </Stack>
          <Stack gap={0.75} component="ul" sx={{ pl: 2.5, m: 0, listStyle: 'disc' }}>
            {scenario.netNew.map((item, i) => (
              <Typography key={i} component="li" variant="body2" sx={{ color: 'text.primary', lineHeight: 1.5 }}>
                {item}
              </Typography>
            ))}
          </Stack>
        </Box>

        {/* Existing precedent footer */}
        <Box sx={{ mt: 2.5, pt: 1.5, borderTop: '1px dashed', borderColor: 'divider' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.5 }}>
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Existing precedent in halo-app:{' '}
            </Box>
            {scenario.existingPrecedent}
          </Typography>
        </Box>
      </HaloPaper>
    </Stack>
  );
}

// ── Top-level component ──────────────────────────────────────────────────────

export default function BlueflameBankerJourney() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 5,
        px: { xs: 2, md: 5 },
      }}>
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        {/* Page header */}
        <SectionEyebrow>Design artifact · Banker journey map</SectionEyebrow>
        <Typography
          variant="h3"
          sx={{ fontWeight: 800, mt: 1, mb: 1, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          Alexandra Petit's Day
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 720, lineHeight: 1.55, mb: 4 }}>
          Four moments of truth across Datasite surfaces — mapping where Blueflame Deal Intelligence
          surfaces inside the platform for a sell-side banker.
        </Typography>

        {/* Persona summary */}
        <HaloPaper
          variant="outlined"
          sx={{
            p: 3,
            borderRadius: 2,
            mb: 5,
            bgcolor: alpha(tanzanite[600], 0.03),
            borderColor: alpha(tanzanite[600], 0.2),
          }}>
          <Stack direction={{ xs: 'column', md: 'row' }} gap={3} alignItems={{ md: 'center' }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: tanzanite[600],
                color: moondust[100],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: moondust[100] }}>
                AP
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: tanzanite[700],
                  fontSize: '0.7rem',
                  display: 'block',
                  mb: 0.5,
                }}>
                The persona
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
                Alexandra Petit · Managing Director, mid-market M&amp;A advisory
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.55, mb: 1.5 }}>
                15 years in IB, 6 as MD. Mid-market European M&amp;A firm sitting between bulge bracket
                and regional boutique. Four active sell-side mandates, pitching for two more. Three-person
                analyst team.
              </Typography>
              <Stack direction="row" gap={1} flexWrap="wrap">
                <HaloChip size="small" label="4 active mandates" sx={{ bgcolor: alpha(tanzanite[600], 0.1) }} />
                <HaloChip size="small" label="€200m – €2bn deals" sx={{ bgcolor: alpha(tanzanite[600], 0.1) }} />
                <HaloChip size="small" label="Discards tools w/o week-1 ROI" sx={{ bgcolor: alpha(amber[600], 0.1) }} />
              </Stack>
            </Box>
          </Stack>
        </HaloPaper>

        {/* Legend */}
        <HaloPaper
          variant="outlined"
          sx={{ p: 2, borderRadius: 1.5, mb: 5, bgcolor: alpha(moondust[900], 0.02) }}>
          <Stack direction={{ xs: 'column', md: 'row' }} gap={2} alignItems={{ md: 'center' }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'text.secondary',
                fontSize: '0.65rem',
                flexShrink: 0,
              }}>
              Three layers, every scene
            </Typography>
            <Stack direction="row" gap={2.5} flexWrap="wrap" sx={{ flex: 1 }}>
              <LegendItem
                icon={faWindow}
                label="Datasite platform"
                desc="The product/page Alexandra is on"
              />
              <LegendItem
                icon={faSparkle}
                label="Sidecar scope"
                desc="What context Blueflame inherits"
              />
              <LegendItem
                icon={faMagnifyingGlass}
                label="Global query"
                desc="When/whether the top bar gets used"
              />
            </Stack>
          </Stack>
        </HaloPaper>

        {/* Scenarios */}
        <SectionEyebrow>The four moments</SectionEyebrow>
        <Stack gap={0} sx={{ mt: 2 }}>
          {SCENARIOS.map((scenario, i) => (
            <ScenarioCard
              key={scenario.id}
              scenario={scenario}
              index={i}
              isLast={i === SCENARIOS.length - 1}
            />
          ))}
        </Stack>

        {/* Structural read */}
        <HaloPaper
          variant="outlined"
          sx={{
            mt: 6,
            p: 4,
            borderRadius: 2,
            bgcolor: alpha(tanzanite[600], 0.04),
            borderColor: alpha(tanzanite[600], 0.25),
          }}>
          <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 2 }}>
            <FontAwesomeIcon icon={faChartColumn} style={{ fontSize: 16, color: tanzanite[700] }} />
            <SectionEyebrow>Structural read</SectionEyebrow>
          </Stack>
          <Stack gap={2}>
            <StructuralPoint
              accent={tanzanite}
              title="The Datasite platform surfaces are the most underdesigned layer"
              body="The sidecar pattern is established in halo-app (Melissa + Nate + Graham). What's genuinely missing is the new Deal Intelligence product surface, the mobile Blueflame pattern, and the Launchpad notification + deep-link."
            />
            <StructuralPoint
              accent={jade}
              title="List vs chat is per-scenario, not per-product"
              body="Scenarios 1, 2, and 4 are chat-shaped. Scenario 3 is both — needs a list view AND a chat narration coexisting. The sidecar shouldn't try to be the only output surface (Matt Summers' concern from Nate's demo)."
            />
            <StructuralPoint
              accent={turquoise}
              title="Context inheritance is the load-bearing UX principle"
              body={'Every scenario except #1 has the sidecar opening with non-empty context auto-inherited from where Alexandra was. This is exactly what Daniel said in Nate\'s demo — "the viewer and the AI assistant are all in sync." The context indicator (chip / breadcrumb / cue) is its own design problem.'}
            />
            <StructuralPoint
              accent={amber}
              title="The proactive moment is the differentiator"
              body={'Scenario 4 is the only one not covered by any existing prototype or pattern in the repo. It\'s also the one Mike\'s persona doc explicitly names as the conversion moment — "the system told her something she did not ask for and could not have known otherwise." Highest-leverage net-new build.'}
            />
          </Stack>
        </HaloPaper>

        {/* Footer */}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.6, display: 'block' }}>
            <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
              Sources:
            </Box>{' '}
            Persona + scenarios from Mike Doull's Snowflake MCP Banker Build Brief (Alexandra Petit).{' '}
            Three-layer model from Nate Hull's Reviewer Experience demo discussion (James Lehnhoff
            question · Daniel Stinebaugh answer · JT's Google pattern framing · Matt Summers' list-vs-chat
            concern). Existing precedents per halo-app registry. Bespoke chart pattern from Mike's HTML
            prototypes. Drafted by Annie Johnson, May 2026.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

// ── Supporting components ────────────────────────────────────────────────────

function LegendItem({ icon, label, desc }: { icon: typeof faWindow; label: string; desc: string }) {
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Box
        sx={{
          width: 24,
          height: 24,
          borderRadius: 0.75,
          bgcolor: alpha(tanzanite[600], 0.1),
          color: tanzanite[700],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
        <FontAwesomeIcon icon={icon} style={{ fontSize: 11 }} />
      </Box>
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1.2 }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', lineHeight: 1.2 }}>
          {desc}
        </Typography>
      </Box>
    </Stack>
  );
}

function StructuralPoint({
  accent,
  title,
  body,
}: {
  accent: GemstoneColor;
  title: string;
  body: string;
}) {
  return (
    <Stack direction="row" gap={1.5} alignItems="flex-start">
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          bgcolor: accent[600],
          mt: '7px',
          flexShrink: 0,
        }}
      />
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.25 }}>
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.55 }}>
          {body}
        </Typography>
      </Box>
    </Stack>
  );
}
