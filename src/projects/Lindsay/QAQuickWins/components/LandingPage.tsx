import { Box, Divider, Link, Stack, Typography, useTheme } from '@mui/material';
import { amber } from '~/theme/halo/theme';
import { HaloButton } from '~/theme/halo/components';

interface LandingPageProps {
  onQuickStart: () => void;
}

export default function LandingPage({ onQuickStart }: LandingPageProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        minHeight: '100%',
        bgcolor: '#F5F3F0',
        fontFamily: theme.typography.fontFamily,
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      {/* Left side: Hero text */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          pl: 12,
          pr: 8,
          py: 12,
          borderLeft: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box>
          {/* Main heading */}
          <Typography
            variant="h2"
            sx={{
              fontSize: '80px',
              fontWeight: 100,
              lineHeight: 0.9,
              color: theme.palette.text.primary,
              mb: 3,
              letterSpacing: '-1px',
            }}
          >
            The deal room,
            <br />
            <Typography
              component="span"
              variant="h2"
              sx={{
                fontSize: '80px',
                fontWeight: 100,
                lineHeight: 0.9,
                color: amber[600],
                fontStyle: 'italic',
                letterSpacing: '-1px',
              }}
            >
              answered.
            </Typography>
          </Typography>

          {/* Subtitle */}
          <Typography
            variant="h6"
            sx={{
              fontSize: '18px',
              lineHeight: 1.6,
              color: theme.palette.text.secondary,
              mb: 4,
              fontWeight: 400,
            }}
          >
            Route, draft and approve in Q&A. One source of truth for every question.
          </Typography>

          {/* Divider line */}
          <Box
            sx={{
              width: 60,
              height: 2,
              bgcolor: amber[600],
              mt: 2,
              mb: 4,
            }}
          />

          {/* 3x Faster */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              mt: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontSize: '16px',
                lineHeight: 1.6,
                fontWeight: 400,
                mb: 0.5,
              }}
            >
              Close 3x faster than email
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontSize: '13px',
                color: theme.palette.text.secondary,
                mt: 0.5,
              }}
            >
              Average across 14,000+ deals
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Right side: Stats panel */}
      <Box
        sx={{
          width: 420,
          flex: '0 0 auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          pr: 10,
          pl: 8,
          py: 12,
          bgcolor: 'common.white',
          borderLeft: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ width: '100%', mt: 'auto', mb: 'auto' }}>

          {/* Top label */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 400,
                mb: 0,
              }}
            >
              Quick start settings
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 400,
              }}
            >
              drafted from your deal:
            </Typography>
          </Box>

          {/* Stats items */}
          <Stack spacing={0} divider={<Box sx={{ height: 1, bgcolor: theme.palette.divider, my: 4 }} />}>
            {/* 07 Teams */}
            <Box>
              <Stack direction="row" alignItems="flex-start" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  variant="h3"
                  sx={{
                    color: amber[600],
                    lineHeight: 1,
                  }}
                >
                  07
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontSize: '18px',
                      lineHeight: 1.6,
                    }}
                  >
                    Teams
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '13px',
                      color: theme.palette.text.secondary,
                      mt: 0.5,
                    }}
                  >
                    identified based on roles
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* 24 Categories */}
            <Box>
              <Stack direction="row" alignItems="flex-start" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  variant="h3"
                  sx={{
                    color: amber[600],
                    lineHeight: 1,
                  }}
                >
                  24
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontSize: '18px',
                      lineHeight: 1.6,
                    }}
                  >
                    Categories
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '13px',
                      color: theme.palette.text.secondary,
                      mt: 0.5,
                    }}
                  >
                    from your folder taxonomy
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* 04 Routing */}
            <Box>
              <Stack direction="row" alignItems="flex-start" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  variant="h3"
                  sx={{
                    color: amber[600],
                    lineHeight: 1,
                  }}
                >
                  04
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontSize: '18px',
                      lineHeight: 1.6,
                    }}
                  >
                    Workflows
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '13px',
                      color: theme.palette.text.secondary,
                      mt: 0.5,
                    }}
                  >
                    for question routing
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>

          {/* Divider */}
          <Divider sx={{ my: 3 }} />

          {/* Button */}
          <Box sx={{ mb: 3 }}>
            <HaloButton
              variant="contained"
              size="large"
              onClick={onQuickStart}
              sx={{
                backgroundColor: amber[600],
                color: 'common.white',
                fontWeight: 600,
                paddingX: 3,
                paddingY: 1.5,
                fontSize: '14px',
                textTransform: 'capitalize',
                '&:hover': {
                  backgroundColor: amber.dark || amber[600],
                },
                width: '100%',
              }}
            >
              Q&A Quick Start
            </HaloButton>
          </Box>

          {/* Advanced configuration link */}
          <Link
            href="#"
            sx={{
              fontSize: '14px',
              color: theme.palette.text.secondary,
              textDecoration: 'none',
              display: 'block',
              textAlign: 'center',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            I'd like to use advanced settings instead
          </Link>
        </Box>
      </Box>
    </Box>
  );
}

