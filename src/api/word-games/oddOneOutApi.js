import { oddOneOutApi } from './index'

// Start game - for registered users
export const startGame = async (payload) => {
  try {
    console.log('🎮 Calling start-game API with:', payload);
    const response = await oddOneOutApi.postJson('/start-game/', payload);
    console.log('✅ Start game response:', response);
    return response;
  } catch (error) {
    console.error('❌ Start game error:', error.message);
    throw { error: error.message };
  }
};

// Fetch questions
export const fetchQuestions = async (riderId) => {
  try {
    console.log('📝 Calling fetch-questions API with rider_id:', riderId);
    const response = await oddOneOutApi.postJson('/fetch-questions/', {
      rider_id: riderId,
    });
    console.log('✅ Fetch questions response:', response);
    return response;
  } catch (error) {
    console.error('❌ Fetch questions error:', error.message);
    throw { error: error.message };
  }
};

// Validate answer (real-time)
export const validateAnswer = async (payload) => {
  try {
    const response = await oddOneOutApi.postJson('/validate-answer/', payload);
    return response;
  } catch (error) {
    throw { error: error.message };
  }
};

// Submit set answers
export const submitSet = async (payload) => {
  try {
    const response = await oddOneOutApi.postJson('/submit-set/', payload);
    return response;
  } catch (error) {
    throw { error: error.message };
  }
};

export default {
  startGame,
  fetchQuestions,
  validateAnswer,
  submitSet,
};
