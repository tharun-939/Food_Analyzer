import React, { useMemo } from 'react';
import { Flame, Sparkles, TrendingUp, ShieldCheck, Camera, Plus, ClipboardList } from 'lucide-react';

function Dashboard({ dailyTotals, activeGoal, setActiveView, dailyLog }) {
  // --- CALCULATE REMAINING CALORIES AND PROGRESS % ---
  const caloriesLimit = activeGoal.calories;
  const caloriesConsumed = dailyTotals.calories;
  const caloriesRemaining = Math.max(0, caloriesLimit - caloriesConsumed);
  
  const calPercent = useMemo(() => {
    return Math.min(100, Math.floor((caloriesConsumed / caloriesLimit) * 100)) || 0;
  }, [caloriesConsumed, caloriesLimit]);

  // Dashoffset of r=60 circle (circumference ≈ 377, we use 380 for smooth styling safety)
  const strokeOffset = useMemo(() => {
    return 380 - (380 * calPercent) / 100;
  }, [calPercent]);

  const recentLogs = useMemo(() => {
    return dailyLog.slice(0, 3);
  }, [dailyLog]);

  return (
    <div className="tracker-container">
      {/* Dynamic View Header */}
      <div className="view-header">
        <div className="view-title-box">
          <h2>Overview Hub</h2>
          <p>Real-time aggregate data synced to your personal metabolic targets.</p>
        </div>
        <div className="goal-status-badge">
          <Sparkles />
          <span>Active Target: {activeGoal.name}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        
        {/* Dynamic SaaS Welcome Banner Card */}
        <div className="glass-panel dashboard-hero-card">
          <div className="dashboard-hero-content">
            <h3 className="glow-text-multicolor">Fuel Your Body With Precise Intelligence.</h3>
            <p>
              Smart Foodie has loaded your active metabolic thresholds. Set customized nutrition programs, snap quick photos of your breakfast, lunch or dinner, and let our computer vision isolate exact daily distributions!
            </p>
            <button 
              className="glow-btn glow-btn-green"
              onClick={() => setActiveView('scanner')}
            >
              <Camera size={18} />
              <span>Scan Active Meal</span>
            </button>
          </div>
          <div className="dashboard-hero-illust">
            <div className="illust-orbital-1"></div>
            <div className="illust-orbital-2"></div>
            <div className="illust-icon-box">
              <Sparkles />
            </div>
          </div>
        </div>

        {/* 1. Remaining Caloric Meter (SVG Radial) */}
        <div className="glass-panel caloric-meter-card">
          <h4 className="panel-header-title" style={{ marginBottom: '20px' }}>Calorie Allowance</h4>
          <div className="radial-calorie-progress">
            <svg className="radial-svg">
              <circle className="radial-bg" cx="70" cy="70" r="60"></circle>
              <circle 
                className="radial-fill" 
                cx="70" 
                cy="70" 
                r="60"
                style={{ strokeDashoffset: strokeOffset }}
              ></circle>
            </svg>
            <div className="radial-text-box">
              <span className="radial-num">{caloriesRemaining}</span>
              <span className="radial-lbl">kcal left</span>
            </div>
          </div>
          <p className="calorie-status-txt">
            {caloriesConsumed} of {caloriesLimit} kcal
          </p>
          <p className="calorie-status-sub">
            {calPercent}% Daily Target Reached
          </p>
        </div>

        {/* 2. Cumulative Active Daily Macros status panel */}
        <div className="glass-panel tracker-status-card">
          <div className="tracker-status-header">
            <h4>Daily Intake Breakdown</h4>
            <div className="badge-status badge-healthy">
              <ShieldCheck size={14} />
              <span>Synced Today</span>
            </div>
          </div>
          
          <div className="aggregate-summary-row">
            
            <div className="glass-card aggregate-stat-item">
              <span className="agg-title" style={{ color: 'var(--color-green)' }}>Protein</span>
              <span className="agg-val">{dailyTotals.protein}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                of {activeGoal.protein}g
              </span>
            </div>

            <div className="glass-card aggregate-stat-item">
              <span className="agg-title" style={{ color: 'var(--color-yellow)' }}>Carbs</span>
              <span className="agg-val">{dailyTotals.carbs}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                of {activeGoal.carbs}g
              </span>
            </div>

            <div className="glass-card aggregate-stat-item">
              <span className="agg-title" style={{ color: 'var(--color-pink)' }}>Fats</span>
              <span className="agg-val">{dailyTotals.fats}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                of {activeGoal.fats}g
              </span>
            </div>

            <div className="glass-card aggregate-stat-item">
              <span className="agg-title" style={{ color: 'var(--color-purple)' }}>Fiber</span>
              <span className="agg-val">{dailyTotals.fiber}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '4px' }}>
                of {activeGoal.fiber}g
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* 3. Quick Overview: Recent Logs */}
      <div className="glass-panel tracker-history-card">
        <div className="tracker-history-header">
          <h4>Recent Daily Logs</h4>
          <button 
            className="glow-btn glow-btn-outline" 
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            onClick={() => setActiveView('tracker')}
          >
            <ClipboardList size={14} />
            <span>Full History Log</span>
          </button>
        </div>

        <div className="tracker-table-wrapper">
          <table className="tracker-table">
            <thead>
              <tr>
                <th>Meal Description</th>
                <th>Time Logged</th>
                <th>Calories</th>
                <th>Protein</th>
                <th>Carbs</th>
                <th>Fats</th>
              </tr>
            </thead>
            <tbody>
              {recentLogs.length > 0 ? (
                recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="table-meal-cell">
                        <div className="table-meal-thumb">
                          <img src={log.image} alt={log.name} />
                        </div>
                        <span className="table-meal-name">{log.name}</span>
                      </div>
                    </td>
                    <td>{log.time}</td>
                    <td>
                      <span className="glow-text-orange" style={{ fontWeight: 700 }}>
                        {log.calories} kcal
                      </span>
                    </td>
                    <td>{log.protein}g</td>
                    <td>{log.carbs}g</td>
                    <td>{log.fats}g</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="table-empty-row">
                    No plates logged today. Click the button below to parse your first dish!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {recentLogs.length === 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
            <button 
              className="glow-btn glow-btn-green"
              onClick={() => setActiveView('scanner')}
            >
              <Plus size={16} />
              <span>Log Your First Meal</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
