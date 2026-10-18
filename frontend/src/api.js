import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({ baseURL: API_URL });

// Retourne le token seulement s'il est lisible et non expiré, sinon le supprime
function tokenValide() {
  const t = localStorage.getItem('token');
  if (!t) return null;
  try {
    const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (p.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }
    return t;
  } catch {
    localStorage.removeItem('token');
    return null;
  }
}

api.interceptors.request.use((cfg) => {
  const t = tokenValide();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Si le serveur refuse le token (secret changé...), on l'oublie et on retente une fois sans lui
api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && localStorage.getItem('token') && !e.config.dejaRetente) {
      localStorage.removeItem('token');
      e.config.dejaRetente = true;
      delete e.config.headers.Authorization;
      return api.request(e.config);
    }
    return Promise.reject(e);
  }
);

export const msgErreur = (e) =>
  e?.response?.data?.message || (e?.response ? `Erreur ${e.response.status}` : 'Serveur injoignable');

export const CENTRE = { lat: 12.5681, lon: -16.2719 }; // Ziguinchor

export default api;