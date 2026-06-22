import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';

function Chatbot({ chatHistory, appendChatMessage, scannedMeal }) {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll chat body on update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSend = () => {
    const query = inputValue.trim();
    if (!query) return;

    submitQuery(query);
    setInputValue('');
  };

  const submitQuery = (query) => {
    // Append user's outgoing message
    appendChatMessage('user', query);
    
    // Trigger simulated thinking bubble
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const reply = getAIResponseText(query.toLowerCase());
      appendChatMessage('bot', reply);
    }, 1000 + Math.random() * 500);
  };

  const suggestionChips = [
    { label: 'Muscle gain presets?', query: 'Which meal preset is best for muscle gain?' },
    { label: 'Reduce burger calories?', query: 'How can I reduce calories on the Cheeseburger plate?' },
    { label: 'Salmon Glycemic Index?', query: 'What is the glycemic impact of the Salmon Bowl?' },
    { label: 'General Keto advice?', query: 'Give me low carb keto swaps' }
  ];

  // Context-aware AI responses
  const getAIResponseText = (query) => {
    // 1. Check if they mention reducing calories or cheeseburgers
    if (query.includes('burger') || query.includes('cheeseburger') || query.includes('reduce calories')) {
      return `To reduce calories on the **Double Bacon Cheeseburger & Fries** plate (1,140 kcal), I highly recommend these advanced micro-swaps:
      <br><br>
      1. **Lettuce Wrap Substitution**: Exchange the brioche wheat bun for crispy bibb lettuce wraps. Saves **220 kcal** and eliminates simple carbs.
      2. **Air-Baked Sweet Potato**: Swap deep oil-fried potatoes for air-baked sweet potato wedges. Restores fiber (+4g) and cuts trans fats.
      3. **Lean Organic Protein**: Request turkey breast patties or grass-fed bison instead of industrial chuck beef. Saves **150 kcal** and maintains protein density!`;
    }
    
    // 2. Salmon Glycemic queries
    if (query.includes('salmon') || query.includes('glycemic')) {
      return `The **Grilled Salmon Quinoa Bowl** possesses an **exceptionally low Glycemic Index (GI ≈ 35)**. 
      <br><br>
      Quinoa's complex polysaccharides release glucose at a sustained slow speed, while salmon's rich lipid structure and avocado's monounsaturated fats further delay gastric emptying. This keeps insulin stable, preventing sugar crashes and enhancing physical stamina for 4 to 6 hours!`;
    }
    
    // 3. Muscle hypertrophy targets
    if (query.includes('muscle') || query.includes('muscle gain') || query.includes('hypertrophy')) {
      return `For athletic hypertrophy and **muscle synthesis**, the optimal choice from our presets is the **Grilled Salmon Quinoa Bowl** which packs **42 grams of high bio-available protein** complete with essential amino acids. 
      <br><br>
      If you scan a custom meal, aim for **30g+ protein** per sitting to saturate muscle leucine trigger points!`;
    }
    
    // 4. Avocado toast details
    if (query.includes('toast') || query.includes('avocado')) {
      return `The **Avocado Toast with Egg** (450 kcal) has a stellar balanced macro distribution. 
      <br><br>
      It delivers high-density potassium, vitamin E, and clean carotenoids. To optimize it even further, ensure the sourdough is naturally leavened (sourdough fermentation lowers phytic acid, boosting gut absorption of iron and zinc)!`;
    }

    // 5. Keto or Carb Swap Advice
    if (query.includes('keto') || query.includes('low carb')) {
      if (scannedMeal && scannedMeal.name.includes("Burger")) {
        return `To make this cheeseburger strictly Keto: remove the fries and the bun entirely! Serve it on a bed of fresh spinach with extra sliced avocado and cold-pressed olive oil. This reduces carbs down from **112g to under 5g**, entering deep ketogenic ketosis parameters.`;
      }
      return `For low-carb or Ketogenic profiles, swap standard carbs (rice, quinoa, bread) for cauliflower rice, shredded cabbage, or organic shirataki konjac noodles. This guarantees under 8g net carbs per plate!`;
    }

    // 6. Checked active scanned meal context
    if (scannedMeal && (query.includes('active meal') || query.includes('scanned plate') || query.includes('current dish'))) {
      return `Your active scanned dish is **${scannedMeal.name}** containing **${scannedMeal.calories} kcal**. 
      Its nutrition profile score is **${scannedMeal.score}/100** (${scannedMeal.statusText}). It yields **${scannedMeal.protein}g protein**, **${scannedMeal.carbs}g carbs**, and **${scannedMeal.fats}g fats**. Ask me how to optimize its macros!`;
    }

    // Fallbacks
    const choices = [
      "That is an outstanding metabolic query. Consuming 250ml of water alongside this meal can speed up protein peptide absorption by 15%. What other micro-nutrient swap guides can I provide?",
      "Fascinating point! Adding a pinch of active ginger or black pepper to this plate triggers metabolic thermogenesis, accelerating caloric burn by up to 8%. How can I help you adjust your daily target totals today?",
      "A balanced digestive tract benefits greatly from loading fibrous items first, protein next, and dense carbs last during your meal. Would you like a list of high-quality prebiotic greens to add to this meal?"
    ];
    return choices[Math.floor(Math.random() * choices.length)];
  };

  return (
    <div className="chatbot-viewport-panel">
      
      {/* Header View title */}
      <div className="view-header" style={{ marginBottom: '15px' }}>
        <div className="view-title-box">
          <h2>AI Nutrition Consultant</h2>
          <p>Direct dialogue portal with NutriBot, your interactive wellness guide.</p>
        </div>
        {scannedMeal && (
          <div className="goal-status-badge" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.25)', color: 'var(--color-green)' }}>
            <Sparkles size={14} />
            <span>Active Scan: {scannedMeal.name}</span>
          </div>
        )}
      </div>

      {/* Main glass chatbot wrapper */}
      <div className="glass-panel chatbot-wrapper">
        
        {/* Top Header details */}
        <div className="chatbot-header-bar">
          <div className="chatbot-bot-avatar-shell">
            <div className="chatbot-bot-avatar">
              <Bot size={34} />
            </div>
            <span className="chatbot-bot-ring"></span>
          </div>
          <div className="chatbot-bot-info">
            <h4>NutriBot Consultant</h4>
            <p>Active Advisor AI</p>
            <span className="chatbot-status-pill"><Sparkles size={14} /> Live nutrition pulse</span>
          </div>
          <div className="chatbot-bot-spark">
            <Sparkles size={28} />
          </div>
        </div>

        {/* Dynamic chat conversation scroller */}
        <div className="chatbot-body-scroll" ref={scrollRef}>
          {chatHistory.map((chat) => (
            <div 
              key={chat.id} 
              className={`chat-msg-row ${chat.sender === 'bot' ? 'row-incoming' : 'row-outgoing'}`}
            >
              <div className={`chat-msg-avatar ${chat.sender === 'bot' ? 'bot-avatar' : 'user-avatar'}`}>
                {chat.sender === 'bot' ? <Bot size={18} /> : <Send size={18} />}
              </div>
              <div 
                className={`chat-msg-bubble ${chat.sender === 'bot' ? 'bot' : 'user'}`}
                dangerouslySetInnerHTML={{ __html: chat.text }}
              ></div>
              <span className="chat-msg-timestamp">{chat.timestamp}</span>
            </div>
          ))}

          {isTyping && (
            <div className="chat-typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          {/* Thinking loading dot overlays */}
        </div>

        {/* Suggestion Chips picker dock */}
        <div className="chat-preset-chips">
          {suggestionChips.map((chip, idx) => (
            <button 
              key={idx}
              className="chat-suggest-chip"
              onClick={() => submitQuery(chip.query)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Footer input text bar */}
        <div className="chat-footer-dock">
          <div className="chat-input-field-wrapper">
            <input 
              type="text" 
              placeholder="Ask about macros, diet swaps, active plates..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
          </div>
          <button className="btn-send-chat-message" onClick={handleSend} title="Send Message">
            <Send />
          </button>
        </div>

      </div>

    </div>
  );
}

export default Chatbot;
