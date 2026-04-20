import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ResumeProvider } from './context/ResumeContext';
import Sidebar from './components/Sidebar';
import { Spinner } from './components/UI';

// Pages
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import BuilderPage from './pages/BuilderPage';
import AnalyzerPage from './pages/AnalyzerPage';
import AIToolsPage from './pages/AIToolsPage';
import { CoverLetterPage, JobMatchPage, PortfolioPage } from './pages/FeaturePages';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import AnalysisHistoryPage from './pages/AnalysisHistoryPage';
import NotFoundPage from './pages/NotFoundPage';

import './index.css';

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="flex flex-col items-center gap-4">
          <div className="gradient-text font-syne text-2xl font-bold">ResumeAI Pro</div>
          <Spinner size={32} />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      <Sidebar />
      <main className="ml-[220px] flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <Spinner size={36} />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage />} />

      {/* Protected */}
      <Route path="/dashboard" element={
        <ProtectedLayout>
          <ResumeProvider>
            <Dashboard />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/builder" element={
        <ProtectedLayout>
          <ResumeProvider>
            <BuilderPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/analyzer" element={
        <ProtectedLayout>
          <ResumeProvider>
            <AnalyzerPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/ai-tools" element={
        <ProtectedLayout>
          <ResumeProvider>
            <AIToolsPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/cover-letter" element={
        <ProtectedLayout>
          <ResumeProvider>
            <CoverLetterPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/job-match" element={
        <ProtectedLayout>
          <ResumeProvider>
            <JobMatchPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/portfolio" element={
        <ProtectedLayout>
          <ResumeProvider>
            <PortfolioPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

      <Route path="/chat" element={
        <ProtectedLayout>
          <ChatPage />
        </ProtectedLayout>
      } />

      <Route path="/profile" element={
        <ProtectedLayout>
          <ResumeProvider>
            <ProfilePage />
          </ResumeProvider>
        </ProtectedLayout>
      } />


      <Route path="/history" element={
        <ProtectedLayout>
          <ResumeProvider>
            <AnalysisHistoryPage />
          </ResumeProvider>
        </ProtectedLayout>
      } />

            {/* Default redirect */}
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={user ? <NotFoundPage /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg3)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '13px',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: 'var(--bg3)' } },
            error: { iconTheme: { primary: '#ef4444', secondary: 'var(--bg3)' } },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
