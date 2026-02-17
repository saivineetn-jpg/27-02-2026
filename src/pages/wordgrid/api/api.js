import { httpJson } from "./http";

import * as offlineApi from "./offline_api";

const API_ROOT = "/api/wordgrid";

const OFFLINE_MODE = true;

function pick(fnName, onlineImpl) {
  if (OFFLINE_MODE && typeof offlineApi?.[fnName] === "function") return offlineApi[fnName];
  return onlineImpl;
}

export const createSession = pick(
  "createSession",
  async function createSession({
  rider_id,
  which_app,
  event_id,
  department_id = null,
}) {
  const body = { rider_id, which_app, event_id, department_id };
  return httpJson(`${API_ROOT}/session/start`, {
    method: "POST",
    body,
  });
  }
);

export const getSession = pick(
  "getSession",
  async function getSession(sessionId) {
    return httpJson(`${API_ROOT}/sessions/${sessionId}`, { method: "GET" });
  }
);

export const getSessionPuzzle = pick(
  "getSessionPuzzle",
  async function getSessionPuzzle(sessionId) {
    return httpJson(`${API_ROOT}/sessions/${sessionId}/puzzle`, { method: "GET" });
  }
);

export const submitMove = pick(
  "submitMove",
  async function submitMove(sessionId, { path }) {
    return httpJson(`${API_ROOT}/sessions/${sessionId}/moves`, {
      method: "POST",
      body: { path },
    });
  }
);

export const finishSession = pick(
  "finishSession",
  async function finishSession(sessionId) {
    return httpJson(`${API_ROOT}/sessions/${sessionId}/finish`, {
      method: "POST",
      body: {},
    });
  }
);

export const retrySession = pick(
  "retrySession",
  async function retrySession(sessionId) {
    return httpJson(`${API_ROOT}/sessions/${sessionId}/retry`, {
      method: "POST",
      body: {},
    });
  }
);

export const getBestScore = pick(
  "getBestScore",
  async function getBestScore({ rider_id, which_app }) {
    const params = new URLSearchParams({ rider_id, which_app });
    return httpJson(`${API_ROOT}/best-score?${params.toString()}`, { method: "GET" });
  }
);

export const getHome = pick(
  "getHome",
  async function getHome({ rider_id, which_app }) {
    const params = new URLSearchParams({ rider_id, which_app });
    return httpJson(`${API_ROOT}/home?${params.toString()}`, { method: "GET" });
  }
);

