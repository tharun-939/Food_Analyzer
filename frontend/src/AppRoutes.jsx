import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import App from './App.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-page-spinner">
        <div className="spinner-ring"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/" element={<App />} /> {/* App is now accessible by default */}
      <Route path="*" element={<Navigate to="/" replace />} /> {/* Redirect unknown paths to home */}
    </Routes>
  );
}
