import React from 'react';
import { Sparkles, Leaf, Flame, Wheat, Droplet, Sprout, Target } from 'lucide-react';
import { METABOLIC_GOALS } from '../data';

function Settings({ userGoal, setUserGoal, activeGoal }) {
  const goalsList = Object.values(METABOLIC_GOALS);

  const getGoalIcon = (key) => {
    switch (key) {
      case 'balanced':
        return <Target />;
      case 'muscle':
        return <Leaf />;
      case 'keto':
        return <Droplet />;
      case 'diet':
        return <Flame />;
      default:
        return <Target />;
    }
  };

  return (
    <div className="tracker-container">
      {/* View Header */}
      <div className="view-header">
        <div className="view-title-box">
          <h2>Metabolic Goal Planner</h2>
          <p>Configure your structural daily target limits to align with your health journey.</p>
        </div>
        <div className="goal-status-badge">
          <Sparkles />
          <span>Active Plan: {activeGoal.name}</span>
        </div>
      </div>

      {/* Main glass settings panel */}
      <div className="glass-panel settings-panel-card">
        
        <div className="settings-intro">
          <h3>Choose Daily Target Threshold</h3>
          <p>
            Altering your active profile re-calculates all daily allowance meters, calorie remaining scores, and nutrition percentage indicators in real-time.
          </p>
        </div>

        {/* Goal selectors grid */}
        <div className="settings-goal-options">
          {goalsList.map((goal) => (
            <div 
              key={goal.key}
              className={`glass-panel goal-selection-item ${userGoal === goal.key ? 'selected' : ''}`}
              onClick={() => setUserGoal(goal.key)}
            >
              <div className="goal-icon-sphere">
                {getGoalIcon(goal.key)}
              </div>
              <div className="goal-info-detail">
                <h5>{goal.name}</h5>
                <p>{goal.tagline}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic target breakdown metrics */}
        <div className="goal-details-sheet">
          <h4>Daily Macro Allocations</h4>
          
          <div className="target-macros-summary">
            
            <div className="target-macro-cell">
              <h6>Calories</h6>
              <span className="glow-text-orange">{activeGoal.calories}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>kcal</span>
            </div>

            <div className="target-macro-cell">
              <h6>Protein</h6>
              <span style={{ color: 'var(--color-green)' }}>{activeGoal.protein}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>muscle structural</span>
            </div>

            <div className="target-macro-cell">
              <h6>Carbohydrates</h6>
              <span style={{ color: 'var(--color-yellow)' }}>{activeGoal.carbs}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>daily energy</span>
            </div>

            <div className="target-macro-cell">
              <h6>Dietary Fats</h6>
              <span style={{ color: 'var(--color-pink)' }}>{activeGoal.fats}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>lipid hormone</span>
            </div>

            <div className="target-macro-cell">
              <h6>Dietary Fiber</h6>
              <span style={{ color: 'var(--color-purple)' }}>{activeGoal.fiber}g</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>gut digestive</span>
            </div>

          </div>

          <div style={{ marginTop: '35px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', padding: '15px', borderRadius: '12px' }}>
            <Sparkles size={18} style={{ color: 'var(--color-yellow)', flexShrink: 0 }} />
            <p>
              Your targets are calculated clinically. Focus on hitting your daily **Protein** limits while staying within your **Calorie** ceiling to optimize lean mass retention and daily vitality.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Settings;
