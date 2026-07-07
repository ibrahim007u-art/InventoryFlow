package com.ibrahim.inventory.user;

import com.ibrahim.inventory.user.dto.ChangePasswordRequest;
import com.ibrahim.inventory.user.dto.ChangePasswordResponse;
import com.ibrahim.inventory.user.dto.CurrentUserResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AppUserRepository appUserRepository;
    private final UserService userService;

    public UserController(
            AppUserRepository appUserRepository,
            UserService userService
    ) {
        this.appUserRepository = appUserRepository;
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<CurrentUserResponse> getCurrentUser(
            Authentication authentication
    ) {
        String email = authentication.getName();

        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        CurrentUserResponse response = new CurrentUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password")
    public ResponseEntity<ChangePasswordResponse> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        String email = authentication.getName();

        ChangePasswordResponse response = userService.changePassword(email, request);

        return ResponseEntity.ok(response);
    }
}