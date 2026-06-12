import React from 'react';
import { alpha, Box, Button, Typography, useTheme } from '@mui/material';
import { Construction } from '@mui/icons-material';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Sahifa tayyorlanmoqda',
  description = 'Bu bo‘lim ustida ishlayapmiz. Tez orada to‘liq funksiyalar qo‘shiladi.',
  actionLabel,
  onAction,
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 3,
        p: { xs: 3, md: 4 },
        textAlign: 'center',
        border: `1px dashed ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.42 : 0.32)}`,
        background:
          theme.palette.mode === 'dark'
            ? `linear-gradient(135deg, ${alpha('#0b1220', 0.75)}, ${alpha('#111827', 0.75)})`
            : `linear-gradient(135deg, ${alpha('#ffffff', 0.9)}, ${alpha('#eff6ff', 0.9)})`,
        boxShadow:
          theme.palette.mode === 'dark'
            ? '0 18px 40px rgba(0,0,0,0.35)'
            : '0 14px 30px rgba(15, 23, 42, 0.08)',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: -2,
          borderRadius: 'inherit',
          padding: '2px',
          background: `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.55)}, ${alpha(
            theme.palette.secondary.main,
            0.45
          )}, ${alpha(theme.palette.primary.main, 0.55)})`,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          opacity: theme.palette.mode === 'dark' ? 0.55 : 0.35,
          pointerEvents: 'none',
        },
      }}
    >
      <Construction
        sx={{
          fontSize: 56,
          color: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.9 : 0.85),
          mb: 1,
          filter:
            theme.palette.mode === 'dark'
              ? `drop-shadow(0 10px 24px ${alpha(theme.palette.primary.main, 0.25)})`
              : `drop-shadow(0 10px 20px ${alpha('#0f172a', 0.12)})`,
        }}
      />
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ opacity: theme.palette.mode === 'dark' ? 0.82 : 0.75, mt: 1 }}>
        {description}
      </Typography>
      {actionLabel && onAction && (
        <Button variant="contained" sx={{ mt: 3 }} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;
