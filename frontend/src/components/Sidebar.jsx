import React from 'react';
import { LayoutDashboard, Camera, ClipboardList, Bot, Settings as SettingsIcon, Sparkles, User } from 'lucide-react';

function Sidebar({ activeView, setActiveView }) {
  const menuItems = [
    { key: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { key: 'scanner', name: 'AI Scanner', icon: Camera },
    { key: 'tracker', name: 'Daily Tracker', icon: ClipboardList },
    { key: 'chatbot', name: 'AI Consultant', icon: Bot },
    { key: 'settings', name: 'Goal Planner', icon: SettingsIcon }
  ];

  return (
    <aside className="sidebar glass-panel">
      <div>
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">
            <Sparkles />
          </div>
          <span>Smart<span className="glow-text-green">Foodie</span></span>
        </div>

        <nav>
          <ul className="sidebar-menu">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <li key={item.key} className="sidebar-item">
                  <button
                    className={activeView === item.key ? 'active' : ''}
                    onClick={() => setActiveView(item.key)}
                  >
                    <IconComponent />
                    <span>{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="sidebar-profile">
        <div className="sidebar-avatar">
          <User />
        </div>
        <div className="sidebar-profile-info">
          <h4>Profile</h4>
          <p>Standard Member</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
