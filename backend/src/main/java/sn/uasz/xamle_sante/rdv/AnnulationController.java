package sn.uasz.xamle_sante.rdv;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import sn.uasz.xamle_sante.common.Identite;

@RestController
@RequestMapping("/api/patient/rendez-vous")
@RequiredArgsConstructor
@Tag(name = "Rendez-vous et paiement")
@SecurityRequirement(name = "bearerAuth")
public class AnnulationController {

    private final AnnulationService service;

    @Operation(summary = "Patient : annuler un rendez-vous (demandé ou confirmé, à venir)")
    @PostMapping("/{id}/annuler")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void annuler(@AuthenticationPrincipal Jwt jwt, @PathVariable("id") long id) {
        service.annuler(Identite.uid(jwt), id);
    }
}
