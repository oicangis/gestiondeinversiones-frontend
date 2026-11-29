import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage         from './pages/LoginPage';
import DashboardPage     from './pages/DashboardPage';
import RequestsListPage  from './pages/RequestsListPage';
import NewRequestPage    from './pages/NewRequestPage';
import RequestDetailPage from './pages/RequestDetailPage';
import PendingRequestsPage from './pages/PendingRequestsPage';
import EditRequestPage from './pages/EditRequestPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard"              element={<DashboardPage />} />
            <Route path="/solicitudes"            element={<RequestsListPage />} />
            <Route path="/solicitudes/nueva"      element={<NewRequestPage />} />
            <Route path="/solicitudes/pendientes" element={<PendingRequestsPage />} />
            <Route path="/solicitudes/:id/editar"   element={<EditRequestPage />} />
            <Route path="/solicitudes/:id"        element={<RequestDetailPage />} />
          </Route>

          <Route path="/"  element={<Navigate to="/dashboard" replace />} />
          <Route path="*"  element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
