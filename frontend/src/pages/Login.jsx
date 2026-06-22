import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { getErrorMessage, saveAuthToken } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/auth/login', {
        username,
        password,
      });

      const { access_token } = response.data;
      const profileUser = await login({ token: access_token });
      if (profileUser?.token) {
        saveAuthToken(profileUser.token);
      }
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthLayout
      title="Login to Smart Foodie"
      subtitle="Welcome back — log in to continue tracking your meals."
      actionLink="/register"
      actionText="Register"
      sideCtaLink="/register"
      sideCtaText="Need an account?"
      useBg
    >
      <form onSubmit={handleSubmit} className="compact-form">
        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        <div className="compact-grid">
          <label>
            Username or Email:
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label>
            Password:
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        </div>
        <div className="compact-actions">
          <button type="submit" className="primary-button compact-submit">Login</button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Login;