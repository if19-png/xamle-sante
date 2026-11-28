import { useEffect, useState } from 'react';
import api, { msgErreur } from '../api';
import { Toast } from '../Retour';

const LIBELLES = { DEMANDE: 'Demandé', CONFIRME: 'Confirmé', ANNULE: 'Annulé', TERMINE: 'Terminé' };

export default function EspacePatient() {
  const [rdvs, setRdvs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [toast, setToast] = useState(null);
  const charger = () => api.get('/api/patient/rendez-vous')
    .then((r) => setRdvs(r.data))
    .catch((e) => setToast({ type: 'err', texte: msgErreur(e) }))
    .finally(() => setChargement(false));
  useEffect(() => { charger(); }, []);

  const payer = async (id) => {
    try {
      await api.post(`/api/patient/paiements/${id}/payer`);
      setToast({ type: 'ok', texte: 'Paiement Wave (sandbox simulé) réussi. Rendez-vous confirmé.' });
      charger();
    } catch (e) { setToast({ type: 'err', texte: msgErreur(e) }); }
  };

  const annuler = async (r) => {
    const quand = new Date(r.dateHeure).toLocaleString('fr-FR');
    if (!window.confirm(`Annuler le rendez-vous du ${quand} avec Dr ${r.professionnel} ?`)) return;
    try {
      await api.post(`/api/patient/rendez-vous/${r.id}/annuler`);
      setToast({
        type: 'ok',
        texte: r.paiementStatut === 'PAYE'
          ? 'Rendez-vous annulé. Les frais de dossier déjà réglés ne sont pas remboursés (paiement simulé).'
          : 'Rendez-vous annulé.',
      });
      charger();
    } catch (e) { setToast({ type: 'err', texte: msgErreur(e) }); }
  };

  const annulable = (r) => (r.statut === 'DEMANDE' || r.statut === 'CONFIRME') && new Date(r.dateHeure) > new Date();

  return (
    <>
      <div className="carte"><h1>Mes rendez-vous</h1></div>
      {chargement && <p className="carte">Chargement…</p>}
      {!chargement && rdvs.length === 0 && <p className="carte">Aucun rendez-vous. Utilisez l'annuaire pour en demander un.</p>}
      {rdvs.map((r) => (
        <div className="carte" key={r.id}>
          <h2>Dr {r.professionnel} <span className={`badge ${r.statut}`}>{LIBELLES[r.statut] || r.statut}</span></h2>
          <p>{new Date(r.dateHeure).toLocaleString('fr-FR')} — {r.type === 'VIDEO' ? 'Visioconsultation' : 'Présentiel'}</p>
          {r.motif && <p>{r.motif}</p>}
          {r.paiementId && (
            <p>Frais de dossier : {r.montant} FCFA <span className={`badge ${r.paiementStatut}`}>{r.paiementStatut}</span></p>
          )}
          {r.statut !== 'ANNULE' && r.paiementStatut === 'EN_ATTENTE' && (
            <button onClick={() => payer(r.paiementId)}>Payer {r.montant} FCFA (Wave simulé)</button>
          )}
          {annulable(r) && <button className="danger" onClick={() => annuler(r)}>Annuler le rendez-vous</button>}
          {r.statut !== 'ANNULE' && r.lienVideo && <p><a href={r.lienVideo} target="_blank" rel="noreferrer">Rejoindre la visioconsultation</a></p>}
        </div>
      ))}
      <Toast toast={toast} onFermer={() => setToast(null)} />
    </>
  );
}
