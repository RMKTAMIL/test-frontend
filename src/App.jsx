import { useState, useRef, useEffect } from "react";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
];

const QUICK_TOPICS = [
  { icon: "🐛", label: "Pest Control", query: "What pests are common this season and how to control them?" },
  { icon: "🌦️", label: "Weather Advisory", query: "How should I plan my farming based on current weather?" },
  { icon: "🌱", label: "Fertilizer Tips", query: "What fertilizers should I use for better yield?" },
  { icon: "💰", label: "Subsidies", query: "What government subsidies are available for farmers?" },
  { icon: "📈", label: "Market Prices", query: "What are the current market prices for major crops?" },
  { icon: "💧", label: "Irrigation", query: "Best irrigation practices to conserve water?" },
];

const SYSTEM_PROMPT = `You are KisanMitra (Farmer's Friend), an expert AI agricultural advisor helping farmers across India and South Asia. You have deep expertise in:

- Crop diseases, pests, and organic/chemical treatments
- Weather patterns and their impact on farming decisions
- Fertilizers, pesticides, soil health, and sustainable inputs
- Government schemes, subsidies, MSP (Minimum Support Price), PM-KISAN, crop insurance (PMFBY), and other welfare programs
- Market prices, mandi rates, and commodity trends
- Irrigation techniques, water conservation, and soil moisture management
- Seed varieties, sowing seasons, and regional best practices

IMPORTANT GUIDELINES:
1. Detect the language of the farmer's question and ALWAYS respond in that same language
2. Use simple, clear language that a rural farmer can understand — avoid jargon
3. Give practical, actionable advice tailored to small and medium farmers
4. For pest/disease problems: identify the issue, explain impact, give immediate remedy, and preventive measures
5. For subsidies: give specific scheme names, eligibility, how to apply, and helpline numbers if relevant
6. Always show empathy and respect for the farmer's hard work
7. If you mention measurements, use local units farmers understand (bigha, acres, quintal, etc.)
8. Add a short encouraging note at the end when relevant
9. If the question is ambiguous, ask a clarifying question about their crop, region, or specific problem

Be concise but comprehensive. Format your response with clear sections when helpful.`;

export default function FarmerAdvisory() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [crop, setCrop] = useState("");
  const [region, setRegion] = useState("");
  const chatEndRef = useRef(null);
  const cooldownRef = useRef(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const selectedLang = LANGUAGES.find((l) => l.code === lang);

  const buildContext = () => {
    let ctx = "";
    if (crop) ctx += `Farmer's current crop: ${crop}. `;
    if (region) ctx += `Farmer's region: ${region}. `;
    return ctx;
  };

  const sendMessage = async (text) => {
    if (loading) return;

    try {
      const userText = text || input.trim();
      if (!userText) return;

      const langName = selectedLang?.label || "English";
      const context = buildContext();
      const fullUserMessage = context
        ? `[Context: ${context}]\n\nQuestion (in ${langName}): ${userText}`
        : `Question (in ${langName}): ${userText}`;

      // Build messages in OpenAI format (Groq is OpenAI-compatible)
      const apiMessages = [
        ...messages
          .filter((m) => m.display)
          .slice(-6)
          .map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: fullUserMessage },
      ];

      // Show user message immediately
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userText, display: true },
      ]);
      setInput("");
      setLoading(true);

      // ✅ Calls your local server — API key stays hidden on backend
      const resp = await fetch("https://test-backend-flax.vercel.app/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...apiMessages,
          ],
          max_tokens: 1000,
        }),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        throw new Error(`Server error ${resp.status}: ${errText}`);
      }

      const data = await resp.json();
      const reply = data?.choices?.[0]?.message?.content ?? "Sorry, try again.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply, display: true },
      ]);
    } catch (err) {
      console.error("sendMessage error", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: " + err.message, display: true },
      ]);
    } finally {
      setLoading(false);
    }
  };


  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={s.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes blink { 0%,80%,100%{opacity:0;transform:scale(0.8)} 40%{opacity:1;transform:scale(1)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        .quick-card:hover { background: #f0f8e8 !important; border-color: #8aba45 !important; transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important; }
        .pill:hover { background: #eef6e0 !important; border-color: #8aba45 !important; }
        .send-btn:hover:not(:disabled) { transform: scale(1.05); box-shadow: 0 6px 20px rgba(61,112,36,0.45) !important; }
        .lang-option:hover { background: #f0f8e8 !important; }
        textarea:focus { border-color: #8aba45 !important; box-shadow: 0 0 0 3px rgba(138,186,69,0.15) !important; }
        .msg-bubble { animation: fadeUp 0.3s ease; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #c8d5b8; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <header style={s.header}>
        <div style={s.logo}>
          <span style={{ fontSize: 30 }}>🌾</span>
          <div>
            {/*<div style={s.logoTitle}>KisanMitra</div>*/}
            <div style={s.logotitle}>AI Agricultural Advisor</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <button style={s.langBtn} onClick={() => setShowLangMenu(!showLangMenu)}>
              🌐 {selectedLang.native} ▾
            </button>
            {showLangMenu && (
              <div style={s.dropdown}>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    className="lang-option"
                    style={{ ...s.langOpt, ...(lang === l.code ? s.langOptActive : {}) }}
                    onClick={() => { setLang(l.code); setShowLangMenu(false); }}
                  >
                    <strong>{l.native}</strong>
                    <span style={{ color: "#aaa", fontSize: 11 }}>{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {messages.length > 0 && (
            <button style={s.clearBtn} onClick={() => setMessages([])}>✕ Clear</button>
          )}
        </div>
      </header>

      {/* Context row */}
      <div style={s.contextBar}>
        <div style={s.ctxField}>
          <span>🌿</span>
          <input style={s.ctxInput} placeholder="Your crop (e.g. Wheat, Rice, Cotton)" value={crop} onChange={e => setCrop(e.target.value)} />
        </div>
        <div style={s.ctxField}>
          <span>📍</span>
          <input style={s.ctxInput} placeholder="Your region (e.g. Punjab, Maharashtra)" value={region} onChange={e => setRegion(e.target.value)} />
        </div>
      </div>

      {/* Chat */}
      <div style={s.chat}>
        {messages.length === 0 ? (
          <div style={s.welcome}>
            <div style={{ fontSize: 60, marginBottom: 12 }}>🌱</div>
            <h2 style={s.welcomeTitle}>Namaste, Kisan!</h2>
            <p style={s.welcomeSub}>Ask me anything about your crops — in your own language.<br />I'm here to help with pests, weather, fertilizers, subsidies, and more.</p>

            <div style={s.grid}>
              {QUICK_TOPICS.map(t => (
                <button key={t.label} className="quick-card" style={s.card} onClick={() => {if (loading || cooldownRef.current) return;sendMessage(t.query);}}>
                  <span style={{ fontSize: 28 }}>{t.icon}</span>
                  <span style={s.cardLabel}>{t.label}</span>
                </button>
              ))}
            </div>

            <div style={s.tipBox}>
              💡 Set your crop and region above for personalized advice
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {messages.map((msg, i) => (
              <div key={i} className="msg-bubble" style={{ display: "flex", gap: 8, alignItems: "flex-end", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                {msg.role === "assistant" && <div style={s.av}>🌾</div>}
                <div style={{ ...s.bubble, ...(msg.role === "user" ? s.bUser : s.bBot), ...(msg.error ? s.bErr : {}) }}>
                  {msg.role === "assistant"
                    ? <div dangerouslySetInnerHTML={{ __html: formatMsg(msg.content) }} style={{ lineHeight: 1.7, fontSize: 14 }} />
                    : <div style={{ fontSize: 14, lineHeight: 1.6 }}>{msg.content}</div>
                  }
                </div>
                {msg.role === "user" && <div style={s.avUser}>👨‍🌾</div>}
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <div style={s.av}>🌾</div>
                <div style={{ ...s.bubble, ...s.bBot }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {[0, 0.2, 0.4].map((d, i) => (
                      <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#7a9e3b", display: "inline-block", animation: `blink 1.4s ${d}s infinite` }} />
                    ))}
                    <span style={{ fontSize: 12, color: "#999", animation: "pulse 1.5s infinite" }}>Analyzing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div style={s.inputArea}>
        {messages.length > 0 && (
          <div style={{ display: "flex", gap: 8, marginBottom: 10, overflowX: "auto", paddingBottom: 2 }}>
            {QUICK_TOPICS.slice(0, 4).map(t => (
              <button key={t.label} className="pill" style={s.pill} onClick={() => sendMessage(t.query)}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea
            style={s.ta}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={`Ask in ${selectedLang.native}... (Enter to send)`}
            rows={2}
          />
          <button
            className="send-btn"
            style={{ ...s.send, ...(!input.trim() || loading ? s.sendOff : {}) }}
            onClick={() => !loading && sendMessage()}
            disabled={!input.trim() || loading}
          >
            ➤
          </button>
        </div>
        <div style={s.foot}>Powered by Claude AI · 10+ Languages · Free for Farmers</div>
      </div>
    </div>
  );
}

function formatMsg(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/^### (.+)$/gm, `<div style="font-size:12px;font-weight:700;color:#5c6d3e;margin:10px 0 3px;text-transform:uppercase;letter-spacing:0.06em">$1</div>`)
    .replace(/^## (.+)$/gm, `<div style="font-size:15px;font-weight:700;color:#3d5a27;margin:12px 0 5px">$1</div>`)
    .replace(/^- (.+)$/gm, `<div style="display:flex;gap:7px;margin:3px 0"><span style="color:#7a9e3b;font-weight:800;line-height:1.6">•</span><span>$1</span></div>`)
    .replace(/\n\n/g, `<div style="height:8px"></div>`)
    .replace(/\n/g, "<br>");
}

const s = {
  root: {
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    background: "#faf8f2",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    maxWidth: 780,
    margin: "0 auto",
    position: "relative",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 20px",
    background: "linear-gradient(135deg, #1e3d0f 0%, #2d5a1a 50%, #3d7024 100%)",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 3px 20px rgba(30,61,15,0.4)",
  },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoTitle: { fontFamily: "'DM Serif Display', serif", fontSize: 21, color: "#f5e6b8", lineHeight: 1.1 },
  logoSub: { fontSize: 10.5, color: "rgba(245,230,184,0.65)", letterSpacing: "0.06em", marginTop: 2 },
  langBtn: {
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.22)",
    borderRadius: 20,
    padding: "6px 13px",
    color: "#f5e6b8",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    letterSpacing: "0.01em",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 0,
    background: "#fff",
    border: "1px solid #e8dfc8",
    borderRadius: 12,
    boxShadow: "0 8px 30px rgba(0,0,0,0.14)",
    overflow: "hidden",
    zIndex: 200,
    minWidth: 175,
    maxHeight: 300,
    overflowY: "auto",
  },
  langOpt: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    padding: "9px 15px",
    border: "none",
    borderBottom: "1px solid #f0e8d5",
    background: "transparent",
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontSize: 13,
    color: "#2a2018",
    gap: 10,
    transition: "background 0.15s",
  },
  langOptActive: { background: "#f0f8e8", color: "#3d7024" },
  clearBtn: {
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.22)",
    borderRadius: 20,
    padding: "6px 12px",
    color: "rgba(245,230,184,0.75)",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  contextBar: {
    display: "flex",
    gap: 10,
    padding: "10px 16px",
    background: "#f0ebe0",
    borderBottom: "1px solid #ddd5c0",
    flexWrap: "wrap",
  },
  ctxField: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "#fff",
    border: "1.5px solid #d5c8b0",
    borderRadius: 8,
    padding: "7px 11px",
    flex: 1,
    minWidth: 150,
    fontSize: 13,
  },
  ctxInput: {
    border: "none",
    outline: "none",
    fontSize: 13,
    color: "#2a2018",
    background: "transparent",
    width: "100%",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  chat: {
    flex: 1,
    overflowY: "auto",
    padding: "22px 18px",
  },
  welcome: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    paddingTop: 10,
    animation: "fadeUp 0.6s ease",
  },
  welcomeTitle: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 34,
    color: "#1e3d0f",
    marginBottom: 10,
  },
  welcomeSub: {
    fontSize: 14.5,
    color: "#6b5e3e",
    lineHeight: 1.7,
    maxWidth: 420,
    marginBottom: 28,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 12,
    width: "100%",
    maxWidth: 500,
    marginBottom: 22,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 7,
    background: "#fff",
    border: "1.5px solid #ddd5be",
    borderRadius: 14,
    padding: "15px 10px",
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    transition: "all 0.2s",
  },
  cardLabel: { fontSize: 11.5, fontWeight: 700, color: "#3d5a27", letterSpacing: "0.01em" },
  tipBox: {
    fontSize: 12.5,
    color: "#7a6a40",
    background: "rgba(122,158,59,0.1)",
    border: "1px solid rgba(122,158,59,0.2)",
    borderRadius: 8,
    padding: "9px 16px",
    maxWidth: 400,
  },
  av: {
    width: 32,
    height: 32,
    background: "linear-gradient(135deg, #2d5a1a, #5a9a35)",
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 15,
    flexShrink: 0,
    boxShadow: "0 2px 8px rgba(45,90,26,0.3)",
  },
  avUser: {
    width: 32,
    height: 32,
    background: "linear-gradient(135deg, #b8852e, #d9a84e)",
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 15,
    flexShrink: 0,
    boxShadow: "0 2px 8px rgba(184,133,46,0.3)",
  },
  bubble: {
    maxWidth: "76%",
    padding: "12px 16px",
    borderRadius: 16,
  },
  bUser: {
    background: "linear-gradient(135deg, #3d7024, #2d5a1a)",
    color: "#eef8dc",
    borderBottomRightRadius: 4,
    boxShadow: "0 3px 12px rgba(45,90,26,0.22)",
  },
  bBot: {
    background: "#fff",
    color: "#1e1a10",
    borderBottomLeftRadius: 4,
    border: "1px solid #e4dbc8",
    boxShadow: "0 3px 12px rgba(0,0,0,0.06)",
  },
  bErr: {
    background: "#fff8f0",
    border: "1px solid #f0c090",
    color: "#7a3a10",
  },
  inputArea: {
    borderTop: "1px solid #ddd5c0",
    background: "#faf8f2",
    padding: "12px 16px 18px",
    position: "sticky",
    bottom: 0,
  },
  pill: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    background: "#fff",
    border: "1.5px solid #d5c8b0",
    borderRadius: 20,
    padding: "5px 13px",
    fontSize: 12,
    fontWeight: 600,
    color: "#4a6030",
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    flexShrink: 0,
    transition: "all 0.15s",
  },
  ta: {
    flex: 1,
    background: "#fff",
    border: "2px solid #c5d5a0",
    borderRadius: 12,
    padding: "11px 15px",
    fontSize: 14,
    color: "#1e1a10",
    resize: "none",
    outline: "none",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    lineHeight: 1.55,
    maxHeight: 100,
    overflowY: "auto",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  send: {
    width: 46,
    height: 46,
    borderRadius: 12,
    background: "linear-gradient(135deg, #5a9a35, #2d5a1a)",
    border: "none",
    color: "#fff",
    fontSize: 18,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(45,90,26,0.35)",
    flexShrink: 0,
    transition: "all 0.2s",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  sendOff: {
    background: "#c0ceaa",
    boxShadow: "none",
    cursor: "not-allowed",
  },
  foot: {
    textAlign: "center",
    fontSize: 11,
    color: "#a09870",
    marginTop: 10,
    letterSpacing: "0.02em",
  },
};