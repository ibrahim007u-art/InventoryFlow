package com.ibrahim.inventory.user;

import com.ibrahim.inventory.exception.PasswordChangeException;
import com.ibrahim.inventory.user.dto.ChangePasswordRequest;
import com.ibrahim.inventory.user.dto.ChangePasswordResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public ChangePasswordResponse changePassword(
            String email,
            ChangePasswordRequest request
    ) {
        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new PasswordChangeException("User not found"));

        boolean currentPasswordMatches = passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword()
        );

        if (!currentPasswordMatches) {
            throw new PasswordChangeException("Current password is incorrect");
        }

        if (!request.getNewPassword().equals(request.getConfirmNewPassword())) {
            throw new PasswordChangeException("New password and confirm password do not match");
        }

        boolean sameAsOldPassword = passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword()
        );

        if (sameAsOldPassword) {
            throw new PasswordChangeException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        appUserRepository.save(user);

        return new ChangePasswordResponse("Password changed successfully");
    }
}