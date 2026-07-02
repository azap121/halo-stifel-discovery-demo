import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  Rating,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  faStar as faStarSolid,
  faThumbsDown as faThumbsDownSolid,
  faThumbsUp as faThumbsUpSolid,
} from '@fortawesome/pro-solid-svg-icons';
import {
  faFaceFrown,
  faFaceMeh,
  faFaceSmile,
  faFaceSmileBeam,
  faFaceTired,
  faFire,
  faHeart,
  faThumbsDown,
  faThumbsUp,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { DatasitePageHeader, DatasitePrototypeShell } from '~/shared';

type VariationCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

function VariationCard({ title, description, children }: VariationCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
}

function StarRatingVariation() {
  const [value, setValue] = useState<number | null>(4);
  const [hover, setHover] = useState(-1);
  const labels: Record<number, string> = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very good',
    5: 'Excellent',
  };
  const display = hover !== -1 ? hover : value ?? 0;
  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Rating
        value={value}
        precision={1}
        size="large"
        onChange={(_, v) => setValue(v)}
        onChangeActive={(_, v) => setHover(v)}
      />
      <Typography variant="body2" color="text.secondary" sx={{ minHeight: 20 }}>
        {display ? labels[display] : 'Not rated'}
      </Typography>
    </Stack>
  );
}

function HalfStarRatingVariation() {
  const [value, setValue] = useState<number | null>(3.5);
  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Rating value={value} precision={0.5} size="large" onChange={(_, v) => setValue(v)} />
      <Typography variant="body2" color="text.secondary">
        {value?.toFixed(1) ?? '—'} / 5.0
      </Typography>
    </Stack>
  );
}

function ThumbsVariation() {
  const [value, setValue] = useState<'up' | 'down' | null>('up');
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <IconButton
        onClick={() => setValue(value === 'up' ? null : 'up')}
        sx={{
          color: value === 'up' ? 'success.main' : 'text.secondary',
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <FontAwesomeIcon icon={value === 'up' ? faThumbsUpSolid : faThumbsUp} />
      </IconButton>
      <IconButton
        onClick={() => setValue(value === 'down' ? null : 'down')}
        sx={{
          color: value === 'down' ? 'error.main' : 'text.secondary',
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <FontAwesomeIcon icon={value === 'down' ? faThumbsDownSolid : faThumbsDown} />
      </IconButton>
      <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
        {value === 'up' ? 'Helpful' : value === 'down' ? 'Not helpful' : 'No feedback'}
      </Typography>
    </Stack>
  );
}

function NumericScaleVariation() {
  const [value, setValue] = useState<number | null>(7);
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <Button
            key={n}
            size="small"
            variant={value === n ? 'contained' : 'outlined'}
            onClick={() => setValue(n)}
            sx={{ minWidth: 36, px: 0 }}
          >
            {n}
          </Button>
        ))}
      </Stack>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="caption" color="text.secondary">
          1 — Low quality
        </Typography>
        <Typography variant="caption" color="text.secondary">
          10 — High quality
        </Typography>
      </Stack>
    </Stack>
  );
}

function NpsVariation() {
  const [value, setValue] = useState<number | null>(9);
  const colorFor = (n: number) => {
    if (n <= 6) return 'error';
    if (n <= 8) return 'warning';
    return 'success';
  };
  const segment = value === null ? null : value <= 6 ? 'Detractor' : value <= 8 ? 'Passive' : 'Promoter';
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={0.5}>
        {Array.from({ length: 11 }, (_, i) => i).map((n) => (
          <Button
            key={n}
            size="small"
            variant={value === n ? 'contained' : 'outlined'}
            color={value === n ? colorFor(n) : 'inherit'}
            onClick={() => setValue(n)}
            sx={{ minWidth: 32, px: 0 }}
          >
            {n}
          </Button>
        ))}
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="caption" color="text.secondary">
          Not at all likely
        </Typography>
        {segment && (
          <Chip
            label={segment}
            size="small"
            color={value !== null ? colorFor(value) : 'default'}
            variant="outlined"
          />
        )}
        <Typography variant="caption" color="text.secondary">
          Extremely likely
        </Typography>
      </Stack>
    </Stack>
  );
}

function EmojiReactionVariation() {
  const [value, setValue] = useState<number | null>(4);
  const faces = [
    { n: 1, icon: faFaceTired, label: 'Awful' },
    { n: 2, icon: faFaceFrown, label: 'Bad' },
    { n: 3, icon: faFaceMeh, label: 'Okay' },
    { n: 4, icon: faFaceSmile, label: 'Good' },
    { n: 5, icon: faFaceSmileBeam, label: 'Great' },
  ];
  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Stack direction="row" spacing={1}>
        {faces.map(({ n, icon }) => (
          <IconButton
            key={n}
            onClick={() => setValue(n)}
            sx={{
              fontSize: 28,
              color: value === n ? 'primary.main' : 'text.secondary',
              border: 1,
              borderColor: value === n ? 'primary.main' : 'divider',
              borderRadius: 2,
            }}
          >
            <FontAwesomeIcon icon={icon} />
          </IconButton>
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {value ? faces.find((f) => f.n === value)?.label : 'Tap to rate'}
      </Typography>
    </Stack>
  );
}

function SliderRatingVariation() {
  const [value, setValue] = useState(72);
  return (
    <Stack spacing={1}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          / 100 confidence
        </Typography>
      </Box>
      <Slider
        value={value}
        min={0}
        max={100}
        onChange={(_, v) => setValue(v as number)}
      />
    </Stack>
  );
}

function StarsWithReviewVariation() {
  const [value, setValue] = useState<number | null>(5);
  const [text, setText] = useState('Strong financials, clean cap table. Recommend advancing to LOI.');
  return (
    <Stack spacing={1.5}>
      <Rating value={value} size="medium" onChange={(_, v) => setValue(v)} />
      <TextField
        multiline
        minRows={2}
        size="small"
        placeholder="Add a note for your team…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button size="small" variant="text">
          Cancel
        </Button>
        <Button size="small" variant="contained">
          Submit rating
        </Button>
      </Stack>
    </Stack>
  );
}

function CategoryRatingVariation() {
  const categories = ['Financials', 'Legal', 'Operations', 'Market fit'];
  const [values, setValues] = useState<Record<string, number | null>>({
    Financials: 5,
    Legal: 4,
    Operations: 3,
    'Market fit': 4,
  });
  return (
    <Stack spacing={1}>
      {categories.map((cat) => (
        <Stack key={cat} direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="body2">{cat}</Typography>
          <Rating
            size="small"
            value={values[cat] ?? null}
            onChange={(_, v) => setValues((prev) => ({ ...prev, [cat]: v }))}
          />
        </Stack>
      ))}
    </Stack>
  );
}

function PriorityChipsVariation() {
  const [value, setValue] = useState<string | null>('high');
  const options = [
    { id: 'critical', label: 'Critical', color: 'error' as const },
    { id: 'high', label: 'High', color: 'warning' as const },
    { id: 'medium', label: 'Medium', color: 'info' as const },
    { id: 'low', label: 'Low', color: 'default' as const },
  ];
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {options.map((opt) => (
        <Chip
          key={opt.id}
          label={opt.label}
          color={value === opt.id ? opt.color : 'default'}
          variant={value === opt.id ? 'filled' : 'outlined'}
          onClick={() => setValue(opt.id)}
          icon={opt.id === 'critical' ? <FontAwesomeIcon icon={faFire} /> : undefined}
        />
      ))}
    </Stack>
  );
}

function ToggleQualityVariation() {
  const [value, setValue] = useState<string | null>('strong');
  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, v) => setValue(v)}
      fullWidth
      size="small"
    >
      <ToggleButton value="weak">Weak</ToggleButton>
      <ToggleButton value="moderate">Moderate</ToggleButton>
      <ToggleButton value="strong">Strong</ToggleButton>
    </ToggleButtonGroup>
  );
}

function ReadOnlySummaryVariation() {
  const distribution = [
    { stars: 5, count: 38 },
    { stars: 4, count: 24 },
    { stars: 3, count: 9 },
    { stars: 2, count: 3 },
    { stars: 1, count: 1 },
  ];
  const total = distribution.reduce((a, b) => a + b.count, 0);
  const avg =
    distribution.reduce((a, b) => a + b.stars * b.count, 0) / total;
  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Typography variant="h3" sx={{ fontWeight: 600, lineHeight: 1 }}>
          {avg.toFixed(1)}
        </Typography>
        <Stack>
          <Rating value={avg} precision={0.1} readOnly size="small" />
          <Typography variant="caption" color="text.secondary">
            {total} ratings
          </Typography>
        </Stack>
      </Stack>
      <Stack spacing={0.5}>
        {distribution.map((row) => (
          <Stack key={row.stars} direction="row" alignItems="center" spacing={1.5}>
            <Typography variant="caption" sx={{ width: 12 }}>
              {row.stars}
            </Typography>
            <FontAwesomeIcon icon={faStarSolid} style={{ fontSize: 11, opacity: 0.6 }} />
            <LinearProgress
              variant="determinate"
              value={(row.count / total) * 100}
              sx={{ flex: 1, height: 6, borderRadius: 3 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ width: 24, textAlign: 'right' }}>
              {row.count}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

function HeartFavoriteVariation() {
  const [favorited, setFavorited] = useState(true);
  const [count, setCount] = useState(127);
  const toggle = () => {
    setFavorited((f) => {
      setCount((c) => c + (f ? -1 : 1));
      return !f;
    });
  };
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <IconButton
        onClick={toggle}
        sx={{
          color: favorited ? 'error.main' : 'text.secondary',
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <FontAwesomeIcon icon={faHeart} />
      </IconButton>
      <Typography variant="body2" color="text.secondary">
        {count} {count === 1 ? 'team member finds' : 'team members find'} this useful
      </Typography>
    </Stack>
  );
}

function InlineRowRatingVariation() {
  const documents = [
    { name: 'Project Atlas — Financial model v3.xlsx', rating: 5 },
    { name: 'Q3 Management presentation.pdf', rating: 4 },
    { name: 'Legal — Cap table summary.docx', rating: 3 },
    { name: 'Customer cohort analysis.xlsx', rating: null },
  ];
  const [values, setValues] = useState<(number | null)[]>(documents.map((d) => d.rating));
  return (
    <Stack divider={<Divider flexItem />}>
      {documents.map((doc, i) => (
        <Stack
          key={doc.name}
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ py: 1 }}
        >
          <Typography variant="body2" noWrap sx={{ flex: 1, mr: 2 }}>
            {doc.name}
          </Typography>
          <Rating
            size="small"
            value={values[i]}
            onChange={(_, v) =>
              setValues((prev) => {
                const next = [...prev];
                next[i] = v;
                return next;
              })
            }
          />
        </Stack>
      ))}
    </Stack>
  );
}

export default function RatingSystem() {
  return (
    <DatasitePrototypeShell productMode="diligence">
      <DatasitePageHeader
        title="Rating System"
        description="Variations and options for rating UI patterns across deal-room workflows."
      />
      <Box sx={{ p: 4 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 3,
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
          }}
        >
          <VariationCard
            title="Classic stars"
            description="Standard 1–5 stars with descriptive labels on hover."
          >
            <StarRatingVariation />
          </VariationCard>

          <VariationCard
            title="Half-star precision"
            description="Stars with 0.5 increments for finer-grained scoring."
          >
            <HalfStarRatingVariation />
          </VariationCard>

          <VariationCard
            title="Thumbs up / down"
            description="Binary signal for quick helpful / not-helpful feedback."
          >
            <ThumbsVariation />
          </VariationCard>

          <VariationCard
            title="Numeric 1–10"
            description="Discrete buttons for scoring document or deal quality."
          >
            <NumericScaleVariation />
          </VariationCard>

          <VariationCard
            title="NPS 0–10"
            description="Likelihood-to-recommend with auto-segmented promoter / passive / detractor."
          >
            <NpsVariation />
          </VariationCard>

          <VariationCard
            title="Emoji reactions"
            description="Expressive 5-face scale for sentiment and qualitative checks."
          >
            <EmojiReactionVariation />
          </VariationCard>

          <VariationCard
            title="Confidence slider"
            description="Continuous 0–100 score for analyst confidence or fit."
          >
            <SliderRatingVariation />
          </VariationCard>

          <VariationCard
            title="Stars + written review"
            description="Pair a quick score with optional team-facing context."
          >
            <StarsWithReviewVariation />
          </VariationCard>

          <VariationCard
            title="Multi-category rubric"
            description="Score across diligence dimensions in one panel."
          >
            <CategoryRatingVariation />
          </VariationCard>

          <VariationCard
            title="Priority chips"
            description="Tag with a discrete severity rather than a numeric score."
          >
            <PriorityChipsVariation />
          </VariationCard>

          <VariationCard
            title="Strength toggle"
            description="Three-step qualitative rating for evaluator notes."
          >
            <ToggleQualityVariation />
          </VariationCard>

          <VariationCard
            title="Heart / favorite"
            description="Aggregate signal — useful items rise to the top."
          >
            <HeartFavoriteVariation />
          </VariationCard>

          <VariationCard
            title="Inline row ratings"
            description="Rate items inside a list without leaving the table."
          >
            <InlineRowRatingVariation />
          </VariationCard>

          <VariationCard
            title="Read-only summary"
            description="Aggregate breakdown for a document or deal — no input."
          >
            <ReadOnlySummaryVariation />
          </VariationCard>
        </Box>

        <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 6, opacity: 0.6 }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>SM</Avatar>
          <Typography variant="caption" color="text.secondary">
            Designer review — Steven McAdams · {new Date().toLocaleDateString()}
          </Typography>
        </Stack>
      </Box>
    </DatasitePrototypeShell>
  );
}
