import React, { Suspense, ReactNode } from 'react';
import { Box, CircularProgress, Typography, Fade } from '@mui/material';

interface LoadingWrapperProps {
  children: ReactNode;
  fallbackText?: string;
  minHeight?: string | number;
}

const LoadingFallback: React.FC<{
  text?: string;
  minHeight?: string | number;
}> = ({ text = 'Loading...', minHeight = '200px' }) => (
  <Fade in timeout={300}>
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight={minHeight}
      sx={{
        backgroundColor: 'background.paper',
        borderRadius: 1,
        p: 3,
      }}
    >
      <CircularProgress
        size={40}
        thickness={4}
        sx={{
          mb: 2,
          color: 'primary.main',
        }}
      />
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          opacity: 0.8,
          fontWeight: 500,
        }}
      >
        {text}
      </Typography>
    </Box>
  </Fade>
);

export const LoadingWrapper: React.FC<LoadingWrapperProps> = ({
  children,
  fallbackText,
  minHeight,
}) => (
  <Suspense
    fallback={<LoadingFallback text={fallbackText} minHeight={minHeight} />}
  >
    {children}
  </Suspense>
);

// Pre-configured wrappers for common use cases
export const AuthLoadingWrapper: React.FC<{ children: ReactNode }> = ({
  children,
}) => (
  <LoadingWrapper fallbackText="Loading authentication..." minHeight="400px">
    {children}
  </LoadingWrapper>
);

export const ContentLoadingWrapper: React.FC<{ children: ReactNode }> = ({
  children,
}) => (
  <LoadingWrapper fallbackText="Loading content..." minHeight="300px">
    {children}
  </LoadingWrapper>
);

export const DashboardLoadingWrapper: React.FC<{ children: ReactNode }> = ({
  children,
}) => (
  <LoadingWrapper fallbackText="Loading dashboard..." minHeight="500px">
    {children}
  </LoadingWrapper>
);
