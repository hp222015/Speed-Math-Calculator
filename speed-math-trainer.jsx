import { useState, useEffect, useCallback, useRef } from "react";

const TRICKS = [
  { id: 1, name: "Square of any number", gen: () => { const n = rand(12,99); return { q: `${n}²`, a: n*n, hint: "Use (a+b)² or memorized squares" }; }},
  { id: 2, name: "Square of numbers ending in 1", gen: () => { const b = rand(1,9)*10+1; return { q: `${b}²`, a: b*b, hint: `(${b-1})² + 2×${b-1} + 1` }; }},
  { id: 3, name: "Square close to 50", gen: () => { const d = rand(-9,9); const n = 50+d; return { q: `${n}²`, a: n*n, hint: `(25${d>=0?'+':''}${d}) × 100 + ${d}²` }; }},
  { id: 4, name: "Square ending in 5", gen: () => { const t = rand(1,9)*10+5; return { q: `${t}²`, a: t*t, hint: `First digits: ${Math.floor(t/10)}×${Math.floor(t/10)+1}, append 25` }; }},
  { id: 5, name: "Square close to 100", gen: () => { const d = rand(-15,15); const n = 100+d; return { q: `${n}²`, a: n*n, hint: `(100+${d})² = 10000 + ${2*d}×100 + ${d}²` }; }},
  { id: 6, name: "Square root of perfect square", gen: () => { const r = rand(2,32); return { q: `√${r*r}`, a: r, hint: "Recall squares 1–32" }; }},
  { id: 7, name: "Cube root of perfect cube", gen: () => { const cubes = [1,8,27,64,125,216,343,512,729,1000,1331,1728,2197,2744,3375,4096,4913,5832,6859,8000,9261,10648,12167,13824]; const r = rand(1,24); return { q: `∛${r*r*r}`, a: r, hint: "Recall cubes 1–24" }; }},
  { id: 8, name: "Multiply any 2 numbers", gen: () => { const a=rand(11,99),b=rand(11,99); return { q: `${a} × ${b}`, a: a*b, hint: "Apply best trick available" }; }},
  { id: 9, name: "Break method (a+b)×c", gen: () => { const a=rand(2,9)*10, b=rand(1,9), c=rand(12,99); return { q: `${a+b} × ${c}`, a: (a+b)*c, hint: `(${a}+${b})×${c} = ${a*c}+${b*c}` }; }},
  { id: 10, name: "Double-Half trick", gen: () => { const a=rand(2,9)*10+rand(1,9)*2-1, b=rand(2,9)*10+rand(0,4)*2; return { q: `${a} × ${b}`, a: a*b, hint: `Double one, halve other: ${a*2} × ${b/2}` }; }},
  { id: 11, name: "(a+b)(a-b) = a²-b² trick", gen: () => { const a=rand(22,98); const d=rand(1,Math.min(a-1,9)); const lo=a-d, hi=a+d; return { q: `${lo} × ${hi}`, a: lo*hi, hint: `a=${a}, b=${d}: ${a}²-${d}²=${a*a}-${d*d}` }; }},
  { id: 12, name: "Multiply numbers ending in 1", gen: () => { const a=rand(1,9)*10+1, b=rand(1,9)*10+1; return { q: `${a} × ${b}`, a: a*b, hint: "Units=1, tens=sum of tens digits, hundreds=product of tens" }; }},
  { id: 13, name: "Multiply close to 100", gen: () => { const a=rand(91,109), b=rand(91,109); return { q: `${a} × ${b}`, a: a*b, hint: `Complements: ${a-100} and ${b-100}` }; }},
  { id: 14, name: "Multiply >200/300/400", gen: () => { const base=[200,300,400][rand(0,2)]; const a=base+rand(1,15), b=base+rand(1,15); return { q: `${a} × ${b}`, a: a*b, hint: `Use complement from ${base}` }; }},
  { id: 15, name: "Multiply >1000", gen: () => { const a=1000+rand(1,50), b=1000+rand(1,50); return { q: `${a} × ${b}`, a: a*b, hint: `(1000+${a-1000})(1000+${b-1000})` }; }},
  { id: 16, name: "Series sum", gen: () => {
    const type = rand(0,4);
    const n = rand(5,20);
    if(type===0) return { q: `1+2+3...+${n}`, a: n*(n+1)/2, hint: `n(n+1)/2` };
    if(type===1) return { q: `1³+2³+...+${n}³`, a: Math.pow(n*(n+1)/2,2), hint: `[n(n+1)/2]²` };
    if(type===2) return { q: `1²+2²+...+${n}²`, a: n*(n+1)*(2*n+1)/6, hint: `n(n+1)(2n+1)/6` };
    if(type===3) return { q: `2+4+6...+${2*n}`, a: n*(n+1), hint: `n(n+1)` };
    return { q: `1+3+5...+${2*n-1} (${n} terms)`, a: n*n, hint: `n²` };
  }},
];

function rand(min, max) { return Math.floor(Math.random()*(max-min+1))+min; }

function genQuestion() {
  const trick = TRICKS[rand(0, TRICKS.length-1)];
  try {
    const q = trick.gen();
    return { ...q, trickName: trick.name, trickId: trick.id };
  } catch { return genQuestion(); }
}

export default function SpeedMathTrainer() {
  const [question, setQuestion] = useState(null);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [history, setHistory] = useState([]);
  const [bestTime, setBestTime] = useState(null);
  const timerRef = useRef(null);
  const inputRef = useRef(null);
  const startTimeRef = useRef(null);

  const nextQuestion = useCallback(() => {
    const q = genQuestion();
    setQuestion(q);
    setInput("");
    setFeedback(null);
    setShowHint(false);
    setElapsed(0);
    setRunning(true);
    startTimeRef.current = Date.now();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  useEffect(() => { nextQuestion(); }, []);

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 200);
    } else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const submit = () => {
    if (!input || !question || feedback) return;
    const val = parseInt(input.replace(/,/g,""));
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 100) / 10;
    setRunning(false);
    const isCorrect = val === question.a;
    setTotal(t => t+1);
    if (isCorrect) {
      setCorrect(c => c+1);
      setStreak(s => s+1);
      setBestTime(prev => prev === null ? timeTaken : Math.min(prev, timeTaken));
      setFeedback({ type: "correct", msg: `✓ Correct! ${timeTaken}s`, time: timeTaken });
    } else {
      setStreak(0);
      setFeedback({ type: "wrong", msg: `✗ Answer: ${question.a}`, time: timeTaken, yourAnswer: val });
    }
    setHistory(h => [{
      q: question.q,
      correct: isCorrect,
      time: timeTaken,
      trick: question.trickName,
      answer: question.a,
      yours: val
    }, ...h.slice(0,9)]);
  };

  const accuracy = total > 0 ? Math.round((correct/total)*100) : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      fontFamily: "'Courier New', monospace",
      color: "#e8e8e0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "20px",
    }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 11, letterSpacing: 6, color: "#666", marginBottom: 4 }}>SPEED MATH TRAINER</div>
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -1, color: "#f0e060" }}>
          MENTAL CALCULATOR
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{
        display: "flex", gap: 24, marginBottom: 28,
        background: "#111118", borderRadius: 8, padding: "10px 24px",
        border: "1px solid #222"
      }}>
        {[
          ["STREAK", streak, streak >= 5 ? "#f0e060" : "#e8e8e0"],
          ["ACCURACY", `${accuracy}%`, accuracy >= 80 ? "#4ade80" : accuracy >= 50 ? "#fbbf24" : "#f87171"],
          ["TOTAL", total, "#a78bfa"],
          ["BEST", bestTime ? `${bestTime}s` : "—", "#38bdf8"],
        ].map(([label, val, col]) => (
          <div key={label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 9, letterSpacing: 3, color: "#555", marginBottom: 2 }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: col }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Main Question Card */}
      {question && (
        <div style={{
          width: "100%", maxWidth: 480,
          background: "#111118",
          border: `2px solid ${feedback ? (feedback.type === "correct" ? "#4ade80" : "#f87171") : "#2a2a3a"}`,
          borderRadius: 16,
          padding: "32px 28px",
          marginBottom: 16,
          transition: "border-color 0.3s",
          position: "relative",
          boxShadow: feedback?.type === "correct" ? "0 0 30px #4ade8033" : feedback?.type === "wrong" ? "0 0 30px #f8717133" : "none"
        }}>
          {/* Trick label */}
          <div style={{ fontSize: 9, letterSpacing: 3, color: "#555", marginBottom: 16 }}>
            {question.trickName.toUpperCase()}
          </div>

          {/* Timer */}
          <div style={{
            position: "absolute", top: 16, right: 20,
            fontSize: 22, fontWeight: 700,
            color: elapsed >= 15 ? "#f87171" : elapsed >= 8 ? "#fbbf24" : "#4ade80",
            fontVariantNumeric: "tabular-nums",
            minWidth: 40, textAlign: "right"
          }}>
            {elapsed}s
          </div>

          {/* Question */}
          <div style={{
            fontSize: 52, fontWeight: 900, letterSpacing: -2,
            color: "#f0e060", marginBottom: 28,
            textAlign: "center", lineHeight: 1
          }}>
            {question.q}
          </div>

          {/* Input */}
          <input
            ref={inputRef}
            value={input}
            onChange={e => { if (!feedback) setInput(e.target.value.replace(/[^0-9]/g,"")); }}
            onKeyDown={e => e.key === "Enter" && submit()}
            placeholder="Your answer..."
            disabled={!!feedback}
            style={{
              width: "100%", boxSizing: "border-box",
              background: "#0a0a0f",
              border: `1px solid ${feedback ? (feedback.type === "correct" ? "#4ade8066" : "#f8717166") : "#333"}`,
              borderRadius: 8,
              padding: "14px 16px",
              fontSize: 24, fontWeight: 700,
              color: "#e8e8e0",
              outline: "none",
              fontFamily: "'Courier New', monospace",
              textAlign: "center",
              marginBottom: 12,
            }}
          />

          {/* Feedback */}
          {feedback && (
            <div style={{
              textAlign: "center",
              fontSize: 15, fontWeight: 700,
              color: feedback.type === "correct" ? "#4ade80" : "#f87171",
              marginBottom: 8,
              letterSpacing: 1
            }}>
              {feedback.msg}
              {feedback.type === "wrong" && ` (you said ${feedback.yourAnswer})`}
            </div>
          )}

          {/* Hint */}
          {!feedback && showHint && (
            <div style={{
              background: "#1a1a28", borderRadius: 6, padding: "8px 12px",
              fontSize: 12, color: "#a78bfa", marginBottom: 8, textAlign: "center"
            }}>
              💡 {question.hint}
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            {!feedback ? (
              <>
                <button onClick={submit} style={btnStyle("#f0e060", "#0a0a0f", true)}>
                  SUBMIT ↵
                </button>
                <button onClick={() => setShowHint(h=>!h)} style={btnStyle("#2a2a3a", "#888")}>
                  {showHint ? "HIDE HINT" : "HINT"}
                </button>
              </>
            ) : (
              <button onClick={nextQuestion} style={btnStyle("#f0e060", "#0a0a0f", true)}>
                NEXT QUESTION →
              </button>
            )}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div style={{ width: "100%", maxWidth: 480 }}>
          <div style={{ fontSize: 9, letterSpacing: 4, color: "#444", marginBottom: 8 }}>RECENT HISTORY</div>
          {history.map((h, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              background: "#111118", borderRadius: 6, padding: "8px 14px",
              marginBottom: 4, border: `1px solid ${h.correct ? "#4ade8022" : "#f8717122"}`,
              fontSize: 12, opacity: 1 - i*0.07
            }}>
              <span style={{ color: h.correct ? "#4ade80" : "#f87171", marginRight: 8, fontSize: 14 }}>
                {h.correct ? "✓" : "✗"}
              </span>
              <span style={{ fontWeight: 700, fontSize: 14, flex: 1 }}>{h.q}</span>
              <span style={{ color: "#666", fontSize: 11, flex: 2, textAlign: "center" }}>{h.trick}</span>
              <span style={{ color: "#666", fontSize: 11 }}>{h.time}s</span>
              {!h.correct && <span style={{ color: "#f87171", marginLeft: 8, fontSize: 11 }}>→{h.answer}</span>}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 20, fontSize: 10, color: "#333", letterSpacing: 2 }}>
        PRESS ENTER TO SUBMIT • DAILY DRILL 6AM–7AM
      </div>
    </div>
  );
}

function btnStyle(bg, color, primary) {
  return {
    flex: primary ? 2 : 1,
    background: bg,
    color: color,
    border: "none",
    borderRadius: 8,
    padding: "12px 0",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 2,
    cursor: "pointer",
    fontFamily: "'Courier New', monospace",
  };
}
