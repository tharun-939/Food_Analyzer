import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { getErrorMessage, saveAuthToken } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [healthGoal, setHealthGoal] = useState('Maintain Weight');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const getUtf8Length = (text) => new TextEncoder().encode(text).length;

  const trimTo72Bytes = (text) => {
    const encoder = new TextEncoder();
    if (encoder.encode(text).length <= 72) return text;
    let truncated = '';
    for (const char of text) {
      const next = truncated + char;
      if (encoder.encode(next).length > 72) break;
      truncated = next;
    }
    return truncated;
  };

  useEffect(() => {
    if (!username.trim()) {
      setUsernameAvailable(null);
      return;
    }

    let active = true;
    setIsCheckingUsername(true);
    setUsernameAvailable(null);

    const timeoutId = setTimeout(async () => {
      try {
        const response = await api.get(`/auth/check-username?username=${encodeURIComponent(username)}`);
        if (active) {
          setUsernameAvailable(response.data.available);
        }
      } catch (err) {
        if (active) {
          setUsernameAvailable(null);
        }
      } finally {
        if (active) {
          setIsCheckingUsername(false);
        }
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [username]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      if (usernameAvailable === false) {
        setError('Username is already taken. Please choose another one.');
        return;
      }

      const payload = {
        username,
        email,
        password,
        confirm_password: confirmPassword,
        age: age ? Number(age) : undefined,
        gender: gender || undefined,
        height: height ? Number(height) : undefined,
        weight: weight ? Number(weight) : undefined,
        health_goal: healthGoal,
      };

      const response = await api.post('/auth/register', payload);
      const data = response.data;

      if (data.access_token) {
        const profileUser = await login({ username, token: data.access_token });
        if (profileUser?.token) {
          saveAuthToken(profileUser.token);
        }
        setSuccess('Registration successful! Redirecting to home...');
        localStorage.setItem('registered', 'true');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setError('Registration failed. Invalid server response.');
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AuthLayout
      title="Register for Smart Foodie"
      subtitle="Create your account and save your health details."
      actionLink="/login"
      actionText="Sign in"
      sideCtaLink="/login"
      sideCtaText="Already have an account?"
      useBg
    >
      <form onSubmit={handleSubmit} className="compact-form">
        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}
        <div className="compact-grid">
          <label>
            Username:
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
            {username && (
              <span className={`input-status ${usernameAvailable === true ? 'success' : usernameAvailable === false ? 'error' : 'pending'}`}>
                {isCheckingUsername ? 'Checking username...' : usernameAvailable === true ? '✅ Username available' : usernameAvailable === false ? '❌ Username already taken' : ''}
              </span>
            )}
          </label>
          <label>
            Email:
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password:
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label>
            Confirm Password:
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          </label>
          <label>
            Age:
            <input type="number" min="1" value={age} onChange={(e) => setAge(e.target.value)} required />
          </label>
          <label>
            Gender:
            <select value={gender} onChange={(e) => setGender(e.target.value)} required>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>
            Height (cm):
            <input type="number" min="0" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)} required />
          </label>
          <label>
            Weight (kg):
            <input type="number" min="0" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} required />
          </label>
          <label>
            Health Goal:
            <select value={healthGoal} onChange={(e) => setHealthGoal(e.target.value)} required>
              <option value="Maintain Weight">Maintain Weight</option>
              <option value="Weight Loss">Weight Loss</option>
              <option value="Weight Gain">Weight Gain</option>
              <option value="Muscle Gain">Muscle Gain</option>
            </select>
          </label>
        </div>
        <div className="compact-actions">
          <button type="submit" className="primary-button compact-submit">Register</button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Register;