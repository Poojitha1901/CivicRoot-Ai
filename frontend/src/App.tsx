import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import AppLayout from './components/layout/AppLayout';
import Feed from './pages/Feed';
import MapPage from './pages/MapPage';
import Community from './pages/Community';
import Reports from './pages/Reports';
import NewReport from './pages/NewReport';
import IssueDetails from './pages/IssueDetails';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import VerificationQueue from './pages/admin/VerificationQueue';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import ResolutionEvidencePage from './pages/officer/ResolutionEvidencePage';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';

function ProtectedRoute({ allowedRoles }: { allowedRoles?: string[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'officer') return <Navigate to="/officer/dashboard" replace />;
  return <Navigate to="/citizen/dashboard" replace />;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Main shell */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<RootRedirect />} />

          {/* Shared authenticated pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="feed" element={<Feed />} />
            <Route path="map" element={<MapPage />} />
            <Route path="community" element={<Community />} />
            <Route path="reports" element={<Reports />} />
            <Route path="report/new" element={<NewReport />} />
            <Route path="issues/:id" element={<IssueDetails />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>

          {/* Citizen */}
          <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
            <Route path="citizen/dashboard" element={<CitizenDashboard />} />
          </Route>

          {/* Officer */}
          <Route element={<ProtectedRoute allowedRoles={['officer']} />}>
            <Route path="officer" element={<Navigate to="/officer/dashboard" replace />} />
            <Route path="officer/dashboard" element={<OfficerDashboard />} />
            <Route path="officer/resolution" element={<ResolutionEvidencePage />} />
          </Route>

          {/* Admin */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="admin/dashboard" element={<AdminDashboard />} />
            <Route path="admin/complaints" element={<AdminComplaints />} />
            <Route path="admin/analytics" element={<AdminAnalytics />} />
            <Route path="admin/departments" element={<DepartmentsPage />} />
            <Route path="admin/verification" element={<VerificationQueue />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
