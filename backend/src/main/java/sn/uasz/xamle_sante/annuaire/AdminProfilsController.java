package sn.uasz.xamle_sante.annuaire;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import sn.uasz.xamle_sante.annuaire.AdminProfilsService.ProfilAdmin;
import sn.uasz.xamle_sante.common.Identite;

import java.util.List;

@RestController
@RequestMapping("/api/admin/professionnels")
@RequiredArgsConstructor
@Tag(name = "Admin - gestion des professionnels")
@SecurityRequirement(name = "bearerAuth")
public class AdminProfilsController {

    private final AdminProfilsService service;

    @Operation(summary = "Liste de tous les professionnels, quel que soit le statut de validation")
    @GetMapping
    public List<ProfilAdmin> tous() {
        return service.tous();
    }

    @Operation(summary = "Supprimer un professionnel (profil, horaires, avis, rendez-vous) et désactiver son compte")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable("id") long id, @AuthenticationPrincipal Jwt jwt) {
        service.supprimer(id, Identite.uid(jwt));
    }
}
