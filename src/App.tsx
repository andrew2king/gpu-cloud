import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, RootState, AppDispatch } from './store';
import { fetchCurrentUser } from './store/slices/authSlice';
import { LanguageProvider } from './utils/locales';

import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Loading } from './components/common/Loading';
import { Notification } from './components/common/Notification';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Layout } from './components/layout/Layout';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { GpuRental } from './pages/GpuRental';
import { ServerlessGpu } from './pages/ServerlessGpu';
import { ModelServices } from './pages/ModelServices';
import { Billing } from './pages/Billing';
import { Settings as SettingsPage } from './pages/Settings';
import { Profile } from './pages/Profile';
import MFASetup from './pages/MFASetup';
import MFAVerify from './pages/MFAVerify';
import { NotFound } from './pages/NotFound';

// Security pages
import MFASettings from './pages/security/MFASettings';
import LoginHistory from './pages/security/LoginHistory';
import APIKeys from './pages/security/APIKeys';
import SSOSettings from './pages/security/SSOSettings';

// GPU Rental sub-pages
import GpuInstances from './pages/GpuInstances';
import CreateInstance from './pages/CreateInstance';
import Marketplace from './pages/Marketplace';
import GpuScheduling from './pages/GpuScheduling';

// Serverless GPU sub-pages
import Functions from './pages/Functions';
import CreateFunction from './pages/CreateFunction';
import Deployments from './pages/Deployments';
import FunctionMonitoring from './pages/FunctionMonitoring';
import FunctionVersionManagement from './pages/FunctionVersionManagement';
import TemplateLibrary from './pages/TemplateLibrary';

// Model Services sub-pages
import MyModels from './pages/MyModels';
import DeployModel from './pages/DeployModel';
import ModelHub from './pages/ModelHub';

// K8S Management pages
import K8sOverview from './pages/k8s/K8sOverview';
import PodsPage from './pages/k8s/Pods';
import K8sDeploymentsPage from './pages/k8s/Deployments';
import NodePoolsPage from './pages/k8s/NodePools';

// Monitoring pages
import RealtimeDashboard from './pages/monitoring/RealtimeDashboard';
import AlertCenter from './pages/monitoring/AlertCenter';
import LogStream from './pages/monitoring/LogStream';

import './App.css';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
    },
    secondary: {
      main: '#f48fb1',
    },
  },
});

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch() as AppDispatch;

  useEffect(() => {
    // Skip fetching current user for development purposes
    // Check if user is already logged in
    // const token = localStorage.getItem('token');
    // if (token && !isAuthenticated) {
    //   dispatch(fetchCurrentUser());
    // }
    // Set isLoading to false directly to avoid loading screen
    // dispatch({ type: 'auth/fetchCurrentUser/fulfilled', payload: null });
  }, [dispatch, isAuthenticated]);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <ThemeProvider theme={lightTheme}>
      <CssBaseline />
      <Router>
        <ErrorBoundary>
          <Routes>
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            <Route path="/register" element={<Navigate to="/dashboard" replace />} />
            <Route path="/" element={
              <Navigate to="/dashboard" replace />
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gpu-rental" element={
              <ProtectedRoute>
                <Layout>
                  <GpuRental />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gpu-rental/instances" element={
              <ProtectedRoute>
                <Layout>
                  <GpuInstances />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gpu-rental/create" element={
              <ProtectedRoute>
                <Layout>
                  <CreateInstance />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gpu-rental/marketplace" element={
              <ProtectedRoute>
                <Layout>
                  <Marketplace />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/gpu-rental/scheduling" element={
              <ProtectedRoute>
                <Layout>
                  <GpuScheduling />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu" element={
              <ProtectedRoute>
                <Layout>
                  <ServerlessGpu />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/functions" element={
              <ProtectedRoute>
                <Layout>
                  <Functions />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/functions/create" element={
              <ProtectedRoute>
                <Layout>
                  <CreateFunction />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/create-function" element={
              <ProtectedRoute>
                <Layout>
                  <CreateFunction />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/create" element={
              <ProtectedRoute>
                <Layout>
                  <CreateFunction />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/deployments" element={
              <ProtectedRoute>
                <Layout>
                  <Deployments />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/monitoring" element={
              <ProtectedRoute>
                <Layout>
                  <FunctionMonitoring />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/functions/:id/versions" element={
              <ProtectedRoute>
                <Layout>
                  <FunctionVersionManagement />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/serverless-gpu/templates" element={
              <ProtectedRoute>
                <Layout>
                  <TemplateLibrary />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/model-services" element={
              <ProtectedRoute>
                <Layout>
                  <ModelServices />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/model-services/my-models" element={
              <ProtectedRoute>
                <Layout>
                  <MyModels />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/model-services/deploy-model" element={
              <ProtectedRoute>
                <Layout>
                  <DeployModel />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/model-services/model-hub" element={
              <ProtectedRoute>
                <Layout>
                  <ModelHub />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/billing" element={
              <ProtectedRoute>
                <Layout>
                  <Billing />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Layout>
                  <SettingsPage />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/mfa-setup" element={
              <ProtectedRoute>
                <Layout>
                  <MFASetup />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/mfa-verify" element={
              <ProtectedRoute>
                <Layout>
                  <MFAVerify />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/security/mfa" element={
              <ProtectedRoute>
                <Layout>
                  <MFASettings />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/security/login-history" element={
              <ProtectedRoute>
                <Layout>
                  <LoginHistory />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/security/api-keys" element={
              <ProtectedRoute>
                <Layout>
                  <APIKeys />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/security/sso" element={
              <ProtectedRoute>
                <Layout>
                  <SSOSettings />
                </Layout>
              </ProtectedRoute>
            } />
            {/* K8S Management routes */}
            <Route path="/k8s" element={
              <ProtectedRoute>
                <Layout>
                  <K8sOverview />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/k8s/overview" element={
              <ProtectedRoute>
                <Layout>
                  <K8sOverview />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/k8s/pods" element={
              <ProtectedRoute>
                <Layout>
                  <PodsPage />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/k8s/deployments" element={
              <ProtectedRoute>
                <Layout>
                  <K8sDeploymentsPage />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/k8s/node-pools" element={
              <ProtectedRoute>
                <Layout>
                  <NodePoolsPage />
                </Layout>
              </ProtectedRoute>
            } />
            {/* Monitoring routes */}
            <Route path="/monitoring" element={
              <ProtectedRoute>
                <Layout>
                  <RealtimeDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/monitoring/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <RealtimeDashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/monitoring/alerts" element={
              <ProtectedRoute>
                <Layout>
                  <AlertCenter />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/monitoring/logs" element={
              <ProtectedRoute>
                <Layout>
                  <LogStream />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </Router>
    </ThemeProvider>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </Provider>
  );
};

export default App;