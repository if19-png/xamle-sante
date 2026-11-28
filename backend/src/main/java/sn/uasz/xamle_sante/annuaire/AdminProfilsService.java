package sn.uasz.xamle_sante.annuaire;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Gestion des professionnels par l'administrateur : liste complète et suppression.
 * Supprimer un professionnel : le profil, ses horaires, ses avis, ses langues et ses rendez-vous
 * (avec leurs paiements) sont supprimés ; les patients ayant un rendez-vous à venir sont prévenus ;
 * le compte est désactivé et anonymisé (il ne peut plus se connecter) ; l'action est journalisée.
 */
@Service
@RequiredArgsConstructor
public class AdminProfilsService {

    private final JdbcClient jdbc;

    public record ProfilAdmin(Long id, String nom, String prenom, String email, String specialite,
                              String etablissement, String statutValidation) {}

    public List<ProfilAdmin> tous() {
        return jdbc.sql("""
                SELECT p.id, u.nom, u.prenom, u.email, s.nom AS specialite, e.nom AS etablissement,
                       p.statut_validation
                FROM professionnel p
                JOIN utilisateur u ON u.id = p.utilisateur_id
                JOIN specialite s ON s.id = p.specialite_id
                LEFT JOIN etablissement e ON e.id = p.etablissement_id
                ORDER BY u.nom, u.prenom""").query(ProfilAdmin.class).list();
    }

    @Transactional
    public void supprimer(long id, long adminUid) {
        Long uid = jdbc.sql("SELECT utilisateur_id FROM professionnel WHERE id = :id")
                .param("id", id).query(Long.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Professionnel introuvable"));

        jdbc.sql("INSERT INTO notification (utilisateur_id, titre, contenu) "
                        + "SELECT r.patient_id, 'Rendez-vous annulé', 'Votre rendez-vous du ' "
                        + "|| to_char(r.date_heure, 'DD/MM/YYYY HH24:MI') "
                        + "|| ' est annulé : le profil du professionnel a été supprimé.' "
                        + "FROM rendez_vous r WHERE r.professionnel_id = :id "
                        + "AND r.statut IN ('DEMANDE','CONFIRME') AND r.date_heure > LOCALTIMESTAMP")
                .param("id", id).update();
        jdbc.sql("DELETE FROM paiement WHERE rendez_vous_id IN "
                + "(SELECT id FROM rendez_vous WHERE professionnel_id = :id)").param("id", id).update();
        jdbc.sql("DELETE FROM rendez_vous WHERE professionnel_id = :id").param("id", id).update();
        // horaires, avis et langues sont supprimés en cascade
        jdbc.sql("DELETE FROM professionnel WHERE id = :id").param("id", id).update();
        jdbc.sql("UPDATE utilisateur SET actif = FALSE, email = 'supprime-' || id || '@xamle.invalid', "
                + "nom = 'Compte', prenom = 'supprimé', telephone = NULL WHERE id = :uid")
                .param("uid", uid).update();
        jdbc.sql("INSERT INTO journal_audit (utilisateur_id, action, entite, entite_id, details) "
                        + "VALUES (:admin, 'SUPPRESSION_PROFESSIONNEL', 'professionnel', :id, :d)")
                .param("admin", adminUid).param("id", id)
                .param("d", "Profil supprimé, compte désactivé et anonymisé (utilisateur " + uid + ")").update();
    }
}
