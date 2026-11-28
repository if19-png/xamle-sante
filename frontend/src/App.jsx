<<<<<<< HEAD
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import { Cross } from './icons';
=======
import { useEffect } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import { Cross } from './icons';
import Flottants from './Flottants';
>>>>>>> main
import Accueil from './pages/Accueil';
import Recherche from './pages/Recherche';
import Etablissements from './pages/Etablissements';
import Sos from './pages/Sos';
import Epidemio from './pages/Epidemio';
import Campagnes from './pages/Campagnes';
import Connexion from './pages/Connexion';
import Inscription from './pages/Inscription';
import EspacePro from './pages/EspacePro';
import EspacePatient from './pages/EspacePatient';
import Admin from './pages/Admin';
import { BandeauServeur, ErreurPage } from './Retour';

function Prive({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/connexion" state={{ message: 'Connectez-vous pour accéder à cette page.' }} />;
  if (roles && !roles.includes(user.role)) return <div className="carte"><h1>Accès refusé</h1><p>Ce compte n'a pas accès à cette page.</p><Link to="/">Retour à l'accueil</Link></div>;
  return children;
}

export default function App() {
  const { user, deconnecter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Jeton refusé par le serveur sur une page privée : on déconnecte proprement et on invite à se reconnecter.
  useEffect(() => {
    const h = () => {
      deconnecter();
      navigate('/connexion', { state: { message: 'Votre session a expiré, veuillez vous reconnecter.' } });
    };
    window.addEventListener('session-expiree', h);
    return () => window.removeEventListener('session-expiree', h);
  }, [deconnecter, navigate]);

  return (
    <>
      <BandeauServeur />
      <Flottants />
      <header className="entete">
        <div className="entete-interne">
          <Link to="/" className="marque">
            <span className="logo-croix"><Cross width={16} height={16} /></span>
            <span>Xamlé <b>Santé</b></span>
          </Link>
          <nav>
            <NavLink to="/" end>Accueil</NavLink>
            <NavLink to="/annuaire">Annuaire</NavLink>
<<<<<<< HEAD
=======
            <NavLink to="/etablissements">Établissements</NavLink>
>>>>>>> main
            <NavLink to="/epidemio">Alertes santé</NavLink>
            <NavLink to="/campagnes">Campagnes</NavLink>
            {user?.role === 'PATIENT' && <NavLink to="/patient">Mes RDV</NavLink>}
            {user?.role === 'PROFESSIONNEL' && <NavLink to="/pro">Espace pro</NavLink>}
            {(user?.role === 'ADMIN' || user?.role === 'MODERATEUR') && <NavLink to="/admin">Administration</NavLink>}
            {user ? (
              <button className="lien" onClick={() => { deconnecter(); navigate('/'); }}>Déconnexion</button>
            ) : (
              <>
                <NavLink to="/connexion">Connexion</NavLink>
                <NavLink to="/inscription" className="lien-inscription">Inscription</NavLink>
              </>
            )}
            <NavLink to="/sos" className="lien-sos">SOS</NavLink>
          </nav>
        </div>
      </header>

      <main className="page">
        <ErreurPage key={location.pathname}>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/annuaire" element={<Recherche />} />
<<<<<<< HEAD
=======
          <Route path="/etablissements" element={<Etablissements />} />
>>>>>>> main
          <Route path="/sos" element={<Sos />} />
          <Route path="/epidemio" element={<Epidemio />} />
          <Route path="/campagnes" element={<Campagnes />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/patient" element={<Prive roles={['PATIENT']}><EspacePatient /></Prive>} />
          <Route path="/pro" element={<Prive roles={['PROFESSIONNEL']}><EspacePro /></Prive>} />
          <Route path="/admin" element={<Prive roles={['ADMIN', 'MODERATEUR']}><Admin /></Prive>} />
          <Route path="*" element={<div className="carte"><h1>Page introuvable</h1><p>Cette adresse n'existe pas.</p><Link to="/">Retour à l'accueil</Link></div>} />
        </Routes>
        </ErreurPage>
      </main>

      <footer className="pied">
        <div className="pied-interne">
          <span className="marque-pied"><Cross width={14} height={14} /> Xamlé Santé</span>
<<<<<<< HEAD
          <span>Annuaire de santé de Ziguinchor · Projet UASZ, Licence 3 Ingénierie Informatique, 2025-2026</span>
=======
          <span>Annuaire de santé de Ziguinchor · Projet UASZ, Licence 3 Ingénierie Informatique, 2026-2027</span>
>>>>>>> main
          <span>En cas d'urgence vitale, utilisez le bouton SOS ou contactez directement les services d'urgence.</span>
        </div>
      </footer>
    </>
  );
}
