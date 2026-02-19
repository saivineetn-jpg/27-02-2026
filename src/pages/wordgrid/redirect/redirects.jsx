import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSession, retrySession } from "./api/api";

export function useWordGridLogic() {
  const navigate = useNavigate();

  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeLevel, setActiveLevel] = useState(null);
  const [lastError, setLastError] = useState(null);
  const [starting, setStarting] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const sid = localStorage.getItem("wordgrid_activeSessionId");
    const level = localStorage.getItem("wordgrid_activeLevel");
    if (sid) setActiveSessionId(Number(sid));
    if (level) setActiveLevel(Number(level));
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (activeSessionId)
      localStorage.setItem("wordgrid_activeSessionId", activeSessionId);
    else localStorage.removeItem("wordgrid_activeSessionId");

    if (activeLevel)
      localStorage.setItem("wordgrid_activeLevel", activeLevel);
    else localStorage.removeItem("wordgrid_activeLevel");
  }, [activeSessionId, activeLevel]);

  // Identity config
  const identity = useMemo(() => {
    return {
      rider_id: import.meta.env.VITE_RIDER_ID,
      which_app: import.meta.env.VITE_WHICH_APP,
      event_id: import.meta.env.VITE_EVENT_ID,
      department_id: import.meta.env.VITE_DEPARTMENT_ID || null,
    };
  }, []);

  const identityError = useMemo(() => {
    if (!identity.rider_id) return "Missing VITE_RIDER_ID";
    if (!identity.which_app) return "Missing VITE_WHICH_APP";
    if (!identity.event_id) return "Missing VITE_EVENT_ID";
    return null;
  }, [identity]);

  // Start session
  const startSession = async () => {
    try {
      setLastError(null);

      if (identityError) {
        setLastError(identityError);
        return;
      }

      setStarting(true);

      const session = await createSession(identity);

      setActiveSessionId(session.id);
      setActiveLevel(session.level);

      navigate("/wordgames/word_grid_game");
    } catch (e) {
      setLastError(e?.message || "Failed to start session");
    } finally {
      setStarting(false);
    }
  };

  // Restart session
  const restartSession = async () => {
    if (!activeSessionId) return;

    try {
      const session = await retrySession(activeSessionId);

      setActiveSessionId(session.id);
      setActiveLevel(session.level);

      navigate("/wordgames/word_grid_game");
    } catch (e) {
      setLastError(e?.message || "Failed to restart session");
    }
  };

  return {
    activeSessionId,
    activeLevel,
    lastError,
    identity,
    startSession,
    restartSession,
    navigate,
  };
}
