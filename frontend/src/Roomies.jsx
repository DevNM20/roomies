import { useState, useEffect, useCallback, useRef } from "react";

const generateId = () => Math.random().toString(36).substr(2, 9);
const formatDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const formatCurrency = (n) => `$${Math.abs(n).toFixed(2)}`;
function getWeekNumber(date) {
  const start = new Date(2025, 0, 6);
  return Math.floor((date - start) / (7 * 24 * 60 * 60 * 1000));
}

/* ═══════════════════════════════════════════════════════════════
   GLOBAL STYLES INJECTION
   ═══════════════════════════════════════════════════════════════ */
const StyleSheet = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,700;0,9..144,900;1,9..144,400&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');

    :root {
      --cream: #FBF7F0;
      --warm-white: #F5EDE0;
      --paper: #EDE4D3;
      --cork: #D4C4A8;
      --ink: #2C2416;
      --ink-light: #5C5240;
      --ink-faint: #9E9484;
      --coral: #E8654A;
      --coral-soft: #F4A08B;
      --sage: #7BA887;
      --sage-soft: #B8D4BE;
      --sky: #6BA3C7;
      --sky-soft: #A8D0E8;
      --honey: #E8B84A;
      --honey-soft: #F0D48A;
      --plum: #8B6AAE;
      --plum-soft: #C4ACD8;
      --shadow-warm: rgba(44, 36, 22, 0.08);
      --shadow-deep: rgba(44, 36, 22, 0.15);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: var(--cream);
      font-family: 'DM Sans', sans-serif;
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.9); }
      60% { transform: scale(1.02); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    @keyframes checkPop {
      0% { transform: scale(0); }
      50% { transform: scale(1.3); }
      100% { transform: scale(1); }
    }
    @keyframes diceRoll {
      0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
      25% { transform: rotateX(180deg) rotateY(90deg) rotateZ(45deg); }
      50% { transform: rotateX(360deg) rotateY(180deg) rotateZ(90deg); }
      75% { transform: rotateX(270deg) rotateY(360deg) rotateZ(180deg); }
      100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(360deg); }
    }
    @keyframes diceBounce {
      0% { transform: scale(1); }
      30% { transform: scale(1.25) rotate(-5deg); }
      50% { transform: scale(0.95) rotate(3deg); }
      70% { transform: scale(1.08) rotate(-1deg); }
      100% { transform: scale(1) rotate(0deg); }
    }
    @keyframes diceShake {
      0%, 100% { transform: translateX(0) rotate(0deg); }
      10% { transform: translateX(-4px) rotate(-4deg); }
      20% { transform: translateX(4px) rotate(4deg); }
      30% { transform: translateX(-4px) rotate(-2deg); }
      40% { transform: translateX(4px) rotate(2deg); }
      50% { transform: translateX(-2px) rotate(-1deg); }
      60% { transform: translateX(2px) rotate(1deg); }
    }
    @keyframes crownDrop {
      0% { opacity: 0; transform: translateY(-30px) scale(0.5) rotate(-15deg); }
      50% { opacity: 1; transform: translateY(4px) scale(1.1) rotate(5deg); }
      100% { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
    }
    @keyframes rankSlide {
      from { opacity: 0; transform: translateX(-30px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes confettiBurst {
      0% { opacity: 1; transform: translateY(0) scale(1); }
      100% { opacity: 0; transform: translateY(-60px) scale(0.3); }
    }
    @keyframes gentlePulse {
      0%, 100% { box-shadow: 0 8px 24px rgba(232, 184, 74, 0.35); }
      50% { box-shadow: 0 8px 36px rgba(232, 184, 74, 0.55), 0 0 0 8px rgba(232, 184, 74, 0.1); }
    }

    .card-animate {
      animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .hover-lift {
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
    }
    .hover-lift:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px var(--shadow-deep);
    }

    .btn-press {
      transition: transform 0.1s ease;
    }
    .btn-press:active {
      transform: scale(0.96);
    }

    input:focus, textarea:focus, select:focus {
      outline: none;
      border-color: var(--coral) !important;
      box-shadow: 0 0 0 3px rgba(232, 101, 74, 0.12);
    }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--cork); border-radius: 10px; }

    .noise-bg {
      position: fixed;
      inset: 0;
      opacity: 0.03;
      pointer-events: none;
      z-index: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }
  `}</style>
);

/* ═══════════════════════════════════════════════════════════════
   AVATAR COMPONENT
   ═══════════════════════════════════════════════════════════════ */
const AVATAR_PALETTES = [
  { bg: "#E8654A", fg: "#FBF7F0" },
  { bg: "#6BA3C7", fg: "#FBF7F0" },
  { bg: "#7BA887", fg: "#FBF7F0" },
  { bg: "#E8B84A", fg: "#2C2416" },
  { bg: "#8B6AAE", fg: "#FBF7F0" },
  { bg: "#E88B6A", fg: "#FBF7F0" },
  { bg: "#5B8A9A", fg: "#FBF7F0" },
  { bg: "#A67B5B", fg: "#FBF7F0" },
];

function Avatar({ name, size = 40 }) {
  const idx = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_PALETTES.length;
  const pal = AVATAR_PALETTES[idx];
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: pal.bg, display: "flex",
      alignItems: "center", justifyContent: "center",
      color: pal.fg, fontWeight: 700,
      fontSize: size * 0.36, letterSpacing: "-0.01em",
      flexShrink: 0,
      border: `2.5px solid ${pal.bg}33`,
      boxShadow: `0 2px 8px ${pal.bg}40`,
      fontFamily: "'Fraunces', serif",
    }}>
      {initials}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PIN DECORATION
   ═══════════════════════════════════════════════════════════════ */
function PushPin({ color = "#E8654A", style = {} }) {
  return (
    <div style={{
      width: 14, height: 14, borderRadius: "50%",
      background: `radial-gradient(circle at 35% 35%, ${color}, ${color}cc)`,
      boxShadow: `0 2px 4px rgba(0,0,0,0.2), inset 0 -1px 2px rgba(0,0,0,0.15), 0 3px 1px -1px rgba(0,0,0,0.1)`,
      position: "absolute", zIndex: 3, ...style,
    }} />
  );
}

/* ═══════════════════════════════════════════════════════════════
   DATA DEFAULTS
   ═══════════════════════════════════════════════════════════════ */
const DEFAULT_CHORES = [
  { id: generateId(), name: "Wash the showers", isActive: true },
  { id: generateId(), name: "Mop the bathroom floors", isActive: true },
  { id: generateId(), name: "Clean the sink & toilet", isActive: true },
];

const DEMO_MEMBERS = [
  { id: "u1", name: "Alex Rivera", role: "admin" },
  { id: "u2", name: "Jordan Lee", role: "member" },
  { id: "u3", name: "Marcus Chen", role: "member" },
  { id: "u4", name: "Sam Patel", role: "member" },
];

const CATEGORIES = ["Produce", "Dairy", "Meat", "Snacks", "Beverages", "Household", "Other"];

const CATEGORY_EMOJI = {
  Produce: "🥬", Dairy: "🥛", Meat: "🥩", Snacks: "🍿",
  Beverages: "🧃", Household: "🧹", Other: "📦",
};

/* ═══════════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════════ */
export default function Roomies() {
  const [user, setUser] = useState(null);
  const [household, setHousehold] = useState(null);
  const [pendingHousehold, setPendingHousehold] = useState(null);

  const handleSetup = (h) => {
    if (h.memberOrder) {
      // Demo household — skip dice roll
      setHousehold(h);
    } else {
      setPendingHousehold(h);
    }
  };

  const handleDiceComplete = (orderedMembers) => {
    setHousehold({ ...pendingHousehold, members: orderedMembers, memberOrder: orderedMembers.map(m => m.id) });
    setPendingHousehold(null);
  };

  return (
    <>
      <StyleSheet />
      <div className="noise-bg" />
      {!user ? (
        <WelcomeScreen onLogin={setUser} />
      ) : pendingHousehold ? (
        <DiceRollScreen members={pendingHousehold.members} onComplete={handleDiceComplete} houseName={pendingHousehold.name} />
      ) : !household ? (
        <HouseholdSetup user={user} onSetup={handleSetup} />
      ) : (
        <Dashboard user={user} household={household} setHousehold={setHousehold}
          onLogout={() => { setUser(null); setHousehold(null); setPendingHousehold(null); }} />
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DICE ROLL SCREEN — determines chore order
   ═══════════════════════════════════════════════════════════════ */
const DICE_FACES = {
  1: [[1,1]],
  2: [[0,0],[2,2]],
  3: [[0,2],[1,1],[2,0]],
  4: [[0,0],[0,2],[2,0],[2,2]],
  5: [[0,0],[0,2],[1,1],[2,0],[2,2]],
  6: [[0,0],[0,2],[1,0],[1,2],[2,0],[2,2]],
};

function DiceFace({ value, size = 64, rolling = false, color = "#E8654A" }) {
  const dots = DICE_FACES[value] || DICE_FACES[1];
  const dotSize = size * 0.16;
  const pad = size * 0.22;
  const step = (size - 2 * pad - dotSize) / 2;

  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.18,
      background: rolling ? `linear-gradient(145deg, ${color}, ${color}dd)` : "#fff",
      border: rolling ? "none" : `3px solid ${color}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative",
      boxShadow: rolling
        ? `0 6px 20px ${color}50, inset 0 1px 0 rgba(255,255,255,0.3)`
        : `0 4px 16px rgba(44,36,22,0.12), inset 0 1px 0 rgba(255,255,255,0.8)`,
      animation: rolling ? "diceRoll 0.4s linear infinite" : "diceBounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
      transition: "background 0.3s ease, border 0.3s ease",
    }}>
      {dots.map(([row, col], i) => (
        <div key={i} style={{
          position: "absolute",
          top: pad + row * step,
          left: pad + col * step,
          width: dotSize, height: dotSize,
          borderRadius: "50%",
          background: rolling ? "rgba(255,255,255,0.8)" : color,
          transition: "background 0.3s ease",
        }} />
      ))}
    </div>
  );
}

function DiceRollScreen({ members, onComplete, houseName }) {
  const [phase, setPhase] = useState("ready"); // ready | rolling | revealing | done
  const [rolls, setRolls] = useState({});
  const [displayValues, setDisplayValues] = useState({});
  const [revealedIdx, setRevealedIdx] = useState(-1);
  const [sortedResults, setSortedResults] = useState([]);
  const intervalRef = useRef(null);

  // Generate final dice rolls
  const generateRolls = useCallback(() => {
    const results = {};
    const used = new Set();
    members.forEach(m => {
      let val;
      // Try to get unique values, but allow duplicates if more members than 6
      do { val = Math.floor(Math.random() * 6) + 1; }
      while (used.has(val) && used.size < 6);
      used.add(val);
      results[m.id] = val;
    });
    return results;
  }, [members]);

  // Start rolling
  const startRoll = () => {
    setPhase("rolling");
    const finalRolls = generateRolls();
    setRolls(finalRolls);

    // Animate cycling numbers
    let tick = 0;
    intervalRef.current = setInterval(() => {
      tick++;
      const display = {};
      members.forEach(m => {
        display[m.id] = Math.floor(Math.random() * 6) + 1;
      });
      setDisplayValues(display);

      if (tick >= 20) {
        clearInterval(intervalRef.current);
        setDisplayValues(finalRolls);
        setPhase("revealing");
      }
    }, 100);
  };

  // Reveal results one by one
  useEffect(() => {
    if (phase !== "revealing") return;

    const sorted = [...members]
      .map(m => ({ ...m, roll: rolls[m.id] }))
      .sort((a, b) => b.roll - a.roll);
    setSortedResults(sorted);

    let i = 0;
    const revealInterval = setInterval(() => {
      setRevealedIdx(i);
      i++;
      if (i >= sorted.length) {
        clearInterval(revealInterval);
        setTimeout(() => setPhase("done"), 600);
      }
    }, 700);

    return () => clearInterval(revealInterval);
  }, [phase, members, rolls]);

  // Cleanup
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const handleContinue = () => {
    onComplete(sortedResults);
  };

  const RANK_COLORS = ["#E8654A", "#E8B84A", "#6BA3C7", "#7BA887", "#8B6AAE", "#A67B5B"];
  const RANK_LABELS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", padding: 24,
      background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 40%, #E8DCC4 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* Background decoration */}
      <div style={{
        position: "absolute", top: -60, right: -40, width: 250, height: 250,
        borderRadius: "50%", background: "rgba(232, 184, 74, 0.07)",
        animation: "float 5s ease-in-out infinite",
      }} />
      <div style={{
        position: "absolute", bottom: -80, left: -60, width: 300, height: 300,
        borderRadius: "50%", background: "rgba(232, 101, 74, 0.05)",
        animation: "float 7s ease-in-out infinite 1s",
      }} />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 480, width: "100%" }}>
        {/* Title */}
        <div className="card-animate">
          <h2 style={{
            fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 900,
            color: "var(--ink)", marginBottom: 4, letterSpacing: "-0.02em",
          }}>
            {phase === "ready" ? "🎲 Roll for Order!" :
             phase === "rolling" ? "🎲 Rolling..." :
             phase === "revealing" ? "🎲 Results!" :
             "🎉 Order Set!"}
          </h2>
          <p style={{
            fontFamily: "'Fraunces', serif", fontSize: 14, fontStyle: "italic",
            color: "var(--ink-faint)", marginBottom: 28,
          }}>
            {phase === "ready" ? `Who goes first in ${houseName}? Let the dice decide!` :
             phase === "rolling" ? "The dice are tumbling..." :
             phase === "revealing" ? "Highest roll goes first!" :
             "Here's your chore rotation order"}
          </p>
        </div>

        {/* Ready Phase — show all members with static dice */}
        {phase === "ready" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {members.map((m, i) => (
              <div key={m.id} className="card-animate" style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 18px", borderRadius: 16,
                background: "#fff",
                boxShadow: "0 3px 14px var(--shadow-warm)",
                animationDelay: `${i * 0.08}s`,
              }}>
                <Avatar name={m.name} size={40} />
                <span style={{ flex: 1, fontWeight: 600, fontSize: 15, color: "var(--ink)", textAlign: "left" }}>
                  {m.name}
                </span>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: "var(--cream)", border: "2px dashed var(--cork)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, color: "var(--ink-faint)",
                }}>?</div>
              </div>
            ))}
          </div>
        )}

        {/* Rolling Phase — animated dice */}
        {phase === "rolling" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {members.map((m, i) => (
              <div key={m.id} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 18px", borderRadius: 16,
                background: "#fff",
                boxShadow: "0 3px 14px var(--shadow-warm)",
                animation: "diceShake 0.6s ease infinite",
                animationDelay: `${i * 0.1}s`,
              }}>
                <Avatar name={m.name} size={40} />
                <span style={{ flex: 1, fontWeight: 600, fontSize: 15, color: "var(--ink)", textAlign: "left" }}>
                  {m.name}
                </span>
                <DiceFace value={displayValues[m.id] || 1} size={44} rolling={true}
                  color={RANK_COLORS[i % RANK_COLORS.length]} />
              </div>
            ))}
          </div>
        )}

        {/* Revealing / Done Phase — sorted results */}
        {(phase === "revealing" || phase === "done") && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {sortedResults.map((m, i) => {
              const revealed = i <= revealedIdx;
              const isFirst = i === 0 && revealed;
              const rankColor = RANK_COLORS[i % RANK_COLORS.length];

              return (
                <div key={m.id} style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "14px 18px", borderRadius: 16,
                  background: isFirst ? `linear-gradient(135deg, ${rankColor}12, ${rankColor}08)` : "#fff",
                  border: isFirst ? `2px solid ${rankColor}40` : "2px solid transparent",
                  boxShadow: revealed ? `0 4px 18px ${rankColor}18` : "0 2px 8px var(--shadow-warm)",
                  opacity: revealed ? 1 : 0.3,
                  animation: revealed ? "rankSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards" : "none",
                  animationDelay: `${i * 0.1}s`,
                  transition: "opacity 0.3s ease",
                  position: "relative",
                }}>
                  {/* Rank badge */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 10,
                    background: revealed ? rankColor : "var(--paper)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff", fontFamily: "'Fraunces', serif",
                    fontSize: 13, fontWeight: 900, flexShrink: 0,
                    transition: "background 0.3s ease",
                  }}>
                    {revealed ? RANK_LABELS[i] : "?"}
                  </div>

                  <Avatar name={m.name} size={38} />
                  <span style={{ flex: 1, fontWeight: 600, fontSize: 15, color: "var(--ink)", textAlign: "left" }}>
                    {m.name}
                  </span>

                  {/* Crown for first place */}
                  {isFirst && (
                    <span style={{
                      fontSize: 22, position: "absolute", top: -12, right: 16,
                      animation: "crownDrop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) backwards",
                      animationDelay: "0.2s",
                    }}>👑</span>
                  )}

                  {/* Dice result */}
                  <DiceFace value={m.roll} size={44} rolling={false} color={rankColor} />
                </div>
              );
            })}
          </div>
        )}

        {/* Action Button */}
        {phase === "ready" && (
          <button className="btn-press" onClick={startRoll} style={{
            padding: "16px 48px", border: "none", borderRadius: 50,
            background: "linear-gradient(145deg, #E8B84A, #D4A030)",
            color: "#fff", fontSize: 17, fontWeight: 700,
            fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
            boxShadow: "0 8px 24px rgba(232, 184, 74, 0.35)",
            animation: "gentlePulse 2s ease-in-out infinite",
          }}>
            🎲 Roll the Dice!
          </button>
        )}

        {phase === "done" && (
          <div className="card-animate">
            <div style={{
              background: "var(--sage-soft)", borderRadius: 14, padding: "12px 18px",
              marginBottom: 16, display: "inline-block",
            }}>
              <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: "var(--sage)", fontSize: 14 }}>
                🧹 {sortedResults[0]?.name} goes first this rotation!
              </span>
            </div>
            <br />
            <button className="btn-press" onClick={handleContinue} style={{
              padding: "16px 48px", border: "none", borderRadius: 50,
              background: "linear-gradient(145deg, #E8654A, #D95A42)",
              color: "#FBF7F0", fontSize: 16, fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
              boxShadow: "0 8px 24px rgba(232, 101, 74, 0.3)",
            }}>
              Let's Go! →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   WELCOME SCREEN
   ═══════════════════════════════════════════════════════════════ */
function WelcomeScreen({ onLogin }) {
  const [step, setStep] = useState("splash"); // splash | auth | register | login
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check URL for OAuth callback token on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userId = params.get("userId");
    const oauthName = params.get("name");
    const oauthEmail = params.get("email");

    if (token && userId && oauthName) {
      // Came back from Google OAuth — store token and log in
      onLogin({
        id: userId,
        name: decodeURIComponent(oauthName),
        email: decodeURIComponent(oauthEmail || ""),
        token: token,
        role: "admin",
      });
      // Clean the URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [onLogin]);

  const handleGoogleLogin = () => {
    // Redirect to the backend's Google OAuth endpoint
    // In production, this would be your backend URL
    window.location.href = "/oauth2/authorization/google";
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all fields"); return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    setError(""); setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      onLogin({ id: data.userId.toString(), name: data.name, email: data.email, token: data.token, role: "admin" });
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields"); return;
    }
    setError(""); setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      onLogin({ id: data.userId.toString(), name: data.name, email: data.email, token: data.token, role: "admin" });
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  // For demo mode (no backend running)
  const handleDemoLogin = () => {
    if (!name.trim()) return;
    onLogin({ id: generateId(), name: name.trim(), role: "admin" });
  };

  /* ── Google Logo SVG ── */
  const GoogleLogo = () => (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );

  // ─── Splash Screen ─────────────────────────────────────
  if (step === "splash") {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: 24,
        background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 40%, #E8DCC4 100%)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -80, right: -60, width: 300, height: 300,
          borderRadius: "50%", background: "rgba(232, 101, 74, 0.06)",
          animation: "float 6s ease-in-out infinite",
        }} />
        <div style={{
          position: "absolute", bottom: -100, left: -80, width: 350, height: 350,
          borderRadius: "50%", background: "rgba(123, 168, 135, 0.06)",
          animation: "float 8s ease-in-out infinite 1s",
        }} />
        <div style={{
          position: "absolute", top: "30%", left: "10%", width: 180, height: 180,
          borderRadius: "50%", background: "rgba(232, 184, 74, 0.05)",
          animation: "float 7s ease-in-out infinite 0.5s",
        }} />

        <div style={{ animation: "popIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)", textAlign: "center", position: "relative", zIndex: 1 }}>
          <div style={{
            width: 100, height: 100, borderRadius: 30,
            background: "linear-gradient(145deg, #E8654A, #D95A42)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 24px",
            boxShadow: "0 12px 40px rgba(232, 101, 74, 0.3), 0 4px 12px rgba(232, 101, 74, 0.2)",
            animation: "float 4s ease-in-out infinite",
          }}>
            <svg width="52" height="52" fill="none" stroke="#FBF7F0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>

          <h1 style={{
            fontFamily: "'Fraunces', serif", fontSize: 52, fontWeight: 900,
            color: "var(--ink)", letterSpacing: "-0.03em", lineHeight: 1,
            marginBottom: 8,
          }}>Roomies</h1>
          <p style={{
            fontFamily: "'Fraunces', serif", fontSize: 17,
            color: "var(--ink-faint)", fontWeight: 300, fontStyle: "italic",
            marginBottom: 40,
          }}>life together, organized beautifully</p>

          <button className="btn-press" onClick={() => setStep("auth")} style={{
            padding: "16px 48px", border: "none", borderRadius: 50,
            background: "linear-gradient(145deg, #E8654A, #D95A42)",
            color: "#FBF7F0", fontSize: 16, fontWeight: 600,
            fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
            boxShadow: "0 8px 24px rgba(232, 101, 74, 0.3)",
          }}>Get Started →</button>

          <p style={{ fontSize: 13, color: "var(--ink-faint)", marginTop: 20, opacity: 0.7 }}>
            Chores · Groceries · Expenses · Notes
          </p>
        </div>
      </div>
    );
  }

  // ─── Auth Choice Screen ────────────────────────────────
  if (step === "auth") {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 100%)",
      }}>
        <div className="card-animate" style={{
          background: "#fff", borderRadius: 24, padding: "40px 32px",
          maxWidth: 400, width: "100%", textAlign: "center",
          boxShadow: "0 8px 40px var(--shadow-deep)", position: "relative",
        }}>
          <PushPin color="#E8654A" style={{ top: 12, left: "50%", marginLeft: -7 }} />
          <button onClick={() => setStep("splash")} style={{
            background: "none", border: "none", color: "var(--ink-faint)",
            fontSize: 14, cursor: "pointer", marginBottom: 16, fontFamily: "'DM Sans', sans-serif",
          }}>← back</button>

          <h2 style={{
            fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 700,
            color: "var(--ink)", marginBottom: 6,
          }}>Welcome Home</h2>
          <p style={{ fontSize: 14, color: "var(--ink-faint)", marginBottom: 28 }}>
            Sign in to coordinate with your roommates
          </p>

          {/* Google Sign In */}
          <button className="btn-press" onClick={handleGoogleLogin} style={{
            width: "100%", padding: "14px 20px", borderRadius: 50,
            border: "2px solid var(--paper)", background: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            cursor: "pointer", fontSize: 15, fontWeight: 600,
            fontFamily: "'DM Sans', sans-serif", color: "var(--ink)",
            boxShadow: "0 2px 8px var(--shadow-warm)",
            transition: "box-shadow 0.2s ease",
          }}>
            <GoogleLogo />
            Sign in with Google
          </button>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0", color: "var(--ink-faint)", fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
            <span>or use email</span>
            <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
          </div>

          {/* Email Options */}
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-press" onClick={() => { setStep("register"); setError(""); }} style={{
              flex: 1, padding: "13px 16px", borderRadius: 50, border: "none",
              background: "linear-gradient(145deg, #E8654A, #D95A42)",
              color: "#FBF7F0", fontSize: 14, fontWeight: 600, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: "0 4px 14px rgba(232,101,74,0.25)",
            }}>Create Account</button>

            <button className="btn-press" onClick={() => { setStep("login"); setError(""); }} style={{
              flex: 1, padding: "13px 16px", borderRadius: 50,
              border: "2px solid var(--paper)", background: "transparent",
              color: "var(--ink-light)", fontSize: 14, fontWeight: 600, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}>Sign In</button>
          </div>

          {/* Demo Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0 16px", color: "var(--ink-faint)", fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
            <span>or try without an account</span>
            <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input value={name} onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleDemoLogin()}
              placeholder="Your name" style={{ ...inputStyle, flex: 1, marginBottom: 0 }} />
            <button className="btn-press" onClick={handleDemoLogin} style={{
              padding: "12px 18px", borderRadius: 12, border: "none",
              background: "var(--cork)", color: "#fff", fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
              opacity: name.trim() ? 1 : 0.5,
            }}>Demo →</button>
          </div>
          <p style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 8, opacity: 0.6 }}>
            Demo mode — data won't persist between sessions
          </p>
        </div>
      </div>
    );
  }

  // ─── Register Screen ───────────────────────────────────
  if (step === "register") {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 100%)",
      }}>
        <div className="card-animate" style={{
          background: "#fff", borderRadius: 24, padding: "40px 32px",
          maxWidth: 400, width: "100%", textAlign: "center",
          boxShadow: "0 8px 40px var(--shadow-deep)", position: "relative",
        }}>
          <PushPin color="#7BA887" style={{ top: 12, left: "50%", marginLeft: -7 }} />
          <button onClick={() => { setStep("auth"); setError(""); }} style={{
            background: "none", border: "none", color: "var(--ink-faint)",
            fontSize: 14, cursor: "pointer", marginBottom: 16, fontFamily: "'DM Sans', sans-serif",
          }}>← back</button>

          <h2 style={{
            fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700,
            color: "var(--ink)", marginBottom: 6,
          }}>Create Account</h2>
          <p style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 20 }}>
            Sign up with your email
          </p>

          {error && (
            <div style={{
              background: "#FDE8E4", border: "1px solid #F4A08B", borderRadius: 10,
              padding: "10px 14px", marginBottom: 12, fontSize: 13,
              color: "#C0392B", textAlign: "left",
            }}>{error}</div>
          )}

          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="Full name" style={inputStyle} />
          <input value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Email address" type="email" style={inputStyle} />
          <input value={password} onChange={e => setPassword(e.target.value)}
            placeholder="Password (6+ characters)" type="password"
            onKeyDown={e => e.key === "Enter" && handleRegister()}
            style={inputStyle} />

          <button className="btn-press" onClick={handleRegister} disabled={loading} style={{
            width: "100%", padding: "14px 24px", border: "none",
            borderRadius: 50, marginTop: 4,
            background: "linear-gradient(145deg, #E8654A, #D95A42)",
            color: "#FBF7F0", fontSize: 15, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            opacity: loading ? 0.6 : 1,
          }}>{loading ? "Creating..." : "Create Account"}</button>

          <p style={{ fontSize: 13, color: "var(--ink-faint)", marginTop: 16 }}>
            Already have an account?{" "}
            <button onClick={() => { setStep("login"); setError(""); }} style={{
              background: "none", border: "none", color: "var(--coral)",
              fontWeight: 600, cursor: "pointer", fontSize: 13,
              fontFamily: "'DM Sans', sans-serif", textDecoration: "underline",
            }}>Sign in</button>
          </p>
        </div>
      </div>
    );
  }

  // ─── Login Screen ──────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 100%)",
    }}>
      <div className="card-animate" style={{
        background: "#fff", borderRadius: 24, padding: "40px 32px",
        maxWidth: 400, width: "100%", textAlign: "center",
        boxShadow: "0 8px 40px var(--shadow-deep)", position: "relative",
      }}>
        <PushPin color="#6BA3C7" style={{ top: 12, left: "50%", marginLeft: -7 }} />
        <button onClick={() => { setStep("auth"); setError(""); }} style={{
          background: "none", border: "none", color: "var(--ink-faint)",
          fontSize: 14, cursor: "pointer", marginBottom: 16, fontFamily: "'DM Sans', sans-serif",
        }}>← back</button>

        <h2 style={{
          fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700,
          color: "var(--ink)", marginBottom: 6,
        }}>Welcome Back</h2>
        <p style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 20 }}>
          Sign in to your account
        </p>

        {error && (
          <div style={{
            background: "#FDE8E4", border: "1px solid #F4A08B", borderRadius: 10,
            padding: "10px 14px", marginBottom: 12, fontSize: 13,
            color: "#C0392B", textAlign: "left",
          }}>{error}</div>
        )}

        <input value={email} onChange={e => setEmail(e.target.value)}
          placeholder="Email address" type="email" style={inputStyle} />
        <input value={password} onChange={e => setPassword(e.target.value)}
          placeholder="Password" type="password"
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          style={inputStyle} />

        <button className="btn-press" onClick={handleLogin} disabled={loading} style={{
          width: "100%", padding: "14px 24px", border: "none",
          borderRadius: 50, marginTop: 4,
          background: "linear-gradient(145deg, #E8654A, #D95A42)",
          color: "#FBF7F0", fontSize: 15, fontWeight: 600, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
          opacity: loading ? 0.6 : 1,
        }}>{loading ? "Signing in..." : "Sign In"}</button>

        {/* Quick Google option */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0 12px", color: "var(--ink-faint)", fontSize: 12 }}>
          <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
          <span>or</span>
          <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
        </div>

        <button className="btn-press" onClick={handleGoogleLogin} style={{
          width: "100%", padding: "12px 20px", borderRadius: 50,
          border: "2px solid var(--paper)", background: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          cursor: "pointer", fontSize: 14, fontWeight: 600,
          fontFamily: "'DM Sans', sans-serif", color: "var(--ink)",
        }}>
          <GoogleLogo />
          Sign in with Google
        </button>

        <p style={{ fontSize: 13, color: "var(--ink-faint)", marginTop: 16 }}>
          Don't have an account?{" "}
          <button onClick={() => { setStep("register"); setError(""); }} style={{
            background: "none", border: "none", color: "var(--coral)",
            fontWeight: 600, cursor: "pointer", fontSize: 13,
            fontFamily: "'DM Sans', sans-serif", textDecoration: "underline",
          }}>Create one</button>
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HOUSEHOLD SETUP
   ═══════════════════════════════════════════════════════════════ */
function HouseholdSetup({ user, onSetup }) {
  const [houseName, setHouseName] = useState("");
  const [membersText, setMembersText] = useState("");

  const create = () => {
    if (!houseName.trim()) return;
    const extra = membersText.split("\n").map(n => n.trim()).filter(Boolean)
      .map(n => ({ id: generateId(), name: n, role: "member" }));
    onSetup({
      id: generateId(), name: houseName.trim(),
      inviteCode: Math.random().toString(36).substr(2, 6).toUpperCase(),
      members: [{ ...user, role: "admin" }, ...extra],
      chores: DEFAULT_CHORES.map(c => ({ ...c })),
      choreHistory: [], groceryItems: [], expenses: [], notes: [],
      createdAt: new Date().toISOString(),
    });
  };

  const loadDemo = () => {
    onSetup({
      id: generateId(), name: "Apartment 4B", inviteCode: "DEMO42",
      members: DEMO_MEMBERS,
      memberOrder: ["u1", "u2", "u3", "u4"],
      chores: DEFAULT_CHORES.map(c => ({ ...c })),
      choreHistory: [],
      groceryItems: [
        { id: generateId(), name: "Paper towels", quantity: 2, category: "Household", addedBy: "u1", claimedBy: null, purchasedBy: null, pricePaid: null, splitType: "even", status: "pending" },
        { id: generateId(), name: "Oat milk", quantity: 1, category: "Dairy", addedBy: "u4", claimedBy: "u2", purchasedBy: null, pricePaid: null, splitType: "even", status: "claimed" },
        { id: generateId(), name: "Eggs (dozen)", quantity: 1, category: "Produce", addedBy: "u3", claimedBy: null, purchasedBy: "u2", pricePaid: 5.49, splitType: "even", status: "purchased" },
      ],
      expenses: [
        { id: generateId(), paidBy: "u2", owedBy: "u1", amount: 1.37, description: "Eggs (split)", isSettled: false, createdAt: new Date().toISOString() },
        { id: generateId(), paidBy: "u2", owedBy: "u3", amount: 1.37, description: "Eggs (split)", isSettled: false, createdAt: new Date().toISOString() },
        { id: generateId(), paidBy: "u2", owedBy: "u4", amount: 1.37, description: "Eggs (split)", isSettled: false, createdAt: new Date().toISOString() },
      ],
      notes: [
        { id: generateId(), postedBy: "u1", type: "announcement", title: "WiFi Password Changed", body: "New password: CozyHome2025!", isPinned: true, expiresAt: null, createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), reactions: [] },
        { id: generateId(), postedBy: "u4", type: "guest_alert", title: "Friends over Saturday!", body: "Having 3 friends over around 7pm. We'll be in the living room — just a heads up!", isPinned: false, expiresAt: new Date(Date.now() + 86400000 * 3).toISOString(), createdAt: new Date(Date.now() - 3600000).toISOString(), reactions: [{ userId: "u1", type: "seen" }] },
        { id: generateId(), postedBy: "u3", type: "request", title: "Dish soap needed", body: "We're out — can someone grab some?", isPinned: false, expiresAt: null, createdAt: new Date(Date.now() - 7200000).toISOString(), reactions: [{ userId: "u2", type: "thumbs_up" }] },
      ],
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, background: "linear-gradient(170deg, #FBF7F0 0%, #F0E6D2 100%)",
    }}>
      <div className="card-animate" style={{
        background: "#fff", borderRadius: 24, padding: "36px 28px",
        maxWidth: 420, width: "100%",
        boxShadow: "0 8px 40px var(--shadow-deep)", position: "relative",
      }}>
        <PushPin color="#7BA887" style={{ top: 12, left: "50%", marginLeft: -7 }} />

        <h2 style={{
          fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700,
          color: "var(--ink)", marginBottom: 4, textAlign: "center",
        }}>Create Your Home</h2>
        <p style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 24, textAlign: "center" }}>
          Set up your shared living space
        </p>

        <label style={labelStyle}>Household Name</label>
        <input value={houseName} onChange={e => setHouseName(e.target.value)}
          placeholder='e.g. "Apartment 4B"' style={inputStyle} />

        <label style={{ ...labelStyle, marginTop: 14 }}>Roommates (one per line)</label>
        <textarea value={membersText} onChange={e => setMembersText(e.target.value)}
          placeholder={"Jordan Lee\nMarcus Chen\nSam Patel"}
          style={{ ...inputStyle, minHeight: 90, resize: "vertical", fontFamily: "'DM Sans', sans-serif" }} />

        <button className="btn-press" onClick={create} style={{
          ...primaryBtnStyle, opacity: houseName.trim() ? 1 : 0.5, marginTop: 8, width: "100%",
        }}>Create Household →</button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0", color: "var(--ink-faint)", fontSize: 12 }}>
          <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
          <span>or try a demo</span>
          <div style={{ flex: 1, height: 1, background: "var(--paper)" }} />
        </div>

        <button className="btn-press" onClick={loadDemo} style={{
          width: "100%", padding: "13px 20px", borderRadius: 50,
          border: "2px solid var(--paper)", background: "transparent",
          color: "var(--ink-light)", fontSize: 14, fontWeight: 600,
          cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
        }}>Load Demo Household 🏠</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════════════════════════════════ */
function Dashboard({ user, household, setHousehold, onLogout }) {
  const [tab, setTab] = useState("chores");

  const tabs = [
    { key: "chores", label: "Chores", emoji: "🧹", color: "#E8654A" },
    { key: "grocery", label: "Grocery", emoji: "🛒", color: "#7BA887" },
    { key: "expenses", label: "Money", emoji: "💰", color: "#E8B84A" },
    { key: "board", label: "Board", emoji: "📋", color: "#6BA3C7" },
    { key: "group", label: "Group", emoji: "👥", color: "#8B6AAE" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)", display: "flex", flexDirection: "column" }}>
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 20px", background: "#fff",
        borderBottom: "1px solid var(--paper)",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: "linear-gradient(145deg, #E8654A, #D95A42)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="18" height="18" fill="none" stroke="#FBF7F0" strokeWidth="2.2" strokeLinecap="round" viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>
            {household.name}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar name={user.name} size={30} />
          <button onClick={onLogout} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--ink-faint)", display: "flex", padding: 4,
          }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </header>

      <main style={{ flex: 1, overflowY: "auto", paddingBottom: 90 }}>
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "20px 16px" }}>
          {tab === "chores" && <ChoresTab household={household} setHousehold={setHousehold} user={user} />}
          {tab === "grocery" && <GroceryTab household={household} setHousehold={setHousehold} user={user} />}
          {tab === "expenses" && <ExpensesTab household={household} setHousehold={setHousehold} user={user} />}
          {tab === "board" && <BoardTab household={household} setHousehold={setHousehold} user={user} />}
          {tab === "group" && <GroupTab household={household} setHousehold={setHousehold} user={user} />}
        </div>
      </main>

      <nav style={{
        display: "flex", justifyContent: "space-around",
        padding: "6px 0 14px", background: "#fff",
        borderTop: "1px solid var(--paper)",
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 50,
      }}>
        {tabs.map(t => {
          const active = tab === t.key;
          return (
            <button key={t.key} className="btn-press" onClick={() => setTab(t.key)} style={{
              background: active ? `${t.color}12` : "transparent",
              border: "none", cursor: "pointer",
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: 2, padding: "6px 14px", borderRadius: 14,
              transition: "all 0.2s ease",
            }}>
              <span style={{ fontSize: 18, lineHeight: 1 }}>{t.emoji}</span>
              <span style={{
                fontSize: 10, fontWeight: 700,
                color: active ? t.color : "var(--ink-faint)",
                letterSpacing: "0.03em",
              }}>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CHORES TAB
   ═══════════════════════════════════════════════════════════════ */
function ChoresTab({ household, setHousehold, user }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newChore, setNewChore] = useState("");

  const sorted = household.memberOrder
    ? household.memberOrder.map(id => household.members.find(m => m.id === id)).filter(Boolean)
    : [...household.members].sort((a, b) => a.name.localeCompare(b.name));
  const week = getWeekNumber(new Date());
  const createdWeek = getWeekNumber(new Date(household.createdAt));
  const weeksSinceCreation = Math.max(0, week - createdWeek);
  const idx = weeksSinceCreation % sorted.length;
  const assigned = sorted[idx];
  const completed = household.choreHistory.filter(h => h.weekNum === week && h.assignedTo === assigned.id);
  const active = household.chores.filter(c => c.isActive);
  const allDone = active.length > 0 && active.every(c => completed.find(h => h.choreId === c.id));

  const toggle = choreId => {
    const ex = completed.find(c => c.choreId === choreId);
    setHousehold({
      ...household,
      choreHistory: ex
        ? household.choreHistory.filter(h => h.id !== ex.id)
        : [...household.choreHistory, { id: generateId(), weekNum: week, assignedTo: assigned.id, choreId, completedAt: new Date().toISOString() }],
    });
  };

  const add = () => {
    if (!newChore.trim()) return;
    setHousehold({ ...household, chores: [...household.chores, { id: generateId(), name: newChore.trim(), isActive: true }] });
    setNewChore(""); setShowAdd(false);
  };

  const remove = id => setHousehold({ ...household, chores: household.chores.filter(c => c.id !== id) });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={sectionTitleStyle}>Chore Rotation</h2>
        <span style={{
          fontSize: 12, fontWeight: 700, color: "var(--coral)",
          background: "rgba(232,101,74,0.1)", padding: "5px 12px",
          borderRadius: 20, fontFamily: "'DM Sans', sans-serif",
        }}>Week {(weeksSinceCreation % sorted.length) + 1}/{sorted.length}</span>
      </div>

      <div className="card-animate hover-lift" style={{
        background: "#fff", borderRadius: 20, padding: 24,
        boxShadow: "0 4px 20px var(--shadow-warm)",
        position: "relative", marginBottom: 24,
      }}>
        <PushPin color="#E8654A" style={{ top: -4, right: 20 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <Avatar name={assigned.name} size={50} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: "var(--ink-faint)", fontWeight: 500, marginBottom: 2 }}>This week it's</div>
            <div style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700, color: "var(--ink)" }}>
              {assigned.name}
            </div>
          </div>
          {allDone && (
            <div style={{
              background: "var(--sage-soft)", color: "var(--sage)",
              padding: "6px 14px", borderRadius: 20,
              fontSize: 13, fontWeight: 700, animation: "popIn 0.3s ease",
            }}>All done! ✨</div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {active.map((chore, i) => {
            const done = completed.find(c => c.choreId === chore.id);
            return (
              <div key={chore.id} className="card-animate" style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "12px 14px", borderRadius: 14,
                background: done ? "var(--sage-soft)" : "var(--cream)",
                cursor: "pointer", transition: "all 0.25s ease",
                animationDelay: `${i * 0.05}s`,
              }} onClick={() => toggle(chore.id)}>
                <div style={{
                  width: 26, height: 26, borderRadius: 8,
                  border: done ? "none" : "2.5px solid var(--cork)",
                  background: done ? "var(--sage)" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s ease", flexShrink: 0,
                }}>
                  {done && (
                    <svg style={{ animation: "checkPop 0.3s ease" }} width="14" height="14" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
                <span style={{
                  flex: 1, fontSize: 14, fontWeight: 500,
                  color: done ? "var(--sage)" : "var(--ink)",
                  textDecoration: done ? "line-through" : "none",
                  transition: "all 0.2s ease",
                }}>{chore.name}</span>
                <button onClick={e => { e.stopPropagation(); remove(chore.id); }} style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "var(--cork)", padding: 2, fontSize: 16, opacity: 0.5,
                }}>×</button>
              </div>
            );
          })}
        </div>

        {showAdd ? (
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <input value={newChore} onChange={e => setNewChore(e.target.value)}
              onKeyDown={e => e.key === "Enter" && add()}
              placeholder="New chore..." autoFocus
              style={{ ...inputStyle, flex: 1, marginBottom: 0 }} />
            <button className="btn-press" onClick={add} style={smallBtnStyle}>Add</button>
            <button onClick={() => { setShowAdd(false); setNewChore(""); }}
              style={{ ...smallBtnStyle, background: "var(--paper)", color: "var(--ink-light)" }}>×</button>
          </div>
        ) : (
          <button className="btn-press" onClick={() => setShowAdd(true)} style={{
            width: "100%", marginTop: 12, padding: "11px 16px",
            border: "2px dashed var(--cork)", borderRadius: 12,
            background: "transparent", color: "var(--ink-faint)",
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}>+ Add a chore</button>
        )}
      </div>

      <h3 style={subTitleStyle}>Up Next</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {sorted.map((m, i) => {
          const current = i === idx;
          const weeksAway = i >= idx ? i - idx : sorted.length - idx + i;
          const label = current ? "This week" : weeksAway === 1 ? "Next week" : `In ${weeksAway} weeks`;
          return (
            <div key={m.id} className="card-animate" style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 14px", borderRadius: 14,
              background: current ? "#fff" : "transparent",
              border: current ? "2px solid var(--coral-soft)" : "2px solid transparent",
              boxShadow: current ? "0 2px 12px rgba(232,101,74,0.08)" : "none",
              animationDelay: `${i * 0.06}s`,
            }}>
              <Avatar name={m.name} size={32} />
              <span style={{ flex: 1, fontSize: 14, fontWeight: current ? 700 : 500, color: "var(--ink)" }}>{m.name}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: current ? "var(--coral)" : "var(--ink-faint)" }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   GROCERY TAB
   ═══════════════════════════════════════════════════════════════ */
function GroceryTab({ household, setHousehold, user }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", quantity: 1, category: "Other" });
  const [purchaseId, setPurchaseId] = useState(null);
  const [price, setPrice] = useState("");

  const getName = id => household.members.find(m => m.id === id)?.name || "?";

  const addItem = () => {
    if (!form.name.trim()) return;
    setHousehold({
      ...household,
      groceryItems: [...household.groceryItems, {
        id: generateId(), name: form.name.trim(), quantity: form.quantity,
        category: form.category, addedBy: user.id, claimedBy: null,
        purchasedBy: null, pricePaid: null, splitType: "even", status: "pending",
      }],
    });
    setForm({ name: "", quantity: 1, category: "Other" }); setShowAdd(false);
  };

  const claim = id => setHousehold({
    ...household,
    groceryItems: household.groceryItems.map(i => i.id === id ? { ...i, claimedBy: user.id, status: "claimed" } : i),
  });

  const purchase = () => {
    const p = parseFloat(price);
    if (!purchaseId || isNaN(p) || p <= 0) return;
    const item = household.groceryItems.find(i => i.id === purchaseId);
    const per = p / household.members.length;
    const newExp = household.members.filter(m => m.id !== user.id).map(m => ({
      id: generateId(), paidBy: user.id, owedBy: m.id,
      amount: Math.round(per * 100) / 100,
      description: `${item.name} (split)`, isSettled: false, createdAt: new Date().toISOString(),
    }));
    setHousehold({
      ...household,
      groceryItems: household.groceryItems.map(i => i.id === purchaseId ? { ...i, purchasedBy: user.id, pricePaid: p, status: "purchased" } : i),
      expenses: [...household.expenses, ...newExp],
    });
    setPurchaseId(null); setPrice("");
  };

  const removeItem = id => setHousehold({ ...household, groceryItems: household.groceryItems.filter(i => i.id !== id) });

  const pending = household.groceryItems.filter(i => i.status !== "purchased");
  const bought = household.groceryItems.filter(i => i.status === "purchased");

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={sectionTitleStyle}>Grocery List</h2>
        <button className="btn-press" onClick={() => setShowAdd(!showAdd)} style={{
          padding: "8px 16px", border: "none", borderRadius: 20,
          background: "var(--sage)", color: "#fff",
          fontSize: 13, fontWeight: 700, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 3px 10px rgba(123,168,135,0.3)",
        }}>+ Add Item</button>
      </div>

      {showAdd && (
        <div className="card-animate" style={{
          background: "#fff", borderRadius: 18, padding: 20,
          boxShadow: "0 4px 20px var(--shadow-warm)", marginBottom: 16,
        }}>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="What do you need?" autoFocus style={inputStyle} />
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", marginBottom: 4, display: "block" }}>Qty</label>
              <input type="number" min="1" value={form.quantity}
                onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
                style={inputStyle} />
            </div>
            <div style={{ flex: 2 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", marginBottom: 4, display: "block" }}>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                style={{ ...inputStyle, cursor: "pointer" }}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button className="btn-press" onClick={addItem} style={{ ...primaryBtnStyle, flex: 1 }}>Add to List</button>
            <button className="btn-press" onClick={() => setShowAdd(false)} style={{
              ...primaryBtnStyle, flex: 1, background: "var(--paper)", color: "var(--ink-light)", boxShadow: "none",
            }}>Cancel</button>
          </div>
        </div>
      )}

      {pending.length === 0 && !showAdd && (
        <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--ink-faint)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: "italic" }}>
            List is empty — what do you need?
          </p>
        </div>
      )}

      {pending.map((item, i) => (
        <div key={item.id} className="card-animate hover-lift" style={{
          background: "#fff", borderRadius: 16, padding: "14px 16px",
          boxShadow: "0 2px 10px var(--shadow-warm)", marginBottom: 8,
          display: "flex", alignItems: "center", gap: 12,
          animationDelay: `${i * 0.04}s`,
        }}>
          <span style={{ fontSize: 22 }}>{CATEGORY_EMOJI[item.category] || "📦"}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{item.name}</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>
              ×{item.quantity} · {getName(item.addedBy).split(" ")[0]} added
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
            {item.status === "pending" && (
              <button className="btn-press" onClick={() => claim(item.id)} style={chipStyle}>Claim</button>
            )}
            {item.status === "claimed" && (
              <>
                <span style={{ fontSize: 10, fontWeight: 700, color: "var(--honey)" }}>
                  {getName(item.claimedBy).split(" ")[0]}
                </span>
                <button className="btn-press" onClick={() => { setPurchaseId(item.id); setPrice(""); }}
                  style={{ ...chipStyle, background: "var(--sage)", color: "#fff", borderColor: "var(--sage)" }}>
                  Bought ✓
                </button>
              </>
            )}
            <button onClick={() => removeItem(item.id)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--cork)", fontSize: 16, padding: "2px 4px",
            }}>×</button>
          </div>
        </div>
      ))}

      {bought.length > 0 && (
        <>
          <h3 style={{ ...subTitleStyle, marginTop: 24 }}>Already Bought</h3>
          {bought.map(item => (
            <div key={item.id} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 14px", borderRadius: 14, marginBottom: 6,
              background: "var(--warm-white)", opacity: 0.6,
            }}>
              <span style={{ fontSize: 18 }}>{CATEGORY_EMOJI[item.category] || "📦"}</span>
              <span style={{ flex: 1, fontSize: 13, textDecoration: "line-through", color: "var(--ink-faint)" }}>
                {item.name}
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--sage)" }}>
                {formatCurrency(item.pricePaid)}
              </span>
            </div>
          ))}
        </>
      )}

      {purchaseId && (
        <div style={overlayStyle} onClick={() => setPurchaseId(null)}>
          <div className="card-animate" style={modalStyle} onClick={e => e.stopPropagation()}>
            <PushPin color="#7BA887" style={{ top: -4, left: "50%", marginLeft: -7 }} />
            <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
              How much?
            </h3>
            <p style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 16 }}>
              Enter the price for {household.groceryItems.find(i => i.id === purchaseId)?.name}
            </p>
            <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)}
              placeholder="0.00" autoFocus style={{ ...inputStyle, fontSize: 24, textAlign: "center",
              fontFamily: "'Fraunces', serif", fontWeight: 700 }} />
            <p style={{ fontSize: 12, color: "var(--sage)", fontWeight: 600, margin: "4px 0 16px", textAlign: "center" }}>
              = {formatCurrency(parseFloat(price || 0) / household.members.length)} per person
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-press" onClick={purchase} style={{ ...primaryBtnStyle, flex: 1 }}>Confirm</button>
              <button className="btn-press" onClick={() => setPurchaseId(null)}
                style={{ ...primaryBtnStyle, flex: 1, background: "var(--paper)", color: "var(--ink-light)", boxShadow: "none" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   EXPENSES TAB
   ═══════════════════════════════════════════════════════════════ */
function ExpensesTab({ household, setHousehold, user }) {
  const getName = id => household.members.find(m => m.id === id)?.name || "?";

  const balances = {};
  household.members.forEach(m => { balances[m.id] = 0; });
  household.expenses.filter(e => !e.isSettled).forEach(e => {
    balances[e.paidBy] = (balances[e.paidBy] || 0) + e.amount;
    balances[e.owedBy] = (balances[e.owedBy] || 0) - e.amount;
  });

  const settle = otherId => {
    setHousehold({
      ...household,
      expenses: household.expenses.map(e => {
        if (!e.isSettled && ((e.paidBy === user.id && e.owedBy === otherId) || (e.paidBy === otherId && e.owedBy === user.id)))
          return { ...e, isSettled: true };
        return e;
      }),
    });
  };

  const unsettled = household.expenses.filter(e => !e.isSettled);

  return (
    <div>
      <h2 style={sectionTitleStyle}>Money</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, marginTop: 16, marginBottom: 24 }}>
        {household.members.map((m, i) => {
          const bal = balances[m.id] || 0;
          const pos = bal > 0;
          return (
            <div key={m.id} className="card-animate hover-lift" style={{
              background: "#fff", borderRadius: 18, padding: "18px 16px",
              boxShadow: "0 3px 16px var(--shadow-warm)",
              textAlign: "center", animationDelay: `${i * 0.06}s`,
            }}>
              <Avatar name={m.name} size={38} />
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginTop: 8, marginBottom: 4 }}>
                {m.name.split(" ")[0]}
              </div>
              <div style={{
                fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 900,
                color: bal === 0 ? "var(--ink-faint)" : pos ? "var(--sage)" : "var(--coral)",
              }}>
                {bal === 0 ? "—" : pos ? `+${formatCurrency(bal)}` : `-${formatCurrency(bal)}`}
              </div>
              <div style={{ fontSize: 11, color: "var(--ink-faint)", fontWeight: 500, marginTop: 2 }}>
                {bal === 0 ? "all clear" : pos ? "is owed" : "owes"}
              </div>
            </div>
          );
        })}
      </div>

      {unsettled.length > 0 ? (
        <>
          <h3 style={subTitleStyle}>Outstanding</h3>
          {unsettled.map((e, i) => (
            <div key={e.id} className="card-animate" style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 14px", borderRadius: 14,
              background: "#fff", boxShadow: "0 2px 8px var(--shadow-warm)",
              marginBottom: 6, animationDelay: `${i * 0.04}s`,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{e.description}</div>
                <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>
                  {getName(e.owedBy).split(" ")[0]} → {getName(e.paidBy).split(" ")[0]}
                  <strong style={{ color: "var(--coral)", marginLeft: 4 }}>{formatCurrency(e.amount)}</strong>
                </div>
              </div>
              {(e.paidBy === user.id || e.owedBy === user.id) && (
                <button className="btn-press" onClick={() => settle(e.paidBy === user.id ? e.owedBy : e.paidBy)}
                  style={chipStyle}>Settle</button>
              )}
            </div>
          ))}
        </>
      ) : (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--ink-faint)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✨</div>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: "italic" }}>All settled up!</p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   BOARD TAB
   ═══════════════════════════════════════════════════════════════ */
const NOTE_CONFIG = {
  announcement: { emoji: "📢", label: "Announcement", color: "#6BA3C7", bg: "#EBF4FA" },
  guest_alert: { emoji: "🏠", label: "Guest Alert", color: "#E8B84A", bg: "#FDF6E3" },
  request: { emoji: "🙏", label: "Request", color: "#8B6AAE", bg: "#F3EDF8" },
};

function BoardTab({ household, setHousehold, user }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "announcement", title: "", body: "", expiresAt: "" });
  const getName = id => household.members.find(m => m.id === id)?.name || "?";

  const addNote = () => {
    if (!form.title.trim()) return;
    setHousehold({
      ...household,
      notes: [{
        id: generateId(), postedBy: user.id, type: form.type,
        title: form.title.trim(), body: form.body.trim(),
        isPinned: false,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        createdAt: new Date().toISOString(), reactions: [],
      }, ...household.notes],
    });
    setForm({ type: "announcement", title: "", body: "", expiresAt: "" }); setShowAdd(false);
  };

  const togglePin = id => setHousehold({
    ...household, notes: household.notes.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n),
  });

  const react = (id, type) => setHousehold({
    ...household,
    notes: household.notes.map(n => {
      if (n.id !== id) return n;
      const ex = n.reactions.find(r => r.userId === user.id);
      return { ...n, reactions: ex ? n.reactions.filter(r => r.userId !== user.id) : [...n.reactions, { userId: user.id, type }] };
    }),
  });

  const deleteNote = id => setHousehold({ ...household, notes: household.notes.filter(n => n.id !== id) });

  const sorted = [...household.notes]
    .filter(n => !n.expiresAt || new Date(n.expiresAt) > new Date())
    .sort((a, b) => (a.isPinned && !b.isPinned ? -1 : !a.isPinned && b.isPinned ? 1 : new Date(b.createdAt) - new Date(a.createdAt)));

  const rotations = [-1.2, 0.8, -0.5, 1.1, -0.8, 0.6];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={sectionTitleStyle}>Bulletin Board</h2>
        <button className="btn-press" onClick={() => setShowAdd(!showAdd)} style={{
          padding: "8px 16px", border: "none", borderRadius: 20,
          background: "var(--sky)", color: "#fff",
          fontSize: 13, fontWeight: 700, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
          boxShadow: "0 3px 10px rgba(107,163,199,0.3)",
        }}>+ Post</button>
      </div>

      {showAdd && (
        <div className="card-animate" style={{
          background: "#fff", borderRadius: 18, padding: 20,
          boxShadow: "0 4px 20px var(--shadow-warm)", marginBottom: 16,
        }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {Object.entries(NOTE_CONFIG).map(([key, cfg]) => (
              <button key={key} className="btn-press" onClick={() => setForm({ ...form, type: key })} style={{
                flex: 1, padding: "8px 6px", borderRadius: 10,
                border: form.type === key ? `2px solid ${cfg.color}` : "2px solid var(--paper)",
                background: form.type === key ? cfg.bg : "transparent",
                color: form.type === key ? cfg.color : "var(--ink-faint)",
                fontSize: 11, fontWeight: 700, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
              }}>
                <span>{cfg.emoji}</span> {cfg.label}
              </button>
            ))}
          </div>
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="Title" autoFocus style={inputStyle} />
          <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })}
            placeholder="Details..."
            style={{ ...inputStyle, minHeight: 70, resize: "vertical", fontFamily: "'DM Sans', sans-serif" }} />
          {form.type === "guest_alert" && (
            <>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-faint)", display: "block", marginBottom: 4 }}>Expires on</label>
              <input type="date" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })} style={inputStyle} />
            </>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button className="btn-press" onClick={addNote} style={{ ...primaryBtnStyle, flex: 1 }}>Post</button>
            <button className="btn-press" onClick={() => setShowAdd(false)}
              style={{ ...primaryBtnStyle, flex: 1, background: "var(--paper)", color: "var(--ink-light)", boxShadow: "none" }}>Cancel</button>
          </div>
        </div>
      )}

      {sorted.length === 0 && !showAdd && (
        <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--ink-faint)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontStyle: "italic" }}>Board is empty — post something!</p>
        </div>
      )}

      {sorted.map((note, i) => {
        const cfg = NOTE_CONFIG[note.type] || NOTE_CONFIG.announcement;
        const seenC = note.reactions.filter(r => r.type === "seen").length;
        const thumbC = note.reactions.filter(r => r.type === "thumbs_up").length;
        const userR = note.reactions.find(r => r.userId === user.id);
        const rot = rotations[i % rotations.length];

        return (
          <div key={note.id} className="card-animate hover-lift" style={{
            background: cfg.bg, borderRadius: 18, padding: "18px 18px 14px",
            boxShadow: "0 3px 16px var(--shadow-warm)",
            marginBottom: 12, position: "relative",
            transform: `rotate(${rot}deg)`,
            transition: "transform 0.3s ease",
            animationDelay: `${i * 0.05}s`,
          }}
          onMouseEnter={e => e.currentTarget.style.transform = "rotate(0deg)"}
          onMouseLeave={e => e.currentTarget.style.transform = `rotate(${rot}deg)`}
          >
            <PushPin color={cfg.color} style={{ top: -4, left: 20 }} />

            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, color: cfg.color,
                textTransform: "uppercase", letterSpacing: "0.06em",
              }}>{cfg.emoji} {cfg.label}</span>
              {note.isPinned && <span style={{ fontSize: 10, fontWeight: 700, color: "var(--honey)" }}>📌 Pinned</span>}
              <div style={{ flex: 1 }} />
              <button onClick={() => togglePin(note.id)} style={tinyBtnStyle}>📌</button>
              <button onClick={() => deleteNote(note.id)} style={tinyBtnStyle}>×</button>
            </div>

            <h4 style={{
              fontFamily: "'Fraunces', serif", fontSize: 17, fontWeight: 700,
              color: "var(--ink)", margin: "0 0 4px",
            }}>{note.title}</h4>

            {note.body && <p style={{ fontSize: 13, color: "var(--ink-light)", lineHeight: 1.5, margin: "0 0 12px" }}>{note.body}</p>}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
                {getName(note.postedBy).split(" ")[0]} · {formatDate(note.createdAt)}
                {note.expiresAt && ` · until ${formatDate(note.expiresAt)}`}
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                <button className="btn-press" onClick={() => react(note.id, "seen")} style={{
                  ...reactionBtnStyle,
                  background: userR?.type === "seen" ? `${cfg.color}22` : "rgba(255,255,255,0.6)",
                  borderColor: userR?.type === "seen" ? cfg.color : "transparent",
                  color: userR?.type === "seen" ? cfg.color : "var(--ink-faint)",
                }}>👁 {seenC > 0 && seenC}</button>
                <button className="btn-press" onClick={() => react(note.id, "thumbs_up")} style={{
                  ...reactionBtnStyle,
                  background: userR?.type === "thumbs_up" ? `${cfg.color}22` : "rgba(255,255,255,0.6)",
                  borderColor: userR?.type === "thumbs_up" ? cfg.color : "transparent",
                  color: userR?.type === "thumbs_up" ? cfg.color : "var(--ink-faint)",
                }}>👍 {thumbC > 0 && thumbC}</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   GROUP TAB
   ═══════════════════════════════════════════════════════════════ */
function GroupTab({ household, setHousehold, user }) {
  const [newMember, setNewMember] = useState("");
  const [copied, setCopied] = useState(false);

  const add = () => {
    if (!newMember.trim()) return;
    setHousehold({ ...household, members: [...household.members, { id: generateId(), name: newMember.trim(), role: "member" }] });
    setNewMember("");
  };
  const remove = id => { if (id !== user.id) setHousehold({ ...household, members: household.members.filter(m => m.id !== id) }); };
  const copy = () => { navigator.clipboard?.writeText(household.inviteCode); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div>
      <h2 style={sectionTitleStyle}>{household.name}</h2>

      <div className="card-animate hover-lift" style={{
        background: "linear-gradient(145deg, var(--plum), #7555A0)",
        borderRadius: 20, padding: "24px 20px",
        boxShadow: "0 8px 30px rgba(139,106,174,0.25)",
        textAlign: "center", marginTop: 16, marginBottom: 24, color: "#fff",
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.8, marginBottom: 6 }}>INVITE CODE</div>
        <div style={{
          fontFamily: "'Fraunces', serif", fontSize: 36, fontWeight: 900,
          letterSpacing: "0.15em", marginBottom: 8,
        }}>{household.inviteCode}</div>
        <button className="btn-press" onClick={copy} style={{
          padding: "8px 20px", borderRadius: 20,
          border: "2px solid rgba(255,255,255,0.3)",
          background: "rgba(255,255,255,0.15)", color: "#fff",
          fontSize: 13, fontWeight: 600, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
        }}>{copied ? "Copied! ✓" : "Copy Code"}</button>
        <p style={{ fontSize: 12, opacity: 0.6, marginTop: 10 }}>Share with your roommates to join</p>
      </div>

      <h3 style={subTitleStyle}>Roommates ({household.members.length})</h3>
      {household.members.map((m, i) => (
        <div key={m.id} className="card-animate hover-lift" style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "12px 16px", borderRadius: 16,
          background: "#fff", boxShadow: "0 2px 10px var(--shadow-warm)",
          marginBottom: 8, animationDelay: `${i * 0.05}s`,
        }}>
          <Avatar name={m.name} size={42} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
              {m.name} {m.id === user.id && <span style={{ fontWeight: 400, color: "var(--ink-faint)" }}>(you)</span>}
            </div>
            <div style={{
              fontSize: 11, fontWeight: 700,
              color: m.role === "admin" ? "var(--coral)" : "var(--ink-faint)",
              textTransform: "uppercase", letterSpacing: "0.04em",
            }}>{m.role}</div>
          </div>
          {m.id !== user.id && (
            <button className="btn-press" onClick={() => remove(m.id)} style={{
              ...chipStyle, borderColor: "var(--coral-soft)", color: "var(--coral)",
            }}>Remove</button>
          )}
        </div>
      ))}

      <div style={{
        background: "#fff", borderRadius: 16, padding: 16,
        boxShadow: "0 2px 10px var(--shadow-warm)", marginTop: 16,
      }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-faint)", marginBottom: 8, display: "block" }}>
          Add a Roommate
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={newMember} onChange={e => setNewMember(e.target.value)}
            onKeyDown={e => e.key === "Enter" && add()}
            placeholder="Their name" style={{ ...inputStyle, flex: 1, marginBottom: 0 }} />
          <button className="btn-press" onClick={add} style={smallBtnStyle}>Add</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SHARED STYLES
   ═══════════════════════════════════════════════════════════════ */
const sectionTitleStyle = {
  fontFamily: "'Fraunces', serif", fontSize: 26, fontWeight: 900,
  color: "var(--ink)", margin: 0, letterSpacing: "-0.02em",
};

const subTitleStyle = {
  fontSize: 11, fontWeight: 700, color: "var(--ink-faint)",
  textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 10px",
};

const inputStyle = {
  width: "100%", padding: "12px 16px",
  border: "2px solid var(--paper)", borderRadius: 12,
  background: "var(--cream)", color: "var(--ink)",
  fontSize: 14, fontFamily: "'DM Sans', sans-serif",
  marginBottom: 8, boxSizing: "border-box",
};

const primaryBtnStyle = {
  padding: "13px 20px", border: "none", borderRadius: 50,
  background: "linear-gradient(145deg, #E8654A, #D95A42)",
  color: "#FBF7F0", fontSize: 14, fontWeight: 600,
  cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
  boxShadow: "0 4px 14px rgba(232,101,74,0.25)",
};

const labelStyle = {
  display: "block", fontSize: 12, fontWeight: 700,
  color: "var(--ink-faint)", marginBottom: 6, marginTop: 14,
};

const smallBtnStyle = {
  padding: "10px 18px", border: "none", borderRadius: 12,
  background: "var(--coral)", color: "#fff",
  fontSize: 13, fontWeight: 600, cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
};

const chipStyle = {
  padding: "6px 14px", borderRadius: 20,
  border: "1.5px solid var(--cork)", background: "transparent",
  color: "var(--ink-light)", fontSize: 12, fontWeight: 600,
  cursor: "pointer", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
};

const tinyBtnStyle = {
  background: "none", border: "none", cursor: "pointer",
  color: "var(--ink-faint)", fontSize: 14, padding: "2px 4px", opacity: 0.6,
};

const reactionBtnStyle = {
  display: "flex", alignItems: "center", gap: 3,
  padding: "4px 10px", borderRadius: 20,
  border: "1.5px solid transparent",
  fontSize: 11, fontWeight: 600, cursor: "pointer",
  fontFamily: "'DM Sans', sans-serif",
};

const overlayStyle = {
  position: "fixed", inset: 0, background: "rgba(44,36,22,0.5)",
  backdropFilter: "blur(4px)", display: "flex",
  alignItems: "center", justifyContent: "center",
  zIndex: 100, padding: 20,
};

const modalStyle = {
  background: "#fff", borderRadius: 24, padding: "32px 24px",
  maxWidth: 360, width: "100%",
  boxShadow: "0 20px 60px rgba(44,36,22,0.25)", position: "relative",
};
