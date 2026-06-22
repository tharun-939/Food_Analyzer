import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, CloudLightning, Upload, Trash2, Binary, Check, 
  ShieldCheck, Flame, Leaf, Wheat, Droplet, Sprout, 
  TrendingUp, RefreshCw, MessageSquare, ChefHat, Info, ShieldAlert
} from 'lucide-react';
import { FOOD_PRESETS, CUSTOM_UPLOAD_POOL } from '../data';

function Scanner({ scannedMeal, setScannedMeal, logMeal, activeGoal, setActiveView, appendChatMessage }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [activePresetKey, setActivePresetKey] = useState(null);
  
  // Scanning Simulation States
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLog, setScanLog] = useState('');
  const [scanTitle, setScanTitle] = useState('Initializing Scanner');
  
  // Gauge score digit count up
  const [displayedScore, setDisplayedScore] = useState(0);
  
  // Custom expandable recipe state
  const [recipeVisible, setRecipeVisible] = useState(false);
  const [recipeCooking, setRecipeCooking] = useState(false);

  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  // --- SCORE COUNTER TIMELINE ---
  useEffect(() => {
    if (scannedMeal) {
      let curr = 0;
      setDisplayedScore(0);
      const target = scannedMeal.score;
      const interval = setInterval(() => {
        curr += Math.ceil(target / 20);
        if (curr >= target) {
          curr = target;
          clearInterval(interval);
        }
        setDisplayedScore(curr);
      }, 40);
      return () => clearInterval(interval);
    }
  }, [scannedMeal]);

  // --- DRAG & DROP FILE HANDLING ---
  const handleDragOver = (e) => {
    e.preventDefault();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.add('drag-over');
    }
  };

  const handleDragLeave = () => {
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('drag-over');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('drag-over');
    }
    if (e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      alert("Invalid format! Please upload a valid food plate photo (PNG, JPG, or WEBP).");
      return;
    }
    
    setSelectedFile(file);
    setActivePresetKey(null);
    setRecipeVisible(false);

    // Randomize a custom plate profile from upload pool to mock computer vision
    const randPool = CUSTOM_UPLOAD_POOL[Math.floor(Math.random() * CUSTOM_UPLOAD_POOL.length)];
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
      // Construct custom plate
      setScannedMeal({
        ...randPool,
        image: e.target.result
      });
    };
    reader.readAsDataURL(file);
  };

  const selectPreset = (key) => {
    setSelectedFile(null);
    setActivePresetKey(key);
    setRecipeVisible(false);
    
    const preset = FOOD_PRESETS[key];
    setPreviewUrl(preset.image);
    setScannedMeal({ ...preset });
  };

  const removePreview = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl('');
    setActivePresetKey(null);
    setScannedMeal(null);
    setRecipeVisible(false);
  };

  // --- TRIGGER MULTI-STEP NEURAL SCANNING TIMELINE ---
  const runScanningSimulation = () => {
    if (!scannedMeal) return;

    setIsScanning(true);
    setScanProgress(0);
    
    const logs = [
      "> Launching neural network computer vision...",
      "> Fetching raw pixels from image buffer...",
      "> Isolating plate boundaries and volumetric depth...",
      "> Comparing features to 12,000+ local recipe matrices...",
      "> Calculating organic carbon-mass density...",
      "> Structuring macronutrient percentages...",
      "> Running metabolic daily balance evaluation...",
      "> Scanning complete! Synchronizing details..."
    ];

    let currentProgress = 0;
    let logIndex = 0;

    const timer = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 14) + 6;
      if (currentProgress > 100) currentProgress = 100;
      
      setScanProgress(currentProgress);

      if (currentProgress < 25) {
        setScanTitle("Isolating Plate Contours...");
      } else if (currentProgress < 60) {
        setScanTitle("Querying Taxonomy Database...");
      } else if (currentProgress < 90) {
        setScanTitle("Deconstructing Macros...");
      } else {
        setScanTitle("Finalizing Metabolism Calculations...");
      }

      if (logIndex < logs.length && currentProgress >= logIndex * 12) {
        setScanLog(logs[logIndex]);
        logIndex++;
      }

      if (currentProgress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setIsScanning(false);
          // Auto inject a customized advisor tip in global Chatbot memory
          appendChatMessage(
            'bot',
            `I parsed your meal: **${scannedMeal.name}** (${scannedMeal.calories} kcal). Macro density is: Protein **${scannedMeal.protein}g**, Carbs **${scannedMeal.carbs}g**, Fats **${scannedMeal.fats}g**. Nutritional Grade score is **${scannedMeal.score}/100**. Ask me for dietary swaps!`
          );
        }, 600);
      }
    }, 180);
  };

  // --- CALCULATE DYNAMIC CHART ALLOWANCE % ---
  const dynamicAllowance = (macro, value) => {
    const goalAllowance = activeGoal[macro] || 1;
    return Math.min(100, Math.floor((value / goalAllowance) * 100));
  };

  const getScoreColor = (badgeClass) => {
    if (badgeClass === 'badge-healthy') return 'var(--color-green)';
    if (badgeClass === 'badge-moderate') return 'var(--color-yellow)';
    return 'var(--color-red)';
  };

  const getScoreIcon = (badgeClass) => {
    if (badgeClass === 'badge-healthy') return <ShieldCheck size={14} />;
    if (badgeClass === 'badge-moderate') return <Info size={14} />;
    return <ShieldAlert size={14} />;
  };

  // --- SIMULATED AI RECIPE GENERATOR ---
  const synthesizeRecipe = () => {
    setRecipeCooking(true);
    setTimeout(() => {
      setRecipeCooking(false);
      setRecipeVisible(true);
    }, 1200);
  };

  return (
    <div className="tracker-container">
      {/* View Header */}
      <div className="view-header">
        <div className="view-title-box">
          <h2>AI Meal Scanner</h2>
          <p>Double-click presets or snap photographs to analyze biological food density.</p>
        </div>
        <div className="goal-status-badge">
          <Sparkles />
          <span>Macro Standard: {activeGoal.name}</span>
        </div>
      </div>

      {/* Main scanning grid */}
      <div className="scanner-grid">
        
        {/* Left Drag Zone Container */}
        <div className="upload-panel-container">
          <div 
            className="glass-panel drop-zone-card" 
            ref={dropZoneRef}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            {/* Horizontal Active Laser scanner bar */}
            {isScanning && <div className="active-scanner-line"></div>}

            {/* Standard Upload State */}
            {!previewUrl && (
              <>
                <div className="drop-icon-sphere">
                  <CloudLightning />
                </div>
                <h3 className="drop-title">Drag & Drop Food Photo</h3>
                <p className="drop-sub">Supports PNG, JPG, or WEBP (Max 10MB)</p>
                <button 
                  className="glow-btn glow-btn-green"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  <Upload size={16} />
                  <span>Browse Device</span>
                </button>
              </>
            )}

            {/* Preview State */}
            {previewUrl && (
              <div className="image-preview-overlay">
                <img src={previewUrl} alt="Preview Plate" />
                <div className="preview-tint">
                  <div className="preview-meta-row">
                    <div className="preview-meta-text">
                      <h5>{selectedFile ? selectedFile.name : scannedMeal?.name}</h5>
                      <p>{selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB` : 'Preset Quick-Plate'}</p>
                    </div>
                    <button className="btn-trash-preview" onClick={removePreview} title="Clear Plate">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Scanning Console overlay */}
            {isScanning && (
              <div className="active-scan-overlay">
                <div className="radar-sonar-glow">
                  <div className="sonar-ring sonar-ring-1"></div>
                  <div className="sonar-ring sonar-ring-2"></div>
                  <div className="sonar-ring sonar-ring-3"></div>
                  <div className="radar-sonar-core">
                    <Binary />
                  </div>
                </div>
                <div className="scanner-progress-wrapper">
                  <h3 className="scanner-progress-title">{scanTitle}</h3>
                  <div className="scanner-bar-bg">
                    <div className="scanner-bar-fill" style={{ width: `${scanProgress}%` }}></div>
                  </div>
                  <div className="scanner-ticker-log">{scanLog}</div>
                </div>
              </div>
            )}

            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.length) processFile(e.target.files[0]);
              }}
            />
          </div>

          <div style={{ marginTop: '25px', display: 'flex', gap: '15px' }}>
            <button 
              className="glow-btn glow-btn-orange" 
              style={{ flex: 1 }}
              disabled={!scannedMeal || isScanning}
              onClick={runScanningSimulation}
            >
              <Binary size={16} />
              <span>Analyze Food Scan</span>
            </button>
          </div>
        </div>

        {/* Right Presets picker panel */}
        <div className="scanner-presets-panel">
          <h3 className="panel-header-title">Or choose healthy presets</h3>
          <div className="presets-card-list">
            {Object.keys(FOOD_PRESETS).map((key) => {
              const preset = FOOD_PRESETS[key];
              return (
                <div 
                  key={preset.key}
                  className={`glass-panel preset-card-item ${activePresetKey === preset.key ? 'active' : ''}`}
                  onClick={() => selectPreset(preset.key)}
                >
                  <div className="preset-card-thumb">
                    <img src={preset.image} alt={preset.name} />
                  </div>
                  <div className="preset-card-details">
                    <h5>{preset.name}</h5>
                    <p>{preset.calories} kcal | Pro: {preset.protein}g | Carbs: {preset.carbs}g</p>
                  </div>
                  <div className="preset-badge-chk">
                    <Check />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* --- DYNAMIC RESULTS DASHBOARD (Revealed on analysis) --- */}
        {scannedMeal && !isScanning && (
          <div className="scan-dashboard">
            
            {/* Header Plate Name Summary */}
            <div className="glass-panel summary-food-card" style={{ gridColumn: 'span 2' }}>
              <div className="summary-food-thumb">
                <img src={scannedMeal.image} alt={scannedMeal.name} />
              </div>
              <div className="summary-food-info">
                <h3>{scannedMeal.name}</h3>
                <span className={`badge-status ${scannedMeal.badgeClass}`}>
                  {getScoreIcon(scannedMeal.badgeClass)}
                  <span>{scannedMeal.statusText}</span>
                </span>
              </div>
            </div>

            {/* Health Score Circular ring */}
            <div className="glass-panel score-health-card">
              <h4 className="panel-header-title" style={{ marginBottom: '20px' }}>Food Vitality Score</h4>
              <div className="circle-score-gauge">
                <svg className="gauge-svg">
                  <circle className="gauge-bg" cx="80" cy="80" r="70"></circle>
                  <circle 
                    className="gauge-fill" 
                    cx="80" 
                    cy="80" 
                    r="70"
                    style={{ 
                      stroke: getScoreColor(scannedMeal.badgeClass),
                      strokeDashoffset: 440 - (440 * scannedMeal.score) / 100
                    }}
                  ></circle>
                </svg>
                <div className="gauge-text">
                  <span className="gauge-score-num">{displayedScore}</span>
                  <span className="gauge-score-lbl">vitality</span>
                </div>
              </div>
              <p className="score-conclusion">{scannedMeal.statement}</p>
              <p className="score-description">{scannedMeal.details}</p>
            </div>

            {/* Macro Breakdown cards & Progress grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              <div className="macros-result-grid">
                
                <div className="glass-panel macro-detail-card">
                  <div className="macro-icon-wrapper icon-cal">
                    <Flame />
                  </div>
                  <span className="macro-detail-num">{scannedMeal.calories}</span>
                  <span className="macro-detail-lbl">kcal</span>
                </div>

                <div className="glass-panel macro-detail-card">
                  <div className="macro-icon-wrapper icon-pro">
                    <Leaf />
                  </div>
                  <span className="macro-detail-num">{scannedMeal.protein}g</span>
                  <span className="macro-detail-lbl">protein</span>
                </div>

                <div className="glass-panel macro-detail-card">
                  <div className="macro-icon-wrapper icon-carb">
                    <Wheat />
                  </div>
                  <span className="macro-detail-num">{scannedMeal.carbs}g</span>
                  <span className="macro-detail-lbl">carbs</span>
                </div>

                <div className="glass-panel macro-detail-card">
                  <div className="macro-icon-wrapper icon-fat">
                    <Droplet />
                  </div>
                  <span className="macro-detail-num">{scannedMeal.fats}g</span>
                  <span className="macro-detail-lbl">fats</span>
                </div>

                <div className="glass-panel macro-detail-card">
                  <div className="macro-icon-wrapper icon-fib">
                    <Sprout />
                  </div>
                  <span className="macro-detail-num">{scannedMeal.fiber}g</span>
                  <span className="macro-detail-lbl">fiber</span>
                </div>

              </div>

              {/* Progress charts allowance panel */}
              <div className="glass-panel allowance-chart-card">
                <h4>
                  <TrendingUp />
                  <span>Metabolic Target Allowance %</span>
                </h4>
                
                <div className="allowance-bar-list">
                  
                  <div className="allowance-bar-item">
                    <div className="allowance-bar-header">
                      <span className="allowance-bar-title">Protein (Target: {activeGoal.protein}g)</span>
                      <span className="allowance-bar-percent">{dynamicAllowance('protein', scannedMeal.protein)}%</span>
                    </div>
                    <div className="allowance-progress-bg">
                      <div 
                        className="allowance-progress-fill allowance-fill-pro"
                        style={{ width: `${dynamicAllowance('protein', scannedMeal.protein)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="allowance-bar-item">
                    <div className="allowance-bar-header">
                      <span className="allowance-bar-title">Net Carbohydrates (Target: {activeGoal.carbs}g)</span>
                      <span className="allowance-bar-percent">{dynamicAllowance('carbs', scannedMeal.carbs)}%</span>
                    </div>
                    <div className="allowance-progress-bg">
                      <div 
                        className="allowance-progress-fill allowance-fill-carb"
                        style={{ width: `${dynamicAllowance('carbs', scannedMeal.carbs)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="allowance-bar-item">
                    <div className="allowance-bar-header">
                      <span className="allowance-bar-title">Dietary Fats (Target: {activeGoal.fats}g)</span>
                      <span className="allowance-bar-percent">{dynamicAllowance('fats', scannedMeal.fats)}%</span>
                    </div>
                    <div className="allowance-progress-bg">
                      <div 
                        className="allowance-progress-fill allowance-fill-fat"
                        style={{ width: `${dynamicAllowance('fats', scannedMeal.fats)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="allowance-bar-item">
                    <div className="allowance-bar-header">
                      <span className="allowance-bar-title">Dietary Fiber (Target: {activeGoal.fiber}g)</span>
                      <span className="allowance-bar-percent">{dynamicAllowance('fiber', scannedMeal.fiber)}%</span>
                    </div>
                    <div className="allowance-progress-bg">
                      <div 
                        className="allowance-progress-fill allowance-fill-fib"
                        style={{ width: `${dynamicAllowance('fiber', scannedMeal.fiber)}%` }}
                      ></div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Advanced UI Recipe Synthesizer Expansion block */}
              {recipeVisible && (
                <div className="glass-panel" style={{ padding: '30px', animation: 'slide-up-fade 0.5s ease forwards' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '15px' }}>
                    <ChefHat size={28} style={{ color: 'var(--color-green)' }} />
                    <div>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 700 }}>AI Meal Preparation Blueprint</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Custom cooking targets calculated by Smart Foodie</p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontSize: '0.95rem', lineHeight: '1.6' }}>
                    <p><strong>Step 1: Base Element Prep</strong><br />Prepare fresh organic ingredients by steaming, baking, or searing to retain biological vitamins. Avoid trans fat oils.</p>
                    <p><strong>Step 2: Micro-Nutrient Boosting</strong><br />Season using fresh herbs, pinch of organic sea salt, cracked black pepper, and high antioxidant spices like turmeric to trigger anti-inflammatory enzymes.</p>
                    <p><strong>Step 3: Portion Layout Swap</strong><br />To match your <strong>{activeGoal.name}</strong> goal, portion size should be set precisely to provide <strong>{scannedMeal.protein}g</strong> active protein.</p>
                  </div>
                </div>
              )}

              {/* Action Buttons Row */}
              <div className="results-action-row">
                <button 
                  className="glow-btn glow-btn-purple"
                  onClick={synthesizeRecipe}
                  disabled={recipeCooking}
                >
                  <ChefHat size={16} />
                  <span>{recipeCooking ? 'Synthesizing...' : 'Generate AI Recipe'}</span>
                </button>
                <button 
                  className="glow-btn glow-btn-green"
                  onClick={() => {
                    logMeal(scannedMeal);
                    setActiveView('tracker');
                  }}
                >
                  <Check size={16} />
                  <span>Log to Daily Intake</span>
                </button>
                <button 
                  className="glow-btn glow-btn-outline"
                  onClick={() => setActiveView('chatbot')}
                >
                  <MessageSquare size={16} />
                  <span>Discuss Swap with AI</span>
                </button>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default Scanner;
