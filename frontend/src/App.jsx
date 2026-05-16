import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ResumeListPage from './pages/resume/ResumeListPage';
import ResumeBuilderPage from './pages/resume/ResumeBuilderPage';
import ResumeAnalyzerPage from './pages/resume/ResumeAnalyzerPage';
import PublicResumePage from './pages/resume/PublicResumePage';
import InterviewPage from './pages/interview/InterviewPage';
import InterviewSessionPage from './pages/interview/InterviewSessionPage';
import InterviewResultsPage from './pages/interview/InterviewResultsPage';
import ChatbotPage from './pages/interview/ChatbotPage';
import QuestionBankPage from './pages/interview/QuestionBankPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import AdminPage from './pages/admin/AdminPage';
import NotFoundPage from './pages/public/NotFoundPage';
import AppLayout from './components/layout/AppLayout';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-dark-900 flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/resume/public/:publicId" element={<PublicResumePage />} />
      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

      {/* Auth only */}
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />
      <Route path="/reset-password/:token" element={<PublicOnlyRoute><ResetPasswordPage /></PublicOnlyRoute>} />

      {/* Protected */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/resume" element={<ResumeListPage />} />
        <Route path="/resume/builder/:id" element={<ResumeBuilderPage />} />
        <Route path="/resume/analyze" element={<ResumeAnalyzerPage />} />
        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/interview/session/:id" element={<InterviewSessionPage />} />
        <Route path="/interview/results/:id" element={<InterviewResultsPage />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/questions" element={<QuestionBankPage />} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#252535', color: '#f1f5f9', border: '1px solid #2e2e42', borderRadius: '12px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#252535' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#252535' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
