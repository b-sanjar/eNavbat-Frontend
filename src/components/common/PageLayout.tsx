import React from 'react';
import { alpha, Box, Typography, Paper } from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';
import DashboardLayout from '../layout/DashboardLayout';

interface PageLayoutProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  subtitle,
  action,
  children,
}) => {
  return (
    <DashboardLayout>
      <Box className="page-fade">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            borderRadius: 3,
            position: 'relative',
            overflow: 'hidden',
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? `linear-gradient(135deg, ${alpha('#1f2937', 0.8)} 0%, ${alpha('#111827', 0.9)} 70%)`
                : `linear-gradient(135deg, ${alpha('#e3f2fd', 0.6)} 0%, ${alpha('#ffffff', 0.95)} 60%)`,
            border: (theme) =>
              `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            boxShadow: (theme) =>
              theme.palette.mode === 'dark'
                ? `0 20px 50px ${alpha('#000', 0.4)}`
                : `0 20px 50px ${alpha('#0f172a', 0.08)}`,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: '-20%',
              width: '50%',
              height: '100%',
              background: (theme) =>
                `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.15)} 0%, transparent 70%)`,
              filter: 'blur(40px)',
              pointerEvents: 'none',
            },
          }}
          className="hero-card hover-lift"
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
              position: 'relative',
              zIndex: 1,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 1.5,
                    background: (theme) =>
                      `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: (theme) =>
                      `0 6px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
                    animation: 'softFloat 3s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                >
                  <AutoAwesome sx={{ fontSize: 20, color: '#fff' }} />
                </Box>
                <Typography 
                  variant="h4" 
                  fontWeight={800}
                  sx={{
                    background: (theme) =>
                      `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    lineHeight: 1.2,
                  }}
                >
                  {title}
                </Typography>
              </Box>
              {subtitle && (
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: 'text.secondary',
                    fontWeight: 500,
                    pl: 0,
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
            {action && (
              <Box className="scale-in" sx={{ animationDelay: '0.2s' }}>
                {action}
              </Box>
            )}
          </Box>
        </Paper>

        {children}
      </Box>
    </DashboardLayout>
  );
};

export default PageLayout;
