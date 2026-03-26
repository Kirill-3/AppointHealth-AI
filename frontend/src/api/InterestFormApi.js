import api from './index'; // your existing axios instance

export const submitInterestForm = (data) => api.post('/interestForm/', data);