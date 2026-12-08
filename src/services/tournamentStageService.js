import api from './api'

const BASE = '/tournament-stages'
const tournamentStageService = {
  getSettings: (season) => api.get(`${BASE}/settings`, { params: { season } }).then(r => r.data),
  saveSettings: (payload) => api.put(`${BASE}/settings`, payload).then(r => r.data),
  getGroups: (season) => api.get(`${BASE}/groups`, { params: { season } }).then(r => r.data),
  createGroup: (payload) => api.post(`${BASE}/groups`, payload).then(r => r.data),
  deleteGroup: (id) => api.delete(`${BASE}/groups/${id}`),
  getTeams: (groupId) => api.get(`${BASE}/groups/${groupId}/teams`).then(r => r.data),
  getGroupMatches: (groupId) => api.get(`${BASE}/groups/${groupId}/matches`).then(r => r.data),
  createGroupMatch: (groupId, payload) => api.post(`${BASE}/groups/${groupId}/matches`, payload).then(r => r.data),
  updateGroupMatch: (id, payload) => api.put(`${BASE}/matches/${id}`, payload).then(r => r.data),
  deleteGroupMatch: (id) => api.delete(`${BASE}/matches/${id}`),
  addTeam: (groupId, payload) => api.post(`${BASE}/groups/${groupId}/teams`, payload).then(r => r.data),
  updateTeam: (id, payload) => api.put(`${BASE}/teams/${id}`, payload).then(r => r.data),
  deleteTeam: (id) => api.delete(`${BASE}/teams/${id}`),
  getKnockoutMatches: (season) => api.get(`${BASE}/knockout/matches`, { params: { season } }).then(r => r.data),
  createKnockoutMatch: (payload) => api.post(`${BASE}/knockout/matches`, payload).then(r => r.data),
  updateKnockoutMatch: (id, payload) => api.put(`${BASE}/knockout/matches/${id}`, payload).then(r => r.data),
  deleteKnockoutMatch: (id) => api.delete(`${BASE}/knockout/matches/${id}`),
}
export default tournamentStageService
