import api from './api.js';

export const surveyService = {
  async list() {
    const { data } = await api.get('/surveys');
    return data.data;
  },
  async get(id) {
    const { data } = await api.get(`/surveys/${id}`);
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/surveys', payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/surveys/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await api.delete(`/surveys/${id}`);
    return data.data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/surveys/${id}/status`, { status });
    return data.data;
  },
  async stats(id) {
    const { data } = await api.get(`/surveys/${id}/stats`);
    return data.data;
  },
};

export default surveyService;
