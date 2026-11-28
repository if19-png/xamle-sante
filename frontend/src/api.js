import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Délai large : l'hébergement gratuit met le serveur en veille, le premier appel peut durer ~1 minute.
const api = axios.create({ baseURL: API_URL, timeout: 70000 });

const emettre = (nom, detail) => window.dispatchEvent(new CustomEvent(nom, { detail }));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Bandeau « le serveur se réveille » : affiché si une requête dure plus de 4 secondes ---
let enCours = 0;
let minuteur = null;
function debut() {
  enCours += 1;
  if (!minuteur) minuteur = setTimeout(() => emettre('api-lent', true), 4000);
}
function fin() {
  enCours = Math.max(0, enCours - 1);
  if (enCours === 0) {
    clearTimeout(minuteur);
    minuteur = null;
    emettre('api-lent', false);
  }
}

// Un jeton expiré ou mal formé est ignoré (et supprimé) avant l'envoi.
function tokenValide(t) {
  try {
    const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

<<<<<<< HEAD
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
=======
api.interceptors.request.use((cfg) => {
  debut();
  const t = localStorage.getItem('token');
  if (t && tokenValide(t)) {
    cfg.headers.Authorization = `Bearer ${t}`;
  } else if (t) {
    localStorage.removeItem('token');
  }
  return cfg;
});

api.interceptors.response.use(
  (r) => {
    fin();
    return r;
  },
  async (e) => {
    fin();
    const cfg = e.config;
    if (!cfg) return Promise.reject(e);

    // 401 : le jeton est refusé. On le supprime et on réessaie UNE fois sans lui :
    // les pages publiques (SOS, annuaire, établissements, campagnes) continuent de fonctionner.
    if (e.response?.status === 401 && !cfg._retry401 && cfg.headers?.Authorization) {
      cfg._retry401 = true;
      localStorage.removeItem('token');
      delete cfg.headers.Authorization;
      try {
        return await api(cfg);
      } catch (e2) {
        // Toujours 401 : la page demandée est privée -> on demande de se reconnecter.
        if (e2.response?.status === 401 && !String(cfg.url).includes('/api/auth/')) emettre('session-expiree');
        return Promise.reject(e2);
      }
    }

    // Pas de réponse du tout (serveur en veille, coupure réseau) : une nouvelle tentative pour les lectures.
    if (!e.response && !cfg._retryReseau && (cfg.method || 'get').toLowerCase() === 'get') {
      cfg._retryReseau = true;
      await pause(3000);
      return api(cfg);
>>>>>>> main
    }
    return Promise.reject(e);
  }
);

<<<<<<< HEAD
export const msgErreur = (e) =>
  e?.response?.data?.message || (e?.response ? `Erreur ${e.response.status}` : 'Serveur injoignable');
=======
// Message lisible pour l'utilisateur, jamais de détail technique.
// (Les mots « Erreur » et « injoignable » sont utilisés par les pages pour colorer le message en rouge.)
export const msgErreur = (e) => {
  const r = e?.response;
  if (!r) {
    return e?.code === 'ECONNABORTED'
      ? 'Serveur injoignable : il met trop de temps à répondre. Réessayez dans un instant.'
      : 'Serveur injoignable. Il est peut-être en train de se réveiller (hébergement gratuit) : patientez une minute puis réessayez.';
  }
  const m = r.data?.message;
  if (typeof m === 'string' && m && r.status < 500) return m;
  switch (r.status) {
    case 400: return 'Erreur : les informations saisies sont invalides, vérifiez le formulaire.';
    case 401: return 'Erreur : session expirée ou accès non autorisé, reconnectez-vous.';
    case 403: return "Erreur : accès refusé pour ce compte.";
    case 404: return 'Erreur : élément introuvable.';
    case 409: return "Erreur : action impossible dans l'état actuel.";
    case 429: return 'Erreur : trop de requêtes, patientez un instant.';
    default: return r.status >= 500 ? 'Erreur du serveur, réessayez dans un instant.' : `Erreur ${r.status}`;
  }
};
>>>>>>> main

export const CENTRE = { lat: 12.5681, lon: -16.2719 }; // Ziguinchor

export default api;