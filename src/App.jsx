import { useState, useEffect, useCallback } from "react";

// ── Palette ──────────────────────────────────────────────────────────────────
// Light, paper-toned UI. MAX (X) reads in deep ink-blue, MIN (O) in warm clay —
// a quiet two-color system on a near-white ground, echoing the cyan/amber
// split of the BFS-vs-DFS piece but rebuilt for a light surface.
const C = {
  bg:        "#f7f5f1",
  panel:     "#ffffff",
  panelEdge: "#eef0f3",
  border:    "#e2e5ea",
  max:       "#2949c4",   // ink blue – MAX / X
  maxBg:     "#eef1fc",
  maxDim:    "#dde3f8",
  min:       "#c0552f",   // clay – MIN / O
  minBg:     "#fbeee7",
  minDim:    "#f6dccb",
  best:      "#1f8a5f",   // moss green – returned/best
  bestBg:    "#e8f5ee",
  ink:       "#1d2330",
  muted:     "#7c8494",
  faint:     "#aab1bd",
  white:     "#ffffff",
};

// ── Tic-tac-toe core ──────────────────────────────────────────────────────────
const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function checkWinner(b) {
  for (const [a,c,d] of WINS) if (b[a] && b[a]===b[c] && b[a]===b[d]) return b[a];
  return b.includes(null) ? null : "draw";
}

let nodeId = 0;
function minimax(board, isMax, depth, alpha, beta) {
  const id = nodeId++;
  const winner = checkWinner(board);
  if (winner) {
    const score = winner === "X" ? 10 - depth : winner === "O" ? depth - 10 : 0;
    return { id, score, best: null };
  }
  if (depth >= 6) return { id, score: 0, best: null };

  let bestScore = isMax ? -Infinity : Infinity;
  let bestMove = null;
  const empties = board.map((v,i)=>v===null?i:-1).filter(i=>i>=0);

  for (const i of empties) {
    const nb = [...board];
    nb[i] = isMax ? "X" : "O";
    const child = minimax(nb, !isMax, depth+1, alpha, beta);
    if (isMax) {
      if (child.score > bestScore) { bestScore = child.score; bestMove = i; }
      alpha = Math.max(alpha, bestScore);
    } else {
      if (child.score < bestScore) { bestScore = child.score; bestMove = i; }
      beta = Math.min(beta, bestScore);
    }
    if (beta <= alpha) break;
  }
  return { id, score: bestScore, best: bestMove };
}

function bestAIMove(board) {
  nodeId = 0;
  const result = minimax(board, false, 0, -Infinity, Infinity);
  return result.best;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function MinimaxTTT() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [playerTurn, setPlayerTurn] = useState(true);
  const [lastAIMove, setLastAIMove] = useState(null);
  const [history, setHistory] = useState([]); // {player, idx}
  const [thinking, setThinking] = useState(false);

  const winner = checkWinner(board);

  useEffect(() => {
    if (playerTurn || winner) return;
    setThinking(true);
    const t = setTimeout(() => {
      const move = bestAIMove(board);
      if (move != null) {
        const nb = [...board]; nb[move] = "O";
        setBoard(nb);
        setLastAIMove(move);
        setHistory(h => [...h, { player: "O", idx: move }]);
      }
      setPlayerTurn(true);
      setThinking(false);
    }, 420);
    return () => clearTimeout(t);
  }, [playerTurn, board, winner]);

  const handleMove = (i) => {
    if (!playerTurn || winner || board[i]) return;
    const nb = [...board]; nb[i] = "X";
    setBoard(nb);
    setHistory(h => [...h, { player: "X", idx: i }]);
    setPlayerTurn(false);
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setPlayerTurn(true);
    setLastAIMove(null);
    setHistory([]);
  };

  const statusText = winner === "X" ? "You win"
    : winner === "O" ? "AI wins"
    : winner === "draw" ? "Draw"
    : thinking ? "AI is thinking…"
    : "Your move";

  const statusColor = winner === "X" ? C.max
    : winner === "O" ? C.min
    : winner === "draw" ? C.muted
    : thinking ? C.min
    : C.max;

  return (
    <div style={{
      width: "100%",
      minHeight: "100vh",
      maxWidth: 480,
      margin: "0 auto",
      aspectRatio: "9 / 16",
      background: `radial-gradient(120% 70% at 50% 0%, #ffffff 0%, ${C.bg} 60%)`,
      color: C.ink,
      fontFamily: "'Inter','ui-sans-serif',system-ui,sans-serif",
      display: "flex",
      flexDirection: "column",
      padding: "22px 18px 20px",
      boxSizing: "border-box",
      overflow: "hidden",
    }}>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{display:none}
        @keyframes popIn{from{opacity:0;transform:scale(0.6)}to{opacity:1;transform:none}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        button:active{transform:scale(0.96)}
      `}</style>

      {/* ── Header ── */}
      <div style={{ textAlign: "center", marginBottom: 16, flexShrink: 0 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontSize: 10, letterSpacing: "0.16em", color: C.muted,
          textTransform: "uppercase", fontWeight: 700, marginBottom: 6,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: C.max, display: "inline-block" }} />
          Game Tree Search
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: C.min, display: "inline-block" }} />
        </div>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, letterSpacing: "-0.8px", lineHeight: 1.05 }}>
          <span style={{ color: C.max }}>Mini</span><span style={{ color: C.min }}>Max</span>
        </h1>
        <p style={{ margin: "5px 0 0", fontSize: 11.5, color: C.muted, lineHeight: 1.5 }}>
          You're X — play against a perfect AI
        </p>
      </div>

      {/* ── Status ── */}
      <div style={{
        textAlign: "center", marginBottom: 14, flexShrink: 0,
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: winner ? (winner==="draw" ? C.panelEdge : (winner==="X" ? C.maxBg : C.minBg)) : (thinking ? C.minBg : C.maxBg),
          border: `1px solid ${winner ? (winner==="draw" ? C.border : (winner==="X" ? C.max : C.min)) + "33" : (thinking ? C.min : C.max) + "33"}`,
          borderRadius: 20, padding: "6px 16px",
          fontSize: 12.5, fontWeight: 700, color: statusColor,
        }}>
          {thinking && (
            <span style={{
              width: 6, height: 6, borderRadius: "50%", background: C.min,
              display: "inline-block", animation: "fadeUp 0.6s ease-in-out infinite alternate",
            }} />
          )}
          {statusText}
        </div>
      </div>

      {/* ── Board ── */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 18, flexShrink: 0 }}>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6,
          background: C.border, padding: 6, borderRadius: 16,
          width: "100%", maxWidth: 280,
          boxShadow: "0 1px 2px rgba(20,20,30,0.04), 0 8px 24px rgba(20,20,30,0.06)",
        }}>
          {board.map((v, i) => {
            const isLastAI = i === lastAIMove;
            return (
              <button key={i}
                onClick={() => handleMove(i)}
                disabled={!!v || !!winner || !playerTurn}
                style={{
                  aspectRatio: "1 / 1",
                  background: C.panel,
                  border: isLastAI ? `2px solid ${C.min}55` : "1px solid transparent",
                  borderRadius: 11,
                  fontSize: 34, fontWeight: 800,
                  color: v === "X" ? C.max : v === "O" ? C.min : "transparent",
                  cursor: v || winner || !playerTurn ? "default" : "pointer",
                  animation: v ? "popIn 0.18s ease" : undefined,
                }}>
                {v}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Move history strip ── */}
      <div style={{
        background: C.panel, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: "10px 14px", marginBottom: 14, flexShrink: 0,
        boxShadow: "0 1px 2px rgba(20,20,30,0.03)",
      }}>
        <div style={{ fontSize: 9.5, fontWeight: 700, color: C.faint, letterSpacing: "0.08em",
          textTransform: "uppercase", marginBottom: 7 }}>Move history</div>
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", minHeight: 22 }}>
          {history.length === 0 && (
            <span style={{ fontSize: 11, color: C.faint }}>Make a move to begin</span>
          )}
          {history.map((h, i) => (
            <span key={i} style={{
              background: h.player === "X" ? C.maxBg : C.minBg,
              border: `1px solid ${h.player === "X" ? C.max : C.min}33`,
              color: h.player === "X" ? C.max : C.min,
              borderRadius: 6, padding: "2px 8px",
              fontSize: 11, fontWeight: 700, fontFamily: "monospace",
            }}>{h.player}{i+1}</span>
          ))}
        </div>
      </div>

      {/* spacer */}
      <div style={{ flex: 1 }} />

      {/* ── How it decides ── */}
      <div style={{
        background: C.panel, border: `1px solid ${C.border}`,
        borderRadius: 14, padding: "14px 16px", marginBottom: 14, flexShrink: 0,
        boxShadow: "0 1px 2px rgba(20,20,30,0.03)",
      }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: C.ink, marginBottom: 8 }}>
          How the AI decides
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          <Row dot={C.max} text={<>
            <b style={{ color: C.max }}>MAX</b> (You, X) always picks the move with the <i>highest</i> eventual score.
          </>} />
          <Row dot={C.min} text={<>
            <b style={{ color: C.min }}>MIN</b> (AI, O) always picks the move with the <i>lowest</i> eventual score.
          </>} />
          <Row dot={C.best} text={<>
            Every possible future is simulated — the AI never loses with perfect play.
          </>} />
        </div>
      </div>

      {/* ── Reset ── */}
      <button onClick={reset} style={{
        width: "100%", padding: "12px 0", borderRadius: 12,
        border: `1px solid ${C.border}`, background: C.panel,
        color: C.ink, fontSize: 13, fontWeight: 700, cursor: "pointer",
        flexShrink: 0, boxShadow: "0 1px 2px rgba(20,20,30,0.03)",
      }}>
        New game
      </button>
    </div>
 );
}

function Row({ dot, text }) {
  return (
    <div style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot, marginTop: 5, flexShrink: 0 }} />
      <span style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.55 }}>{text}</span>
    </div>
  );
}