import { requestJson } from './http';

export const gameApi = {
  getHome({ riderId } = {}) {
    const qs = riderId ? `?rider_id=${encodeURIComponent(riderId)}` : '';
    return requestJson(`/api/game/home${qs}`);
  },

  upsertIdentity({ riderId, whichApp, eventId, departmentId, username, mobileNumber, email }) {
    return requestJson('/api/game/identity', {
      method: 'POST',
      body: {
        rider_id: riderId,
        which_app: whichApp,
        event_id: eventId,
        department_id: departmentId,
        username,
        mobile_number: mobileNumber,
        email,
      },
    });
  },

  listTopics() {
    return requestJson('/api/game/topics');
  },

  selectTopic({ riderId, topicCode }) {
    return requestJson('/api/game/topics/select', {
      method: 'POST',
      body: {
        rider_id: riderId,
        topic_code: topicCode,
      },
    });
  },

  startSession({ riderId, difficulty }) {
    return requestJson('/api/game/session/start', {
      method: 'POST',
      body: {
        rider_id: riderId,
        difficulty,
      },
    });
  },

  getNextQuestion({ sessionId }) {
    return requestJson(`/api/game/sessions/${sessionId}/question/next`);
  },

  submitAnswer({ sessionId, sessionQuestionId, optionId = null, timeTakenMs }) {
    return requestJson('/api/game/answer', {
      method: 'POST',
      body: {
        session_id: sessionId,
        session_question_id: sessionQuestionId,
        option_id: optionId,
        time_taken_ms: timeTakenMs,
      },
    });
  },

  endSession({ sessionId, endReason }) {
    return requestJson('/api/game/session/end', {
      method: 'POST',
      body: {
        session_id: sessionId,
        end_reason: endReason,
      },
    });
  },

  getLeaderboardTop(limit = 10) {
    return requestJson(`/api/game/leaderboard/top/${limit}`);
  },
};
