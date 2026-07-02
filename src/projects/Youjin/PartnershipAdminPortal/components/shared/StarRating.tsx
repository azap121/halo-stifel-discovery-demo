import { Box, Typography } from '@mui/material';

interface Props {
  value: number;
  count: number;
}

export function StarRating({ value, count }: Props) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'warning.main' }}>★</Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{value.toFixed(1)}</Typography>
      <Typography variant="caption" color="text.secondary">({count})</Typography>
    </Box>
  );
}
