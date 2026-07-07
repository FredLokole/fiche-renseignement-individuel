// Import du modèle User (représente un utilisateur dans la base de données)
import User from "#models/user";
// Import du service qui gère l’envoi des emails
import MailService from "./mail_service.ts";
// Import du service qui gère l’envoi des SMS
import SmsService from "./sms_service.ts";
import OtpService from '#services/opt_service'
import { DateTime } from 'luxon'

/**
 * Service chargé d’envoyer les notifications (email ou SMS)
 * selon les informations de l’utilisateur.
*/
export default class NotificationService
{
    /**
     * Méthode pour envoyer un code OTP (One Time Password) par email ou par SMS à un utilisateur.
    */
    static async sendOtp(user: User): Promise<void>
    {
        /**
         * Si l'utilisateur s'inscrit avec une adresse e-mail,
         * on génère un OTP, on le sauvegarde puis on l'envoie.
        */
        if (user.email)
        {
            // Génère un OTP sécurisé (One Time Password).
            const { otp, hashedOtp, expiresAt } = await OtpService.createOtp();

            // Sauvegarde le code OTP hashé et sa date d'expiration dans la base de données.
            user.otpCode = hashedOtp
            user.otpExpiresAt = expiresAt
            user.otpAttempts = 0
            user.otpLastSentAt = DateTime.now()

            await user.save()

            // Envoi du code OTP par email via le MailService
            await MailService.sendOtpEmail(user.email, otp, user.username)

            // On arrête ici car l’email a été utilisé
            return

        }

        /**
         * Si l'utilisateur s'inscrit avec un numéro de téléphone,
         * Twilio Verify génère et envoie automatiquement le code OTP.
        */
        else if (user.phoneNumber)
        {
            // Envoi du code OTP par SMS via le SmsService
            await SmsService.sendOtpPhone(user.phoneNumber)

            // Sauvegarde les informations utiles.
            user.otpAttempts = 0
            user.otpLastSentAt = DateTime.now()

            await user.save()

            // On arrête ici car le SMS a été utilisé
            return
        }

        // Si l'utilisateur n'a ni email ni numéro de téléphone, on lance une erreur.
        throw new Error("Aucun email ou numéro de téléphone disponible pour envoyer l'OTP.")
    } 
}