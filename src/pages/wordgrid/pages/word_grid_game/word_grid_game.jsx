import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./word_grid_game.module.css";
import vector from "../../assets/images/vector.png";
import pause from "../../assets/images/pause.png";
import timer from "../../assets/images/timer.png";
import { finishSession, getSession, getSessionPuzzle, submitMove } from "../../api/api";

export default function Game({ sessionId, onExit, onFinish, onRestart }) {
  const [isPaused, setIsPaused] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [haptics, setHaptics] = useState(true);

  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);

  const [isDragging, setIsDragging] = useState(false);
  const [dragPath, setDragPath] = useState([]);
  const [pending, setPending] = useState(false);
  const dragPathRef = useRef([]);
  const [invalidPulse, setInvalidPulse] = useState(false);

  const [remainingSeconds, setRemainingSeconds] = useState(null);

  const gridRef = useRef(null);
  const autoFinishRef = useRef(false);
  const [gridMetrics, setGridMetrics] = useState({ cell: 44, gap: 10, pad: 14 });
  const [cellCenters, setCellCenters] = useState(() => new Map());

  const palette = useMemo(
    () => [
      "#F6A7C1",
      "#FAD7A0",
      "#A9DFBF",
      "#AED6F1",
      "#D7BDE2",
      "#F5B7B1",
      "#D5F5E3",
      "#F9E79F",
      "#D6EAF8",
      "#E8DAEF",
      "#FADBD8",
      "#D4EFDF",
    ],
    []
  );

  const BONUS_COLOR = "#D97706";

  const wordColorMap = useMemo(() => {
    const map = new Map();
    const found = session?.found_words ?? [];
    for (let i = 0; i < found.length; i++) {
      const w = String(found[i]?.word || "");
      if (!w) continue;
      if (map.has(w)) continue;
      const t = String(found[i]?.type || "target");
      if (t === "bonus") map.set(w, BONUS_COLOR);
      else map.set(w, palette[i % palette.length]);
    }
    return map;
  }, [BONUS_COLOR, palette, session?.found_words]);

  const foundCellColors = useMemo(() => {
    const map = new Map();
    for (const fw of session?.found_words ?? []) {
      const w = String(fw?.word || "");
      const color = wordColorMap.get(w);
      if (!color) continue;
      for (const step of fw.path ?? []) {
        const key = `${step.r},${step.c}`;
        const list = map.get(key) || [];
        if (!list.includes(color)) list.push(color);
        map.set(key, list);
      }
    }
    return map;
  }, [session?.found_words, wordColorMap]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    const compute = () => {
      const cellEl = el.querySelector("[data-cell]");
      const rowEl = el.querySelector(`.${styles.row}`);
      if (!cellEl) return;

      const cell = cellEl.getBoundingClientRect().width || 44;
      let gap = 10;
      if (rowEl) {
        const mb = parseFloat(window.getComputedStyle(rowEl).marginBottom || "0");
        if (Number.isFinite(mb) && mb > 0) gap = mb;
      }

      const pad = parseFloat(window.getComputedStyle(el).paddingLeft || "14") || 14;
      setGridMetrics({ cell, gap, pad });

      const gridRect = el.getBoundingClientRect();
      const nextCenters = new Map();
      for (const c of el.querySelectorAll("[data-cell]")) {
        const r = Number(c.getAttribute("data-r"));
        const col = Number(c.getAttribute("data-c"));
        if (Number.isNaN(r) || Number.isNaN(col)) continue;
        const rect = c.getBoundingClientRect();
        nextCenters.set(`${r},${col}`, {
          x: rect.left - gridRect.left + rect.width / 2,
          y: rect.top - gridRect.top + rect.height / 2,
        });
      }
      setCellCenters(nextCenters);
    };

    compute();

    const ro = new ResizeObserver(() => compute());
    ro.observe(el);
    return () => ro.disconnect();
  }, [session?.grid]);

  const foundOverlays = useMemo(() => {
    const overlays = [];
    const { cell } = gridMetrics;
    const thickness = Math.max(10, cell * 0.78);
    const opacity = 0.55;

    for (const fw of session?.found_words ?? []) {
      const word = String(fw?.word || "");
      const color = wordColorMap.get(word);
      const path = fw?.path ?? [];
      if (!color || !Array.isArray(path) || path.length < 2) continue;

      const a = path[0];
      const b = path[path.length - 1];
      if (!a || !b) continue;

      const p1 = cellCenters.get(`${a.r},${a.c}`);
      const p2 = cellCenters.get(`${b.r},${b.c}`);
      if (!p1 || !p2) continue;

      const x1 = p1.x;
      const y1 = p1.y;
      const x2 = p2.x;
      const y2 = p2.y;

      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const length = dist + cell * 0.9;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

      overlays.push({
        key: word,
        color,
        opacity,
        thickness,
        length,
        cx: (x1 + x2) / 2,
        cy: (y1 + y2) / 2,
        angle,
      });
    }

    return overlays;
  }, [cellCenters, gridMetrics, session?.found_words, wordColorMap]);

  const selectionOverlay = useMemo(() => {
    const { cell } = gridMetrics;
    const thickness = Math.max(10, cell * 0.82);

    if (!Array.isArray(dragPath) || dragPath.length === 0) return null;
    const a = dragPath[0];
    if (!a) return null;

    const p1 = cellCenters.get(`${a.r},${a.c}`);
    if (!p1) return null;
    const x1 = p1.x;
    const y1 = p1.y;

    if (dragPath.length === 1) {
      return {
        mode: 'dot',
        cx: x1,
        cy: y1,
        thickness,
      };
    }

    const b = dragPath[dragPath.length - 1];
    if (!b) return null;

    const p2 = cellCenters.get(`${b.r},${b.c}`);
    if (!p2) return null;
    const x2 = p2.x;
    const y2 = p2.y;

    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const length = dist + cell * 0.9;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    return {
      mode: 'bar',
      cx: (x1 + x2) / 2,
      cy: (y1 + y2) / 2,
      thickness,
      length,
      angle,
    };
  }, [cellCenters, dragPath, gridMetrics]);

  const selectionColor = useMemo(() => {
    const idx = (session?.found_words?.length ?? 0) % palette.length;
    return palette[idx] || "#0bb14a";
  }, [palette, session?.found_words?.length]);

  const [lastMoveType, setLastMoveType] = useState(null);
  const [lastBonusWord, setLastBonusWord] = useState(null);

  const activeSelectionColor = useMemo(() => {
    if (lastMoveType === "bonus") return BONUS_COLOR;
    return selectionColor;
  }, [BONUS_COLOR, lastMoveType, selectionColor]);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!sessionId) {
        setSession(null);
        return;
      }

      autoFinishRef.current = false;
      try {
        setError(null);
        const s = await getSession(sessionId);
        const puzzle = await getSessionPuzzle(sessionId);
        if (alive) setSession({ ...s, grid: puzzle.grid, target_words: puzzle.target_words });
      } catch (e) {
        if (alive) setError(e?.message || "Failed to load session");
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, [sessionId]);

  const foundCells = useMemo(() => new Set(foundCellColors.keys()), [foundCellColors]);

  const selectedSet = useMemo(() => {
    const set = new Set();
    for (const p of dragPath) set.add(`${p.r},${p.c}`);
    return set;
  }, [dragPath]);

  const currentWord = useMemo(() => {
    const grid = session?.grid;
    if (!grid) return "";
    return dragPath
      .map(({ r, c }) => (grid?.[r] ? grid[r][c] : ""))
      .join("")
      .toUpperCase();
  }, [dragPath, session?.grid]);

  const clearSelection = () => {
    setIsDragging(false);
    setDragPath([]);
    setLastMoveType(null);
  };

  useEffect(() => {
    dragPathRef.current = dragPath;
  }, [dragPath]);

  function clampStepDelta(v) {
    if (v === 0) return 0;
    return v > 0 ? 1 : -1;
  }

  function buildLinePath(start, end) {
    const dr0 = end.r - start.r;
    const dc0 = end.c - start.c;
    if (dr0 === 0 && dc0 === 0) return [start];

    const dr = clampStepDelta(dr0);
    const dc = clampStepDelta(dc0);

    if (Math.abs(dr0) !== 0 && Math.abs(dc0) !== 0) {
      if (Math.abs(dr0) !== Math.abs(dc0)) return null;
    }

    const steps = Math.max(Math.abs(dr0), Math.abs(dc0));
    const path = [];
    let r = start.r;
    let c = start.c;
    for (let i = 0; i <= steps; i++) {
      path.push({ r, c });
      r += dr;
      c += dc;
    }
    return path;
  }

  const handleCellPointerDown = (e, r, c) => {
    if (pending || !session || session.is_finished) return;
    e.preventDefault?.();
    setError(null);
    setIsDragging(true);
    setDragPath([{ r, c }]);

    try {
      gridRef.current?.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  const updatePathTo = (r, c) => {
    const start = dragPath[0];
    if (!start) return;

    const next = buildLinePath(start, { r, c });
    if (!next) return;

    const size = session?.grid?.length ?? 0;
    for (const p of next) {
      if (p.r < 0 || p.c < 0 || p.r >= size || p.c >= size) return;
    }

    setDragPath(next);
  };

  const handleGridPointerMove = (e) => {
    if (!isDragging) return;
    e.preventDefault?.();

    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el) return;
    const cell = el.closest?.("[data-cell]");
    if (!cell) return;
    const r = Number(cell.getAttribute("data-r"));
    const c = Number(cell.getAttribute("data-c"));
    if (Number.isNaN(r) || Number.isNaN(c)) return;
    updatePathTo(r, c);
  };

  const finalizeSelection = async () => {
    if (!sessionId || pending) {
      clearSelection();
      return;
    }

    const path = dragPathRef.current || [];
    if (!Array.isArray(path) || path.length < 2) {
      clearSelection();
      return;
    }

    const payloadPath = path.map((p) => ({ r: p.r, c: p.c }));

    try {
      setPending(true);
      const res = await submitMove(sessionId, { path: payloadPath });
      const word = String(res?.word || "");
      const moveType = String(res?.type || "target");
      setLastMoveType(moveType);
      if (moveType === "bonus" && word) setLastBonusWord(word);
      if (!word) {
        clearSelection();
        return;
      }

      setSession((prev) => {
        if (!prev) return prev;
        const found = Array.isArray(prev.found_words) ? [...prev.found_words] : [];
        if (!found.some((fw) => String(fw?.word || "") === word)) {
          found.push({
            word,
            path: payloadPath,
            type: moveType,
            found_at: new Date().toISOString(),
          });
        }

        return {
          ...prev,
          score: typeof res?.score === "number" ? res.score : prev.score,
          correct_count: typeof res?.correct_count === "number" ? res.correct_count : prev.correct_count,
          wrong_attempts: typeof res?.wrong_attempts === "number" ? res.wrong_attempts : prev.wrong_attempts,
          found_words: found,
        };
      });

      clearSelection();
    } catch {
      setInvalidPulse(true);
      setTimeout(() => {
        setInvalidPulse(false);
        setLastMoveType(null);
        clearSelection();
      }, 220);
    } finally {
      setPending(false);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    finalizeSelection();
  };

  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isDragging]);

  const handleSubmitSelected = () => {
    // validation happens on drag release
  };

  const score = session?.score ?? 0;
  const foundCount = session?.found_words?.length ?? 0;
  const foundTargetCount = useMemo(() => {
    const words = Array.isArray(session?.found_words) ? session.found_words : [];
    return words.filter((w) => String(w?.type || "target") === "target").length;
  }, [session?.found_words]);
  const targetCount = session?.target_words?.length ?? 0;

  useEffect(() => {
    if (!sessionId || !session) return;
    if (session.is_finished) return;
    if (!targetCount) return;
    if (foundTargetCount !== targetCount) return;
    if (autoFinishRef.current) return;

    autoFinishRef.current = true;
    (async () => {
      try {
        await finishSession(sessionId);
        onFinish?.();
      } catch {
        autoFinishRef.current = false;
      }
    })();
  }, [foundTargetCount, onFinish, session, sessionId, targetCount]);

  useEffect(() => {
    if (!session?.started_at || !Number.isFinite(session?.timer_seconds)) {
      setRemainingSeconds(null);
      return;
    }

    const startedMs = new Date(session.started_at).getTime();
    const total = Number(session.timer_seconds);
    if (!Number.isFinite(startedMs) || !Number.isFinite(total)) {
      setRemainingSeconds(null);
      return;
    }

    const computeRemaining = () => {
      const elapsed = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
      return Math.max(0, total - elapsed);
    };

    setRemainingSeconds(computeRemaining());
    if (isPaused || session.is_finished) return;

    const t = setInterval(() => {
      setRemainingSeconds(computeRemaining());
    }, 250);

    return () => clearInterval(t);
  }, [isPaused, session?.is_finished, session?.started_at, session?.timer_seconds]);

  useEffect(() => {
    if (remainingSeconds === 0 && sessionId && session && !session.is_finished) {
      (async () => {
        try {
          await finishSession(sessionId);
          onFinish?.();
        } catch {
          // ignore
        }
      })();
    }
  }, [remainingSeconds, onFinish, session, sessionId]);

  const timerText = useMemo(() => {
    const seconds = remainingSeconds ?? session?.timer_seconds ?? 0;
    const mm = String(Math.floor(seconds / 60)).padStart(1, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [remainingSeconds, session?.timer_seconds]);

  const handleRestart = () => {
    setIsPaused(false);
    clearSelection();
    onRestart?.();
  };

  const handleFinish = () => {
    if (!sessionId) return;
    (async () => {
      try {
        setError(null);
        await finishSession(sessionId);
        onFinish?.();
      } catch (e) {
        setError(e?.message || "Failed to finish session");
      }
    })();
  };

  return (
    <div className={styles.container}>
      {error ? <div style={{ padding: 10, color: "#b42318" }}>{error}</div> : null}
      {/* Header */}
      <div className={styles.header}>
        <button className={styles.iconBtn} onClick={() => setIsPaused(true)}>
          <img src={pause} alt="pause" />
        </button>

        <div className={styles.timer}>
          <img src={timer} alt="timer" />
          <span>{timerText}</span>
        </div>

        <button className={styles.iconBtn}>
          <img src={vector} alt="vector" />
        </button>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        <div>
          <span className={styles.label}>Score</span>
          <h3>{Number(score || 0).toFixed(2)}</h3>
          <div className={styles.label} style={{ marginTop: 6 }}>
            Level: {Number(session?.level || 0) || "-"}
          </div>
        </div>

        <div className={styles.combo}>COMBO x3</div>

        <div>
          <span className={styles.label}>Words</span>
          <h3>
            {foundTargetCount}/{targetCount}
          </h3>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.mainCol}>
          <div
            className={styles.grid}
            ref={gridRef}
            onPointerMove={handleGridPointerMove}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className={styles.overlayLayer} aria-hidden>
              {foundOverlays.map((o) => (
                <div
                  key={o.key}
                  className={styles.wordOverlay}
                  style={{
                    left: o.cx,
                    top: o.cy,
                    width: o.length,
                    height: o.thickness,
                    backgroundColor: o.color,
                    opacity: o.opacity,
                    borderRadius: o.thickness / 2,
                    transform: `translate(-50%, -50%) rotate(${o.angle}deg)`,
                  }}
                />
              ))}
            </div>

            {selectionOverlay ? (
              <div className={styles.selectionLayer} aria-hidden>
                {selectionOverlay.mode === 'dot' ? (
                  <div
                    className={`${styles.selectionOverlay} ${styles.selectionDot} ${invalidPulse ? styles.selectionInvalid : ""}`}
                    style={{
                      left: selectionOverlay.cx,
                      top: selectionOverlay.cy,
                      width: selectionOverlay.thickness,
                      height: selectionOverlay.thickness,
                      backgroundColor: activeSelectionColor,
                      opacity: 0.3,
                      borderRadius: selectionOverlay.thickness / 2,
                    }}
                  />
                ) : (
                  <div
                    className={`${styles.selectionOverlay} ${styles.selectionBar} ${invalidPulse ? styles.selectionInvalid : ""}`}
                    style={{
                      left: selectionOverlay.cx,
                      top: selectionOverlay.cy,
                      width: selectionOverlay.length,
                      height: selectionOverlay.thickness,
                      backgroundColor: activeSelectionColor,
                      opacity: 0.3,
                      borderRadius: selectionOverlay.thickness / 2,
                      ['--sel-rot']: `${selectionOverlay.angle}deg`,
                    }}
                  />
                )}
              </div>
            ) : null}

            {(session?.grid ?? []).map((row, i) => (
              <div key={i} className={styles.row}>
                {row.map((cell, j) => {
                  const key = `${i},${j}`;
                  const isFound = foundCells.has(key);
                  return (
                    <div
                      key={j}
                      data-cell
                      data-r={i}
                      data-c={j}
                      className={`${styles.cell} ${isFound ? styles.cellFound : ""}`}
                      onPointerDown={(e) => handleCellPointerDown(e, i, j)}
                    >
                      {cell}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {lastBonusWord ? (
            <div className={styles.bonusCard}>
              <div className={styles.bonusLabel}>Bonus Word</div>
              <div className={styles.bonusWord}>★ {String(lastBonusWord || "").toUpperCase()} ★</div>
            </div>
          ) : null}

        </div>
      </div>

      {isPaused ? (
        <div className={styles.pauseOverlay} onClick={() => setIsPaused(false)}>
          <div className={styles.pauseModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.pauseIcon}>⏸</div>
            <div className={styles.pauseTitle}>Game Paused</div>

            <button className={styles.primaryBtn} onClick={() => setIsPaused(false)}>
              <span className={styles.btnIcon}>▶</span>
              Resume Game
            </button>

            <button className={styles.secondaryActionBtn} onClick={handleRestart}>
              <span className={styles.btnIcon}>⟳</span>
              Restart Round
            </button>

            <button
              className={styles.secondaryActionBtn}
              onClick={() => {
                setIsPaused(false);
                onExit?.();
              }}
            >
              <span className={styles.btnIcon}>⌂</span>
              Exit to Home
            </button>

            <div className={styles.toggleRow}>
              <div className={styles.toggleLeft}>
                <span className={styles.toggleGlyph}>?</span>
                <span>Sound Effects</span>
              </div>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>

            <div className={styles.toggleRow}>
              <div className={styles.toggleLeft}>
                <span className={styles.toggleGlyph}>📱</span>
                <span>Haptic Feedback</span>
              </div>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={haptics}
                  onChange={(e) => setHaptics(e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
