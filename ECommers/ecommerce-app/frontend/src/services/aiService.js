import api from './api';

export const aiService = {
  getProductRecommendations: () => api.get('/ai/recommendations'),
  analyzeProductSentiment: (review) => api.post('/ai/analyze-sentiment', review, { headers: { 'Content-Type': 'application/json' } }),
  // ...other AI endpoints
};
