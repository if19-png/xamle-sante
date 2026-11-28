package sn.uasz.xamle_sante.rdv;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

/**
 * Annulation d'un rendez-vous par le patient qui l'a demandé.
 * Règles : le rendez-vous doit appartenir au patient, être « DEMANDE » ou « CONFIRME » et être à venir.
 * Un paiement encore en attente est bloqué (il ne pourra plus confirmer un rendez-vous annulé).
 * Un paiement déjà réglé reste enregistré : le remboursement n'est pas géré (Wave est simulé).
 */
@Service
@RequiredArgsConstructor
public class AnnulationService {

    private final JdbcClient jdbc;

    private record Ligne(String statut, LocalDateTime dateHeure) {}

    @Transactional
    public void annuler(long patientUid, long rdvId) {
        Ligne l = jdbc.sql("SELECT statut, date_heure FROM rendez_vous WHERE id = :id AND patient_id = :uid")
                .param("id", rdvId).param("uid", patientUid).query(Ligne.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rendez-vous introuvable"));
        if (!"DEMANDE".equals(l.statut()) && !"CONFIRME".equals(l.statut())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ce rendez-vous ne peut plus être annulé (statut : " + l.statut() + ")");
        }
        if (l.dateHeure().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un rendez-vous passé ne peut pas être annulé");
        }
        jdbc.sql("UPDATE rendez_vous SET statut = 'ANNULE' WHERE id = :id").param("id", rdvId).update();
        jdbc.sql("UPDATE paiement SET statut = 'ECHOUE', maj_le = LOCALTIMESTAMP "
                + "WHERE rendez_vous_id = :id AND statut = 'EN_ATTENTE'").param("id", rdvId).update();
        jdbc.sql("INSERT INTO notification (utilisateur_id, titre, contenu) "
                        + "SELECT p.utilisateur_id, 'Rendez-vous annulé', "
                        + "'Un patient a annulé le rendez-vous du ' || to_char(r.date_heure, 'DD/MM/YYYY HH24:MI') "
                        + "FROM rendez_vous r JOIN professionnel p ON p.id = r.professionnel_id WHERE r.id = :id")
                .param("id", rdvId).update();
    }
}
