import { faPencilRuler } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Box, Stack, Typography, useTheme } from '@mui/material';

interface StubScreenProps {
  title: string;
  hint?: string;
  dense?: boolean;
}

export default function StubScreen({ title, hint, dense = false }: StubScreenProps) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: dense ? 240 : 420,
        border: `1px dashed ${theme.palette.divider}`,
        borderRadius: 2,
        bgcolor: 'background.default',
        p: dense ? 3 : 6,
      }}
    >
      <Stack spacing={1.5} alignItems="center" sx={{ textAlign: 'center', maxWidth: 420 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'action.hover',
            color: 'text.secondary',
          }}
        >
          <FontAwesomeIcon icon={faPencilRuler} style={{ fontSize: 18 }} />
        </Box>
        <Typography variant={dense ? 'subtitle1' : 'h6'} sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {hint ? (
          <Typography variant="body2" color="text.secondary">
            {hint}
          </Typography>
        ) : null}
      </Stack>
    </Box>
  );
}
