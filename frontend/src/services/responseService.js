import api from './api.js';

export const responseService = {
  async submit(payload) {
    const { data } = await api.post('/responses', payload);
    return data.data;
  },
  async listMine() {
    const { data } = await api.get('/responses');
    return data.data;
  },
  async listForSurvey(surveyId) {
    const { data } = await api.get(`/responses/${surveyId}`);
    return data.data;
  },
};

export default responseService;
