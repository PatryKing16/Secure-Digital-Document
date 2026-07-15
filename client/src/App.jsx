import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import AdminLayout from './layouts/AdminLayout';
import EmployeeLayout from './layouts/EmployeeLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import EmployeesPage from './pages/admin/EmployeesPage';
import AdminDocumentsPage from './pages/admin/AdminDocumentsPage';
import ReportsPage from './pages/admin/ReportsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';
import EmployeeDashboardPage from './pages/employee/EmployeeDashboardPage';
import MyDocumentsPage from './pages/employee/MyDocumentsPage';
import UploadDocumentPage from './pages/employee/UploadDocumentPage';
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'Admin' ? '/admin/dashboard' : '/employee/dashboard'} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/admin" element={<ProtectedRoute role="Admin"><AdminLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="documents" element={<AdminDocumentsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
      </Route>
      <Route path="/employee" element={<ProtectedRoute role="Employee"><EmployeeLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<EmployeeDashboardPage />} />
        <Route path="documents" element={<MyDocumentsPage />} />
        <Route path="upload" element={<UploadDocumentPage />} />
        <Route path="profile" element={<EmployeeProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}

export default App;
