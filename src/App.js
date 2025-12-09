import React, { useState, useEffect, useRef } from "react";
import "./App.css";



const DEFAULT_TIMER = 30;

function calculateWinner(board) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6],
  ];
  for (let [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

export default function App() {
  const [board, setBoard] = useState(() => JSON.parse(localStorage.getItem("board")) || Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(() => JSON.parse(localStorage.getItem("isXNext")) ?? true);
  const [scores, setScores] = useState(() => JSON.parse(localStorage.getItem("scores")) || { X: 0, O: 0, Draw: 0 });
  const [isDark, setIsDark] = useState(() => JSON.parse(localStorage.getItem("isDark")) || false);
  const [timeLeft, setTimeLeft] = useState(() => JSON.parse(localStorage.getItem("timeLeft")) || DEFAULT_TIMER);
  const [winner, setWinner] = useState(null);

  const timerRef = useRef(null);

  // keep localStorage in sync
  useEffect(() => localStorage.setItem("board", JSON.stringify(board)), [board]);
  useEffect(() => localStorage.setItem("isXNext", JSON.stringify(isXNext)), [isXNext]);
  useEffect(() => localStorage.setItem("scores", JSON.stringify(scores)), [scores]);
  useEffect(() => localStorage.setItem("isDark", JSON.stringify(isDark)), [isDark]);
  useEffect(() => localStorage.setItem("timeLeft", JSON.stringify(timeLeft)), [timeLeft]);

  // apply body class for dark mode
  useEffect(() => {
    document.body.classList.toggle("dark-mode", isDark);
  }, [isDark]);

  // compute winner whenever board changes
  useEffect(() => {
    const w = calculateWinner(board);
    if (w) {
      setWinner(w);
      // update score after slight delay so UI updates nicely
      setScores(prev => ({ ...prev, [w]: prev[w] + 1 }));
    } else if (board.every(Boolean)) {
      setWinner("Draw");
      setScores(prev => ({ ...prev, Draw: prev.Draw + 1 }));
    } else {
      setWinner(null);
    }
  }, [board]);

  // Timer: start/stop based on turn or winner
  useEffect(() => {
    // clear old timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // If there's a winner, stop timer
    if (winner) {
      setTimeLeft(DEFAULT_TIMER);
      return;
    }

    // start new timer for each turn
    setTimeLeft(DEFAULT_TIMER);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // time ran out -> auto switch turn and reset timer
          setIsXNext(prevTurn => !prevTurn);
          return DEFAULT_TIMER;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    // we intentionally depend on isXNext and winner
  }, [isXNext, winner]);

  function handleClick(i) {
    if (board[i] || winner) return;
    const newBoard = [...board];
    newBoard[i] = isXNext ? "X" : "O";
    setBoard(newBoard);
    setIsXNext(!isXNext);
  }

  function restartRound() {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setTimeLeft(DEFAULT_TIMER);
    setIsXNext(true);
  }

  function resetScores() {
    setScores({ X: 0, O: 0, Draw: 0 });
    localStorage.removeItem("scores");
  }

  function toggleTheme() {
    setIsDark(prev => !prev);
  }

  return (
    <div className="container">
      {/* Top Row */}
      <div className="top-row">
       <h1
  className="title"
  style={{
    background: "linear-gradient(90deg, #0048ff, #00b4ff)",
    WebkitBackgroundClip: "text",
    color: "transparent",
    fontWeight: "700",
    fontSize: "32px",
    letterSpacing: "1px",
  }}
>
   Tic-Tac-Toe Pro 
</h1>

        <button className="theme-btn" onClick={toggleTheme}>
          {isDark ? "🌞 Light" : "🌙 Dark"}
        </button>
      </div>

      {/* Scoreboard + Timer */}
      <div className="meta-row">
        <div className="scoreboard">
          <div className="score x">X Wins: {scores.X}</div>
          <div className="score o">O Wins: {scores.O}</div>
          <div className="score d">Draws: {scores.Draw}</div>
        </div>

        <div id="timer" className="timer">
          ⏳ {timeLeft}s
        </div>
      </div>

      {/* Status */}
      <div className="status">
        {winner
          ? winner === "Draw"
            ? "🤝 It's a Draw!"
            : `🎉 Winner: ${winner}!`
          : `Next: ${isXNext ? "X" : "O"}`}
      </div>

      {/* Board */}
      <div className="board" role="grid" aria-label="tic tac toe board">
        {board.map((val, i) => (
          <button
            key={i}
            className={`square ${val === "X" ? "x" : val === "O" ? "o" : ""}`}
            onClick={() => handleClick(i)}
            aria-label={`square ${i}`}
          >
            {val}
          </button>
        ))}
      </div>

      {/* Buttons */}
      <div className="btn-group">
        <button className="btn restart" onClick={restartRound}>Restart Round</button>
        <button className="btn reset" onClick={resetScores}>Reset Scores</button>
      </div>

      {/* Winner message */}
      {winner && (
        <div className="winner">
          {winner === "Draw" ? "Match Drawn!" : `Winner: ${winner}`}
        </div>
      )}
    </div>
  );
}
