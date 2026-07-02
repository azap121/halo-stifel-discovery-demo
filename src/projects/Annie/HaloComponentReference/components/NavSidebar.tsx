import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useEffect, useState } from 'react';

interface NavItem {
  id: string;
  label: string;
}

interface NavSection {
  category: string;
  items: NavItem[];
}

export default function NavSidebar({ sections }: { sections: NavSection[] }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const ids = sections.flatMap((s) => s.items.map((i) => i.id));
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { rootMargin: '-10% 0px -80% 0px', threshold: 0 },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [sections]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Box
      component="nav"
      sx={(theme) => ({
        width: 220,
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        height: '100%',
        overflowY: 'auto',
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        py: 4,
        px: 2,
        scrollbarWidth: 'thin',
        scrollbarColor: `${alpha(theme.palette.common.black, 0.15)} transparent`,
      })}
    >
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          fontWeight: 700,
          color: 'text.primary',
          px: 1,
          mb: 3,
          fontSize: '0.8rem',
        }}
      >
        Halo Components
      </Typography>

      {sections.map((section) => (
        <Box key={section.category} sx={{ mb: 3 }}>
          <Typography
            sx={(theme) => ({
              display: 'block',
              fontWeight: 700,
              color: 'text.disabled',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              px: 1,
              mb: 0.5,
              fontSize: '0.625rem',
              fontFamily: theme.typography.fontFamily,
            })}
          >
            {section.category}
          </Typography>
          {section.items.map((item) => (
            <Box
              key={item.id}
              onClick={() => scrollTo(item.id)}
              sx={{
                px: 1.5,
                py: 0.6,
                borderRadius: 1,
                cursor: 'pointer',
                bgcolor: active === item.id ? 'action.selected' : 'transparent',
                '&:hover': {
                  bgcolor: active === item.id ? 'action.focus' : 'action.hover',
                },
                transition: 'background-color 0.15s',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: active === item.id ? 'primary.main' : 'text.primary',
                  fontWeight: active === item.id ? 500 : 400,
                  fontSize: 13,
                }}
              >
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
