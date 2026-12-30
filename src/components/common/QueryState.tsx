import React from 'react';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import { getErrorMessage } from '../../utils/toast';

interface QueryStateProps {
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  isEmpty: boolean;
  emptyText: string;
  children: React.ReactNode;
}

/**
 * The three states every list has besides its data: loading, failed (with a
 * retry) and empty. Before this, a failed request looked like an empty list.
 */
const QueryState: React.FC<QueryStateProps> = ({ isPending, error, onRetry, isEmpty, emptyText, children }) => {
  if (isPending) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }} role="status" aria-label="Yuklanmoqda">
        <CircularProgress />
      </Box>
    );
  }
  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Qayta urinish
          </Button>
        }
      >
        {getErrorMessage(error, "Ma'lumotni yuklab bo'lmadi")}
      </Alert>
    );
  }
  if (isEmpty) {
    return (
      <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
        {emptyText}
      </Typography>
    );
  }
  return <>{children}</>;
};

export default QueryState;
