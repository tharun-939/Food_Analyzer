import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Chatbot from './components/Chatbot.jsx';
import api, { getErrorMessage } from './services/api';
import {
  Activity,
  Apple,
  ArrowRight,
  Bot,
  BrainCircuit,
  ChefHat,
  Flame,
  HeartPulse,
  Leaf,
  LoaderCircle,
  MessageSquare,
  Mic,
  MicOff,
  Pill,
  Salad,
  ScanSearch,
  Droplet,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UploadCloud,
  UtensilsCrossed,
  Wheat,
  Code,
  Share2,
  Mail,
  Heart,
  Camera
} from 'lucide-react';

const sampleFood = {
  name: 'Paneer & quinoa bowl',
  calories: 620,
  protein: 42,
  carbs: 48,
  fats: 26,
  fiber: 9,
  vitamins: 'Vitamin A, C, D, Omega-3',
  status: 'Good',
  score: 0,
  summary: 'This meal gives balanced protein, healthy carbs, and good fats, helping with energy, fullness, and steady recovery.'
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function getBmi(height, weight) {
  if (!height || !weight) return null;
  const meters = height / 100;
  if (meters <= 0) return null;
  return weight / (meters * meters);
}

function getHealthStatus(bmi) {
  if (bmi === null) return { label: 'No data', key: 'unknown' };
  if (bmi >= 18.5 && bmi < 25) return { label: 'Healthy', key: 'healthy' };
  if (bmi >= 25 && bmi < 30) return { label: 'Moderate', key: 'moderate' };
  return { label: 'Needs Attention', key: 'attention' };
}

function getMotivationMessage(goal) {
  switch ((goal || '').toLowerCase()) {
    case 'weight loss':
      return "Let's make healthier choices today.";
    case 'muscle gain':
      return 'Fuel your body for growth and strength.';
    case 'maintain weight':
      return 'Keep up your balanced lifestyle.';
    case 'weight gain':
      return 'Track your nutrition and reach your goals.';
    default:
      return 'Stay consistent and keep enjoying healthy choices.';
  }
}

function computeScore({ calories = 0, protein = 0, fiber = 0, carbs = 0, fats = 0 }) {
  // Simple heuristic-based score (0-100)
  // Reward protein, moderate calories close to 550, and fiber; penalize extreme calories
  const proteinScore = clamp((protein / 60) * 30, 0, 30); // up to 30
  const fiberScore = clamp((fiber / 20) * 10, 0, 10); // up to 10
  const calorieDiff = Math.abs(calories - 550);
  const calorieScore = clamp(20 - calorieDiff / 20, 0, 20); // best around 550
  const balancePenalty = Math.max(0, 10 - Math.abs((protein + carbs + fats) - 100) / 10); // rough balance boost

  const raw = 10 + proteinScore + fiberScore + calorieScore + balancePenalty; // baseline + components
  return Math.round(clamp(raw, 0, 100));
}

function getResolvedImageUrl(value, backendBaseUrl) {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;

  const normalizedBase = (backendBaseUrl || '').replace(/\/+$/, '');
  const normalizedValue = String(value).replace(/^\/+/, '');

  if (!normalizedBase) return normalizedValue;
  return `${normalizedBase}/${normalizedValue}`;
}

const STORAGE_ANALYSIS_KEY = 'smartfoodie_last_analysis';

const nutritionSegments = [
  { label: 'Protein', value: 42, goal: 45, color: 'green', accent: 'protein' },
  { label: 'Carbs', value: 48, goal: 60, color: 'orange', accent: 'carb' },
  { label: 'Fats', value: 26, goal: 35, color: 'yellow', accent: 'fat' },
  { label: 'Fiber', value: 9, goal: 12, color: 'mint', accent: 'fiber' }
];

const suggestionCards = [
  {
    title: 'Add more fiber',
    text: 'Add spinach, cucumber, and more vegetables to support digestion and keep energy steady through the day.',
    tag: 'Gut-smart'
  },
  {
    title: 'Better recovery',
    text: 'Have a small protein snack 90 minutes later to feel fuller and support recovery after the meal.',
    tag: 'Recovery'
  },
  {
    title: 'Hydration tip',
    text: 'Drink lemon water with this meal to help digestion and keep your body feeling light and refreshed.',
    tag: 'Hydration'
  }
];

const conversationStarter = [
  'How can I make this lighter?',
  'Give me a better protein swap',
  'Why is this meal good for recovery?'
];

function App() {
  const backendBaseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

  const [analysis, setAnalysis] = useState(() => {
    const savedAnalysis = localStorage.getItem(STORAGE_ANALYSIS_KEY);
    if (savedAnalysis) {
      try {
        const parsed = JSON.parse(savedAnalysis);
        if (parsed && (parsed.image_url || parsed.image_path || parsed.name !== sampleFood.name)) {
          return {
            ...sampleFood,
            ...parsed,
            is_food: parsed.is_food ?? null,
            confidence_score: parsed.confidence_score ?? null,
            score: parsed.score ?? computeScore(parsed),
            status: parsed.status || (parsed.score >= 85 ? 'Excellent' : parsed.score >= 70 ? 'Balanced' : 'Needs Adjustment')
          };
        }
      } catch (error) {
        console.warn('Failed to restore saved analysis', error);
      }
    }

    const initialScore = computeScore(sampleFood);
    const status = initialScore >= 85 ? 'Excellent' : initialScore >= 70 ? 'Balanced' : 'Needs Adjustment';
    return {
      ...sampleFood,
      score: initialScore,
      status,
      image_path: '',
      created_at: '',
      is_food: null,
      confidence_score: null
    };
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [uploadMode, setUploadMode] = useState('upload');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [capturedPreview, setCapturedPreview] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [userNote, setUserNote] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [recognitionActive, setRecognitionActive] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);

  const nutritionSegments = useMemo(() => [
    { label: 'Protein', value: analysis.protein, goal: 45, color: 'green', accent: 'protein' },
    { label: 'Carbs', value: analysis.carbs, goal: 60, color: 'orange', accent: 'carb' },
    { label: 'Fats', value: analysis.fats, goal: 35, color: 'yellow', accent: 'fat' },
    { label: 'Fiber', value: analysis.fiber, goal: 12, color: 'mint', accent: 'fiber' }
  ], [analysis]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.srcObject = cameraStream || null;
  }, [cameraStream]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setRecognitionActive(true);
        setSpeechError('');
      };
      recognition.onend = () => setRecognitionActive(false);
      recognition.onerror = (event) => {
        setRecognitionActive(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Voice access denied. Please allow microphone use.');
        } else {
          setSpeechError('Speech recognition failed. Try again.');
        }
      };
      recognition.onresult = (event) => {
        const result = event.results?.[event.results.length - 1]?.[0];
        const transcript = result?.transcript?.trim();
        if (transcript) {
          setUserNote((current) => {
            const nextValue = current ? `${current} ${transcript}` : transcript;
            return nextValue.trim();
          });
        }
      };
      recognitionRef.current = recognition;
    } catch (error) {
      setSpeechSupported(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    setCameraStream(null);
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      setCameraStream(stream);
      setCameraActive(true);
    } catch (error) {
      console.error('Camera initialization failed', error);
      setCameraError('Unable to access camera. Please allow camera permissions or use file upload.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(video, 0, 0, width, height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `capture-${Date.now()}.png`, { type: 'image/png' });
      setCapturedBlob(file);
      setSelectedFile(file);
      const preview = URL.createObjectURL(blob);
      setCapturedPreview(preview);
      setPreviewUrl(preview);
      stopCamera();
    }, 'image/png');
  };

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const loadHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const response = await api.get('/food/history');
      const mappedHistory = response.data.map((item) => ({
        ...item,
        image_url: getResolvedImageUrl(item.image_url || item.image_path, backendBaseUrl)
      }));
      setHistory(mappedHistory);

      if (mappedHistory.length > 0) {
        const latest = mappedHistory[0];
        setAnalysis((current) => {
          const latestId = latest.id || '';
          const currentId = current.id || '';

          if (latestId && currentId && latestId === currentId) {
            return current;
          }

          return {
            ...current,
            id: latest.id || current.id,
            name: latest.food_name || current.name,
            calories: latest.calories ?? current.calories,
            protein: latest.protein ?? current.protein,
            carbs: latest.carbohydrates ?? current.carbs,
            fats: latest.fats ?? current.fats,
            fiber: latest.fiber ?? current.fiber,
            vitamins: latest.vitamins || current.vitamins,
            score: latest.health_score ?? current.score,
            status: latest.is_food === false ? 'Not food' : (latest.health_status || current.status),
            summary: latest.ai_summary || current.summary,
            image_path: latest.image_path || current.image_path,
            image_url: latest.image_url || current.image_url,
            created_at: latest.created_at || current.created_at,
            is_food: latest.is_food ?? current.is_food,
            prediction: latest.prediction ?? current.prediction,
            confidence_score: latest.confidence_score ?? current.confidence_score,
            user_note: latest.user_note ?? current.user_note
          };
        });
      }
    } catch (error) {
      console.error('Load history failed', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  useEffect(() => {
    if (analysis?.image_url || analysis?.image_path || analysis?.name !== sampleFood.name) {
      localStorage.setItem(STORAGE_ANALYSIS_KEY, JSON.stringify(analysis));
    }
  }, [analysis]);

  const [chatMessages, setChatMessages] = useState([
    {
      id: 'initial-msg',
      sender: 'bot',
      text: 'Hi! I am Smart Foodie AI. Upload a meal photo or ask for simple food tips to get nutrition guidance.',
      timestamp: 'Now'
    }
  ]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileName = user?.username || 'User';
  const profileInitials = profileName
    .split(' ')
    .map((segment) => segment[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const bmi = user?.height && user?.weight ? getBmi(user.height, user.weight) : null;
  const healthStatus = getHealthStatus(bmi);
  const motivationMessage = getMotivationMessage(user?.health_goal);
  const analysisImageUrl = analysis.image_url || history[0]?.image_url || '';
  const displayPreviewUrl = previewUrl || analysisImageUrl || '';
  const confidencePercent = analysis.confidence_score != null ? Math.round(analysis.confidence_score * 100) : null;
  const isInappropriateImage = analysis.is_food === false || /does not appear to contain food|inappropriate|not food/i.test(analysis.summary || '');
  const showFoodMetrics = analysis.is_food !== false;
  const detectionLabel = isInappropriateImage ? 'Inappropriate image' : 'Food detected';

  // State for registration confirmation message
  const [registrationConfirmed, setRegistrationConfirmed] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('registered') === 'true') {
      setRegistrationConfirmed(true);
      localStorage.removeItem('registered'); // Clear the flag
      setTimeout(() => setRegistrationConfirmed(false), 5000); // Hide after 5 seconds
    }
  }, []);


  const scoreColor = analysis.score >= 85 ? '#ef4444' : analysis.score >= 65 ? '#facc15' : '#fb7185';

  const analyzeImage = async () => {
    if (!selectedFile) return;
    if (!user) {
      setAnalysisError('Please log in to analyze a meal.');
      return;
    }
    setIsAnalyzing(true);
    setScanProgress(0);
    setAnalysisError('');

    const formData = new FormData();
    formData.append('image', selectedFile, selectedFile.name || 'upload.jpg');
    if (userNote.trim()) {
      formData.append('user_note', userNote.trim());
    }

    try {
      setScanProgress(20);
      const response = await api.post('/food/analyze', formData);
      setScanProgress(60);

      const data = response.data;

      const newAnalysis = {
        id: data.id,
        name: data.food_name || (data.is_food === false ? 'Unclear image' : 'Meal'),
        calories: data.calories ?? 0,
        protein: data.protein ?? 0,
        carbs: data.carbohydrates ?? 0,
        fats: data.fats ?? 0,
        fiber: data.fiber ?? 0,
        vitamins: data.vitamins ?? '—',
        score: data.health_score ?? (data.is_food === false ? 0 : computeScore(data)),
        status: data.is_food === false ? 'Not food' : (data.health_status || 'Unknown'),
        summary: data.ai_summary || 'Smart Foodie completed your meal scan.',
        image_path: data.image_path || '',
        image_url: getResolvedImageUrl(data.image_url || data.image_path, backendBaseUrl),
        created_at: data.created_at || '',
        is_food: data.is_food ?? null,
        prediction: data.prediction || '',
        confidence_score: data.confidence_score ?? null,
        user_note: data.user_note ?? userNote.trim()
      };

      setAnalysis(newAnalysis);
      await loadHistory();
      setAnalysis((current) => ({
        ...current,
        ...newAnalysis,
        image_url: newAnalysis.image_url || current.image_url,
        image_path: newAnalysis.image_path || current.image_path
      }));
      setScanProgress(100);
    } catch (error) {
      setAnalysisError(getErrorMessage(error));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      setSpeechError('Voice input is not available in this browser.');
      return;
    }

    setSpeechError('');
    try {
      recognitionRef.current.start();
    } catch (error) {
      setSpeechError('Unable to start speech recognition. Try again.');
    }
  };

  const handleScanClick = () => {
    if (!selectedFile) {
      handleAnalyzeScroll();
      return;
    }
    if (!isAnalyzing) {
      analyzeImage();
    }
    handleAnalyzeScroll();
  };

  const handleFileUpload = (event) => {
    stopCamera();
    setUploadMode('upload');
    setCameraError('');

    const file = event.target.files?.[0];
    const isImageFile = file?.type?.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif|bmp)$/i.test(file?.name || '');

    if (!file || !isImageFile) return;

    setSelectedFile(file);
    setPreviewUrl('');

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result || '');
    };
    reader.readAsDataURL(file);
  };

  const appendChatMessage = (sender, text) => {
    if (!text.trim()) return;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages((current) => [...current, { id: Date.now().toString(), sender, text, timestamp }]);
  };

  const handleAnalyzeScroll = () => {
    document.getElementById('analyze')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="smart-foodie-shell">
      <div className="ambient-grid" aria-hidden="true"></div>
      <div className="ambient-orb orb-a" aria-hidden="true"></div>
      <div className="ambient-orb orb-b" aria-hidden="true"></div>
      <div className="ambient-orb orb-c" aria-hidden="true"></div>

      <header className="topbar">
        <div className="brand-pill">
          <div className="brand-icon"><Apple /></div>
          <div>
            <p className="eyebrow">AI nutrition intelligence</p>
            <h1>Smart Foodie</h1>
          </div>
        </div>

        <button className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`topnav ${isMobileMenuOpen ? 'mobile-open' : ''}`} aria-label="Primary">
          <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
          <a href="#upload" onClick={() => setIsMobileMenuOpen(false)}>Upload</a>
          <a href="#analyze" onClick={() => setIsMobileMenuOpen(false)}>Report</a>
          <a href="#assistant" onClick={() => setIsMobileMenuOpen(false)}>Food Guide</a>
        </nav>

        <div className="topbar-actions">
          {user && (
            <div className="auth-action-group">
              <div className="navbar-profile-menu">
                <button type="button" className="profile-button" onClick={() => setProfileMenuOpen((open) => !open)}>
                  {user.profile_image ? (
                    <img src={user.profile_image} alt="Profile" className="profile-icon" />
                  ) : (
                    <span className="profile-initials">{profileInitials}</span>
                  )}
                  <span>{profileName}</span>
                </button>
                {profileMenuOpen && (
                  <div className="profile-menu-dropdown">
                    <button type="button" onClick={() => { setProfileMenuOpen(false); navigate('/profile'); }}>
                      My Profile
                    </button>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); document.getElementById('analyze')?.scrollIntoView({ behavior: 'smooth' }); }}>
                      Analysis History
                    </button>
                    <button type="button" onClick={() => { setProfileMenuOpen(false); logout(); }}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
              <button type="button" className="secondary-button" onClick={() => logout()}>
                Logout
              </button>
            </div>
          )}
          <a className="nav-cta" href="#upload">Check meal</a>
        </div>
      </header>

      {registrationConfirmed && (
        <div className="auth-alert auth-alert-success" style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000 }}>Registration successful! Welcome to Smart Foodie.</div>
      )}

      <main className="app-main">
        <section className="hero-panel reveal" id="hero">
          <div className="hero-copy">
            <div className="status-chip"><BrainCircuit size={16} /> AI-based food nutrition guide</div>
            <p className="hero-kicker">Smart Foodie</p>
            <h2>See your food clearly and get simple nutrition advice.</h2>
            <p className="hero-copy-subtitle">
              Upload your meal photo, check calories, and get easy food guidance that fits your daily routine.
            </p>

            {user && (
              <div className="hero-profile-card glass-panel">
                <div className="hero-profile-card-heading">
                  <span>👤 User Profile</span>
                  <p>Welcome back, {profileName} 👋</p>
                </div>
                <div className="hero-profile-grid">
                  <div className="profile-info-block">
                    <p>Name</p>
                    <strong>{profileName}</strong>
                  </div>
                  <div className="profile-info-block">
                    <p>Age</p>
                    <strong>{user.age ?? '—'}</strong>
                  </div>
                  <div className="profile-info-block">
                    <p>Gender</p>
                    <strong>{user.gender ?? '—'}</strong>
                  </div>
                  <div className="profile-info-block">
                    <p>Height</p>
                    <strong>{user.height ? `${user.height} cm` : '—'}</strong>
                  </div>
                  <div className="profile-info-block">
                    <p>Weight</p>
                    <strong>{user.weight ? `${user.weight} kg` : '—'}</strong>
                  </div>
                  <div className="profile-info-block">
                    <p>Goal</p>
                    <strong>{user.health_goal ?? '—'}</strong>
                  </div>
                </div>
                <div className="hero-profile-bottom">
                  <div>
                    <p className="eyebrow">Health overview</p>
                    <div className="health-status-row">
                      <span className="status-pill">BMI</span>
                      <strong>{bmi ? bmi.toFixed(1) : '—'}</strong>
                    </div>
                  </div>
                  <div>
                    <p className={`status-badge status-${healthStatus.key}`}>{healthStatus.label}</p>
                    <p className="profile-motivation">{motivationMessage}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="hero-actions">
              <button className="primary-button" onClick={handleAnalyzeScroll}>
                <ScanSearch size={18} />
                <span>Check meal</span>
                <ArrowRight size={18} />
              </button>
              <button className="secondary-button" onClick={() => document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <MessageSquare size={18} />
                <span>Talk to guide</span>
              </button>
            </div>

          </div>

          <div className="hero-visual">
            <div className="hero-image-panel glass-panel">
              {/* Place the provided hero image at `public/hero-fruit.png` */}
              <div className="hero-image-wrap">
                <img src="/smartfoodie_1.png" alt="Healthy food characters" className="hero-image" />
              </div>
              <div className="hero-quote">
                <blockquote>Snap. Analyze. Nourish. Your journey to smarter eating starts here</blockquote>
              </div>
            </div>
          </div>

        </section>

        <section className="upload-section reveal" id="upload">
          <div className="section-header">
            <div>
              <p className="eyebrow">Quick meal scan</p>
              <h3>Upload a food photo and let AI quickly tell you what’s in it.</h3>
            </div>
            <div className="section-meta-chip"><Sparkles size={16} /> Scan is active</div>
          </div>

          <div className="upload-grid">
            <div className="upload-panel glass-panel">
              <div className="upload-panel-inner">
                <label className="dropzone" htmlFor="foodUpload">
                  <div className="dropzone-graphics" aria-hidden="true">
                    <div className="scan-ring ring-1"></div>
                    <div className="scan-ring ring-2"></div>
                    <div className="scan-ring ring-3"></div>
                    <UploadCloud className="upload-icon" size={34} />
                  </div>

                  <div className="dropzone-copy">
                    <h4>Drag your food photo here</h4>
                    <p>JPG, PNG, and WEBP photos start the meal scan instantly.</p>
                  </div>

                  <button
                    type="button"
                    className="camera-inline-button"
                    onClick={(event) => {
                      event.preventDefault();
                      if (cameraActive) {
                        stopCamera();
                      } else {
                        startCamera();
                      }
                    }}
                  >
                    <Camera size={16} />
                    <span>{cameraActive ? 'Stop camera' : 'Use live camera'}</span>
                  </button>

                  <input id="foodUpload" type="file" accept="image/*" onChange={handleFileUpload} hidden />
                </label>
              </div>

              <div className="note-panel">
                <label htmlFor="foodNote" className="note-label">Meal details</label>
                <div className="note-textarea-wrap">
                  <textarea
                    id="foodNote"
                    className="note-textarea"
                    placeholder="Describe your food, ingredients, quantity, or meal details..."
                    value={userNote}
                    onChange={(event) => setUserNote(event.target.value)}
                    rows={4}
                  />
                  <button
                    type="button"
                    className={`voice-icon-button ${recognitionActive ? 'active' : ''}`}
                    onClick={() => {
                      if (recognitionActive && recognitionRef.current) {
                        recognitionRef.current.stop();
                      } else {
                        handleVoiceInput();
                      }
                    }}
                    aria-label={recognitionActive ? 'Stop voice input' : 'Start voice input'}
                  >
                    {recognitionActive ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                </div>
                {!speechSupported && (
                  <span className="voice-support-text">Voice input not supported in this browser.</span>
                )}
                {speechError && <p className="input-error">{speechError}</p>}
              </div>

              <div className="scan-controls">
                <button className="primary-button" onClick={handleScanClick}>
                  <ScanSearch size={18} />
                  <span>{isAnalyzing ? 'Scanning now...' : 'Start scan'}</span>
                </button>
                <div className="scan-pill-row">
                  <span className="scan-pill">Food parts</span>
                  <span className="scan-pill">Nutrition check</span>
                  <span className="scan-pill">Meal quality</span>
                </div>
              </div>

              {cameraError && <p className="input-error">{cameraError}</p>}
              {analysisError && <p className="input-error">{analysisError}</p>}
            </div>

            <div className="preview-panel glass-panel">
              <div className="preview-header">
                <div>
                  <p className="eyebrow">Photo preview</p>
                  <h4>{selectedFile ? 'Meal preview' : 'Ready to scan'}</h4>
                </div>
                <span className={`status-dot ${selectedFile ? 'active' : ''}`}></span>
              </div>

              <div className={`preview-stage ${selectedFile ? 'has-image' : ''}`}>
                {cameraActive ? (
                  <video ref={videoRef} className="preview-image" autoPlay playsInline muted />
                ) : displayPreviewUrl ? (
                  <img src={displayPreviewUrl} alt="Food preview" className="preview-image" />
                ) : (
                  <div className="preview-placeholder">
                    <div className="placeholder-food-stack">
                      <div className="placeholder-bowl"></div>
                      <div className="placeholder-leaf"></div>
                    </div>
                    <p>Upload a meal or use live camera capture to see the preview here.</p>
                  </div>
                )}

                {isAnalyzing && (
                  <div className="scan-overlay">
                    <div className="scan-overlay-card">
                      <LoaderCircle className="spinner" size={28} />
                      <div>
                        <h5>AI scan running</h5>
                        <p>{Math.round(scanProgress)}% match confidence</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="progress-meter">
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${scanProgress}%` }}></div>
                </div>
                <div className="progress-meta">
                  <span>Reading meal</span>
                  <strong>{scanProgress}%</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="analytics-grid reveal" id="analyze">
          <article className="glass-panel analysis-panel">
            <div className="section-header compact">
              <div>
                <p className="eyebrow">Meal report</p>
                <h3>Nutrition snapshot</h3>
              </div>
            </div>

            <div className="analysis-summary-card">
              {analysisImageUrl ? (
                <img src={analysisImageUrl} alt={analysis.name} className="analysis-summary-image" />
              ) : (
                <div className="analysis-thumb-circle">
                  <div className="thumb-inner">
                    <ChefHat size={20} />
                  </div>
                </div>
              )}
              <div className="analysis-summary-copy">
                <div className="analysis-meta-row">
                  <span className={`detection-pill ${isInappropriateImage ? 'not-food' : 'food'}`}>
                    {detectionLabel}
                  </span>
                  {confidencePercent != null && (
                    <span className="confidence-pill">{confidencePercent}% confidence</span>
                  )}
                </div>
                <h4>{isInappropriateImage ? 'Image not suitable for food analysis' : analysis.name}</h4>
                <p>{analysis.summary || (isInappropriateImage ? 'The uploaded image does not clearly show food. Please choose a meal photo.' : 'Smart Foodie completed your meal scan.')}</p>
              </div>
            </div>

            {isInappropriateImage ? (
              <div className="analysis-warning-card">
                <p>This image does not appear to contain food or is not suitable for nutrition analysis. Please upload a clear food photo.</p>
              </div>
            ) : (
              <>
                <div className="macro-stat-grid">
                  {[
                    { label: 'Calories', value: analysis.calories, unit: 'kcal', icon: Flame, color: 'orange' },
                    { label: 'Protein', value: analysis.protein, unit: 'g', icon: UtensilsCrossed, color: 'green' },
                    { label: 'Carbs', value: analysis.carbs, unit: 'g', icon: Wheat, color: 'yellow' },
                    { label: 'Fats', value: analysis.fats, unit: 'g', icon: Droplet, color: 'red' },
                    { label: 'Fiber', value: analysis.fiber, unit: 'g', icon: Leaf, color: 'mint' }
                  ].map((item) => (
                    <div className={`macro-stat-card ${item.color}`} key={item.label}>
                      <div className="macro-icon"><item.icon size={22} /></div>
                      <div>
                        <p className="stat-value">{item.value}<span>{item.unit}</span></p>
                        <p className="stat-label">{item.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="vitamin-row">
                  <div className="vitamin-tag">{analysis.vitamins}</div>
                  <div className={`health-badge ${analysis.status.toLowerCase()}`}>{analysis.status}</div>
                </div>
              </>
            )}
          </article>

          <article className="glass-panel intelligence-panel">
            <div className="section-header compact">
              <div>
                <p className="eyebrow">Health check</p>
                <h3>Nutrition score</h3>
              </div>
              <div className="score-chip">{analysis.score}/100</div>
            </div>

            <div className="score-ring-wrap">
              <div className="score-ring" style={{ background: `conic-gradient(${scoreColor} 0deg, ${scoreColor} ${analysis.score * 3.6}deg, rgba(255,255,255,0.06) ${analysis.score * 3.6}deg)` }}>
                <div className="score-ring-inner">
                  <p className="score-number">{analysis.score}</p>
                  <p className="score-label">AI vitality</p>
                </div>
              </div>
            </div>

            <div className="health-insights-list">
              <div className="health-insight-item">
                <div className="insight-icon green"><ShieldCheck size={18} /></div>
                <div>
                  <h5>Good balance of nutrients</h5>
                  <p>Protein and fiber are in a good range, giving digestive support and steady energy.</p>
                </div>
              </div>
              <div className="health-insight-item">
                <div className="insight-icon orange"><HeartPulse size={18} /></div>
                <div>
                  <h5>Energy support</h5>
                  <p>Macro levels stay balanced, which helps with long-lasting energy without sudden sugar drops.</p>
                </div>
              </div>
            </div>
          </article>

          <article className="glass-panel nutrition-panel">
            <div className="section-header compact">
              <div>
                <p className="eyebrow">Nutrition view</p>
                <h3>Macro balance</h3>
              </div>
              <div className="section-meta-chip"><TrendingUp size={16} /> {showFoodMetrics ? 'live data' : 'not available'}</div>
            </div>

            {showFoodMetrics ? (
              <>
                <div className="macro-bars">
                  {nutritionSegments.map((segment) => (
                    <div className="macro-bar-row" key={segment.label}>
                      <div className="macro-bar-label">
                        <span>{segment.label}</span>
                        <strong>{segment.value}g / {segment.goal}g</strong>
                      </div>
                      <div className="macro-bar-track">
                        <div className={`macro-bar-fill ${segment.accent}`} style={{ width: `${Math.min((segment.value / segment.goal) * 100, 100)}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="summary-grid-mini">
                  <div className="small-summary-card">
                    <p className="small-summary-label">Water support</p>
                    <p className="small-summary-value">92%</p>
                  </div>
                  <div className="small-summary-card">
                    <p className="small-summary-label">Recovery support</p>
                    <p className="small-summary-value">88%</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="analysis-warning-card">
                <p>Nutrition details are unavailable because the uploaded image is not a valid food photo.</p>
              </div>
            )}
          </article>

          <article className="glass-panel history-panel">
            <div className="section-header compact">
              <div>
                <p className="eyebrow">Analysis history</p>
                <h3>Saved meal scans</h3>
              </div>
            </div>
            <div className="history-list">
              {historyLoading ? (
                <p>Loading saved scans...</p>
              ) : history.length === 0 ? (
                <p>No saved scans yet. Perform a meal scan to save a result.</p>
              ) : (
                history.map((item) => {
                  const resolvedImage = getResolvedImageUrl(item.image_url || item.image_path, backendBaseUrl);
                  return (
                    <div className="history-item" key={item.id}>
                      {resolvedImage ? (
                        <img src={resolvedImage} alt={item.food_name} className="history-thumbnail" />
                      ) : (
                        <div className="history-thumbnail placeholder" />
                      )}
                      <div className="history-copy">
                      <strong>{item.food_name}</strong>
                      <span>{item.health_status} • {item.health_score}/100</span>
                      <small>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</small>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          </article>
        </section>

        <section className="assistant-section reveal" id="assistant">
          <div className="assistant-copy">
            <div className="status-chip"><BrainCircuit size={16} /> Personalized AI assistant</div>
            <h3>Get easy food tips and better meal choices.</h3>
            <p>Ask your food guide for smart swaps, smaller portions, and meal ideas that fit the food on screen.</p>

            <div className="assistant-suggestion-list">
              {suggestionCards.map((card) => (
                <div className="suggestion-card glass-panel" key={card.title}>
                  <div className="suggestion-card-top">
                    <div className="suggestion-tag">{card.tag}</div>
                    <Star size={14} />
                  </div>
                  <h4>{card.title}</h4>
                  <p>{card.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="assistant-panel glass-panel">
            <div className="assistant-panel-glow"></div>
            <div className="assistant-header-row">
              <div className="assistant-avatar-shell">
                <div className="assistant-avatar">
                  <Bot size={20} />
                </div>
                <span className="assistant-avatar-ring"></span>
              </div>
              <div>
                <h4>SmartFoodie Bot</h4>
                <p className="assistant-subhead">Your AI food advisor</p>
              </div>
            </div>

            <div className="assistant-main-graphic" aria-hidden="false">
              <img src="/smartfoodie_2.png" alt="SmartFoodie assistant" className="assistant-graphic" />
            </div>

            <button
              type="button"
              className="assistant-chat-toggle"
              onClick={() => setIsChatOpen((open) => !open)}
            >
              <span>{isChatOpen ? 'Hide food chat' : 'Launch AI food chat'}</span>
              <MessageSquare size={18} />
            </button>
          </div>

          {isChatOpen && (
            <div className="assistant-chat-container">
              <Chatbot
                chatHistory={chatMessages}
                appendChatMessage={appendChatMessage}
                scannedMeal={analysis}
              />
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-section footer-info">
            <div className="footer-brand">
              <Apple size={24} />
              <div>
                <h3>Smart Foodie</h3>
                <p>AI-powered nutrition guidance for healthier eating habits</p>
              </div>
            </div>
          </div>

          <div className="footer-section footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#hero">Home</a></li>
              <li><a href="#upload">Upload Meal</a></li>
              <li><a href="#analyze">Nutrition Report</a></li>
              <li><a href="#assistant">Food Guide</a></li>
            </ul>
          </div>

          <div className="footer-section footer-social">
            <h4>Connect With Us</h4>
            <div className="social-links">
              <a href="#" title="Email" aria-label="Email"><Mail size={20} /></a>
              <a href="#" title="Share" aria-label="Share"><Share2 size={20} /></a>
              <a href="#" title="GitHub" aria-label="GitHub"><Code size={20} /></a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 Smart Foodie. Made with <Heart size={14} /> for healthier lifestyles.</p>
          <div className="footer-meta">
            <a href="#">Privacy Policy</a>
            <span>•</span>
            <a href="#">Terms of Service</a>
            <span>•</span>
            <a href="#">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StrongStat({ value, label }) {
  return (
    <div className="mini-metric">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export default App;
