import React, { useMemo } from 'react';
import { Flame, Sparkles, ClipboardList, Trash2, Camera, Plus, RotateCcw, TrendingUp } from 'lucide-react';

function Tracker({ dailyLog, dailyTotals, activeGoal, deleteLoggedMeal, clearDailyLog, setActiveView }) {
  // Calculates percentage aggregates
  const percentAllowance = (macro, value) => {
    const goalVal = activeGoal[macro] || 1;
    return Math.min(100, Math.floor((value / goalVal) * 100));
  };

  return (
    <div className="tracker-container">
      {/* View Header */}
      <div className="view-header">
        <div className="view-title-box">
          <h2>Daily Intake Tracker</h2>
          <p>Review and audit all meals logged under your current metabolic plan.</p>
        </div>
        <div className="goal-status-badge">
          <Sparkles />
          <span>Goal Plan: {activeGoal.name}</span>
        </div>
      </div>

      {/* Aggregate Cumulative Analytics Cards */}
      <div className="dashboard-grid">
        
        {/* Calorie Accumulator tracker */}
        <div className="glass-panel tracker-status-card" style={{ gridColumn: 'span 2' }}>
          <div className="tracker-status-header">
            <h4>Caloric Intake Progress</h4>
            <span className="glow-text-orange" style={{ fontWeight: 800, fontSize: '1.15rem' }}>
              {dailyTotals.calories} / {activeGoal.calories} kcal
            </span>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <div className="allowance-progress-bg" style={{ height: '12px' }}>
              <div 
                className="allowance-progress-fill" 
                style={{ 
                  width: `${percentAllowance('calories', dailyTotals.calories)}%`,
                  background: 'linear-gradient(90deg, var(--color-orange), #ea580c)',
                  boxShadow: '0 0 15px rgba(249,115,22,0.4)'
                }}
              ></div>
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            You have consumed <strong>{dailyTotals.calories} kcal</strong> today, leaving <strong>{Math.max(0, activeGoal.calories - dailyTotals.calories)} kcal</strong> remaining within your program parameters.
          </p>
        </div>

        {/* Dynamic target tracker values */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifycontent: 'center' }}>
          <h4 className="panel-header-title" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} />
            <span>Target Match</span>
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Protein Target:</span>
              <strong>{percentAllowance('protein', dailyTotals.protein)}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Carbs Target:</span>
              <strong>{percentAllowance('carbs', dailyTotals.carbs)}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Fats Target:</span>
              <strong>{percentAllowance('fats', dailyTotals.fats)}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Fiber Target:</span>
              <strong>{percentAllowance('fiber', dailyTotals.fiber)}%</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Main Persistent history Table Card */}
      <div className="glass-panel tracker-history-card">
        <div className="tracker-history-header">
          <h4>Today's Logged Plates</h4>
          <div style={{ display: 'flex', gap: '15px' }}>
            {dailyLog.length > 0 && (
              <button 
                className="glow-btn glow-btn-outline"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                onClick={() => {
                  if (confirm("Are you sure you want to clear your daily food history log?")) {
                    clearDailyLog();
                  }
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Log</span>
              </button>
            )}
            <button 
              className="glow-btn glow-btn-green"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              onClick={() => setActiveView('scanner')}
            >
              <Camera size={14} />
              <span>Scan New Food</span>
            </button>
          </div>
        </div>

        <div className="tracker-table-wrapper">
          <table className="tracker-table">
            <thead>
              <tr>
                <th>Meal Details</th>
                <th>Time Scanned</th>
                <th>Calories</th>
                <th>Protein</th>
                <th>Carbs</th>
                <th>Fats</th>
                <th>Fiber</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dailyLog.length > 0 ? (
                dailyLog.map((log) => (
                  <tr key={log.id} style={{ animation: 'slide-up-fade 0.3s ease forwards' }}>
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
                    <td>{log.fiber}g</td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <button 
                          className="btn-table-delete" 
                          onClick={() => deleteLoggedMeal(log.id)}
                          title="Remove Meal"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="table-empty-row">
                    Your daily intake dashboard is empty. Select the scan button above to parse and log a meal!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Tracker;
