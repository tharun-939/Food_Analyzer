import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function Profile() {
  const { user } = useAuth();
  const profileName = user?.username || 'User';

  return (
    <div className="auth-shell">
      <div className="compact-card">
        <div className="compact-brand">
          <div className="side-logo">SF</div>
          <h2 className="compact-title">Welcome, {profileName}!</h2>
        </div>
        <p>This is your protected profile page.</p>
      </div>
    </div>
  );
}

export default Profile;