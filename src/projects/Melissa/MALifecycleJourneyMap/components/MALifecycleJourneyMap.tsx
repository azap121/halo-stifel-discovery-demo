import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  Stack,
  Divider,
  FormControlLabel,
} from '@mui/material';
import { HaloSwitch } from '~/theme/halo/components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faChevronDown,
} from '@fortawesome/pro-light-svg-icons';
import { alpha } from '@mui/material/styles';
import {
  moondust,
  amethyst,
  turquoise,
  amber,
  tanzanite,
  ruby,
} from '~/theme/halo/theme';

// ── Personas ─────────────────────────────────────────────────────────────────

const PERSONAS = {
  DA: {
    id: 'DA',
    name: 'Daniel',
    chipBg: amethyst[100],
    chipText: amethyst[700],
    chipBorder: amethyst[300],
    bulletColor: amethyst[500],
  },
  DE: {
    id: 'DE',
    name: 'Desmond',
    chipBg: turquoise[100],
    chipText: turquoise[700],
    chipBorder: turquoise[300],
    bulletColor: turquoise[500],
  },
  DB: {
    id: 'DB',
    name: 'Deborah',
    chipBg: amber[100],
    chipText: amber[800],    // amber[700] ≈ 4.0:1 fails AA; amber[800] ≈ 6.6:1 ✓
    chipBorder: amber[300],
    bulletColor: amber[700],
  },
} as const;

type PersonaId = keyof typeof PERSONAS;

// ── Data types ────────────────────────────────────────────────────────────────

interface PersonaSection {
  id: PersonaId;
  jobs: string[];
  painPoints: string[];
}

interface Milestone {
  id: string;
  title: string;
  sections: PersonaSection[];
  inVDR?: boolean;
}

interface Phase {
  id: string;
  label: string;
  duration: string;
  milestones: Milestone[];
}

// ── Full dataset (24 milestones × per-persona jobs & pain points) ─────────────

const PHASES: Phase[] = [
  {
    id: 'advisor-selection',
    label: 'Advisor selection (bakeoff/pitch)',
    duration: '2–4 weeks',
    milestones: [
      {
        id: 'pitch-prep',
        title: 'Pitch preparation & materials',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Identify and research potential advisors for the engagement',
              'Create evaluation criteria and pitch scoring rubric',
              'Coordinate scheduling across competing advisors',
            ],
            painPoints: [
              'Different advisors present in inconsistent formats',
              'Decision timeline creates pressure to shortcut due diligence',
            ],
          },
          {
            id: 'DE',
            jobs: [
              "Articulate the company's strategic objectives to potential advisors",
              'Review pitch books for sector experience and deal track record',
              'Provide management perspectives on deal thesis',
            ],
            painPoints: [
              'Evaluating intangible factors like advisor responsiveness is hard',
              'Balancing day-to-day business leadership with engagement prep',
            ],
          },
        ],
      },
      {
        id: 'bakeoff-pitch',
        title: 'Bakeoff / competitive pitch',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Facilitate structured bakeoff presentation sessions',
              'Score advisors against evaluation criteria',
              'Conduct reference checks with prior sell-side clients',
            ],
            painPoints: [
              'Advisors frequently overpromise on valuation and buyer access',
              'Managing client expectations during the selection process',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Host advisor presentations and ask probing questions',
              'Align board and leadership on selection criteria',
              'Gather reference feedback independently',
            ],
            painPoints: [
              "Hard to assess which advisor relationships will actually open doors",
              'Some advisors tailor pitches without genuine sector depth',
            ],
          },
        ],
      },
      {
        id: 'engagement-letter',
        title: 'Engagement letter & fee negotiation',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Negotiate success fee, retainer, and expense reimbursement terms',
              'Define tail period and exclusivity protections',
              'Align on deal timeline and kick-off milestones',
            ],
            painPoints: [
              'Legal review on both sides slows momentum before deal kickoff',
              'Limited fee benchmarking data for comparable transactions',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review and approve engagement terms with legal counsel',
              'Confirm internal board authorization for the engagement',
              'Establish communication protocol with the selected advisor',
            ],
            painPoints: [
              'Fee structures can misalign incentives around speed vs. deal value',
              'Gaining board alignment on engagement economics takes time',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pre-launch',
    label: 'Pre-launch deal preparation',
    duration: '4–6 weeks',
    milestones: [
      {
        id: 'kickoff',
        title: 'Kickoff meeting & planning',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Schedule kickoff and prepare materials: deal team, process timeline, initial buyer list',
              'Request materials for CIM, financial model, and QofE',
              'Begin coordinating third-party advisory commissions',
            ],
            painPoints: [
              'Coordinating multiple parallel workstreams from day one',
              'Chasing document owners who are slow to respond',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Onboard company team on process expectations',
              'Set communication cadence with company stakeholders',
              'Align internal deal teams on delivery commitments',
            ],
            painPoints: [
              'Translating complex timelines into clear client language',
              'Managing executive anxiety around confidentiality',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Attend kickoff to understand timeline and scope',
              'Begin identifying document owners for VDR sourcing',
            ],
            painPoints: [
              'Unclear document request lists slow initial sourcing',
              'Balancing deal prep with ongoing business responsibilities',
            ],
          },
        ],
        inVDR: false,
      },
      {
        id: 'cim-teaser-nda',
        title: 'CIM, teaser & NDA',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Draft investment highlights and deal narrative for the CIM',
              'Develop teaser document for initial buyer outreach',
              'Prepare NDA template for buyer execution',
            ],
            painPoints: [
              'Lengthy management approval cycles delay CIM finalization',
              'Sensitive information disputes create back-and-forth revisions',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review and approve CIM content for factual accuracy',
              'Provide management commentary and strategic context sections',
              'Authorize NDA terms and disclosure scope',
            ],
            painPoints: [
              'Balancing full disclosure requirements with competitive sensitivity',
              'Multiple internal reviewers give conflicting feedback',
            ],
          },
        ],
      },
      {
        id: 'financial-model',
        title: 'Financial model & buyer list',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Build comprehensive financial model with upside, base, and downside scenarios',
              'Identify and rank strategic and financial buyers by deal fit',
              'Establish valuation range and minimum acceptable price',
            ],
            painPoints: [
              'Management challenges model assumptions, particularly around growth',
              'Uncertain macro complicates selection of comparable transactions',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Gather historical financials and KPIs from the company',
              'Validate model inputs with accounting and finance teams',
              'Research buyer profiles and recent acquisition activity',
            ],
            painPoints: [
              'Incomplete or inconsistent financial data from company systems',
              'Identifying the right contacts at target buyer organizations',
            ],
          },
        ],
      },
      {
        id: 'data-room-setup',
        title: 'Data room setup & population',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Design folder structure and access permission tiers',
              'Create master document checklist and assign collection responsibilities',
              'Monitor overall completeness and resolve gaps',
            ],
            painPoints: [
              'Document collection from multiple departments is slow and uncoordinated',
              'Deciding which sensitive documents to include or exclude',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Coordinate document gathering from finance, legal, and operations teams',
              'Review documents for accuracy before upload',
              'Manage internal approvals for sensitive disclosure items',
            ],
            painPoints: [
              'Business unit leaders deprioritize document delivery under deadline pressure',
              'Missing or outdated documents discovered after the data room opens',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Upload and organize documents according to the agreed folder structure',
              'Verify all checklist items are present and correctly indexed',
              'Set up Q&A module and user access protocols',
            ],
            painPoints: [
              'Platform setup requires technical coordination across teams',
              'Last-minute document changes require re-upload and version management',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing & buyer outreach',
    duration: '3–5 weeks',
    milestones: [
      {
        id: 'process-letter',
        title: 'Process letter & initial outreach',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Draft and distribute process letter outlining timeline and bid requirements',
              'Send teasers to qualified buyers on the approved list',
              'Track NDA execution status and data room access grants',
            ],
            painPoints: [
              'Some buyers request customized process terms that create precedent risk',
              'Manually tracking buyer interactions across many parties is error-prone',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review and approve outreach materials for accuracy and tone',
              'Provide management perspectives for buyer-facing documents',
              'Monitor inbound buyer interest and share with advisor team',
            ],
            painPoints: [
              'Anxiety about deal confidentiality during broad market outreach',
              'Incoming buyer inquiries sometimes bypass the advisor process',
            ],
          },
        ],
      },
      {
        id: 'mgmt-presentations',
        title: 'Management presentations',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Prepare management for buyer Q&A with coaching and mock sessions',
              'Coordinate scheduling across multiple buyer presentation slots',
              'Debrief after each session and refine key messages',
            ],
            painPoints: [
              'Management time is scarce and presentations create operational distraction',
              'Messaging inconsistency risk increases with number of sessions',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Present company strategy, financials, and growth thesis to buyers',
              'Field technical and operational questions from buyer teams',
              'Provide follow-up materials requested during presentations',
            ],
            painPoints: [
              'Difficult to gauge buyer conviction from individual presentation sessions',
              'Some buyer teams send junior staff who cannot make decisions',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Prepare financial model walk-through materials for presentations',
              'Coordinate with data room to ensure relevant docs are accessible',
              'Document buyer feedback and questions for process refinement',
            ],
            painPoints: [
              'Buyers often ask for documents or data not yet in the data room',
              'Short notice presentation scheduling creates preparation challenges',
            ],
          },
        ],
      },
      {
        id: 'buyer-qa',
        title: 'Buyer Q&A & data room access',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Manage inbound Q&A process and assign questions to subject matter experts',
              'Track and maintain audit trail of all buyer Q&A submissions',
              'Ensure answer consistency across competing buyer teams',
            ],
            painPoints: [
              'High question volume creates bottlenecks in the response pipeline',
              'Some buyers use Q&A to probe sensitive competitive intelligence',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review and approve company responses before submission to buyers',
              'Coordinate subject matter experts to draft technical answers',
              'Flag questions that require disclosure review',
            ],
            painPoints: [
              'Internal response drafting takes longer than buyers anticipate',
              'Managing multiple simultaneous Q&A threads across buyers',
            ],
          },
        ],
      },
      {
        id: 'indicative-bids',
        title: 'Indicative bids / IOIs',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Issue IOI instructions with valuation methodology and format requirements',
              'Receive and analyze indicative offers for price and terms',
              'Select shortlist and communicate outcomes to buyers',
            ],
            painPoints: [
              'Bid formats vary widely making direct comparison difficult',
              'Some buyers submit conditional bids that reduce comparability',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Model bid scenarios and run sensitivities on different offer structures',
              'Compare cash vs. earnout and deferred consideration structures',
              'Prepare bid summary and analysis for management review',
            ],
            painPoints: [
              'Evaluating non-price terms like reps and warranties scope is complex',
              'Low-quality bids from unqualified buyers consume disproportionate time',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'due-diligence',
    label: 'Due diligence',
    duration: '4–8 weeks',
    milestones: [
      {
        id: 'financial-diligence',
        title: 'Financial & accounting diligence',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Coordinate quality of earnings process with the sell-side QoE provider',
              'Respond to buyer financial diligence request lists via data room',
              'Manage working capital peg negotiation and normalization discussions',
            ],
            painPoints: [
              'QoE scope expands beyond agreed parameters, slowing the process',
              'Working capital disputes surface late and delay the timeline',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Provide source documents and explanations for financial diligence requests',
              'Participate in buyer finance team sessions on historical performance',
              'Review and approve QoE adjustments with CFO and accounting team',
            ],
            painPoints: [
              'Deep financial diligence creates significant distraction for the finance team',
              'Buyers challenge financial normalizations with aggressive positions',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Respond to detailed financial model and KPI data requests from buyers',
              'Track open diligence items and follow up on outstanding requests',
              'Coordinate with external auditors on financial statement queries',
            ],
            painPoints: [
              'Data requests arrive in uncoordinated waves without clear prioritization',
              'Providing consistent answers across multiple buyer teams simultaneously',
            ],
          },
        ],
      },
      {
        id: 'legal-regulatory',
        title: 'Legal & regulatory review',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Coordinate legal diligence responses with company counsel',
              'Identify and proactively address regulatory approval requirements',
              'Manage disclosure schedules and rep and warranty scope discussions',
            ],
            painPoints: [
              'Regulatory approval timeline uncertainty introduces deal completion risk',
              'Legacy contractual issues discovered during diligence require remediation',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Gather corporate governance, IP, and contract documentation for legal review',
              'Work with general counsel to respond to legal due diligence requests',
              'Obtain necessary third-party consents identified in diligence',
            ],
            painPoints: [
              'Internal legal teams are slow to produce required documentation',
              'Change of control provisions in key contracts create complexity',
            ],
          },
        ],
      },
      {
        id: 'commercial-diligence',
        title: 'Commercial / market diligence',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Prepare management for third-party commercial diligence interviews',
              'Coordinate customer reference call scheduling with the company',
              'Review and respond to commercial diligence findings and challenges',
            ],
            painPoints: [
              'Third-party commercial diligence providers challenge growth assumptions',
              'Negative findings require management response under time pressure',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Participate in management interviews with commercial diligence teams',
              'Provide customer reference contacts and facilitate introductions',
              'Defend market position and competitive differentiation to diligence providers',
            ],
            painPoints: [
              'Customer willingness to participate in reference calls is unpredictable',
              'Translating internal commercial knowledge into third-party diligence format',
            ],
          },
        ],
      },
      {
        id: 'mgmt-followup',
        title: 'Management follow-up meetings',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Coordinate scheduling of management follow-up sessions with shortlisted buyers',
              'Prepare supplemental materials addressing open items from first-round presentations',
              'Debrief management after each session',
            ],
            painPoints: [
              'Buyers repeat questions already addressed in presentations or Q&A',
              'Managing management fatigue across numerous simultaneous buyer interactions',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Address specific open items raised during first-round presentations',
              'Build personal relationships with key counterparties at buyer organizations',
              'Provide additional financial or operational data requested post-presentation',
            ],
            painPoints: [
              'Inconsistent guidance from different management team members in separate sessions',
              'Buyers use follow-up meetings to push for price concessions early',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Prepare detailed financial presentations for follow-up sessions',
              'Update financial model with additional data requested by buyers',
              'Ensure all requested supplemental documents are in the data room before sessions',
            ],
            painPoints: [
              'Short notice requests for detailed financial analysis stretch team capacity',
              'Buyers request information not previously scoped for disclosure',
            ],
          },
        ],
      },
      {
        id: 'qa-management',
        title: 'Q&A management',
        inVDR: true,
        sections: [
          {
            id: 'DA',
            jobs: [
              'Oversee Q&A process governance and response quality across all buyers',
              'Escalate sensitive or unusual questions for disclosure review',
              'Maintain master log of all questions and answers for final due diligence certificate',
            ],
            painPoints: [
              'Maintaining consistent answers across buyers for the same underlying question',
              'Buyer Q&A pace varies significantly, creating uneven workload distribution',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Draft and review responses to substantive commercial and operational questions',
              'Coordinate cross-functional teams to answer complex multi-part questions',
              'Approve final responses before distribution to buyers',
            ],
            painPoints: [
              'Internal subject matter experts are not available on demand',
              'Managing the disclosure review process without slowing response turnaround',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'final-bids',
    label: 'Final bids & deal selection',
    duration: '2–4 weeks',
    milestones: [
      {
        id: 'final-process-letter',
        title: 'Final bid process letter',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Draft final round process letter with bid format and submission requirements',
              'Issue SPA markup to shortlisted buyers alongside process letter',
              'Communicate bid deadline and exclusivity expectations clearly',
            ],
            painPoints: [
              'Some buyers request extensions or customized process terms',
              'Managing competitive tension while maintaining confidentiality across final round buyers',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Prepare financial analysis required for bid comparisons',
              'Ensure data room is fully populated for final round diligence',
              'Track buyer activity in data room ahead of bid deadline',
            ],
            painPoints: [
              'Buyers access data room inconsistently, making readiness hard to assess',
              'Final round buyers increase Q&A volume, creating processing strain',
            ],
          },
        ],
      },
      {
        id: 'final-bids-binding',
        title: 'Final bids (binding offers)',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Receive and analyze binding offers including SPA markup, purchase price, and conditions',
              'Prepare bid comparison summary for management and board',
              'Recommend preferred bidder with supporting rationale',
            ],
            painPoints: [
              'Complex bid structures make headline price comparison misleading',
              'Buyers introduce unexpected conditions or carve-outs in final bids',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review final bid terms alongside management team and legal advisors',
              'Provide board with management perspective on strategic fit and integration readiness',
              'Confirm alignment with shareholder expectations on deal value and structure',
            ],
            painPoints: [
              'Board deliberations on preferred bidder introduce timing uncertainty',
              'Non-financial factors like employee treatment create hard-to-quantify tradeoffs',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Model net proceeds for each final bid under various tax and structure scenarios',
              'Prepare detailed bid comparison including earnouts, rollover, and escrow mechanics',
              'Analyze SPA markup and quantify economic impact of deviations',
            ],
            painPoints: [
              'Comparing bids with different cash/equity/earnout mixes requires significant modeling',
              'Last-minute bid revisions require rapid re-analysis under time pressure',
            ],
          },
        ],
      },
      {
        id: 'bid-evaluation',
        title: 'Bid evaluation & shortlist',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Facilitate management and board discussion on preferred bidder',
              'Document selection rationale including price, certainty, and strategic considerations',
              'Communicate bid outcomes to successful and unsuccessful buyers',
            ],
            painPoints: [
              'Maintaining backup bidder engagement after preferred bidder is selected',
              'Board and management sometimes disagree on how to weight financial vs. strategic factors',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Present net proceeds analysis and bid comparison to board and management',
              'Quantify earnout and deferred consideration risk under different scenarios',
              'Model alternative deal structures to optimize seller economics',
            ],
            painPoints: [
              'Advisor teams have different views on how to weight bid certainty vs. headline price',
              'Non-binding aspects of bids create ambiguity during evaluation',
            ],
          },
        ],
      },
      {
        id: 'negotiation-exclusivity',
        title: 'Negotiation & exclusivity',
        sections: [
          {
            id: 'DA',
            jobs: [
              "Negotiate key SPA terms with the preferred buyer's advisors",
              'Execute exclusivity agreement and manage the exclusivity period timeline',
              'Maintain backup bidder relationship through exclusivity period',
            ],
            painPoints: [
              'Buyer re-trades on deal economics after exclusivity begins',
              'Losing competitive tension after entering exclusivity weakens negotiating position',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Participate in management-to-management negotiations on key deal terms',
              'Align internal stakeholders on negotiating priorities and walk-away positions',
              'Manage communication with employees and board during exclusivity',
            ],
            painPoints: [
              'Internal alignment on negotiating positions is harder to maintain under time pressure',
              'Exclusivity creates psychological pressure to finalize on the buyer\'s terms',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'signing-closing',
    label: 'Signing & closing',
    duration: '4–8 weeks',
    milestones: [
      {
        id: 'psa-negotiation',
        title: 'Purchase agreement negotiation',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Negotiate final SPA including price adjustments, representations, and warranties',
              'Finalize working capital peg, target, and post-closing true-up mechanism',
              'Resolve outstanding diligence items required for signing',
            ],
            painPoints: [
              'Legal negotiations on reps and warranties scope create lengthy back-and-forth',
              'Latent issues discovered during legal review require price adjustment discussions',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Review and approve final SPA terms with legal counsel and board',
              'Negotiate management employment arrangements and retention packages',
              'Confirm closing conditions and required approvals with internal teams',
            ],
            painPoints: [
              'Rep and warranty insurance underwriting adds time and complexity',
              'Multiple simultaneous workstreams (legal, financial, regulatory) are difficult to coordinate',
            ],
          },
        ],
      },
      {
        id: 'board-regulatory',
        title: 'Board & regulatory approvals',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Coordinate regulatory filings with legal advisors in each required jurisdiction',
              'Manage board approval process and shareholder vote if required',
              'Track regulatory approval timelines and communicate expected closing date',
            ],
            painPoints: [
              'Regulatory timelines are unpredictable and outside the deal team\'s control',
              'Multi-jurisdiction regulatory filings create significant cost and coordination complexity',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Prepare and present board materials for definitive agreement approval',
              'Coordinate with shareholder representatives on approval requirements',
              'Manage employee and union communications where regulatory required',
            ],
            painPoints: [
              'Board preparation requires significant management time during integration planning',
              'Regulatory scrutiny may require remedies that reduce deal value',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Prepare financial closing model for regulatory submissions',
              'Coordinate financial disclosures required for board and regulatory approvals',
              'Assist with preparation of fairness opinion materials',
            ],
            painPoints: [
              'Regulatory approval requirements vary by jurisdiction and are not always predictable',
              'Preparing financial analysis for multiple regulatory filings simultaneously is resource-intensive',
            ],
          },
        ],
      },
      {
        id: 'signing',
        title: 'Signing',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Coordinate final SPA execution across all parties and counsel',
              'Manage signing ceremony logistics and confirm all conditions to signing',
              'Issue signing announcements and required public disclosures',
            ],
            painPoints: [
              'Coordinating signatures and notarizations across multiple jurisdictions is complex',
              'Market-sensitive announcement timing creates pressure to complete the signature process quickly',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Confirm final financial terms and adjustments at signing',
              'Prepare closing financial schedules and initial working capital statement',
              'Coordinate with transfer agent and financial institutions on ownership transfer mechanics',
            ],
            painPoints: [
              'Last-minute adjustments to financial schedules create time pressure at signing',
              'Ensuring all financial conditions to signing are satisfied simultaneously',
            ],
          },
        ],
      },
      {
        id: 'closing',
        title: 'Closing & transition planning',
        sections: [
          {
            id: 'DA',
            jobs: [
              'Manage conditions to closing and confirm all are satisfied before closing date',
              'Coordinate wire transfers and legal ownership transfers at closing',
              'Issue closing announcements and advise on day-one communications',
            ],
            painPoints: [
              'Unexpected late-stage conditions to closing can disrupt the agreed timeline',
              'Coordinating simultaneous financial, legal, and operational close activities',
            ],
          },
          {
            id: 'DE',
            jobs: [
              'Oversee integration planning and transition team setup',
              'Brief key employees and stakeholders on the transaction and go-forward plan',
              'Ensure operational continuity through the day-one integration period',
            ],
            painPoints: [
              'Transition planning started too late in the process to prepare adequately',
              'Employee retention risk during transition requires proactive management',
            ],
          },
          {
            id: 'DB',
            jobs: [
              'Complete post-closing financial adjustments and working capital true-up',
              'Prepare final closing financial statements and transaction accounting',
              'Coordinate fee payments and proceeds distribution to sellers',
            ],
            painPoints: [
              'Working capital true-up calculations are often disputed post-closing',
              'Distributing complex proceeds waterfalls across multiple sellers is time-consuming',
            ],
          },
        ],
      },
    ],
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function PersonaBadge({ id, size = 24 }: { id: PersonaId; size?: number }) {
  const p = PERSONAS[id];
  return (
    <Box
      title={p.name}
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        bgcolor: p.chipBg,
        border: `1.5px solid ${p.chipBorder}`,
        color: p.chipText,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size <= 24 ? '0.6rem' : '0.65rem',
        fontWeight: 700,
        letterSpacing: '0.01em',
        fontFamily: 'Figtree, system-ui, sans-serif',
        flexShrink: 0,
      }}
    >
      {id}
    </Box>
  );
}

function PersonaSectionBlock({
  section,
  column,
}: {
  section: PersonaSection;
  column: 'jobs' | 'painPoints';
}) {
  const p = PERSONAS[section.id];
  const items = column === 'jobs' ? section.jobs : section.painPoints;

  return (
    <Box>
      {/* Persona header */}
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <PersonaBadge id={section.id} size={26} />
        <Box
          sx={{
            px: 1,
            py: 0.25,
            borderRadius: 1,
            bgcolor: p.chipBg,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: p.chipText, lineHeight: 1 }}
          >
            {p.name}
          </Typography>
        </Box>
      </Stack>

      {/* Bullet list */}
      <Stack spacing={0.75} sx={{ pl: 0.5 }}>
        {items.map((item, i) => (
          <Stack key={i} direction="row" spacing={1} alignItems="flex-start">
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: p.bulletColor,
                mt: 0.65,
                flexShrink: 0,
              }}
            />
            <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.55 }}>
              {item}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function MALifecycleJourneyMap() {
  const [search, setSearch] = useState('');
  const [personaFilter, setPersonaFilter] = useState<string>('all');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [vdrOnly, setVdrOnly] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const handleToggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return PHASES
      .filter(phase => phaseFilter === 'all' || phase.id === phaseFilter)
      .map(phase => ({
        ...phase,
        milestones: phase.milestones.filter(m => {
          if (vdrOnly && !m.inVDR) return false;
          const personaIds = m.sections.map(s => s.id);
          if (personaFilter !== 'all' && !personaIds.includes(personaFilter as PersonaId))
            return false;
          if (!q) return true;
          return (
            m.title.toLowerCase().includes(q) ||
            m.sections.some(
              s =>
                s.jobs.some(j => j.toLowerCase().includes(q)) ||
                s.painPoints.some(p => p.toLowerCase().includes(q))
            )
          );
        }),
      }))
      .filter(phase => phase.milestones.length > 0);
  }, [search, personaFilter, phaseFilter, vdrOnly]);

  const totalCount = filtered.reduce((sum, p) => sum + p.milestones.length, 0);

  return (
    <Box sx={{ bgcolor: 'background.defaultAlt', minHeight: '100%', py: 5 }}>
      <Box sx={{ maxWidth: 960, mx: 'auto', px: 3 }}>

        {/* Header */}
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 0.5, color: 'text.primary' }}>
          Asset sale journey map
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          Explore milestones, jobs to be done, and pain points across the full M&A lifecycle.
        </Typography>

        {/* Search row */}
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1.5 }}>
          <TextField
            size="small"
            placeholder="Search jobs, pain points, milestones..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    style={{ color: moondust[400], width: 14, height: 14 }}
                  />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1 }}
          />
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {totalCount} item{totalCount !== 1 ? 's' : ''}
          </Typography>
        </Stack>

        {/* Filter row */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 4 }}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <Select
              value={personaFilter}
              onChange={e => setPersonaFilter(e.target.value)}
              displayEmpty
            >
              <MenuItem value="all">All personas</MenuItem>
              {(Object.entries(PERSONAS) as [PersonaId, typeof PERSONAS[PersonaId]][]).map(
                ([id, p]) => (
                  <MenuItem key={id} value={id}>
                    {p.name} ({id})
                  </MenuItem>
                )
              )}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <Select
              value={phaseFilter}
              onChange={e => setPhaseFilter(e.target.value)}
              displayEmpty
            >
              <MenuItem value="all">All phases</MenuItem>
              {PHASES.map(ph => (
                <MenuItem key={ph.id} value={ph.id}>
                  {ph.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControlLabel
            control={
              <HaloSwitch
                checked={vdrOnly}
                onChange={e => setVdrOnly(e.target.checked)}
                size="small"
              />
            }
            label={
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Milestones in the VDR
              </Typography>
            }
            sx={{ ml: 0.5, mr: 0 }}
          />
        </Stack>

        {/* Phase sections */}
        {filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No milestones match your filters.
            </Typography>
          </Box>
        ) : (
          filtered.map(phase => (
            <Box key={phase.id} sx={{ mb: 4 }}>
              {/* Phase header */}
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {phase.label}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {phase.duration}
                </Typography>
              </Box>

              {/* Milestone rows */}
              <Stack spacing={0.75}>
                {phase.milestones.map(m => {
                  const isOpen = expanded.has(m.id);
                  const personaIds = m.sections.map(s => s.id);

                  return (
                    <Box
                      key={m.id}
                      sx={{
                        bgcolor: 'background.default',
                        border: '1px solid',
                        borderColor: alpha(moondust[900], 0.1),
                        borderRadius: 2,
                        overflow: 'hidden',
                      }}
                    >
                      {/* Summary row */}
                      <Box
                        onClick={() => handleToggle(m.id)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          px: 2,
                          py: 1.5,
                          cursor: 'pointer',
                          userSelect: 'none',
                          '&:hover': { bgcolor: alpha(moondust[700], 0.04) },
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ flex: 1, fontWeight: 500, color: 'text.primary' }}
                        >
                          {m.title}
                        </Typography>

                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          {/* VDR badge — tanzanite[800] on tanzanite[50] ≈ 15:1 ✓ */}
                          {m.inVDR && (
                            <Box
                              sx={{
                                px: 0.75,
                                py: 0.25,
                                borderRadius: 1,
                                bgcolor: tanzanite[50],
                                border: '1px solid',
                                borderColor: tanzanite[200],
                                mr: 0.5,
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 600,
                                  fontSize: '0.7rem',
                                  letterSpacing: '0.04em',
                                  lineHeight: 1,
                                  color: tanzanite[800],
                                }}
                              >
                                VDR
                              </Typography>
                            </Box>
                          )}

                          {/* Persona badges */}
                          {personaIds.map(pid => (
                            <PersonaBadge key={pid} id={pid} />
                          ))}

                          {/* Expand / collapse */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              ml: 1,
                            }}
                          >
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {isOpen ? 'collapse' : 'expand'}
                            </Typography>
                            <FontAwesomeIcon
                              icon={faChevronDown}
                              style={{
                                width: 10,
                                height: 10,
                                color: moondust[500],
                                transition: 'transform 150ms ease-out',
                                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                              }}
                            />
                          </Box>
                        </Stack>
                      </Box>

                      {/* Expanded detail */}
                      {isOpen && (
                        <Box
                          sx={{
                            borderTop: '1px solid',
                            borderColor: alpha(moondust[900], 0.08),
                            px: 2.5,
                            pt: 2.5,
                            pb: 3,
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={3}
                            divider={
                              <Divider
                                orientation="vertical"
                                flexItem
                                sx={{ display: { xs: 'none', sm: 'block' } }}
                              />
                            }
                          >
                            {/* Jobs to be done column */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.08em',
                                  color: tanzanite[600],
                                  display: 'block',
                                  mb: 2,
                                }}
                              >
                                Jobs to be done
                              </Typography>
                              <Stack spacing={2.5}>
                                {m.sections.map(section => (
                                  <PersonaSectionBlock
                                    key={section.id}
                                    section={section}
                                    column="jobs"
                                  />
                                ))}
                              </Stack>
                            </Box>

                            {/* Pain points column */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 700,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.08em',
                                  color: ruby[700],  // ruby[600] ≈ 3.7:1 fails AA; ruby[700] ≈ 5.5:1 ✓
                                  display: 'block',
                                  mb: 2,
                                }}
                              >
                                Pain points
                              </Typography>
                              <Stack spacing={2.5}>
                                {m.sections.map(section => (
                                  <PersonaSectionBlock
                                    key={section.id}
                                    section={section}
                                    column="painPoints"
                                  />
                                ))}
                              </Stack>
                            </Box>
                          </Stack>
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
}
