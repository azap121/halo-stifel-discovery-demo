import { Box, Typography } from '@mui/material';
import React from 'react';

export interface ComponentSectionProps {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function ComponentSection({ id, title, description, children }: ComponentSectionProps) {
  return (
    <Box
      id={id}
      sx={{
        pt: 5,
        pb: 5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        scrollMarginTop: 20,
        '&:last-child': { borderBottom: 'none' },
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 600, mb: description ? 0.5 : 3 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {description}
        </Typography>
      )}
      {children}
    </Box>
  );
}

export interface VariantGroupProps {
  label: string;
  children: React.ReactNode;
  column?: boolean;
  sx?: React.CSSProperties & Record<string, unknown>;
}

export function VariantGroup({ label, children, column, sx }: VariantGroupProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        sx={(theme) => ({
          display: 'block',
          mb: 1.5,
          color: 'text.disabled',
          textTransform: 'uppercase',
          letterSpacing: '0.09em',
          fontWeight: 600,
          fontSize: '0.65rem',
          fontFamily: theme.typography.fontFamily,
        })}
      >
        {label}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexDirection: column ? 'column' : 'row',
          flexWrap: column ? 'nowrap' : 'wrap',
          gap: 2,
          alignItems: column ? 'flex-start' : 'center',
          ...sx,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
