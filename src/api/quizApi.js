import { httpForm, httpJson } from './http.js'

export function apiQuizLogin({ mobile, whichapp = '1' }) {
  return httpJson('/api/quiz_standardization/accounts/login/', {
    method: 'POST',
    body: { mobile, whichapp },
  })
}

export function apiMyTournaments({ participant_id }) {
  return httpJson('/api/quiz_standardization/participate/my-tournaments/', {
    method: 'POST',
    body: { participant_id },
  })
}

export function apiRoundQuestions({ round_id }) {
  return httpJson('/api/quiz_standardization/participate/round/questions/', {
    method: 'POST',
    body: { round_id },
  })
}

export function apiSubmitAnswers(payload) {
  return httpJson('/api/quiz_standardization/participate/submit/', {
    method: 'POST',
    body: payload,
  })
}

export function apiListTournaments() {
  return httpJson('/api/quiz_standardization/league/tournaments/', {
    method: 'GET',
  })
}

export function apiListTournamentsWithSignal({ signal } = {}) {
  return httpJson('/api/quiz_standardization/league/tournaments/', {
    method: 'GET',
    signal,
  })
}

export function apiListGames() {
  return httpJson('/api/quiz_standardization/game_master/games/', {
    method: 'GET',
  })
}

export function apiSetupGameRound(payload) {
  return httpJson('/api/quiz_standardization/league/setup-game-round/', {
    method: 'POST',
    body: payload,
  })
}

export function apiCreateFullTournament(payload) {
  return httpJson('/api/quiz_standardization/league/create-full-tournament/', {
    method: 'POST',
    body: payload,
  })
}

export function apiListQuestions() {
  return httpJson('/api/quiz_standardization/questions/questions/', {
    method: 'GET',
  })
}

export function apiCreateQuestion(payload) {
  return httpJson('/api/quiz_standardization/questions/create-question/', {
    method: 'POST',
    body: payload,
  })
}

export function apiUpdateQuestion({ id, payload }) {
  return httpJson(`/api/quiz_standardization/questions/update-question/${id}/`, {
    method: 'PUT',
    body: payload,
  })
}

export function apiDeleteQuestion({ id }) {
  return httpJson(`/api/quiz_standardization/questions/delete-question/${id}/`, {
    method: 'DELETE',
  })
}

export function apiListParticipants() {
  return httpJson('/api/quiz_standardization/participate/all/', {
    method: 'GET',
  })
}

export function apiListParticipantsWithSignal({ signal } = {}) {
  return httpJson('/api/quiz_standardization/participate/all/', {
    method: 'GET',
    signal,
  })
}

export function apiCreateParticipant(payload) {
  return httpJson('/api/quiz_standardization/participate/create/', {
    method: 'POST',
    body: payload,
  })
}

export function apiUpdateParticipant({ id, payload }) {
  return httpJson(`/api/quiz_standardization/participate/update/${id}/`, {
    method: 'PUT',
    body: payload,
  })
}

export function apiDeleteParticipant({ id }) {
  return httpJson(`/api/quiz_standardization/participate/delete/${id}/`, {
    method: 'DELETE',
  })
}

export function apiCreateOrganisation({ formData }) {
  return httpForm('/api/quiz_standardization/organization/create/', {
    method: 'POST',
    formData,
  })
}
