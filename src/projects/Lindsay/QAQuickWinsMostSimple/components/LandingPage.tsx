import { Box, Button, Divider, Stack, Typography, useTheme } from '@mui/material';
import { DatasitePrototypeShell, diligenceNavItems } from '~/shared';

interface LandingPageProps {
  onQuickStart: () => void;
}

export default function LandingPage({ onQuickStart }: LandingPageProps) {
  const theme = useTheme();
  const amber = theme.palette.warning;

  // Set Q&A as active nav item instead of Dashboard
  const navItems = diligenceNavItems.map(item => ({
    ...item,
    active: item.label === 'Q&A'
  }));

  return (
    <DatasitePrototypeShell
      productMode="diligence"
      topBarTitle="Q&A"
      breadcrumbs={['Projects', 'Project Orion', 'Q&A']}
      navItems={navItems}
    >
      <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        minHeight: '100%',
        bgcolor: '#F5F3F0',
        fontFamily: theme.typography.fontFamily,
      }}
    >
      {/* Left side: Hero text */}
      <Box
        sx={{
          flex: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          pl: 8,
          pr: 6,
          py: 8,
        }}
      >
        <Box>
          {/* Main heading */}
          <Typography
            sx={{
              fontSize: '120px',
              fontWeight: 100,
              lineHeight: 0.9,
              color: theme.palette.text.primary,
              mb: 3,
              fontFamily: '"Recoleta", serif',
              letterSpacing: '-1px',
            }}
          >
            The deal room,{' '}
            <Typography
              component="span"
              sx={{
                fontSize: '120px',
                fontWeight: 100,
                lineHeight: 0.9,
                color: amber.main,
                fontStyle: 'italic',
                fontFamily: '"Recoleta", serif',
                letterSpacing: '-1px',
              }}
            >
              answered.
            </Typography>
          </Typography>

          {/* Divider line */}
          <Box
            sx={{
              width: 60,
              height: 2,
              bgcolor: amber.main,
              mb: 4,
            }}
          />

          {/* Subtitle */}
          <Typography
            variant="h6"
            sx={{
              fontSize: '18px',
              lineHeight: 1.6,
              color: theme.palette.text.secondary,
              mb: 6,
              fontWeight: 400,
            }}
          >
            Route, draft and approve in one place. One source of truth for every question.
          </Typography>

          {/* Buttons */}
          <Stack direction="row" spacing={2} sx={{ mb: 4 }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                backgroundColor: 'transparent',
                color: theme.palette.text.primary,
                fontWeight: 600,
                paddingX: 3,
                paddingY: 1.5,
                fontSize: '14px',
                textTransform: 'capitalize',
                boxShadow: 'none',
                border: `1px solid ${theme.palette.divider}`,
                '&:hover': {
                  backgroundColor: 'transparent',
                  boxShadow: 'none',
                },
              }}
            >
              Advanced configuration
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={onQuickStart}
              sx={{
                backgroundColor: amber.main,
                color: '#FFFFFF',
                fontWeight: 600,
                paddingX: 3,
                paddingY: 1.5,
                fontSize: '14px',
                textTransform: 'capitalize',
                '&:hover': {
                  backgroundColor: amber.dark || amber.main,
                },
              }}
            >
              Quick start
            </Button>
          </Stack>

          {/* Helper text */}
          <Typography
            variant="body2"
            sx={{
              fontSize: '14px',
              lineHeight: 1.5,
              color: theme.palette.text.secondary,
              maxWidth: '50%',
            }}
          >
            Quick start configures teams, categories, and routing from your room. Adjust anything before publishing.
          </Typography>
        </Box>
      </Box>

      {/* Right side: Stats panel */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          pr: 8,
          pl: 6,
          py: 8,
          bgcolor: '#FFFFFF',
          borderLeft: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ width: '100%' }}>
          {/* Top label */}
          <Typography
            sx={{
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              color: theme.palette.text.primary,
              textTransform: 'uppercase',
              mb: 3,
              pb: 3,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            Drafted from your room:
          </Typography>

          {/* Stats items */}
          <Stack spacing={0} divider={<Box sx={{ height: 1, bgcolor: theme.palette.divider, my: 3 }} />}>
            {/* 24 Categories */}
            <Box>
              <Stack direction="row" alignItems="baseline" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  sx={{
                    fontSize: '40px',
                    fontWeight: 300,
                    color: amber.main,
                    lineHeight: 1,
                  }}
                >
                  24
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: theme.palette.text.primary,
                    }}
                  >
                    Categories
                  </Typography>
                  <Typography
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
              <Stack direction="row" justifyContent="flex-end" sx={{ pr: 1 }}>
                <Typography
                  sx={{
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme.palette.text.disabled,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Auto
                </Typography>
              </Stack>
            </Box>

            {/* 03 Teams */}
            <Box>
              <Stack direction="row" alignItems="baseline" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  sx={{
                    fontSize: '40px',
                    fontWeight: 300,
                    color: amber.main,
                    lineHeight: 1,
                  }}
                >
                  03
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: theme.palette.text.primary,
                    }}
                  >
                    Teams
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '13px',
                      color: theme.palette.text.secondary,
                      mt: 0.5,
                    }}
                  >
                    pulled from Access Roles
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" justifyContent="flex-end" sx={{ pr: 1 }}>
                <Typography
                  sx={{
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme.palette.text.disabled,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Auto
                </Typography>
              </Stack>
            </Box>

            {/* 07 Routing */}
            <Box>
              <Stack direction="row" alignItems="baseline" spacing={2} sx={{ mb: 0.5 }}>
                <Typography
                  sx={{
                    fontSize: '40px',
                    fontWeight: 300,
                    color: amber.main,
                    lineHeight: 1,
                  }}
                >
                  07
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: theme.palette.text.primary,
                    }}
                  >
                    Routing
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '13px',
                      color: theme.palette.text.secondary,
                      mt: 0.5,
                    }}
                  >
                    category by team rules
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" justifyContent="flex-end" sx={{ pr: 1 }}>
                <Typography
                  sx={{
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme.palette.text.disabled,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  Auto
                </Typography>
              </Stack>
            </Box>

            {/* Divider */}
            <Divider sx={{ mb: 3 }} />

            {/* 3x Faster */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <Typography
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: theme.palette.text.primary,
                  mb: 1,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontSize: '27px',
                    fontWeight: 100,
                    color: theme.palette.text.primary,
                    mr: 1,
                  }}
                >
                  3×
                </Typography>
                Faster close than email
              </Typography>
              <Typography
                sx={{
                  fontSize: '13px',
                  color: theme.palette.text.secondary,
                }}
              >
                Average across 14,000+ deals
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Box>
    </Box>
    </DatasitePrototypeShell>
  );
}

