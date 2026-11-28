import { Component, useEffect, useState } from 'react';
import './retour.css';

/** Bandeau affiché quand le serveur (hébergement gratuit) met du temps à répondre. */
export function BandeauServeur() {
  const [lent, setLent] = useState(false);
  useEffect(() => {
    const h = (e) => setLent(!!e.detail);
    window.addEventListener('api-lent', h);
    return () => window.removeEventListener('api-lent', h);
  }, []);
  if (!lent) return null;
  return (
    <div className="bandeau-serveur" role="status">
      Le serveur (hébergement gratuit) se réveille : patientez, cela peut prendre jusqu'à une minute.
    </div>
  );
}

/** Message temporaire en bas d'écran, avec une action facultative. */
export function Toast({ toast, onFermer }) {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onFermer, 9000);
    return () => clearTimeout(t);
  }, [toast, onFermer]);
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type === 'err' ? 'toast-err' : 'toast-ok'}`} role="status">
      <span>{toast.texte}</span>
      {toast.action && <button type="button" onClick={() => { toast.action.onClick(); onFermer(); }}>{toast.action.label}</button>}
      <button type="button" className="toast-x" aria-label="Fermer" onClick={onFermer}>×</button>
    </div>
  );
}

/** Évite la page blanche : une erreur d'affichage est remplacée par un message et un retour à l'accueil. */
export class ErreurPage extends Component {
  constructor(props) {
    super(props);
    this.state = { erreur: null };
  }

  static getDerivedStateFromError(erreur) {
    return { erreur };
  }

  componentDidCatch(erreur, info) {
    console.error(erreur, info);
  }

  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div className="carte">
        <h1>Une erreur est survenue</h1>
        <p>Cette page n'a pas pu s'afficher. Vous pouvez retourner à l'accueil ou recharger la page.</p>
        <button type="button" onClick={() => { window.location.href = '/'; }}>Retour à l'accueil</button>
        <button type="button" className="sec" onClick={() => window.location.reload()}>Recharger</button>
      </div>
    );
  }
}
