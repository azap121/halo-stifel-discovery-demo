import { useMemo, useRef, useState } from 'react';
import {
  Box,
  Stack,
  Typography,
  Paper,
  Collapse,
  Fade,
  Tooltip,
  ButtonBase,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faStar,
  faXmark,
  faCircleInfo,
  faArrowRight,
  faCircleCheck,
  faSparkles,
  faBriefcase,
  faHandshake,
  faFolderTree,
  faBullhorn,
  faMagnifyingGlassChart,
  faPenLine,
  faBoxArchive,
} from '@fortawesome/pro-light-svg-icons';

import {
  PERSONAS,
  PERSONA_ORDER,
  STAGES,
  PRODUCTS,
  type PersonaId,
  type StageId,
  type Product,
  type Persona,
} from './data';

// Stage icons keyed by id — Pro Light, matches the Halo icon language
const STAGE_ICONS: Record<StageId, typeof faBriefcase> = {
  sourcing: faBriefcase,
  research: faMagnifyingGlass,
  pitch: faHandshake,
  preparation: faFolderTree,
  marketing: faBullhorn,
  diligence: faMagnifyingGlassChart,
  close: faPenLine,
  postclose: faBoxArchive,
};

// Visual treatment per state. Default (shipped) = no special callout.
const STATE_PILL = {
  'in-progress': {
    bg: '#FFE0C6',
    color: '#78300D',
    label: 'In progress',
  },
  concept: {
    bg: '#191919',
    color: '#FFFFFF',
    label: 'Concept',
  },
} as const;

// ─── Avatar ───────────────────────────────────────────────────────────────────
function PersonaAvatar({ persona, size = 44 }: { persona: Persona; size?: number }) {
  const [errored, setErrored] = useState(false);
  const initialsStyle = {
    width: size,
    height: size,
    borderRadius: '50%',
    background: persona.accent.bg,
    color: persona.accent.text,
    border: `2px solid ${persona.accent.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: size * 0.36,
    fontWeight: 600,
    flexShrink: 0,
  } as const;
  if (errored || !persona.photo) {
    return <Box sx={initialsStyle}>{persona.initials}</Box>;
  }
  return (
    <Box
      component="img"
      src={persona.photo}
      alt={persona.fullName}
      onError={() => setErrored(true)}
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        objectFit: 'cover',
        border: `2px solid ${persona.accent.border}`,
        flexShrink: 0,
      }}
    />
  );
}

// ─── Product icon — uses official Datasite SVG when available, otherwise letter mark ──
function ProductIcon({ product, size = 28 }: { product: Product; size?: number }) {
  const [errored, setErrored] = useState(false);
  if (product.iconUrl && !errored) {
    return (
      <Box
        component="img"
        src={product.iconUrl}
        alt={product.name}
        onError={() => setErrored(true)}
        sx={{
          width: size,
          height: size,
          objectFit: 'contain',
          flexShrink: 0,
        }}
      />
    );
  }
  // Letter-mark fallback for core products without a public icon
  const isCore = product.category === 'core';
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: 1,
        background: isCore ? '#191919' : '#F7F6F2',
        color: isCore ? '#FFFFFF' : '#323232',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.34,
        fontWeight: 700,
        letterSpacing: 0,
        flexShrink: 0,
      }}
    >
      {product.letterMark ?? product.name.slice(0, 2).toUpperCase()}
    </Box>
  );
}

// ─── State pill — only renders for non-shipped products ───────────────────────
function StatePill({ state, size = 'sm' }: { state: Product['state']; size?: 'sm' | 'md' }) {
  if (state === 'shipped') return null;
  const v = STATE_PILL[state];
  return (
    <Box
      sx={{
        fontSize: size === 'sm' ? 9 : 10,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: v.color,
        background: v.bg,
        borderRadius: 0.75,
        px: size === 'sm' ? 0.5 : 0.75,
        py: 0.25,
        whiteSpace: 'nowrap',
      }}
    >
      {v.label}
    </Box>
  );
}

// ─── Persona switcher ────────────────────────────────────────────────────────
function PersonaSwitcher({
  active,
  onChange,
}: {
  active: PersonaId;
  onChange: (id: PersonaId) => void;
}) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', gap: 1.5 }}>
      {PERSONA_ORDER.map((id) => {
        const persona = PERSONAS[id];
        const isActive = active === id;
        return (
          <ButtonBase
            key={id}
            onClick={() => onChange(id)}
            sx={{
              flex: '1 1 0',
              minWidth: 220,
              textAlign: 'left',
              borderRadius: 2,
              p: 2,
              gap: 1.5,
              display: 'flex',
              alignItems: 'center',
              border: '1.5px solid',
              borderColor: isActive ? persona.accent.main : 'rgba(0,0,0,0.12)',
              background: isActive ? persona.accent.bg : '#FFFFFF',
              boxShadow: isActive
                ? `0 0 0 3px ${persona.accent.bg}, 0 1px 2px rgba(0,0,0,0.04)`
                : 'none',
              transition: 'all .18s ease',
              '&:hover': {
                borderColor: isActive ? persona.accent.main : persona.accent.border,
                background: isActive ? persona.accent.bg : '#FAFAF7',
              },
            }}
          >
            <PersonaAvatar persona={persona} size={44} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: isActive ? persona.accent.text : '#323232',
                  lineHeight: 1.2,
                  mb: 0.25,
                }}
              >
                {persona.name}
              </Typography>
              <Typography
                sx={{
                  fontSize: 12,
                  color: isActive ? persona.accent.text : '#6A6A69',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {persona.role}
              </Typography>
            </Box>
            {isActive && (
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: persona.accent.main,
                  flexShrink: 0,
                }}
              />
            )}
          </ButtonBase>
        );
      })}
    </Stack>
  );
}

// ─── Persona summary panel ───────────────────────────────────────────────────
function PersonaSummary({ persona }: { persona: Persona }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 2,
        border: `1px solid ${persona.accent.border}`,
        background: `linear-gradient(135deg, ${persona.accent.bg} 0%, #FFFFFF 70%)`,
      }}
    >
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <Stack
          direction="row"
          spacing={2}
          alignItems="flex-start"
          sx={{ flex: '0 0 auto', minWidth: 240 }}
        >
          <PersonaAvatar persona={persona} size={72} />
          <Box>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: persona.accent.text,
                mb: 0.5,
              }}
            >
              {persona.side}
            </Typography>
            <Typography sx={{ fontSize: 20, fontWeight: 600, lineHeight: 1.2, color: '#191919' }}>
              {persona.fullName}
            </Typography>
            <Typography sx={{ fontSize: 13, color: '#6A6A69', mt: 0.5 }}>
              {persona.role}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#868684', mt: 0.5 }}>
              Age {persona.age} · {persona.location}
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ flex: 1, borderLeft: { md: '1px solid rgba(0,0,0,0.08)' }, pl: { md: 3 } }}>
          <Typography
            sx={{
              fontSize: 14,
              fontStyle: 'italic',
              color: persona.accent.text,
              lineHeight: 1.55,
              mb: 1.5,
            }}
          >
            “{persona.tagline}”
          </Typography>
          <Stack spacing={1.25}>
            <Box>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#6A6A69',
                  mb: 0.5,
                }}
              >
                Primary goal
              </Typography>
              <Typography sx={{ fontSize: 13.5, color: '#323232', lineHeight: 1.55 }}>
                {persona.primaryGoal}
              </Typography>
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#6A6A69',
                  mb: 0.75,
                }}
              >
                Top pain points
              </Typography>
              <Stack spacing={0.5}>
                {persona.topPains.map((pain, i) => (
                  <Stack
                    key={i}
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    sx={{ fontSize: 12.5, color: '#4E4E4D', lineHeight: 1.55 }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: '#C02641',
                        mt: 0.85,
                        flexShrink: 0,
                      }}
                    />
                    <span>{pain}</span>
                  </Stack>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
}

// ─── Standalone toolkit — apps used outside the lifecycle ────────────────────
function StandaloneToolkit({ persona }: { persona: Persona }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: '1px solid rgba(0,0,0,0.1)',
        background: '#FFFFFF',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
        <FontAwesomeIcon icon={faSparkles} style={{ fontSize: 13, color: persona.accent.main }} />
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: persona.accent.text,
          }}
        >
          {persona.name}'s standalone toolkit
        </Typography>
      </Stack>
      <Typography sx={{ fontSize: 12.5, color: '#6A6A69', lineHeight: 1.5, mb: 2 }}>
        Apps {persona.name} uses outside the M&A lifecycle — no active deal room required.
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(auto-fill, minmax(280px, 1fr))' },
          gap: 1.5,
        }}
      >
        {persona.standaloneToolkit.map((entry) => {
          const product = PRODUCTS[entry.productId];
          return (
            <Stack
              key={entry.productId}
              direction="row"
              spacing={1.5}
              alignItems="flex-start"
              sx={{
                p: 1.25,
                borderRadius: 1.5,
                border: '1px solid rgba(0,0,0,0.08)',
                background: '#FAFAF7',
              }}
            >
              <ProductIcon product={product} size={32} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.25 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#191919' }}>
                    {product.name}
                  </Typography>
                  <StatePill state={product.state} />
                </Stack>
                <Typography sx={{ fontSize: 12, color: '#4E4E4D', lineHeight: 1.5 }}>
                  {entry.context}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Box>
    </Paper>
  );
}

// ─── Mini product dot for the timeline ───────────────────────────────────────
function ProductMiniIcon({ product }: { product: Product }) {
  return (
    <Tooltip
      arrow
      title={
        <Box sx={{ p: 0.5 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.25 }}>
            <Box sx={{ fontWeight: 600, fontSize: 12 }}>{product.name}</Box>
            {product.state !== 'shipped' && (
              <Box
                sx={{
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: STATE_PILL[product.state].color,
                  background: STATE_PILL[product.state].bg,
                  borderRadius: 0.5,
                  px: 0.4,
                  py: 0.1,
                }}
              >
                {STATE_PILL[product.state].label}
              </Box>
            )}
          </Stack>
          <Box sx={{ fontSize: 11, opacity: 0.85 }}>{product.shortDescription}</Box>
        </Box>
      }
    >
      <Box sx={{ position: 'relative', cursor: 'help' }}>
        <ProductIcon product={product} size={20} />
        {product.state !== 'shipped' && (
          <Box
            sx={{
              position: 'absolute',
              top: -3,
              right: -3,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: STATE_PILL[product.state].bg,
              border: '1.5px solid #FFFFFF',
            }}
          />
        )}
      </Box>
    </Tooltip>
  );
}

// ─── Timeline node ───────────────────────────────────────────────────────────
function StageNode({
  stage,
  persona,
  selected,
  onClick,
}: {
  stage: typeof STAGES[number];
  persona: Persona;
  selected: boolean;
  onClick: () => void;
}) {
  const detail = persona.stages[stage.id];
  const emphasis = detail.emphasis;
  const circleSize = 44;
  const showProducts = detail.products.slice(0, 3);

  // Layered visual ramp — size + color weight from lightest (light touch) to
  // heaviest (heavy involvement). Pulled from the persona's accent palette so
  // every persona ramps in their own hue.
  const unselectedStyle = (() => {
    if (emphasis === 'high') {
      return {
        bg: persona.accent.main,
        border: persona.accent.text,
        icon: '#FFFFFF',
        labelColor: persona.accent.text,
        labelWeight: 600,
        opacity: 1,
      };
    }
    if (emphasis === 'medium') {
      return {
        bg: persona.accent.border,
        border: persona.accent.main,
        icon: persona.accent.text,
        labelColor: persona.accent.text,
        labelWeight: 500,
        opacity: 1,
      };
    }
    return {
      bg: persona.accent.bg,
      border: persona.accent.border,
      icon: persona.accent.border,
      labelColor: '#868684',
      labelWeight: 500,
      opacity: 0.85,
    };
  })();

  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        flex: '1 1 0',
        minWidth: 0,
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        py: 1.5,
        px: 1,
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'background .15s',
        '&:hover': { background: 'rgba(0,0,0,0.025)' },
      }}
    >
      <Box
        sx={{
          width: circleSize,
          height: circleSize,
          borderRadius: '50%',
          background: selected ? persona.accent.main : unselectedStyle.bg,
          border: `2px solid ${selected ? persona.accent.main : unselectedStyle.border}`,
          color: selected ? '#FFFFFF' : unselectedStyle.icon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all .2s',
          opacity: selected ? 1 : unselectedStyle.opacity,
          boxShadow: selected ? `0 0 0 4px ${persona.accent.bg}` : 'none',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <FontAwesomeIcon icon={STAGE_ICONS[stage.id]} style={{ fontSize: 18 }} />
      </Box>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: selected ? 600 : unselectedStyle.labelWeight,
          color: selected ? persona.accent.text : unselectedStyle.labelColor,
          textAlign: 'center',
          lineHeight: 1.25,
        }}
      >
        {stage.shortName}
      </Typography>
      <Stack
        direction="row"
        spacing={0.75}
        sx={{
          minHeight: 22,
          alignItems: 'center',
          opacity: emphasis === 'light' && !selected ? 0.65 : 1,
        }}
      >
        {showProducts.map((p) => (
          <ProductMiniIcon key={p.productId} product={PRODUCTS[p.productId]} />
        ))}
      </Stack>
    </ButtonBase>
  );
}

// ─── Timeline ─────────────────────────────────────────────────────────────────
function Timeline({
  persona,
  selectedStage,
  onSelect,
}: {
  persona: Persona;
  selectedStage: StageId;
  onSelect: (id: StageId) => void;
}) {
  return (
    <Box sx={{ position: 'relative', overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'absolute',
          left: '6%',
          right: '6%',
          top: 36,
          height: 2,
          background: `linear-gradient(90deg, ${persona.accent.border} 0%, ${persona.accent.main} 50%, ${persona.accent.border} 100%)`,
          opacity: 0.35,
          zIndex: 1,
        }}
      />
      <Stack
        direction="row"
        sx={{
          position: 'relative',
          zIndex: 2,
          alignItems: 'flex-start',
          minWidth: 760,
        }}
      >
        {STAGES.map((stage) => (
          <StageNode
            key={stage.id}
            stage={stage}
            persona={persona}
            selected={selectedStage === stage.id}
            onClick={() => onSelect(stage.id)}
          />
        ))}
      </Stack>
    </Box>
  );
}

// ─── Product detail card — inline expansion within the stage panel ───────────
function ProductDetailCard({
  product,
  usage,
  onClose,
}: {
  product: Product;
  usage: string;
  onClose: () => void;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: '1px solid rgba(0,0,0,0.12)',
        background: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <ProductIcon product={product} size={44} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5, flexWrap: 'wrap' }}>
            <Typography sx={{ fontSize: 16, fontWeight: 600, color: '#191919' }}>
              {product.name}
            </Typography>
            <StatePill state={product.state} size="md" />
            <Box
              sx={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#868684',
                px: 0.75,
                py: 0.25,
                borderRadius: 0.75,
                background: '#F7F6F2',
              }}
            >
              {product.category === 'core' ? 'Core product' : 'App'}
            </Box>
          </Stack>
          <Typography sx={{ fontSize: 13, color: '#4E4E4D', lineHeight: 1.55, mb: 1 }}>
            {product.description}
          </Typography>
          <Box
            sx={{
              p: 1.25,
              borderRadius: 1.25,
              background: '#FAFAF7',
              border: '1px solid rgba(0,0,0,0.06)',
            }}
          >
            <Typography
              sx={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#6A6A69',
                mb: 0.5,
              }}
            >
              How this persona uses it at this stage
            </Typography>
            <Typography sx={{ fontSize: 13, color: '#323232', lineHeight: 1.55 }}>
              {usage}
            </Typography>
          </Box>
        </Box>
        <ButtonBase
          onClick={onClose}
          aria-label="Close product detail"
          sx={{
            width: 28,
            height: 28,
            borderRadius: 1,
            color: '#6A6A69',
            '&:hover': { background: 'rgba(0,0,0,0.04)', color: '#191919' },
          }}
        >
          <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
        </ButtonBase>
      </Stack>
    </Paper>
  );
}

// ─── Product chip used inside the stage detail panel ─────────────────────────
function ProductButton({
  product,
  selected,
  onClick,
}: {
  product: Product;
  selected: boolean;
  onClick: () => void;
}) {
  const isDashed = product.state !== 'shipped';
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        p: '8px',
        borderRadius: '8px',
        background: '#FFFFFF',
        border: `1.5px ${isDashed ? 'dashed' : 'solid'} ${selected ? '#191919' : 'rgba(0,0,0,0.25)'}`,
        color: '#191919',
        fontSize: 12,
        fontWeight: 500,
        transition: 'all .15s',
        boxShadow: selected ? '0 0 0 3px rgba(25,25,25,0.08)' : 'none',
        '&:hover': {
          transform: 'translateY(-1px)',
          boxShadow: '0 3px 10px rgba(0,0,0,0.08)',
          borderColor: selected ? '#191919' : 'rgba(0,0,0,0.45)',
        },
      }}
    >
      <ProductIcon product={product} size={22} />
      <Box component="span">{product.name}</Box>
      <StatePill state={product.state} />
    </ButtonBase>
  );
}

// ─── Stage detail panel ───────────────────────────────────────────────────────
function StageDetail({ persona, stageId }: { persona: Persona; stageId: StageId }) {
  const stage = STAGES.find((s) => s.id === stageId)!;
  const detail = persona.stages[stageId];
  const [openProductId, setOpenProductId] = useState<string | null>(null);

  const openProduct = openProductId ? PRODUCTS[openProductId] : null;
  const openProductTouch = openProductId
    ? detail.products.find((p) => p.productId === openProductId)
    : undefined;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 4 },
        borderRadius: 2,
        border: '1px solid rgba(0,0,0,0.1)',
        background: '#FFFFFF',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{ mb: 2.5, pb: 2.5, borderBottom: '1px solid rgba(0,0,0,0.08)' }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: persona.accent.main,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <FontAwesomeIcon icon={STAGE_ICONS[stageId]} style={{ fontSize: 18 }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: persona.accent.text,
              }}
            >
              Stage {stage.number} of {STAGES.length}
            </Typography>
            <Box
              sx={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#6A6A69',
                background: '#F7F6F2',
                borderRadius: 0.75,
                px: 0.75,
                py: 0.25,
              }}
            >
              {detail.emphasis === 'high'
                ? 'Heavy involvement'
                : detail.emphasis === 'medium'
                  ? 'Active involvement'
                  : 'Light touch'}
            </Box>
          </Stack>
          <Typography
            sx={{ fontSize: 22, fontWeight: 600, color: '#191919', mt: 0.5, lineHeight: 1.2 }}
          >
            {stage.name}
          </Typography>
          <Typography sx={{ fontSize: 13, color: '#6A6A69', mt: 0.25 }}>{stage.blurb}</Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          p: 2,
          borderRadius: 1.5,
          background: persona.accent.bg,
          border: `1px solid ${persona.accent.border}`,
          mb: 3,
        }}
      >
        <Typography
          sx={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: persona.accent.text,
            mb: 0.5,
          }}
        >
          {persona.name}'s goal at this stage
        </Typography>
        <Typography sx={{ fontSize: 14.5, color: '#191919', lineHeight: 1.55 }}>
          {detail.goal}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 0,
          mb: 3,
          border: '1px solid rgba(0,0,0,0.08)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ p: 2.5, borderRight: { md: '1px solid rgba(0,0,0,0.08)' } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <FontAwesomeIcon
              icon={faCircleCheck}
              style={{ fontSize: 13, color: persona.accent.main }}
            />
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: persona.accent.text,
              }}
            >
              Jobs to be done
            </Typography>
          </Stack>
          <Stack spacing={1.25}>
            {detail.jobs.map((job, i) => (
              <Stack key={i} direction="row" spacing={1.25} alignItems="flex-start">
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: persona.accent.main,
                    mt: 0.85,
                    flexShrink: 0,
                  }}
                />
                <Typography sx={{ fontSize: 13, color: '#323232', lineHeight: 1.6 }}>
                  {job}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Box sx={{ p: 2.5, background: '#FAFAF7' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <FontAwesomeIcon icon={faCircleInfo} style={{ fontSize: 13, color: '#C02641' }} />
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#C02641',
              }}
            >
              Pain points
            </Typography>
          </Stack>
          <Stack spacing={1.25}>
            {detail.pains.map((pain, i) => (
              <Stack key={i} direction="row" spacing={1.25} alignItems="flex-start">
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#C02641',
                    mt: 0.85,
                    flexShrink: 0,
                  }}
                />
                <Typography sx={{ fontSize: 13, color: '#4E4E4D', lineHeight: 1.6 }}>
                  {pain}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Box>

      <Box>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#323232',
            }}
          >
            Datasite apps & products at this stage
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: '#868684' }}>· click for detail</Typography>
        </Stack>
        {detail.products.length === 0 ? (
          <Box
            sx={{
              p: 2,
              borderRadius: 1.5,
              border: '1px dashed rgba(0,0,0,0.15)',
              background: '#FAFAF7',
              fontSize: 12.5,
              color: '#6A6A69',
              fontStyle: 'italic',
              lineHeight: 1.55,
            }}
          >
            No notable Datasite touchpoints at this stage — {persona.name} is upstream or downstream of where the platform converges (around the VDR).
          </Box>
        ) : (
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {detail.products.map((touch) => {
              const product = PRODUCTS[touch.productId];
              return (
                <ProductButton
                  key={touch.productId}
                  product={product}
                  selected={openProductId === touch.productId}
                  onClick={() =>
                    setOpenProductId(openProductId === touch.productId ? null : touch.productId)
                  }
                />
              );
            })}
          </Stack>
        )}
        <Collapse in={!!openProduct} timeout={200}>
          <Box sx={{ mt: 2 }}>
            {openProduct && openProductTouch && (
              <ProductDetailCard
                product={openProduct}
                usage={openProductTouch.usage}
                onClose={() => setOpenProductId(null)}
              />
            )}
          </Box>
        </Collapse>
      </Box>
    </Paper>
  );
}

// ─── Top: emphasis indicator legend (small, sits next to timeline) ─────────────
function EmphasisLegend({ persona }: { persona: Persona }) {
  // Mirrors the size + color ramp used inside StageNode so the legend reads as
  // "this is what those circles in the timeline mean".
  const SWATCH_SIZE = 14;
  const tiers = [
    { label: 'Heavy', bg: persona.accent.main, border: persona.accent.text },
    { label: 'Active', bg: persona.accent.border, border: persona.accent.main },
    { label: 'Light', bg: persona.accent.bg, border: persona.accent.border },
  ];
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'wrap' }}>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#868684',
        }}
      >
        Persona involvement
      </Typography>
      {tiers.map((tier) => (
        <Stack key={tier.label} direction="row" spacing={0.5} alignItems="center">
          <Box
            sx={{
              width: SWATCH_SIZE,
              height: SWATCH_SIZE,
              borderRadius: '50%',
              background: tier.bg,
              border: `2px solid ${tier.border}`,
              flexShrink: 0,
            }}
          />
          <Typography sx={{ fontSize: 11, color: '#6A6A69' }}>{tier.label}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function AppJourneyMap() {
  const [activePersona, setActivePersona] = useState<PersonaId>('daniel');
  const [selectedStage, setSelectedStage] = useState<StageId>('research');
  const detailRef = useRef<HTMLDivElement>(null);

  const persona = useMemo(() => PERSONAS[activePersona], [activePersona]);

  const handleStageSelect = (id: StageId) => {
    setSelectedStage(id);
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <Box
      sx={{
        fontFamily: "'Figtree', system-ui, -apple-system, sans-serif",
        background: '#FAFAF7',
        minHeight: '100%',
        py: { xs: 4, md: 6 },
        px: { xs: 3, md: 6 },
        color: '#191919',
      }}
    >
      <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <Box
              sx={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#191919',
                background: '#FFFFFF',
                border: '1px solid rgba(0,0,0,0.12)',
                borderRadius: 0.75,
                px: 0.75,
                py: 0.4,
              }}
            >
              Internal · Journey map
            </Box>
          </Stack>
          <Typography
            sx={{
              fontSize: { xs: 28, md: 34 },
              fontWeight: 600,
              letterSpacing: '-0.01em',
              lineHeight: 1.15,
              color: '#191919',
              mb: 1,
            }}
          >
            App journey map
          </Typography>
          <Typography sx={{ fontSize: 14, color: '#4E4E4D', maxWidth: 760, lineHeight: 1.6 }}>
            How our three primary personas — Daniel, Desmond, and Deborah — move through the deal-making process and engage with Datasite's apps and products along the way. Switch personas to compare; click a stage to see how the experience changes.
          </Typography>
        </Box>

        {/* Persona switcher */}
        <Box sx={{ mb: 3 }}>
          <PersonaSwitcher active={activePersona} onChange={setActivePersona} />
        </Box>

        {/* Active persona summary */}
        <Fade key={activePersona} in timeout={250}>
          <Box sx={{ mb: 4 }}>
            <PersonaSummary persona={persona} />
          </Box>
        </Fade>

        {/* Timeline */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3 },
            mb: 3,
            borderRadius: 2,
            border: '1px solid rgba(0,0,0,0.1)',
            background: '#FFFFFF',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: persona.accent.text,
                  mb: 0.5,
                }}
              >
                {persona.name}'s journey
              </Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 600, color: '#191919' }}>
                The deal lifecycle, end to end
              </Typography>
            </Box>
            <EmphasisLegend persona={persona} />
          </Stack>

          <Box sx={{ overflowX: 'auto', mx: { xs: -2.5, md: -3 }, px: { xs: 2.5, md: 3 } }}>
            <Timeline
              persona={persona}
              selectedStage={selectedStage}
              onSelect={handleStageSelect}
            />
          </Box>

          <Stack
            direction="row"
            spacing={0.75}
            alignItems="center"
            sx={{ mt: 2.5, color: '#868684' }}
          >
            <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 11 }} />
            <Typography sx={{ fontSize: 11.5 }}>
              Click any stage to see how {persona.name} works at that point in the deal.
            </Typography>
          </Stack>
        </Paper>

        {/* Stage detail */}
        <Box ref={detailRef} sx={{ scrollMarginTop: 24, mb: 3 }}>
          <Fade key={`${activePersona}-${selectedStage}`} in timeout={250}>
            <Box>
              <StageDetail persona={persona} stageId={selectedStage} />
            </Box>
          </Fade>
        </Box>

        {/* Standalone toolkit */}
        <Fade key={`toolkit-${activePersona}`} in timeout={250}>
          <Box>
            <StandaloneToolkit persona={persona} />
          </Box>
        </Fade>
      </Box>
    </Box>
  );
}
