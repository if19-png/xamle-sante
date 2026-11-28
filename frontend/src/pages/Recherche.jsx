import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import api, { CENTRE, msgErreur } from '../api';
import { useAuth } from '../auth';
import { Avatar, AvisBloc, Etoiles, Horaires } from '../Fiche';
import { Toast } from '../Retour';

function Recentrer({ pos }) {
  const map = useMap();
  useEffect(() => { map.setView([pos.lat, pos.lon], 13); }, [pos.lat, pos.lon, map]);
  return null;
}

const deuxChiffres = (n) => String(n).padStart(2, '0');
const formatLocal = (d) => `${d.getFullYear()}-${deuxChiffres(d.getMonth() + 1)}-${deuxChiffres(d.getDate())}T${deuxChiffres(d.getHours())}:${deuxChiffres(d.getMinutes())}`;
const demainNeufHeures = () => { const d = new Date(Date.now() + 86400000); d.setHours(9, 0, 0, 0); return formatLocal(d); };

export default function Recherche() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pos, setPos] = useState(CENTRE);
  const [geo, setGeo] = useState(false);
  const [specialites, setSpecialites] = useState([]);
  const [langues, setLangues] = useState([]);
  const [f, setF] = useState({ specialiteId: '', langueId: '', q: '', rayonKm: '', disponible: false });
  const [res, setRes] = useState([]);
  const [comp, setComp] = useState({});
  const [ouverts, setOuverts] = useState({});
  const [msg, setMsg] = useState('');
  const [rdv, setRdv] = useState(null);
  const [rdvForm, setRdvForm] = useState({ dateHeure: demainNeufHeures(), type: 'PRESENTIEL', motif: '' });
  const [rdvErr, setRdvErr] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/api/public/specialites').then((r) => setSpecialites(r.data)).catch(() => {});
    api.get('/api/public/langues').then((r) => setLangues(r.data)).catch(() => {});
  }, []);

  const chargerComp = (liste) => {
    if (!liste.length) return setComp({});
    api.get('/api/public/professionnels/complements', { params: { ids: liste.map((x) => x.id).join(',') } })
      .then((c) => setComp(c.data)).catch(() => {});
  };

  const chercher = () => {
    const params = { lat: pos.lat, lon: pos.lon };
    if (f.specialiteId) params.specialiteId = f.specialiteId;
    if (f.langueId) params.langueId = f.langueId;
    if (f.q) params.q = f.q;
    if (f.rayonKm) params.rayonM = Number(f.rayonKm) * 1000;
    if (f.disponible) params.disponible = true;
    api.get('/api/public/professionnels', { params })
      .then((r) => {
        setRes(r.data);
        setMsg(r.data.length ? '' : 'Aucun spécialiste trouvé avec ces critères.');
        chargerComp(r.data);
      })
      .catch((e) => setMsg(msgErreur(e)));
  };
  useEffect(() => { chercher(); }, [pos]); // eslint-disable-line

  const localiser = () => {
    if (!navigator.geolocation) return setMsg('Géolocalisation non disponible sur cet appareil.');
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lon: p.coords.longitude }); setGeo(true); },
      () => setMsg('Position indisponible : résultats triés depuis le centre de Ziguinchor.'),
      { timeout: 5000, maximumAge: 60000 }
    );
  };

  // Le bouton est visible pour tout le monde : on explique quoi faire si le compte ne convient pas.
  const ouvrirRdv = (r) => {
    if (!user) {
      navigate('/connexion', { state: { message: 'Connectez-vous avec un compte patient pour prendre rendez-vous.' } });
      return;
    }
    if (user.role !== 'PATIENT') {
      setToast({ type: 'err', texte: 'Seuls les comptes patients peuvent prendre rendez-vous (compte actuel : ' + user.role.toLowerCase() + ').' });
      return;
    }
    setRdvErr('');
    setRdvForm({ dateHeure: demainNeufHeures(), type: 'PRESENTIEL', motif: '' });
    setRdv(r);
  };

  const reserver = async (e) => {
    e.preventDefault();
    setRdvErr('');
    if (!rdvForm.dateHeure || new Date(rdvForm.dateHeure) <= new Date()) {
      setRdvErr('Choisissez une date et une heure dans le futur.');
      return;
    }
    setEnvoi(true);
    try {
      const { data } = await api.post('/api/patient/rendez-vous', { professionnelId: rdv.id, ...rdvForm });
      setRdv(null);
      setToast({
        type: 'ok',
        texte: data.type === 'VIDEO'
          ? 'Demande créée. Réglez les frais de dossier (1 000 FCFA) dans « Mes RDV » pour confirmer la visio.'
          : 'Demande envoyée. Le professionnel doit la confirmer.',
        action: { label: 'Mes rendez-vous', onClick: () => navigate('/patient') },
      });
    } catch (err) {
      setRdvErr(msgErreur(err));
    } finally {
      setEnvoi(false);
    }
  };

  const maj = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <div className="carte">
        <h1>Trouver un spécialiste</h1>
        <div className="grille">
          <div><label>Spécialité</label>
            <select value={f.specialiteId} onChange={maj('specialiteId')}>
              <option value="">Toutes</option>
              {specialites.map((s) => <option key={s.id} value={s.id}>{s.nom}</option>)}
            </select></div>
          <div><label>Langue parlée</label>
            <select value={f.langueId} onChange={maj('langueId')}>
              <option value="">Toutes</option>
              {langues.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}
            </select></div>
          <div><label>Nom, spécialité, établissement</label><input value={f.q} onChange={maj('q')} /></div>
          <div><label>Rayon (km)</label><input type="number" min="1" value={f.rayonKm} onChange={maj('rayonKm')} /></div>
        </div>
        <label><input type="checkbox" checked={f.disponible} onChange={maj('disponible')} /> Disponible maintenant</label>
        <button onClick={chercher}>Rechercher</button>
        <button className="sec" onClick={localiser}>{geo ? 'Position utilisée ✓' : 'Utiliser ma position'}</button>
        {msg && <p className={/Erreur|injoignable/.test(msg) ? 'err' : 'ok'}>{msg}</p>}
      </div>

      <MapContainer center={[pos.lat, pos.lon]} zoom={13} className="carte-map">
        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Recentrer pos={pos} />
        <Circle center={[pos.lat, pos.lon]} radius={80} pathOptions={{ color: '#1565c0' }} />
        {res.filter((r) => r.latitude != null).map((r) => (
          <Marker key={r.id} position={[r.latitude, r.longitude]}>
            <Popup>
              <b>Dr {r.prenom} {r.nom}</b><br />{r.specialite}<br />{r.etablissement}
              {r.distanceM != null && <><br />{(r.distanceM / 1000).toFixed(1)} km</>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {res.map((r) => (
        <div className="carte fiche" key={r.id}>
          <div className="fiche-tete">
            <Avatar prenom={r.prenom} nom={r.nom} url={r.photoUrl} />
            <div>
              <h2>Dr {r.prenom} {r.nom} <span className="badge">{r.specialite}</span></h2>
              <Etoiles moyenne={comp[r.id]?.moyenne} total={comp[r.id]?.total} />
            </div>
          </div>
          <p>{r.etablissement || 'Établissement non précisé'}
            {r.distanceM != null && <> — <b>{(r.distanceM / 1000).toFixed(1)} km</b></>}</p>
          {r.langues && <p>Langues : {r.langues}</p>}
          {r.telephone && <p>Tél : {r.telephone}</p>}
          {r.bio && <p>{r.bio}</p>}
          {r.consultationVideo && <span className="badge">Consultation vidéo</span>}
          <details className="repli"><summary>Horaires</summary><Horaires horaires={comp[r.id]?.horaires} /></details>
          <details className="repli" onToggle={(e) => setOuverts({ ...ouverts, [r.id]: e.target.open })}>
            <summary>Avis des patients</summary>
            {ouverts[r.id] && <AvisBloc proId={r.id} onChange={() => chargerComp(res)} />}
          </details>
          <div><button onClick={() => ouvrirRdv(r)}>Prendre rendez-vous</button></div>
        </div>
      ))}

      {rdv && (
        <div className="modal-fond" onClick={() => !envoi && setRdv(null)}>
          <form className="modal" role="dialog" aria-modal="true" aria-label="Prendre rendez-vous"
            onClick={(e) => e.stopPropagation()} onSubmit={reserver}>
            <h2>Rendez-vous avec Dr {rdv.prenom} {rdv.nom}</h2>
            <p className="note">{rdv.specialite}{rdv.etablissement ? ` · ${rdv.etablissement}` : ''}</p>
            <label>Date et heure</label>
            <input type="datetime-local" required min={formatLocal(new Date())} value={rdvForm.dateHeure}
              onChange={(e) => setRdvForm({ ...rdvForm, dateHeure: e.target.value })} />
            <label>Type de consultation</label>
            <select value={rdvForm.type} onChange={(e) => setRdvForm({ ...rdvForm, type: e.target.value })}>
              <option value="PRESENTIEL">En présentiel</option>
              {rdv.consultationVideo && <option value="VIDEO">Visio (1 000 FCFA de frais de dossier)</option>}
            </select>
            {!rdv.consultationVideo && <p className="note">Ce spécialiste ne propose pas la visioconsultation.</p>}
            <label>Motif (facultatif)</label>
            <textarea rows={3} value={rdvForm.motif} onChange={(e) => setRdvForm({ ...rdvForm, motif: e.target.value })} />
            {rdvErr && <p className="err">{rdvErr}</p>}
            <div className="actions">
              <button type="submit" disabled={envoi}>{envoi ? 'Envoi…' : 'Envoyer la demande'}</button>
              <button type="button" className="sec" disabled={envoi} onClick={() => setRdv(null)}>Annuler</button>
            </div>
          </form>
        </div>
      )}
      <Toast toast={toast} onFermer={() => setToast(null)} />
    </>
  );
}
