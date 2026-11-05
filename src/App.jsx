import React from 'react';
import { ToastProvider } from './components/Common/Toast';
import { AuthProvider } from './components/Auth/AuthContext';
import { MainApp } from './components/MainApp';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

export const App = () => {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
};
