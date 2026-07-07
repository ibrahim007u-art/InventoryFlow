package com.ibrahim.inventory.email;

import com.ibrahim.inventory.exception.EmailSendException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend.reset-password-url}")
    private String resetPasswordUrl;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    public void sendPasswordResetEmail(
            String toEmail,
            String name,
            String resetToken
    ) {
        String resetLink = resetPasswordUrl + "?token=" + resetToken;

        String subject = "Reset your InventoryFlow password";

        String htmlContent = buildResetPasswordEmail(name, resetLink);

        try {
            MimeMessage message = javaMailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);

        } catch (MessagingException | MailException ex) {
            ex.printStackTrace();
            throw new EmailSendException("Failed to send password reset email");
        }
    }

    private String buildResetPasswordEmail(String name, String resetLink) {

        return """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>Password Reset</title>
                </head>
                <body style="font-family: Arial, sans-serif; background-color: #f6f8fa; padding: 20px;">
                    <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 24px; border-radius: 8px;">
                        <h2 style="color: #222;">InventoryFlow Password Reset</h2>
                        
                        <p>Hello %s,</p>
                        
                        <p>We received a request to reset your InventoryFlow account password.</p>
                        
                        <p>
                            Click the button below to reset your password:
                        </p>
                        
                        <p style="margin: 24px 0;">
                            <a href="%s"
                               style="background-color: #0d6efd; color: white; padding: 12px 18px; text-decoration: none; border-radius: 6px;">
                                Reset Password
                            </a>
                        </p>
                        
                        <p>This link will expire in 15 minutes.</p>
                        
                        <p>If you did not request this, you can safely ignore this email.</p>
                        
                        <hr>
                        
                        <p style="font-size: 12px; color: #666;">
                            InventoryFlow Security Team
                        </p>
                    </div>
                </body>
                </html>
                """.formatted(name, resetLink);
    }
}