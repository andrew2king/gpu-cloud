import React, { useEffect } from 'react';
import { Alert, AlertTitle, Snackbar } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { clearNotification } from '../../store/slices/uiSlice';

export const Notification: React.FC = () => {
  const dispatch = useDispatch();
  const { notification } = useSelector((state: RootState) => state.ui);

  const handleClose = () => {
    dispatch(clearNotification());
  };

  useEffect(() => {
    if (notification?.open && notification?.autoHideDuration !== 0) {
      const timer = setTimeout(() => {
        dispatch(clearNotification());
      }, notification.autoHideDuration || 5000);
      
      return () => clearTimeout(timer);
    }
  }, [notification, dispatch]);

  if (!notification) return null;

  return (
    <Snackbar
      open={notification.open}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{ mt: 6 }}
    >
      <Alert 
        onClose={handleClose} 
        severity={notification.severity || 'info'}
        variant={notification.variant || 'filled'}
        sx={{ width: '100%' }}
      >
        {notification.title && <AlertTitle>{notification.title}</AlertTitle>}
        {notification.message}
      </Alert>
    </Snackbar>
  );
};